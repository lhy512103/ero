package regression;

import block.ModBlocks;
import block.PlantControllerBlock;
import block.PlantTankBlock;
import blockentity.EnergyHatchBlockEntity;
import blockentity.HatchBlockEntity;
import blockentity.PlantControllerBlockEntity;
import blockentity.PlantTankEntity;
import init.ModFluids;
import item.ModItems;
import machine.process.ProcessCards;
import multiblock.PlantBatch;
import multiblock.PlantStructure;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.gametest.framework.GameTestHelper;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.ItemStack;
import net.neoforged.neoforge.transfer.item.ItemResource;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.function.Consumer;

final class N6Tests {
    private N6Tests() {}

    static void register(Map<String, Consumer<GameTestHelper>> tests) {
        tests.put("n6_polyolefin_changeover", N6Tests::polyolefinChangeover);
        tests.put("n6_vcm_complex", N6Tests::vcmComplex);
    }

    private record Plant(PlantControllerBlockEntity controller, HatchBlockEntity feed, HatchBlockEntity output,
                         HatchBlockEntity maintenance, EnergyHatchBlockEntity energy, PlantTankEntity intake,
                         List<PlantTankEntity> products) {
        void run(int ticks) {
            for (int tick = 0; tick < ticks; tick++) {
                energy.storage().setEnergy(energy.storage().getMaxEnergyStored());
                controller.tick();
            }
        }

        void card(PlantBatch batch) {
            maintenance.getInventory().set(0, ItemResource.of(ProcessCards.write(batch.card())), 1);
        }

        void feed(Map<String, Integer> fluids) {
            int slot = 0;
            for (var fluid : fluids.entrySet()) {
                intake.getTanks().get(slot++).fill(ModFluids.chemical(fluid.getKey().substring("iuce:".length())), fluid.getValue());
            }
        }

        int total(Item item) {
            var inventory = output.getInventory();
            int amount = 0;
            for (int i = 0; i < inventory.size(); i++) {
                if (inventory.getResource(i).is(item)) amount += inventory.getAmountAsInt(i);
            }
            return amount;
        }
    }

    private static Plant assemble(GameTestHelper helper, PlantControllerBlock block, Direction facing, int height) {
        BlockPos pos = new BlockPos(12, height == 13 ? 55 : 15, 2);
        var state = block.defaultBlockState().setValue(PlantControllerBlock.FACING, facing)
            .setValue(PlantControllerBlock.LEGACY, false);
        helper.setBlock(pos, state);
        var controller = helper.getBlockEntity(pos, PlantControllerBlockEntity.class);
        controller.assembleCreative();
        helper.assertTrue(controller.isFormed(), "Complex must form: " + controller.describe().getString());
        var cells = PlantStructure.cells(controller.getBlockPos(), facing, state);
        var bounds = PlantStructure.bounds(controller.getBlockPos(), facing, state);
        helper.assertTrue(bounds.getYSpan() == height && PlantStructure.length(state) == 33,
            "Complex must occupy the planned height and length");
        HatchBlockEntity feed = null, output = null, maintenance = null;
        PlantTankEntity intake = null;
        EnergyHatchBlockEntity energy = null;
        List<PlantTankEntity> products = new ArrayList<>();
        for (var cell : cells) {
            var entity = helper.getLevel().getBlockEntity(cell.pos());
            switch (cell.part()) {
                case INPUT -> feed = (HatchBlockEntity) entity;
                case OUTPUT -> output = (HatchBlockEntity) entity;
                case MAINTENANCE -> maintenance = (HatchBlockEntity) entity;
                case EV -> energy = (EnergyHatchBlockEntity) entity;
                case FLUID_IN, FLUID_OUT, GAS_OUT -> {
                    var hatch = (PlantTankEntity) entity;
                    helper.assertTrue(hatch.getBlockState().getValue(PlantTankBlock.FACING) == cell.portFacing(),
                        "Rotated process port must face outward");
                    if (cell.part() == PlantStructure.Part.FLUID_IN) intake = hatch;
                    else products.add(hatch);
                }
                default -> {}
            }
        }
        helper.setBlock(pos.above(), ModBlocks.CREATIVE_UTILITY_SOURCE.get());
        return new Plant(controller, feed, output, maintenance, energy, intake, products);
    }

    private static void polyolefinChangeover(GameTestHelper helper) {
        var plant = assemble(helper, ModBlocks.POLYOLEFIN_COMPLEX.get(), Direction.NORTH, 17);
        var batches = PlantBatch.all("polyolefin_complex");
        helper.assertTrue(batches.size() == 18, "All 18 polyolefin cards must have an integrated batch");
        var film = batches.getFirst();
        var slurry = batches.get(2);
        helper.assertTrue(slurry.fluids().getOrDefault("iuce:hexane", 0) == 20,
            "Integrated slurry plant must carry over the solvent loss");
        plant.feed(film.fluids());
        plant.feed.getInventory().set(0, ItemResource.of(new ItemStack(ModItems.INITIATOR.get())), 4);
        plant.run(20);
        helper.assertTrue(plant.controller.isWaitingForRoute() && plant.controller.getProgress() == 0,
            "A process card is required even if the feeds are available");
        plant.card(film);
        plant.run(film.time() + 20);
        helper.assertTrue(plant.total(ModItems.LDPE_FILM_PELLET.get()) == 32, "The film route must produce film grade");
        var cable = batches.get(1);
        plant.feed(cable.fluids());
        plant.feed.getInventory().set(0, ItemResource.of(new ItemStack(ModItems.PE_CABLE_INITIATOR.get())), 4);
        plant.card(cable);
        plant.run(599);
        helper.assertTrue(plant.controller.changeoverTicks() == 1 && plant.controller.getProgress() == 0,
            "The route change must wait for 600 ticks");
        plant.run(1);
        helper.assertTrue(plant.controller.getProgress() == 0, "The last idle tick must still pause production");
        plant.run(cable.time() + 20);
        helper.assertTrue(plant.total(ModItems.LDPE_CABLE_PELLET.get()) == 32, "Production must resume with cable grade");
        helper.succeed();
    }

    private static void vcmComplex(GameTestHelper helper) {
        var plant = assemble(helper, ModBlocks.CHLOR_ALKALI_VCM_COMPLEX.get(), Direction.WEST, 13);
        var batch = PlantBatch.all("chlor_alkali_vcm_complex").getLast();
        helper.assertTrue(!batch.fluids().containsKey("iuce:hydrogen_chloride")
                && !batch.products().containsKey("iuce:hydrogen_chloride"),
            "Ethylene VCM must close the acid loop internally");
        plant.feed(batch.fluids());
        plant.card(batch);
        plant.run(20);
        helper.assertTrue(plant.controller.getProgress() > 0, "VCM must start: "
            + plant.controller.describe().getString() + " / intake " + plant.intake.getTanks().stream()
            .map(tank -> tank.getResource() + "=" + tank.getAmount()).toList());
        plant.run(batch.time() + 20);
        int product = plant.products.stream().flatMap(hatch -> hatch.getTanks().stream())
            .filter(tank -> tank.getResource().getFluid().isSame(ModFluids.chemical("vinyl_chloride")))
            .mapToInt(fluid.MachineTank::getAmount).sum();
        helper.assertTrue(product == 950, "Integrated ethylene route must output 950 mB of VCM, got " + product
            + " / " + plant.controller.describe().getString() + " / progress " + plant.controller.getProgress());
        helper.succeed();
    }
}
