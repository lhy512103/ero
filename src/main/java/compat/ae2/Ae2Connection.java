package compat.ae2;

import appeng.api.AECapabilities;
import appeng.api.config.Actionable;
import appeng.api.networking.GridFlags;
import appeng.api.networking.GridHelper;
import appeng.api.networking.IInWorldGridNodeHost;
import appeng.api.networking.IManagedGridNode;
import appeng.api.networking.security.IActionSource;
import appeng.api.stacks.AEFluidKey;
import appeng.api.stacks.AEItemKey;
import appeng.api.stacks.AEKey;
import appeng.api.storage.MEStorage;
import blockentity.FactoryHubBlockEntity;
import blockentity.HatchBlockEntity;
import blockentity.LogisticsPortBlockEntity;
import blockentity.MeCouplerBlockEntity;
import blockentity.MeCouplerBlockEntity.Cargo;
import blockentity.ModBlockEntities;
import blockentity.OrderBoardBlockEntity;
import blockentity.PlantTankEntity;
import factory.FactoryOrder;
import factory.FactoryRating;
import item.ModItems;
import net.minecraft.core.Direction;
import net.minecraft.core.component.DataComponents;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.component.CustomData;
import net.minecraft.world.level.ItemLike;
import net.minecraft.world.level.block.entity.BlockEntity;
import net.minecraft.world.level.storage.ValueInput;
import net.minecraft.world.level.storage.ValueOutput;
import net.neoforged.neoforge.capabilities.RegisterCapabilitiesEvent;
import net.neoforged.neoforge.capabilities.Capabilities;
import net.neoforged.neoforge.transfer.ResourceHandler;
import net.neoforged.neoforge.transfer.access.ItemAccess;
import net.neoforged.neoforge.transfer.fluid.FluidResource;
import net.neoforged.neoforge.transfer.item.ItemResource;
import net.neoforged.neoforge.transfer.resource.Resource;
import net.neoforged.neoforge.transfer.transaction.Transaction;

import java.util.EnumSet;

public final class Ae2Connection implements MeConnection {
    static final int ITEM_RATE = 64;
    private static final int FLUID_RATE = 256_000;
    private final MeCouplerBlockEntity coupler;
    private final IManagedGridNode node;
    private final IActionSource source;
    private final Ae2StockRequest stock;
    private final IInWorldGridNodeHost host;
    private Direction machineFace;

    Ae2Connection(MeCouplerBlockEntity coupler) {
        this.coupler = coupler;
        node = GridHelper.createManagedNode(coupler, (owner, ignored) -> owner.setChanged())
            .setInWorldNode(true).setFlags(GridFlags.REQUIRE_CHANNEL)
            .setTagName("IuceMeNode").setIdlePowerUsage(1).setVisualRepresentation(coupler.getBlockState().getBlock());
        source = IActionSource.ofMachine(node::getNode);
        stock = new Ae2StockRequest(coupler, node, source);
        host = side -> side == coupler.face() ? null : node.getNode();
        exposeCableFaces();
    }

    public static void registerCapabilities(RegisterCapabilitiesEvent event) {
        event.registerBlockEntity(AECapabilities.IN_WORLD_GRID_NODE_HOST, ModBlockEntities.ME_COUPLER.get(),
            (coupler, ignored) -> coupler.connection() instanceof Ae2Connection link ? link.host : null);
        event.registerBlockEntity(AECapabilities.ME_STORAGE, ModBlockEntities.PLANT_CONTROLLER.get(),
            (controller, ignored) -> controller.isFormed() && controller.bulkStorage() != null ? new Ae2BulkStorage(controller) : null);
    }

    private void exposeCableFaces() {
        machineFace = coupler.face();
        var sides = EnumSet.allOf(Direction.class);
        sides.remove(machineFace);
        node.setExposedOnSides(sides);
    }

    @Override public void connect() {
        GridHelper.onFirstTick(coupler, block -> {
            if (!block.isRemoved()) node.create(block.getLevel(), block.getBlockPos());
        });
    }
    @Override public void disconnect() { stock.cancelPlanning(); node.destroy(); }
    @Override public void cancelCrafting() { stock.cancel(); }
    @Override public void load(ValueInput input) { node.deserialize(input); stock.load(input); }
    @Override public void save(ValueOutput output) { node.serialize(output); stock.save(output); }
    @Override public boolean online() {
        if (coupler.face() != machineFace) exposeCableFaces();
        return node.isActive();
    }

