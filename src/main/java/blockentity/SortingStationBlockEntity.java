package blockentity;

import block.MachineBlock;
import logistics.SortingStationMenu;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.core.registries.Registries;
import net.minecraft.network.chat.Component;
import net.minecraft.resources.Identifier;
import net.minecraft.tags.TagKey;
import net.minecraft.world.MenuProvider;
import net.minecraft.world.entity.player.Inventory;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.level.storage.ValueInput;
import net.minecraft.world.level.storage.ValueOutput;
import net.neoforged.neoforge.transfer.ResourceHandler;
import net.neoforged.neoforge.transfer.item.ItemResource;
import net.neoforged.neoforge.transfer.item.ItemStacksResourceHandler;
import net.neoforged.neoforge.transfer.transaction.Transaction;

public final class SortingStationBlockEntity extends MachineBlockEntity implements MenuProvider {
    public static final int RULES = 5, INPUT = 5, LEFT = 6, RIGHT = 10, SIZE = 14;
    private static final int[] IN = {INPUT}, NO_SLOTS = {}, OUT = range(LEFT, SIZE);
    private static final int[] LEFT_OUT = range(LEFT, RIGHT), RIGHT_OUT = range(RIGHT, SIZE);
    private static final TagKey<Item> CHEMICAL = TagKey.create(Registries.ITEM, Identifier.parse("iuce:recycling/chemical"));

    private final ItemStacksResourceHandler items = new ItemStacksResourceHandler(SIZE) {
        @Override protected int getCapacity(int slot, ItemResource resource) {
            return slot < RULES ? 1 : super.getCapacity(slot, resource);
        }
        @Override protected void onContentsChanged(int index, ItemStack previousContents) { setChanged(); }
    };
    private int rules;

    public SortingStationBlockEntity(BlockPos pos, BlockState state) {
        super(ModBlockEntities.SORTING_STATION.get(), pos, state);
    }

    @Override public String getMachineName() { return "sorting_station"; }
    @Override public ItemStacksResourceHandler getItemHandler() { return items; }
    @Override public int[] getInputSlots() { return IN; }
    @Override public int[] getOutputSlots() { return OUT; }
    @Override public Component getDisplayName() { return getBlockState().getBlock().getName(); }
    @Override public SortingStationMenu createMenu(int id, Inventory inventory, Player player) {
        return new SortingStationMenu(id, inventory, this);
    }

    public int rules() { return rules; }

    public void toggle(int index) {
        rules ^= 1 << index;
        setChanged();
    }

    @Override
    public ResourceHandler<ItemResource> getAutomationItemHandler(Direction side) {
        Direction front = getBlockState().getValue(MachineBlock.FACING);
        if (side == front.getCounterClockWise()) return new AutomationItemHandler(this, items, NO_SLOTS, LEFT_OUT, side);
        if (side == front.getClockWise()) return new AutomationItemHandler(this, items, NO_SLOTS, RIGHT_OUT, side);
        return new AutomationItemHandler(this, items, IN, side == null ? OUT : NO_SLOTS, side);
    }

    private int firstOutput(ItemResource res) {
        for (int rule = 0; rule < RULES; rule++) {
            if (items.getResource(rule).is(res.getItem())) return (rules & 1 << rule) == 0 ? LEFT : RIGHT;
        }
        return res.getItem().builtInRegistryHolder().is(CHEMICAL) ? RIGHT : LEFT;
    }

    @Override
    public void tick() {
        super.tick();
        ItemResource res = items.getResource(INPUT);
        int count = items.getAmountAsInt(INPUT);
        if (count <= 0) return;
        int first = firstOutput(res), pending = count;
        try (var tx = Transaction.openRoot()) {
            for (int slot = first; slot < first + 4 && pending > 0; slot++) {
                pending -= items.insert(slot, res, pending, tx);
            }
            int inserted = count - pending;
            if (inserted > 0 && items.extract(INPUT, res, inserted, tx) == inserted) tx.commit();
        }
    }

    @Override protected void saveAdditional(ValueOutput output) {
        super.saveAdditional(output);
        items.serialize(output);
        output.putInt("Routes", rules);
    }

    @Override public void loadAdditional(ValueInput input) {
        super.loadAdditional(input);
        items.deserialize(input);
        rules = input.getIntOr("Routes", 0) & ((1 << RULES) - 1);
    }
}
