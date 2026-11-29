package blockentity;

import block.MeCouplerBlock;
import compat.ae2.MeConnection;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.core.component.DataComponentGetter;
import net.minecraft.core.component.DataComponentMap;
import net.minecraft.core.component.DataComponents;
import net.minecraft.nbt.CompoundTag;
import net.minecraft.nbt.NbtOps;
import net.minecraft.network.chat.Component;
import net.minecraft.resources.RegistryOps;
import net.minecraft.world.Containers;
import net.minecraft.world.MenuProvider;
import net.minecraft.world.entity.player.Inventory;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.inventory.AbstractContainerMenu;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.component.CustomData;
import net.minecraft.world.level.block.entity.BlockEntity;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.level.storage.ValueInput;
import net.minecraft.world.level.storage.ValueOutput;
import net.neoforged.neoforge.transfer.fluid.FluidResource;
import net.neoforged.neoforge.transfer.item.ItemResource;
import net.neoforged.neoforge.transfer.item.ItemStacksResourceHandler;

public final class MeCouplerBlockEntity extends BlockEntity implements MenuProvider {
    public enum Target { NONE, ITEM_IN, ITEM_OUT, FLUID_IN, FLUID_OUT, HUB, ORDER, STOCK }

    private static final int[] STOCK_LIMITS = {0, 16, 64, 256, 1024, 4096};

    public record Cargo(ItemResource item, FluidResource fluid, int amount, boolean incoming) {
        static final Cargo EMPTY = new Cargo(ItemResource.EMPTY, FluidResource.EMPTY, 0, false);
        public boolean isEmpty() { return amount <= 0 || item.isEmpty() && fluid.isEmpty(); }
        public Cargo after(int moved) { return moved >= amount ? EMPTY : new Cargo(item, fluid, amount - moved, incoming); }
    }

    private final ItemStacksResourceHandler filter = new ItemStacksResourceHandler(1) {
        @Override protected int getCapacity(int slot, ItemResource resource) { return 1; }
        @Override protected void onContentsChanged(int slot, ItemStack previous) { setChanged(); }
    };
    private final MeConnection connection;
    private Cargo cargo = Cargo.EMPTY;
    private int stockLevel;

    public MeCouplerBlockEntity(BlockPos pos, BlockState state) {
        super(ModBlockEntities.ME_COUPLER.get(), pos, state);
        connection = MeConnection.create(this);
    }

    public ItemStacksResourceHandler filter() { return filter; }
    public MeConnection connection() { return connection; }
    public Direction face() { return getBlockState().getValue(MeCouplerBlock.FACING); }
    public Cargo cargo() { return cargo; }
    public int stockLevel() { return stockLevel; }
    public static int stockLimit(int level) { return STOCK_LIMITS[level]; }
    public void stepStockLevel(int change) {
        stockLevel = Math.clamp(stockLevel + change, 0, STOCK_LIMITS.length - 1);
        setChanged();
    }
    public void setCargo(Cargo next) {
        if (next.equals(cargo)) return;
        cargo = next;
        setChanged();
    }
    public BlockEntity target() {
        if (level == null) return null;
        var targetPos = worldPosition.relative(face());
        return level.hasChunkAt(targetPos) ? level.getBlockEntity(targetPos) : null;
    }

    public Target targetKind() {
        return switch (target()) {
            case HatchBlockEntity hatch -> hatch.getBlockState().is(block.ModBlocks.MAINTENANCE_HATCH.get())
                ? Target.NONE : hatch.isOutput() ? Target.ITEM_OUT : Target.ITEM_IN;
            case PlantTankEntity tank -> tank.getInputTankCount() == 0 ? Target.FLUID_OUT : Target.FLUID_IN;
            case FactoryHubBlockEntity ignored -> Target.HUB;
            case OrderBoardBlockEntity ignored -> Target.ORDER;
            case LogisticsPortBlockEntity ignored -> Target.STOCK;
            case null, default -> Target.NONE;
        };
    }

    public void tick() {
        if (connection == null || level == null || !level.tickRateManager().runsNormally()) return;
        if (Math.floorMod(level.getGameTime() + worldPosition.asLong(), 5) == 0 && connection.online()) connection.transfer();
    }

    @Override public void onLoad() {
        super.onLoad();
        if (connection != null && level != null && !level.isClientSide()) connection.connect();
    }