    @Override public void transfer() {
        var grid = node.getGrid();
        if (grid == null) return;
        var inventory = grid.getStorageService().getInventory();
        var target = coupler.target();
        if (target == null && !coupler.getLevel().hasChunkAt(coupler.getBlockPos().relative(coupler.face()))) return;
        var sample = coupler.filter().getResource(0);
        int limit = MeCouplerBlockEntity.stockLimit(coupler.stockLevel());
        if (target instanceof LogisticsPortBlockEntity port && port.receives() && port.passes(sample) && limit > 0) {
            stock.configure(sample, port.targetPos(), limit);
        } else stock.configure(ItemResource.EMPTY, null, 0);
        if (!coupler.cargo().isEmpty()) {
            flush(inventory, target);
            return;
        }
        switch (target) {
            case HatchBlockEntity hatch -> {
                if (hatch.getBlockState().is(block.ModBlocks.MAINTENANCE_HATCH.get())) return;
                if (hatch.isOutput()) exportItems(inventory, hatch.external());
                else importItem(inventory, hatch.external(), coupler.filter().getResource(0), ITEM_RATE);
            }
            case PlantTankEntity hatch -> {
                if (hatch.getInputTankCount() == 0) exportFluids(inventory, hatch.getFluidHandler());
                else {
                    var filter = filterFluid();
                    if (!filter.isEmpty()) importFluid(inventory, hatch.getFluidHandler(), filter);
                }
            }
            case FactoryHubBlockEntity hub -> fillHub(inventory, hub);
            case LogisticsPortBlockEntity port -> maintainStock(grid, inventory, port, sample, limit);
            case OrderBoardBlockEntity board -> {
                if (board.status() != 1) return;
                var order = FactoryOrder.DAILY.get(board.orderIndex());
                importItem(inventory, board.automation(), packaged(ModItems.PACKED_CASE.get(), order.product().get().asItem()),
                    order.cases() - board.inventory().getAmountAsInt(0));
            }
            case null, default -> { }
        }
        flush(inventory, target);
    }

    private void maintainStock(appeng.api.networking.IGrid grid, MEStorage inventory, LogisticsPortBlockEntity port,
                               ItemResource sample, int limit) {
        if (limit == 0 || sample.isEmpty() || !port.receives() || !port.passes(sample)) return;
        var handler = port.handler();
        if (handler == null) return;
        int needed = deficit(handler, sample, limit);
        if (needed == 0) stock.cancel();
        else if (!stock.inProgress() && !importItem(inventory, handler, sample, needed)) {
            stock.request(grid, insert(handler, sample, Math.min(needed, ITEM_RATE), false));
        }
    }

    private static int deficit(ResourceHandler<ItemResource> handler, ItemResource sample, int limit) {
        long remaining = limit;
        for (int slot = 0; slot < handler.size() && remaining > 0; slot++) {
            if (handler.getResource(slot).equals(sample)) remaining -= handler.getAmountAsLong(slot);
        }
        return (int) Math.max(0, remaining);
    }

    private FluidResource filterFluid() {
        var sample = coupler.filter().getResource(0).toStack(1);
        if (sample.isEmpty()) return FluidResource.EMPTY;
        var content = sample.getCapability(Capabilities.Fluid.ITEM, ItemAccess.forStack(sample));
        if (content != null) for (int i = 0; i < content.size(); i++) {
            if (content.getAmountAsLong(i) > 0) return content.getResource(i);
        }
        return FluidResource.EMPTY;
    }

    private void fillHub(MEStorage inventory, FactoryHubBlockEntity hub) {
        var tier = FactoryRating.tier(hub.getStars());
        if (tier == null) return;
        for (var product : FactoryRating.candidates(hub.getStars())) {
            int needed = tier.capacity() - hub.getStock(product);
            if (needed <= 0) continue;
            if (tier.packedOnly()) {
                if (importItem(inventory, hub.getIntake(), packaged(ModItems.PACKED_PALLET.get(), product), needed / 4096)) return;
                if (importItem(inventory, hub.getIntake(), packaged(ModItems.PACKED_CASE.get(), product), needed / 64)) return;
            } else if (importItem(inventory, hub.getIntake(), ItemResource.of(product), needed)) return;
        }
    }

    private static ItemResource packaged(ItemLike wrapper, Item product) {
        var stack = new ItemStack(wrapper);
        CustomData.update(DataComponents.CUSTOM_DATA, stack, tag -> tag.putString("Product", BuiltInRegistries.ITEM.getKey(product).toString()));
        return ItemResource.of(stack);
    }

