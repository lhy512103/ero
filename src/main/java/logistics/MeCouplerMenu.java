package logistics;

import blockentity.MeCouplerBlockEntity;
import init.ModMenus;
import net.minecraft.core.BlockPos;
import net.minecraft.network.RegistryFriendlyByteBuf;
import net.minecraft.world.entity.player.Inventory;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.inventory.AbstractContainerMenu;
import net.minecraft.world.inventory.ContainerLevelAccess;
import net.minecraft.world.inventory.DataSlot;
import net.minecraft.world.item.ItemStack;
import net.neoforged.neoforge.transfer.item.ItemStacksResourceHandler;
import net.neoforged.neoforge.transfer.item.ResourceHandlerSlot;

public final class MeCouplerMenu extends AbstractContainerMenu {
    public static final int WIDTH = 176, HEIGHT = 162, INVENTORY_Y = 80, SAMPLE_X = 30, SAMPLE_Y = 44;
    private final MeCouplerBlockEntity coupler;
    private final DataSlot target = DataSlot.standalone(), state = DataSlot.standalone();
    private final DataSlot stock = DataSlot.standalone();

    public MeCouplerMenu(int id, Inventory inventory, RegistryFriendlyByteBuf buf) {
        this(id, inventory, null, buf.readBlockPos());
    }

    public MeCouplerMenu(int id, Inventory inventory, MeCouplerBlockEntity coupler) {
        this(id, inventory, coupler, coupler.getBlockPos());
    }

    private MeCouplerMenu(int id, Inventory inventory, MeCouplerBlockEntity coupler, BlockPos pos) {
        super(ModMenus.ME_COUPLER.get(), id);
        this.coupler = coupler;
        var filter = coupler == null ? new ItemStacksResourceHandler(1) : coupler.filter();
        addSlot(new ResourceHandlerSlot(filter, filter::set, 0, SAMPLE_X, SAMPLE_Y));
        addStandardInventorySlots(inventory, 8, INVENTORY_Y);
        addDataSlot(state);
        addDataSlot(target);
        addDataSlot(stock);
        update();
    }

    private void update() {
        if (coupler == null) return;
        target.set(coupler.targetKind().ordinal());
        stock.set(coupler.stockLevel());
        var connection = coupler.connection();
        state.set(connection == null ? 0 : !connection.online() ? 1 : coupler.cargo().isEmpty() ? 2 : 3);
    }

    @Override public void broadcastChanges() {
        update();
        super.broadcastChanges();
    }

    public int linkState() { return state.get(); }
    public MeCouplerBlockEntity.Target target() { return MeCouplerBlockEntity.Target.values()[target.get()]; }
    public int stockLimit() { return MeCouplerBlockEntity.stockLimit(stock.get()); }

    @Override public boolean clickMenuButton(Player player, int button) {
        if (coupler == null || coupler.connection() == null || !stillValid(player)
            || coupler.targetKind() != MeCouplerBlockEntity.Target.STOCK || button < 0 || button > 1) return false;
        coupler.stepStockLevel(button == 0 ? -1 : 1);
        return true;
    }

    @Override public boolean stillValid(Player player) {
        if (coupler == null) return true;
        return !coupler.isRemoved() && stillValid(ContainerLevelAccess.create(coupler.getLevel(), coupler.getBlockPos()),
            player, block.ModBlocks.ME_COUPLER.get());
    }

    @Override public ItemStack quickMoveStack(Player player, int index) {
        var slot = slots.get(index);
        if (!slot.hasItem()) return ItemStack.EMPTY;
        var stack = slot.getItem();
        var original = stack.copy();
        if (!(index == 0 ? moveItemStackTo(stack, 1, slots.size(), true) : moveItemStackTo(stack, 0, 1, false))) return ItemStack.EMPTY;
        slot.setByPlayer(stack.isEmpty() ? ItemStack.EMPTY : stack);
        return original;
    }
}