    @Override public void onChunkUnloaded() {
        if (connection != null && level != null && !level.isClientSide()) connection.disconnect();
        super.onChunkUnloaded();
    }

    @Override public void setRemoved() {
        if (connection != null && level != null && !level.isClientSide()) connection.disconnect();
        super.setRemoved();
    }

    @Override public void preRemoveSideEffects(BlockPos pos, BlockState state) {
        super.preRemoveSideEffects(pos, state);
        if (connection != null && level != null && !level.isClientSide()) connection.cancelCrafting();
        if (level != null && !filter.getResource(0).isEmpty()) {
            Containers.dropItemStack(level, pos.getX(), pos.getY(), pos.getZ(), filter.getResource(0).toStack(1));
        }
    }

    @Override public Component getDisplayName() { return getBlockState().getBlock().getName(); }
    @Override public AbstractContainerMenu createMenu(int id, Inventory inventory, Player player) {
        return new logistics.MeCouplerMenu(id, inventory, this);
    }

    @Override protected void saveAdditional(ValueOutput output) {
        super.saveAdditional(output);
        if (connection != null) connection.save(output);
        if (stockLevel > 0) output.putInt("StockLevel", stockLevel);
        output.store("Filter", ItemResource.OPTIONAL_CODEC, filter.getResource(0));
        if (!cargo.isEmpty()) {
            output.store("CargoItem", ItemResource.OPTIONAL_CODEC, cargo.item());
            output.store("CargoFluid", FluidResource.OPTIONAL_CODEC, cargo.fluid());
            output.putInt("CargoAmount", cargo.amount());
            output.putBoolean("Inbound", cargo.incoming());
        }
    }

    @Override protected void loadAdditional(ValueInput input) {
        super.loadAdditional(input);
        if (connection != null) connection.load(input);
        stockLevel = Math.clamp(input.getIntOr("StockLevel", 0), 0, STOCK_LIMITS.length - 1);
        input.read("Filter", ItemResource.OPTIONAL_CODEC).ifPresent(sample -> filter.set(0, sample, sample.isEmpty() ? 0 : 1));
        var item = input.read("CargoItem", ItemResource.OPTIONAL_CODEC).orElse(ItemResource.EMPTY);
        var fluid = input.read("CargoFluid", FluidResource.OPTIONAL_CODEC).orElse(FluidResource.EMPTY);
        cargo = cargo(item, fluid, input.getIntOr("CargoAmount", 0), input.getBooleanOr("Inbound", false));
    }

    @Override protected void collectImplicitComponents(DataComponentMap.Builder components) {
        super.collectImplicitComponents(components);
        if (!cargo.isEmpty()) components.set(DataComponents.CUSTOM_DATA, CustomData.of(cargoTag()));
    }

    @Override protected void applyImplicitComponents(DataComponentGetter components) {
        super.applyImplicitComponents(components);
        var data = components.get(DataComponents.CUSTOM_DATA);
        if (data != null) loadCargo(data.copyTag());
    }

    private CompoundTag cargoTag() {
        CompoundTag tag = new CompoundTag();
        if (cargo.isEmpty() || level == null) return tag;
        var ops = RegistryOps.create(NbtOps.INSTANCE, level.registryAccess());
        tag.putInt("IuceTransit", cargo.amount());
        tag.putBoolean("Inbound", cargo.incoming());
        if (!cargo.item().isEmpty()) tag.store("Item", ItemResource.CODEC, ops, cargo.item());
        if (!cargo.fluid().isEmpty()) tag.store("Fluid", FluidResource.CODEC, ops, cargo.fluid());
        return tag;
    }

    private void loadCargo(CompoundTag tag) {
        if (level == null) return;
        var ops = RegistryOps.create(NbtOps.INSTANCE, level.registryAccess());
        var item = tag.read("Item", ItemResource.CODEC, ops).orElse(ItemResource.EMPTY);
        var fluid = tag.read("Fluid", FluidResource.CODEC, ops).orElse(FluidResource.EMPTY);
        cargo = cargo(item, fluid, tag.getIntOr("IuceTransit", 0), tag.getBooleanOr("Inbound", false));
    }

    private static Cargo cargo(ItemResource item, FluidResource fluid, int amount, boolean incoming) {
        return new Cargo(item, item.isEmpty() ? fluid : FluidResource.EMPTY,
            Math.clamp(amount, 0, item.isEmpty() ? 256_000 : 64), incoming);
    }
}
