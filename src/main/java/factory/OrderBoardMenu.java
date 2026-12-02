package factory;

import block.ModBlocks;
import blockentity.OrderBoardBlockEntity;
import init.ModMenus;
import net.minecraft.network.RegistryFriendlyByteBuf;
import net.minecraft.world.entity.player.Inventory;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.inventory.AbstractContainerMenu;
import net.minecraft.world.inventory.ContainerData;
import net.minecraft.world.inventory.ContainerLevelAccess;
import net.minecraft.world.inventory.Slot;
import net.minecraft.world.item.ItemStack;
import net.neoforged.neoforge.transfer.item.ResourceHandlerSlot;

public final class OrderBoardMenu extends AbstractContainerMenu {
    public static final int INVENTORY_Y = 108;
    private final OrderBoardBlockEntity board;
    private final ContainerLevelAccess access;
    private final int[] data = new int[4];

    public OrderBoardMenu(int id, Inventory player, RegistryFriendlyByteBuf buffer) {
        this(id, player, (OrderBoardBlockEntity) player.player.level().getBlockEntity(buffer.readBlockPos()));
    }

    public OrderBoardMenu(int id, Inventory player, OrderBoardBlockEntity board) {
        super(ModMenus.ORDER_BOARD.get(), id);
        this.board = board;
        this.access = ContainerLevelAccess.create(player.player.level(), board.getBlockPos());
        var handler = board.inventory();
        addSlot(new ResourceHandlerSlot(handler, handler::set, 0, 20, 65) {
            @Override public boolean mayPlace(ItemStack stack) { return status() == 1 && order().accepts(stack); }
        });
        addSlot(new ResourceHandlerSlot(handler, handler::set, 1, 160, 65) {
            @Override public boolean mayPlace(ItemStack stack) { return false; }
        });
        for (int y = 0; y < 3; y++) for (int x = 0; x < 9; x++) {
            addSlot(new Slot(player, 9 + y * 9 + x, 18 + x * 18, INVENTORY_Y + y * 18));
        }
        for (int x = 0; x < 9; x++) addSlot(new Slot(player, x, 18 + x * 18, INVENTORY_Y + 58));
        addDataSlots(new ContainerData() {
            @Override public int get(int index) {
                return switch (index) {
                    case 0 -> board.orderIndex();
                    case 1 -> board.status();
                    case 2 -> board.points() & 0xffff;
                    case 3 -> board.points() >>> 16;
                    default -> 0;
                };
            }
            @Override public void set(int index, int value) { data[index] = value; }
            @Override public int getCount() { return data.length; }
        });
    }

    public int status() { return board.getLevel().isClientSide() ? data[1] : board.status(); }
    public FactoryOrder order() { return FactoryOrder.DAILY.get(board.getLevel().isClientSide() ? data[0] : board.orderIndex()); }
    public int points() { return (data[2] & 0xffff) | (data[3] << 16); }

    public boolean ready() {
        var order = order();
        var input = getSlot(0).getItem();
        var output = getSlot(1).getItem();
        return status() == 1 && order.accepts(input) && input.getCount() >= order.cases()
            && (output.isEmpty() || output.getCount() + order.scrap() <= output.getMaxStackSize());
    }

    @Override public boolean clickMenuButton(Player player, int button) {
        return button == 0 && stillValid(player) && board.deliver(player);
    }

    @Override public boolean stillValid(Player player) {
        return stillValid(access, player, ModBlocks.ORDER_BOARD.get()) && (player.level().isClientSide() || board.isOwner(player));
    }

    @Override public ItemStack quickMoveStack(Player player, int index) {
        var slot = getSlot(index);
        if (!slot.hasItem()) return ItemStack.EMPTY;
        var stack = slot.getItem();
        var previous = stack.copy();
        if (!(index < 2 ? moveItemStackTo(stack, 2, slots.size(), true) : moveItemStackTo(stack, 0, 1, false))) {
            return ItemStack.EMPTY;
        }
        if (stack.isEmpty()) slot.setByPlayer(ItemStack.EMPTY); else slot.setChanged();
        return previous;
    }
}