    private boolean importItem(MEStorage inventory, ResourceHandler<ItemResource> target, ItemResource item, int wanted) {
        if (item.isEmpty() || wanted <= 0) return false;
        int amount = fromNetwork(inventory, AEItemKey.of(item), Math.min(ITEM_RATE, wanted), target, item);
        if (amount <= 0) return false;
        coupler.setCargo(new Cargo(item, FluidResource.EMPTY, amount, true));
        return true;
    }

    private void importFluid(MEStorage inventory, ResourceHandler<FluidResource> target, FluidResource fluid) {
        int amount = fromNetwork(inventory, AEFluidKey.of(fluid), FLUID_RATE, target, fluid);
        if (amount > 0) coupler.setCargo(new Cargo(ItemResource.EMPTY, fluid, amount, true));
    }

    private <R extends Resource> int fromNetwork(MEStorage inventory, AEKey key, int limit, ResourceHandler<R> target, R resource) {
        int room = insert(target, resource, limit, false);
        return room == 0 ? 0 : (int) inventory.extract(key, room, Actionable.MODULATE, source);
    }

    private void exportItems(MEStorage inventory, ResourceHandler<ItemResource> target) {
        for (int slot = 0; slot < target.size(); slot++) {
            var item = target.getResource(slot);
            if (item.isEmpty()) continue;
            int amount = toNetwork(inventory, AEItemKey.of(item), ITEM_RATE, target, slot, item);
            if (amount == 0) continue;
            coupler.setCargo(new Cargo(item, FluidResource.EMPTY, amount, false));
            return;
        }
    }

    private void exportFluids(MEStorage inventory, ResourceHandler<FluidResource> target) {
        for (int slot = 0; slot < target.size(); slot++) {
            var fluid = target.getResource(slot);
            if (fluid.isEmpty()) continue;
            int amount = toNetwork(inventory, AEFluidKey.of(fluid), FLUID_RATE, target, slot, fluid);
            if (amount == 0) continue;
            coupler.setCargo(new Cargo(ItemResource.EMPTY, fluid, amount, false));
            return;
        }
    }

    private <R extends Resource> int toNetwork(MEStorage inventory, AEKey key, int limit, ResourceHandler<R> target, int slot, R resource) {
        long wanted = Math.min(limit, target.getAmountAsLong(slot));
        if (wanted <= 0) return 0;
        int room = (int) inventory.insert(key, wanted, Actionable.SIMULATE, source);
        if (room <= 0) return 0;
        try (var tx = Transaction.openRoot()) {
            int amount = target.extract(slot, resource, room, tx);
            tx.commit();
            return amount;
        }
    }

    private void flush(MEStorage inventory, BlockEntity target) {
        var cargo = coupler.cargo();
        if (cargo.isEmpty()) return;
        int moved = 0;
        if (cargo.incoming()) {
            if (!cargo.item().isEmpty()) {
                int limit = cargo.amount();
                var handler = switch (target) {
                    case HatchBlockEntity hatch -> !hatch.isOutput() && !hatch.getBlockState().is(block.ModBlocks.MAINTENANCE_HATCH.get()) ? hatch.external() : null;
                    case OrderBoardBlockEntity board -> board.accepts(cargo.item().toStack(1)) ? board.automation() : null;
                    case FactoryHubBlockEntity hub -> hub.accepts(cargo.item()) ? hub.getIntake() : null;
                    case LogisticsPortBlockEntity port -> port.receives() && port.passes(cargo.item())
                        && coupler.filter().getResource(0).equals(cargo.item()) ? port.handler() : null;
                    case null, default -> null;
                };
                if (handler != null) {
                    if (target instanceof LogisticsPortBlockEntity) {
                        limit = Math.min(limit, deficit(handler, cargo.item(), MeCouplerBlockEntity.stockLimit(coupler.stockLevel())));
                    }
                    if (limit > 0) moved = insert(handler, cargo.item(), limit, true);
                }
            } else if (target instanceof PlantTankEntity tank && tank.getInputTankCount() > 0) {
                moved = insert(tank.getFluidHandler(), cargo.fluid(), cargo.amount(), true);
            }
            cargo = cargo.after(moved);
        }
        if (!cargo.isEmpty()) {
            var key = cargo.item().isEmpty() ? AEFluidKey.of(cargo.fluid()) : AEItemKey.of(cargo.item());
            cargo = cargo.after((int) inventory.insert(key, cargo.amount(), Actionable.MODULATE, source));
        }
        coupler.setCargo(cargo);
    }

    private static <R extends Resource> int insert(ResourceHandler<R> target, R resource, int amount, boolean commit) {
        try (var tx = Transaction.openRoot()) {
            int moved = target.insert(resource, amount, tx);
            if (commit) tx.commit();
            return moved;
        }
    }
}
