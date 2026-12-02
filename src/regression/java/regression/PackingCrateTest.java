package regression;

import block.ModBlockItems;
import blockentity.CrateBlockEntity;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.core.component.DataComponents;
import net.minecraft.gametest.framework.GameTestHelper;
import net.minecraft.world.InteractionHand;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.Items;
import net.minecraft.world.item.context.UseOnContext;
import net.minecraft.world.level.GameType;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.Blocks;
import net.minecraft.world.level.block.ChestBlock;
import net.minecraft.world.level.block.entity.BarrelBlockEntity;
import net.minecraft.world.level.block.state.properties.ChestType;
import net.minecraft.world.phys.BlockHitResult;
import net.minecraft.world.phys.Vec3;

final class PackingCrateTest {
    static void run(GameTestHelper helper) {
        var source = new BlockPos(1, 2, 1);
        var ground = new BlockPos(2, 1, 1);
        var player = helper.makeMockPlayer(GameType.SURVIVAL);
        var crate = new ItemStack(ModBlockItems.PACKING_CRATE.get());
        player.setItemInHand(InteractionHand.MAIN_HAND, crate);
        player.setShiftKeyDown(true);

        helper.setBlock(source, Blocks.CHEST.defaultBlockState().setValue(ChestBlock.TYPE, ChestType.LEFT));
        helper.assertFalse(crate.useOn(hit(helper, player, source)).consumesAction(), "Double chests must not be packed");
        helper.setBlock(source, Blocks.BARREL);
        var barrel = helper.getBlockEntity(source, BarrelBlockEntity.class);
        var named = new ItemStack(Items.IRON_INGOT, 37);
        named.set(DataComponents.CUSTOM_NAME, net.minecraft.network.chat.Component.literal("Warehouse 4"));
        barrel.setItem(5, named);
        barrel.setItem(26, crate.copy());
        helper.assertFalse(crate.useOn(hit(helper, player, source)).consumesAction(), "Packing crates must not nest");
        helper.assertTrue(ItemStack.matches(named, barrel.getItem(5)), "Rejected packing must leave the stock intact");
        barrel.removeItemNoUpdate(26);
        helper.assertTrue(crate.useOn(hit(helper, player, source)).consumesAction() && barrel.isEmpty(), "Packing must empty the source");

        player.setShiftKeyDown(false);
        helper.setBlock(ground, Blocks.STONE);
        helper.assertTrue(crate.useOn(hit(helper, player, ground)).consumesAction(), "The charged crate must be placeable");
        var packed = helper.getBlockEntity(ground.above(), CrateBlockEntity.class);
        helper.assertTrue(packed.getItem(0).isEmpty() && ItemStack.matches(named, packed.getItem(5)), "Restore exact slots and components");
        var drops = Block.getDrops(packed.getBlockState(), helper.getLevel(), packed.getBlockPos(), packed);
        helper.assertTrue(drops.size() == 1 && drops.getFirst().is(ModBlockItems.PACKING_CRATE.get())
            && ItemStack.matches(named, drops.getFirst().get(DataComponents.CONTAINER).getStackInSlot(5)),
            "Mining must drop one crate with the items still packed");
        helper.succeed();
    }

    private static UseOnContext hit(GameTestHelper helper, net.minecraft.world.entity.player.Player player, BlockPos pos) {
        var absolute = helper.absolutePos(pos);
        return new UseOnContext(player, InteractionHand.MAIN_HAND,
            new BlockHitResult(Vec3.atCenterOf(absolute), Direction.UP, absolute, false));
    }
}
