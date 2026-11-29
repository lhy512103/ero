package regression;

import appeng.api.AECapabilities;
import appeng.api.config.Actionable;
import appeng.api.networking.GridHelper;
import appeng.api.networking.security.IActionSource;
import appeng.api.stacks.AEFluidKey;
import appeng.api.stacks.AEItemKey;
import appeng.api.stacks.AEKey;
import appeng.api.stacks.KeyCounter;
import appeng.api.storage.MEStorage;
import appeng.blockentity.storage.DriveBlockEntity;
import block.MeCouplerBlock;
import block.ModBlocks;
import blockentity.FactoryHubBlockEntity;
import blockentity.HatchBlockEntity;
import blockentity.MeCouplerBlockEntity;
import blockentity.OrderBoardBlockEntity;
import blockentity.PlantControllerBlockEntity;
import blockentity.PlantTankEntity;
import factory.FactoryData;
import factory.FactoryOrder;
import factory.FactoryRating;
import item.ModItems;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.core.component.DataComponents;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.gametest.framework.GameTestHelper;
import net.minecraft.resources.Identifier;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.Items;
import net.minecraft.world.item.component.CustomData;
import net.minecraft.world.level.GameType;
import net.minecraft.world.level.material.Fluids;
import net.neoforged.neoforge.transfer.item.ItemResource;

final class MeCouplerTest {
    private static final BlockPos COUPLER = new BlockPos(3, 2, 2), TARGET = COUPLER.east();

    static void run(GameTestHelper helper) {
        helper.setBlock(COUPLER, ModBlocks.ME_COUPLER.get().defaultBlockState().setValue(MeCouplerBlock.FACING, Direction.EAST));
        var coupler = helper.getBlockEntity(COUPLER, MeCouplerBlockEntity.class);
        network(helper, coupler);
    }

    static void checkBulkStorage(GameTestHelper helper, PlantControllerBlockEntity controller, long amount) {
        var inventory = helper.getLevel().getCapability(AECapabilities.ME_STORAGE, controller.getBlockPos(), Direction.NORTH);
        helper.assertTrue(inventory != null, "A formed silo exposes the AE2 Storage Bus capability");
        var key = AEItemKey.of(Items.IRON_INGOT);
        var counts = new KeyCounter();
        inventory.getAvailableStacks(counts);
        helper.assertTrue(counts.get(key) == amount, "ME sees the exact count without stack rounding");
        helper.assertTrue(inventory.extract(key, Long.MAX_VALUE, Actionable.SIMULATE, IActionSource.empty()) == amount
            && controller.bulkStorage().silo().getAmount() == amount, "ME can simulate extracting the full silo without changing it");
    }

