package blockentity;

import factory.FactoryData;
import factory.FactoryOrder;
import factory.OrderBoardMenu;
import item.ModItems;
import net.minecraft.core.BlockPos;
import net.minecraft.core.UUIDUtil;
import net.minecraft.network.chat.Component;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.world.Containers;
import net.minecraft.world.MenuProvider;
import net.minecraft.world.entity.player.Inventory;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.block.entity.BlockEntity;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.level.storage.ValueInput;
import net.minecraft.world.level.storage.ValueOutput;
import net.neoforged.neoforge.transfer.ResourceHandler;
import net.neoforged.neoforge.transfer.item.ItemResource;
import net.neoforged.neoforge.transfer.item.ItemStacksResourceHandler;
import net.neoforged.neoforge.transfer.transaction.Transaction;
import net.neoforged.neoforge.transfer.transaction.TransactionContext;

import java.util.UUID;

public final class OrderBoardBlockEntity extends BlockEntity implements MenuProvider {
    private UUID owner = FactoryHubBlockEntity.NO_OWNER;
    private final ItemStacksResourceHandler inventory = new ItemStacksResourceHandler(2) {
        @Override protected void onContentsChanged(int index, ItemStack previous) { setChanged(); }
    };
    private final ResourceHandler<ItemResource> automation = new ResourceHandler<>() {
        @Override public int size() { return inventory.size(); }
        @Override public ItemResource getResource(int index) { return inventory.getResource(index); }
        @Override public long getAmountAsLong(int index) { return inventory.getAmountAsLong(index); }
        @Override public long getCapacityAsLong(int index, ItemResource resource) {
            return inventory.getCapacityAsLong(index, resource);
        }
        @Override public boolean isValid(int index, ItemResource resource) {
            return index == 0 && accepts(resource.toStack());
        }
        @Override public int insert(int index, ItemResource resource, int count, TransactionContext transaction) {
            return isValid(index, resource) ? inventory.insert(index, resource, count, transaction) : 0;
        }
        @Override public int extract(int index, ItemResource resource, int count, TransactionContext transaction) {
            return index == 1 ? inventory.extract(index, resource, count, transaction) : 0;
        }
    };

    public OrderBoardBlockEntity(BlockPos pos, BlockState state) { super(ModBlockEntities.ORDER_BOARD.get(), pos, state); }

    public void setOwner(UUID owner) {
        this.owner = owner;
        setChanged();
    }

    public boolean isOwner(Player player) { return owner.equals(player.getUUID()); }
    public ItemStacksResourceHandler inventory() { return inventory; }
    public ResourceHandler<ItemResource> automation() { return automation; }

    private long day() {
        return level instanceof ServerLevel server ? Math.floorDiv(server.getOverworldClockTime(), 24000) : 0;
    }

    public int orderIndex() {
        int options = level instanceof ServerLevel server && FactoryData.get(server).stars(owner) >= 3
            ? FactoryOrder.DAILY.size() : FactoryOrder.EARLY_ORDERS;
        return Math.floorMod(day(), options);
    }
    public int points() { return level instanceof ServerLevel server ? FactoryData.get(server).points(owner) : 0; }
    public int status() {
        if (!(level instanceof ServerLevel server) || owner.equals(FactoryHubBlockEntity.NO_OWNER)) return 0;
        var data = FactoryData.get(server);
        if (data.stars(owner) <= 0) return 0;
        if (!data.orderAvailable(owner, day())) return 2;
        var order = FactoryOrder.DAILY.get(orderIndex());
        if (order.scrap() > 0 && inventory.getAmountAsInt(1) + order.scrap() > ModItems.WASTE_PACKAGING.get().getDefaultMaxStackSize()) return 3;
        return 1;
    }

    public boolean accepts(ItemStack stack) {
        return status() == 1 && FactoryOrder.DAILY.get(orderIndex()).accepts(stack);
    }

    public boolean deliver(Player player) {
        if (!(level instanceof ServerLevel server) || !isOwner(player) || status() != 1) return false;
        var order = FactoryOrder.DAILY.get(orderIndex());
        var resource = inventory.getResource(0);
        if (!order.accepts(resource.toStack()) || inventory.getAmountAsInt(0) < order.cases()) return false;
        try (var transaction = Transaction.openRoot()) {
            if (order.scrap() > 0
                && inventory.insert(1, ItemResource.of(ModItems.WASTE_PACKAGING.get()), order.scrap(), transaction) != order.scrap()) return false;
            if (inventory.extract(0, resource, order.cases(), transaction) != order.cases()) return false;
            transaction.commit();
        }
        FactoryData.get(server).completeOrder(owner, day(), order.points());
        return true;
    }

    @Override public Component getDisplayName() { return getBlockState().getBlock().getName(); }
    @Override public OrderBoardMenu createMenu(int id, Inventory playerInventory, Player player) {
        return new OrderBoardMenu(id, playerInventory, this);
    }

    @Override
    public void preRemoveSideEffects(BlockPos pos, BlockState state) {
        super.preRemoveSideEffects(pos, state);
        for (int slot = 0; slot < inventory.size(); slot++) {
            int count = inventory.getAmountAsInt(slot);
            if (count > 0 && level != null) Containers.dropItemStack(level, pos.getX(), pos.getY(), pos.getZ(), inventory.getResource(slot).toStack(count));
        }
    }

    @Override protected void saveAdditional(ValueOutput output) {
        super.saveAdditional(output);
        output.store("Owner", UUIDUtil.STRING_CODEC, owner);
        inventory.serialize(output);
    }

    @Override protected void loadAdditional(ValueInput input) {
        super.loadAdditional(input);
        owner = input.read("Owner", UUIDUtil.STRING_CODEC).orElse(FactoryHubBlockEntity.NO_OWNER);
        inventory.deserialize(input);
    }
}
