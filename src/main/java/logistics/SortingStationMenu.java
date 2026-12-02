package logistics;

import block.ModBlocks;
import blockentity.SortingStationBlockEntity;
import init.ModMenus;
import net.minecraft.network.RegistryFriendlyByteBuf;
import net.minecraft.world.entity.player.Inventory;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.inventory.AbstractContainerMenu;
import net.minecraft.world.inventory.ContainerLevelAccess;
import net.minecraft.world.inventory.DataSlot;
import net.minecraft.world.item.ItemStack;
import net.neoforged.neoforge.transfer.item.ResourceHandlerSlot;

public final class SortingStationMenu extends AbstractContainerMenu {
    public static final int INVENTORY_Y = 148;
    private final SortingStationBlockEntity station;
    private final ContainerLevelAccess access;
    private final DataSlot routes = DataSlot.standalone();

    public SortingStationMenu(int id, Inventory player, RegistryFriendlyByteBuf data) {
        this(id, player, (SortingStationBlockEntity) player.player.level().getBlockEntity(data.readBlockPos()));
    }

    public SortingStationMenu(int id, Inventory player, SortingStationBlockEntity station) {
        super(ModMenus.SORTING_STATION.get(), id);
        this.station = station;
        access = ContainerLevelAccess.create(player.player.level(), station.getBlockPos());
        var items = station.getItemHandler();
        for (int slot = 0; slot < SortingStationBlockEntity.RULES; slot++) {
            addSlot(new ResourceHandlerSlot(items, items::set, slot, 11, 24 + slot * 18));
        }
        addSlot(new ResourceHandlerSlot(items, items::set, SortingStationBlockEntity.INPUT, 11, 120));
        for (int group = 0; group < 2; group++) {
            for (int slot = 0; slot < 4; slot++) {
                addSlot(new ResourceHandlerSlot(items, items::set, SortingStationBlockEntity.LEFT + group * 4 + slot,
                    129 + slot % 2 * 18, 26 + group * 49 + slot / 2 * 18) {
                    @Override public boolean mayPlace(ItemStack stack) { return false; }
                });
            }
        }
        addStandardInventorySlots(player, 8, INVENTORY_Y);
        addDataSlot(routes);
        routes.set(station.rules());
    }

    public boolean right(int row) { return (routes.get() & 1 << row) != 0; }

    @Override public void broadcastChanges() {
        routes.set(station.rules());
        super.broadcastChanges();
    }

    @Override public boolean clickMenuButton(Player player, int button) {
        if (!stillValid(player) || button < 0 || button >= SortingStationBlockEntity.RULES) return false;
        station.toggle(button);
        return true;
    }

    @Override public boolean stillValid(Player player) {
        return stillValid(access, player, ModBlocks.SORTING_STATION.get());
    }

    @Override public ItemStack quickMoveStack(Player player, int index) {
        var slot = slots.get(index);
        var stack = slot.getItem();
        if (stack.isEmpty()) return ItemStack.EMPTY;
        var result = stack.copy();
        boolean moved = index < SortingStationBlockEntity.SIZE
            ? moveItemStackTo(stack, SortingStationBlockEntity.SIZE, slots.size(), true)
            : moveItemStackTo(stack, SortingStationBlockEntity.INPUT, SortingStationBlockEntity.INPUT + 1, false);
        if (!moved) return ItemStack.EMPTY;
        if (stack.isEmpty()) slot.setByPlayer(ItemStack.EMPTY);
        else slot.setChanged();
        return result;
    }
}
