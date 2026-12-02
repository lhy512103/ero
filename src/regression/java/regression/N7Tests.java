package regression;

import block.ModBlocks;
import block.PlantControllerBlock;
import blockentity.EnergyHatchBlockEntity;
import blockentity.HatchBlockEntity;
import blockentity.PlantControllerBlockEntity;
import item.ModItems;
import multiblock.PlantStructure;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.gametest.framework.GameTestHelper;
import net.neoforged.neoforge.transfer.item.ItemResource;

import java.util.List;
import java.util.Map;
import java.util.function.Consumer;

final class N7Tests {
    private N7Tests() {}

    static void register(Map<String, Consumer<GameTestHelper>> tests) {
        tests.put("n7_blow_film_tiers", N7Tests::filmTower);
        tests.put("n7_extrusion_and_injection", N7Tests::formingPlants);
        tests.put("n8_hard_hat", N7Tests::hardHat);
    }

    private static PlantControllerBlockEntity assemble(GameTestHelper helper, BlockPos pos,
                                                        PlantControllerBlock block, int length, Direction facing) {
        var state = block.defaultBlockState().setValue(PlantControllerBlock.LEGACY, false)
            .setValue(PlantControllerBlock.LENGTH, length).setValue(PlantControllerBlock.FACING, facing);
        helper.setBlock(pos, state);
        var controller = helper.getBlockEntity(pos, PlantControllerBlockEntity.class);
        controller.assembleCreative();
        helper.assertTrue(controller.isFormed(), block + " must form at " + length + ": " + controller.describe().getString());
        helper.assertTrue(PlantStructure.formedModel(state) != null, "The formed line draws its assembled model");
        return controller;
    }

    private static List<PlantStructure.Cell> cells(PlantControllerBlockEntity controller) {
        var state = controller.getBlockState();
        return PlantStructure.cells(controller.getBlockPos(), state.getValue(PlantControllerBlock.FACING), state);
    }

    private static void filmTower(GameTestHelper helper) {
        var block = ModBlocks.BLOWN_FILM_TOWER.get();
        int i = 0;
        for (int height : new int[]{17, 25, 33, 49}) {
            var pos = new BlockPos(12 + i++ * 12, 15, 8);
            var controller = assemble(helper, pos, block, height, Direction.NORTH);
            var cells = cells(controller);
            int width = height == 17 ? 7 : 9;
            int spanX = cells.stream().mapToInt(c -> c.pos().getX()).max().orElseThrow()
                - cells.stream().mapToInt(c -> c.pos().getX()).min().orElseThrow() + 1;
            int spanY = cells.stream().mapToInt(c -> c.pos().getY()).max().orElseThrow()
                - controller.getBlockPos().getY() + 1;
            int spanZ = cells.stream().mapToInt(c -> c.pos().getZ()).max().orElseThrow()
                - cells.stream().mapToInt(c -> c.pos().getZ()).min().orElseThrow() + 1;
            helper.assertTrue(spanX == width && spanY == height && spanZ == width, "Film tower footprint must match its tier");
            if (height == 17) {
                helper.setBlock(pos.above(), ModBlocks.CREATIVE_UTILITY_SOURCE.get());
                var feed = hatch(helper, cells, PlantStructure.Part.INPUT);
                var tools = hatch(helper, cells, PlantStructure.Part.MAINTENANCE);
                var output = hatch(helper, cells, PlantStructure.Part.OUTPUT);
                feed.getInventory().set(0, ItemResource.of(ModItems.LDPE_FILM_PELLET.get()), 4);
                tools.getInventory().set(0, ItemResource.of(ModItems.FILM_DIE.get()), 1);
                var power = entity(helper, cells, PlantStructure.Part.HV, EnergyHatchBlockEntity.class);
                for (int tick = 0; tick < 190; tick++) {
                    power.storage().setEnergy(power.storage().getMaxEnergyStored());
                    controller.tick();
                }
                helper.assertTrue(output.getInventory().getResource(0).is(ModBlocks.GREENHOUSE_FILM.get().asItem())
                    && output.getInventory().getAmountAsInt(0) == 8, "Film tower must make greenhouse film");
            }
        }
        helper.succeed();
    }

    private static void formingPlants(GameTestHelper helper) {
        var line = assemble(helper, new BlockPos(12, 167, 4), ModBlocks.EXTRUSION_LINE.get(), 65, Direction.NORTH);
        helper.assertTrue(line.minimumLength() == 17 && line.maximumLength() == 65, "Extrusion line must extend to 65");
        assemble(helper, new BlockPos(24, 167, 4), ModBlocks.INJECTION_ISLAND.get(), 9, Direction.SOUTH);
        helper.succeed();
    }

    private static void hardHat(GameTestHelper helper) {
        var level = helper.getLevel();
        var wearer = helper.spawnWithNoFreeWill(net.minecraft.world.entity.EntityType.PIG, new BlockPos(2, 2, 2));
        var helmet = new net.minecraft.world.item.ItemStack(ModItems.HARD_HAT.get());
        var head = net.minecraft.world.entity.EquipmentSlot.HEAD;
        wearer.setItemSlot(head, helmet);
        float health = wearer.getHealth();
        wearer.hurtServer(level, level.damageSources().source(net.minecraft.world.damagesource.DamageTypes.FALLING_BLOCK), 4);
        helper.assertTrue(wearer.getHealth() == health && helmet.getDamageValue() == 1,
            "The hard hat must absorb an impact and spend one durability point");
        wearer.hurtServer(level, level.damageSources().generic(), 4);
        helper.assertTrue(wearer.getHealth() < health, "The hard hat must allow ordinary damage");
        helper.succeed();
    }

    private static HatchBlockEntity hatch(GameTestHelper helper, List<PlantStructure.Cell> cells, PlantStructure.Part part) {
        return entity(helper, cells, part, HatchBlockEntity.class);
    }

    private static <T> T entity(GameTestHelper helper, List<PlantStructure.Cell> cells, PlantStructure.Part part, Class<T> type) {
        var pos = cells.stream().filter(cell -> cell.part() == part).findFirst().orElseThrow().pos();
        return type.cast(helper.getLevel().getBlockEntity(pos));
    }
}