    private static void network(GameTestHelper helper, MeCouplerBlockEntity coupler) {
        var controllerPos = COUPLER.west();
        var drivePos = controllerPos.west();
        helper.setBlock(controllerPos, BuiltInRegistries.BLOCK.getValue(Identifier.parse("ae2:controller")));
        helper.setBlock(controllerPos.below(), BuiltInRegistries.BLOCK.getValue(Identifier.parse("ae2:creative_energy_cell")));
        helper.setBlock(drivePos, BuiltInRegistries.BLOCK.getValue(Identifier.parse("ae2:drive")));
        var drive = helper.getBlockEntity(drivePos, DriveBlockEntity.class);
        drive.getInternalInventory().setItemDirect(0, cell("item_storage_cell_4k"));
        drive.getInternalInventory().setItemDirect(1, cell("fluid_storage_cell_4k"));
        helper.setBlock(TARGET, ModBlocks.ITEM_INPUT_HATCH.get());
        var iron = AEItemKey.of(Items.IRON_INGOT);
        var gold = AEItemKey.of(Items.GOLD_INGOT);
        var water = AEFluidKey.of(Fluids.WATER);
        var level = helper.getLevel();
        var owner = helper.makeMockPlayer(GameType.SURVIVAL);
        var product = FactoryRating.candidates(0).getFirst();
        helper.startSequence()
            .thenWaitUntil(() -> {
                var node = GridHelper.getExposedNode(level, coupler.getBlockPos(), Direction.WEST);
                String details = node == null ? "node missing" : "powered=" + node.isPowered() + ", channel=" + node.meetsChannelRequirements()
                    + ", sides=" + node.getConnectedSides() + ", network size=" + node.getGrid().size();
                helper.assertTrue(coupler.connection().online(), "ME cable node must receive power and a channel: " + details);
            })
            .thenExecute(() -> {
                helper.assertTrue(GridHelper.getExposedNode(level, coupler.getBlockPos(), Direction.EAST) == null,
                    "The coupling face never exposes an ME connection");
                seed(helper, coupler, iron, 37);
                coupler.filter().set(0, iron.toResource(), 1);
            })
            .thenWaitUntil(() -> helper.assertTrue(helper.getBlockEntity(TARGET, HatchBlockEntity.class).getInventory().getAmountAsInt(0) == 37,
                "An item input hatch must pull its sample from ME"))
            .thenExecute(() -> {
                helper.assertTrue(count(helper, coupler, iron) == 0, "Input transfer is conserved");
                helper.setBlock(TARGET, ModBlocks.ITEM_OUTPUT_HATCH.get());
                helper.getBlockEntity(TARGET, HatchBlockEntity.class).getInventory().set(0, gold.toResource(), 19);
            })
            .thenWaitUntil(() -> helper.assertTrue(count(helper, coupler, gold) == 19, "Item output must reach ME storage"))
            .thenExecute(() -> {
                helper.setBlock(TARGET, ModBlocks.FLUID_INPUT_HATCH.get());
                seed(helper, coupler, water, 12_345);
                coupler.filter().set(0, ItemResource.of(Items.WATER_BUCKET), 1);
            })
            .thenWaitUntil(() -> helper.assertTrue(helper.getBlockEntity(TARGET, PlantTankEntity.class).getTanks().getFirst().getAmount() == 12_345,
                "A filled water bucket selects ME water"))
            .thenExecute(() -> {
                helper.assertTrue(count(helper, coupler, water) == 0, "Fluid quantities are measured in mB");
                helper.setBlock(TARGET, ModBlocks.FLUID_OUTPUT_HATCH.get());
                helper.getBlockEntity(TARGET, PlantTankEntity.class).getTanks().getFirst().fill(Fluids.WATER, 4_321);
            })
            .thenWaitUntil(() -> helper.assertTrue(count(helper, coupler, water) == 4_321, "Fluid output must reach ME storage"))
            .thenExecute(() -> {
                helper.setBlock(TARGET, ModBlocks.FACTORY_HUB.get());
                var hub = helper.getBlockEntity(TARGET, FactoryHubBlockEntity.class);
                hub.setOwner(owner.getUUID(), "ME test");
                seed(helper, coupler, AEItemKey.of(product), 7);
            })
            .thenWaitUntil(() -> helper.assertTrue(helper.getBlockEntity(TARGET, FactoryHubBlockEntity.class).getStock(product) == 7,
                "Factory must count qualifying stock supplied directly by ME"))
            .thenExecute(() -> {
                helper.setBlock(TARGET, ModBlocks.ORDER_BOARD.get());
                var board = helper.getBlockEntity(TARGET, OrderBoardBlockEntity.class);
                board.setOwner(owner.getUUID());
                FactoryData.get(level).setStars(owner.getUUID(), 1);
                var order = FactoryOrder.DAILY.get(board.orderIndex());
                var sealed = new ItemStack(ModItems.PACKED_CASE.get());
                CustomData.update(DataComponents.CUSTOM_DATA, sealed, tag -> tag.putString("Product",
                    BuiltInRegistries.ITEM.getKey(order.product().get().asItem()).toString()));
                seed(helper, coupler, AEItemKey.of(sealed), order.cases() + 2);
            })
            .thenWaitUntil(() -> {
                var board = helper.getBlockEntity(TARGET, OrderBoardBlockEntity.class);
                helper.assertTrue(board.inventory().getAmountAsInt(0) == FactoryOrder.DAILY.get(board.orderIndex()).cases(),
                    "ME order intake must draw exactly the requested case count");
            })
            .thenExecute(() -> {
                var board = helper.getBlockEntity(TARGET, OrderBoardBlockEntity.class);
                helper.assertTrue(board.deliver(owner) && board.points() > 0, "Owner confirmation delivers the order using ME stock");
            }).thenSucceed();
    }

    private static ItemStack cell(String id) {
        return new ItemStack(BuiltInRegistries.ITEM.getValue(Identifier.fromNamespaceAndPath("ae2", id)));
    }

    private static MEStorage storage(GameTestHelper helper, MeCouplerBlockEntity coupler) {
        var host = helper.getLevel().getCapability(AECapabilities.IN_WORLD_GRID_NODE_HOST, coupler.getBlockPos(), null);
        return host.getGridNode(Direction.WEST).getGrid().getStorageService().getInventory();
    }

    private static void seed(GameTestHelper helper, MeCouplerBlockEntity coupler, AEKey key, long amount) {
        helper.assertTrue(storage(helper, coupler).insert(key, amount, Actionable.MODULATE, IActionSource.empty()) == amount,
            "AE test drive must store " + amount + " of " + key);
    }

    private static long count(GameTestHelper helper, MeCouplerBlockEntity coupler, AEKey key) {
        return storage(helper, coupler).extract(key, Long.MAX_VALUE, Actionable.SIMULATE, IActionSource.empty());
    }
}
