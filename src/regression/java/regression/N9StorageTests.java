package regression;

import block.ModBlocks;
import block.PlantControllerBlock;
import blockentity.PlantControllerBlockEntity;
import logistics.BulkStorage;
import multiblock.PlantStructure;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.gametest.framework.GameTestHelper;
import net.minecraft.world.item.Items;
import net.minecraft.world.level.block.Blocks;
import net.minecraft.world.level.material.Fluids;
import net.minecraft.world.level.storage.TagValueInput;
import net.minecraft.util.ProblemReporter;
import net.neoforged.neoforge.capabilities.Capabilities;
import net.neoforged.neoforge.transfer.fluid.FluidResource;
import net.neoforged.neoforge.transfer.item.ItemResource;
import net.neoforged.neoforge.transfer.transaction.Transaction;

import java.util.Map;
import java.util.function.Consumer;

final class N9StorageTests {
    static void register(Map<String, Consumer<GameTestHelper>> tests) {
        for (int height : new int[]{17, 33, 49, 65}) tests.put("n9_silo_" + height, h -> silo(h, height));
        tests.put("n9_tank_farm", N9StorageTests::tankFarm);
    }

    private static void silo(GameTestHelper helper, int height) {
        var pos = new BlockPos(11, 26, 1);
        var controller = assemble(helper, pos, ModBlocks.SILO_TOWER.get(), height);
        var level = helper.getLevel();
        var handler = level.getCapability(Capabilities.Item.BLOCK, controller.getBlockPos(), Direction.NORTH);
        long capacity = (height == 17 ? 16_000_000L : height == 33 ? 20_000_000L : height == 49 ? 24_000_000L : 32_000_000L) * 64;
        var iron = ItemResource.of(Items.IRON_INGOT);
        int amount = (int) capacity - 64;
        helper.assertTrue(handler != null && handler.getCapacityAsLong(0, iron) == capacity, "Formed silo must expose its full tier capacity");
        try (var tx = Transaction.openRoot()) {
            helper.assertTrue(handler.insert(iron, amount, tx) == amount
                && handler.insert(ItemResource.of(Items.GOLD_INGOT), 1, tx) == 0, "Bulk item storage must keep just one resource");
            tx.commit();
        }
        checkSaved(helper, controller);
        if (height == 65 && net.neoforged.fml.ModList.get().isLoaded("ae2")) {
            MeCouplerTest.checkBulkStorage(helper, controller, amount);
        }
        var part = PlantStructure.cells(controller.getBlockPos(), Direction.NORTH, controller.getBlockState()).getFirst().pos();
        level.setBlockAndUpdate(part, Blocks.AIR.defaultBlockState());
        controller.markStructureDirty();
        for (int tick = 0; tick < 12 && controller.isFormed(); tick++) controller.tick();
        helper.assertTrue(!controller.isFormed() && controller.externalItems() != handler
            && controller.bulkStorage().silo().getAmount() == amount, "Dismantling the shell must lock access and retain the stock");
        helper.succeed();
    }

    private static void tankFarm(GameTestHelper helper) {
        var controller = assemble(helper, new BlockPos(11, 26, 1), ModBlocks.TANK_FARM.get(), 19);
        var handler = helper.getLevel().getCapability(Capabilities.Fluid.BLOCK, controller.getBlockPos(), Direction.NORTH);
        helper.assertTrue(handler != null && handler.size() == 4, "The controller must expose four independent vessel banks");
        var water = FluidResource.of(Fluids.WATER);
        var nitrogen = FluidResource.of(net.minecraft.core.registries.BuiltInRegistries.FLUID.getValue(
            net.minecraft.resources.Identifier.parse("iuce:nitrogen")));
        helper.assertFalse(nitrogen.isEmpty(), "Nitrogen must be available for the sphere test");
        try (var tx = Transaction.openRoot()) {
            helper.assertTrue(handler.insert(water, BulkStorage.TANK_CAPACITY, tx) == BulkStorage.TANK_CAPACITY
                && handler.insert(nitrogen, 10_000_000, tx) == 10_000_000, "Must accept industrial quantities of liquids and gases");
            tx.commit();
        }
        helper.assertTrue(handler.getResource(0).equals(nitrogen) && handler.getResource(2).equals(water),
            "Gas must use a sphere and liquid must use a vertical vessel");
        try (var tx = Transaction.openRoot()) {
            helper.assertTrue(handler.extract(2, water, 1_024_000, tx) == 1_024_000, "Fluid access must support tier III transport");
            tx.commit();
        }
        checkSaved(helper, controller);
        helper.succeed();
    }

    private static PlantControllerBlockEntity assemble(GameTestHelper helper, BlockPos pos, PlantControllerBlock block, int length) {
        var state = block.defaultBlockState().setValue(PlantControllerBlock.LEGACY, false)
            .setValue(PlantControllerBlock.LENGTH, length);
        helper.setBlock(pos, state);
        var controller = helper.getBlockEntity(pos, PlantControllerBlockEntity.class);
        controller.assembleCreative();
        helper.assertTrue(controller.isFormed(), controller.describe().getString());
        helper.assertTrue(PlantStructure.renderModel(state) == null, "Every vessel surface stays on its placed structure block");
        return controller;
    }

    private static void checkSaved(GameTestHelper helper, PlantControllerBlockEntity original) {
        var registries = helper.getLevel().registryAccess();
        var copy = new PlantControllerBlockEntity(original.getBlockPos(), original.getBlockState());
        copy.loadWithComponents(TagValueInput.create(ProblemReporter.DISCARDING, registries, original.saveWithoutMetadata(registries)));
        var stock = original.bulkStorage().contents();
        helper.assertTrue(stock.equals(copy.bulkStorage().contents()), "Bulk stock must round-trip through a saved block entity");
        var carried = new net.minecraft.world.item.ItemStack(original.getBlockState().getBlock());
        carried.applyComponents(original.collectComponents());
        helper.assertTrue(stock.equals(carried.get(BulkStorage.COMPONENT.get())), "The controller can carry its bulk stock after dismantling");
    }
}
