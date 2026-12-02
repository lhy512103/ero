package item;

import block.CrateMenu;
import net.minecraft.core.component.DataComponents;
import net.minecraft.network.chat.Component;
import net.minecraft.world.InteractionResult;
import net.minecraft.world.item.BlockItem;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.component.ItemContainerContents;
import net.minecraft.world.item.context.UseOnContext;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.Blocks;
import net.minecraft.world.level.block.ChestBlock;
import net.minecraft.world.level.block.entity.RandomizableContainerBlockEntity;
import net.minecraft.world.level.block.state.properties.ChestType;

import java.util.ArrayList;

/** A portable crate that also packs the contents of one chest or barrel in one interaction. */
public final class PackingCrateItem extends BlockItem {
    public PackingCrateItem(Block block, Properties properties) { super(block, properties); }

    @Override
    public boolean canFitInsideContainerItems() { return false; }

    @Override
    public InteractionResult useOn(UseOnContext context) {
        var player = context.getPlayer();
        var level = context.getLevel();
        var pos = context.getClickedPos();
        var state = level.getBlockState(pos);
        boolean chest = state.getBlock() instanceof ChestBlock;
        if (player == null || !player.isShiftKeyDown() || (!state.is(Blocks.BARREL) && !chest)) return super.useOn(context);

        var crate = context.getItemInHand();
        if (!crate.getOrDefault(DataComponents.CONTAINER, ItemContainerContents.EMPTY).equals(ItemContainerContents.EMPTY)) {
            return super.useOn(context);
        }
        if (chest && state.getValue(ChestBlock.TYPE) != ChestType.SINGLE) return InteractionResult.FAIL;
        if (level.isClientSide()) return InteractionResult.SUCCESS;
        if (player.isSpectator() || !level.mayInteract(player, pos)
            || !(level.getBlockEntity(pos) instanceof RandomizableContainerBlockEntity container)
            || container.getContainerSize() != CrateMenu.CRATE_SLOTS || !container.canOpen(player)) return InteractionResult.FAIL;

        container.unpackLootTable(player);
        var contents = new ArrayList<ItemStack>(CrateMenu.CRATE_SLOTS);
        for (int index = 0; index < container.getContainerSize(); index++) {
            var stack = container.getItem(index);
            if (stack.getItem() instanceof PackingCrateItem) return InteractionResult.FAIL;
            contents.add(stack.copy());
        }
        var packed = ItemContainerContents.fromItems(contents);
        if (packed.equals(ItemContainerContents.EMPTY)) return InteractionResult.FAIL;
        container.clearContent();
        container.setChanged();
        crate.set(DataComponents.CONTAINER, packed);
        player.sendOverlayMessage(Component.translatable("message.iuce.packing_crate.packed"));
        return InteractionResult.SUCCESS;
    }
}
