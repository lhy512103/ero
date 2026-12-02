package regression;

import block.ModBlocks;
import energy.EUEnergyStorageImpl;
import fluid.MachineTank;
import init.ModFluids;
import item.ModItems;
import machine.process.ProcessMachineBlockEntity;
import machine.process.ProcessMachines;
import net.minecraft.core.BlockPos;
import net.minecraft.gametest.framework.GameTestHelper;
import net.minecraft.world.item.Item;
import net.neoforged.neoforge.transfer.item.ItemResource;
import recipe.InputStatus;

import java.util.Map;
import java.util.function.Consumer;

final class Stage4Tests {
    private Stage4Tests() {}

    static void register(Map<String, Consumer<GameTestHelper>> tests) {
        tests.put("p3_pet_bottle_finish", Stage4Tests::petBottleFinish);
        tests.put("p3_vacuum_required", Stage4Tests::vacuumRequired);
        tests.put("p4_abs_blend_balance", Stage4Tests::absBlend);
        tests.put("p5_formed_line_lengths", Stage4Tests::formedLineLengths);
        tests.put("p7_recycling_generations", Stage4Tests::sorting);
        tests.put("p9_fission_scale", Stage4Tests::fissionScale);
    }

    private static ProcessMachineBlockEntity place(GameTestHelper test, String id, BlockPos pos) {
        test.setBlock(pos, ProcessMachines.get(id).block().get());
        return test.getBlockEntity(pos, ProcessMachineBlockEntity.class);
    }

    private static void feed(ProcessMachineBlockEntity machine, int slot, Item item, int amount) {
        machine.getItemHandler().set(slot, ItemResource.of(item), amount);
    }

    private static int product(ProcessMachineBlockEntity machine, Item item) {
        var inventory = machine.getItemHandler();
        int count = 0;
        for (int slot : machine.getOutputSlots()) {
            if (inventory.getResource(slot).is(item)) count += inventory.getAmountAsInt(slot);
        }
        return count;
    }

    private static void run(ProcessMachineBlockEntity machine, int ticks) {
        var energy = (EUEnergyStorageImpl) machine.getEnergyStorage();
        for (int i = 0; i < ticks; i++) {
            energy.setEnergy(energy.getMaxEnergyStored());
            machine.tick();
        }
    }

    private static void petBottleFinish(GameTestHelper test) {
        var ssp = place(test, "ssp_reactor", new BlockPos(1, 1, 1));
        feed(ssp, 0, ModItems.PET_FIBER_CHIP.get(), 6);
        run(ssp, 2);
        test.assertTrue(ssp.reason().equals("needs_crystallization"), "SSP must reject uncrystallized chips with a grade hint");
        feed(ssp, 0, ModItems.PET_CRYSTALLIZED_CHIP.get(), 6);
        run(ssp, 2);
        test.assertTrue(ssp.missingInput() == InputStatus.fluid(ModFluids.chemical("nitrogen")),
            "The nitrogen supply must be named when the chips are present");
        ssp.getTanks().getFirst().fill(ModFluids.chemical("nitrogen"), 1000);
        run(ssp, 801);
        int chips = product(ssp, ModItems.PET_BOTTLE_CHIP.get());
        test.assertTrue(chips == 6, "SSP must produce six bottle-grade chips");

        var injector = place(test, "injection_molder", new BlockPos(1, 1, 2));
        test.setBlock(new BlockPos(2, 1, 2), ModBlocks.CREATIVE_UTILITY_SOURCE.get());
        feed(injector, 0, ModItems.PET_BOTTLE_CHIP.get(), chips);
        feed(injector, injector.def().catalystIndex(), ModItems.PREFORM_MOLD.get(), 1);
        run(injector, 142);
        int preforms = product(injector, ModItems.PET_PREFORM.get());
        test.assertTrue(preforms == 5, "The preform mold must produce five preforms");

        var blower = place(test, "stretch_blow_molder", new BlockPos(1, 1, 3));
        feed(blower, 0, ModItems.PET_PREFORM.get(), preforms);
        feed(blower, blower.def().catalystIndex(), ModItems.PREFORM_MOLD.get(), 1);
        run(blower, 132);
        int bottles = product(blower, ModItems.PET_BOTTLE.get());
        test.assertTrue(bottles == 5, "The blower must form five PET bottles");
        var filler = place(test, "stretch_blow_molder", new BlockPos(2, 1, 3));
        feed(filler, 0, ModItems.PET_BOTTLE.get(), bottles);
        filler.getTanks().getFirst().fill(ModFluids.chemical("process_water"), 1000);
        run(filler, 82);
        test.assertTrue(product(filler, ModItems.BOTTLED_WATER.get()) == bottles,
            "The PET bottles must fill from piped process water");
        test.succeed();
    }

    private static void vacuumRequired(GameTestHelper test) {
        var finisher = place(test, "pet_finisher", new BlockPos(1, 1, 1));
        finisher.getTanks().getFirst().fill(ModFluids.chemical("pet_oligomer"), 1150);
        run(finisher, 8);
        test.assertTrue(finisher.reason().equals("missing_utility"), "The finisher must wait for vacuum");
        var pump = place(test, "vacuum_pump", new BlockPos(2, 1, 1));
        var energy = (EUEnergyStorageImpl) pump.getEnergyStorage();
        energy.setEnergy(energy.getMaxEnergyStored());
        test.runAfterDelay(25, () -> {
            run(finisher, 220);
            pump.tick();
            int amount = finisher.getTanks().stream()
                .filter(tank -> tank.getResource().getFluid().isSame(ModFluids.chemical("pet_melt")))
                .mapToInt(MachineTank::getAmount).sum();
            test.assertTrue(amount == 1000, "A powered adjacent vacuum pump must let the finisher complete");
            test.succeed();
        });
    }

    private static void absBlend(GameTestHelper test) {
        var pos = new BlockPos(5, 100, 5);
        var controllerState = ModBlocks.TWIN_SCREW_EXTRUDER.get().defaultBlockState()
            .setValue(block.PlantControllerBlock.LEGACY, false)
            .setValue(block.PlantControllerBlock.LENGTH, 13);
        test.setBlock(pos, controllerState);
        var plant = test.getBlockEntity(pos, blockentity.PlantControllerBlockEntity.class);
        var direction = controllerState.getValue(block.PlantControllerBlock.FACING);
        var cells = multiblock.PlantStructure.cells(plant.getBlockPos(), direction, controllerState);
        plant.assembleCreative();
        test.assertTrue(plant.isFormed(), "The extruder must form with both main feeds");
        var level = test.getLevel();
        var first = (blockentity.HatchBlockEntity) level.getBlockEntity(part(cells, multiblock.PlantStructure.Part.INPUT));
        var second = (blockentity.HatchBlockEntity) level.getBlockEntity(part(cells, multiblock.PlantStructure.Part.SECOND_FEED));
        var service = (blockentity.HatchBlockEntity) level.getBlockEntity(part(cells, multiblock.PlantStructure.Part.MAINTENANCE));
        var output = (blockentity.HatchBlockEntity) level.getBlockEntity(part(cells, multiblock.PlantStructure.Part.OUTPUT));
        var power = (blockentity.EnergyHatchBlockEntity) level.getBlockEntity(part(cells, multiblock.PlantStructure.Part.HV));
        var card = machine.process.ProcessCards.write(new recipe.ProcessRecipe.CardRequirement("abs_blend", Map.of("abs_grade", 1)));
        service.getInventory().set(0, ItemResource.of(card), 1);
        first.getInventory().set(0, ItemResource.of(ModItems.ABS_GRAFT_POWDER.get()), 4);
        for (int tick = 0; tick < 20; tick++) plant.tick();
        test.assertTrue(plant.missingInput() == InputStatus.item(ModItems.SAN_RESIN.get()),
            "A stopped second feed must name SAN resin: " + plant.describe().getString() + " (" + plant.missingInput() + ")");
        second.getInventory().set(0, ItemResource.of(ModItems.SAN_RESIN.get()), 8);
        power.storage().setEnergy(power.storage().getMaxEnergyStored());
        for (int tick = 0; tick < 160; tick++) plant.tick();
        var inventory = output.getInventory();
        test.assertTrue(inventory.getResource(0).is(ModItems.ABS_GENERAL_PELLET.get())
            && inventory.getAmountAsInt(0) == 12, "Both feeds and the ABS card must produce a balanced batch");
        test.succeed();
    }

    private static BlockPos part(java.util.List<multiblock.PlantStructure.Cell> cells, multiblock.PlantStructure.Part part) {
        return cells.stream().filter(cell -> cell.part() == part).findFirst().orElseThrow().pos();
    }

    private static void formedLineLengths(GameTestHelper test) {
        var base = ModBlocks.BIAXIAL_ORIENTATION_LINE.get().defaultBlockState()
            .setValue(block.PlantControllerBlock.LEGACY, false);
        for (int length : new int[]{65, 97, 129}) {
            var state = base.setValue(block.PlantControllerBlock.LENGTH, length);
            var cells = multiblock.PlantStructure.cells(BlockPos.ZERO, net.minecraft.core.Direction.NORTH, state);
            test.assertTrue(multiblock.PlantStructure.length(state) == length, "The controller must retain length " + length);
            test.assertTrue(cells.stream().anyMatch(cell -> cell.part() == multiblock.PlantStructure.Part.OUTPUT
                && cell.pos().getZ() == length - 1), "The outlet must move with the stretched model tail");
            test.assertTrue(multiblock.PlantStructure.formedModel(state).equals("biaxial_orientation_line"),
                "Each length must use the stretchable model");
        }
        test.assertTrue(!multiblock.PlantStructure.buildable(base, 96), "The increment buttons must skip layouts that do not exist");
        test.succeed();
    }

    private static void sorting(GameTestHelper test) {
        var machine = new BlockPos(1, 1, 1);
        test.setBlock(machine, ModBlocks.SORTING_STATION.get());
        var station = test.getBlockEntity(machine, blockentity.SortingStationBlockEntity.class);
        var inv = station.getItemHandler();
        var fresh = ItemResource.of(ModItems.RECYCLED_PE_1.get());
        var exhausted = ItemResource.of(ModItems.RECYCLED_PE_2.get());
        inv.set(blockentity.SortingStationBlockEntity.INPUT, fresh, 5);
        station.tick();
        test.assertTrue(inv.getResource(blockentity.SortingStationBlockEntity.LEFT).equals(fresh),
            "First-generation pellets must go to the physical-recycling outlet");
        inv.set(blockentity.SortingStationBlockEntity.INPUT, exhausted, 7);
        station.tick();
        test.assertTrue(inv.getResource(blockentity.SortingStationBlockEntity.RIGHT).equals(exhausted),
            "Second-generation pellets must go to the chemical-recycling outlet by default");
        inv.set(0, exhausted, 1);
        inv.set(blockentity.SortingStationBlockEntity.INPUT, exhausted, 7);
        station.tick();
        test.assertTrue(inv.getResource(blockentity.SortingStationBlockEntity.LEFT + 1).equals(exhausted),
            "A filter can direct second-generation pellets to the low-grade product line");
        test.assertTrue(inv.getAmountAsInt(blockentity.SortingStationBlockEntity.INPUT) == 0,
            "The sorting operation must remove goods from its input");
        test.succeed();
    }

    private static void fissionScale(GameTestHelper test) {
        var coolantPos = new BlockPos(1, 1, 1);
        var steamPos = new BlockPos(2, 1, 1);
        var powerPos = new BlockPos(3, 1, 1);
        test.setBlock(coolantPos, ModBlocks.FLUID_INPUT_HATCH.get());
        test.setBlock(steamPos, ModBlocks.GAS_OUTPUT_HATCH.get());
        var coolant = test.getBlockEntity(coolantPos, blockentity.PlantTankEntity.class);
        var steam = test.getBlockEntity(steamPos, blockentity.PlantTankEntity.class);
        var hatches = java.util.List.of(ModBlocks.GENERATION_HATCH_IV, ModBlocks.GENERATION_HATCH_ZPM, ModBlocks.GENERATION_HATCH_UV);
        int[] dimensions = {17, 25, 33}, ratings = {8192, 131072, 524288};
        for (int i = 0; i < dimensions.length; i++) {
            test.setBlock(powerPos, hatches.get(i).get());
            var output = test.getBlockEntity(powerPos, blockentity.EnergyHatchBlockEntity.class);
            var fuel = new net.neoforged.neoforge.transfer.item.ItemStacksResourceHandler(1);
            var waste = new net.neoforged.neoforge.transfer.item.ItemStacksResourceHandler(1);
            fuel.set(0, ItemResource.of(ModItems.FUEL_ROD.get()), 1);
            var cycle = new multiblock.FissionCycle();
            cycle.tick(dimensions[i], output, java.util.List.of(fuel), java.util.List.of(waste),
                java.util.List.of(coolant), java.util.List.of(steam));
            test.assertTrue(cycle.generated() == ratings[i] / 8, "Dry operation must derate the plant");
            test.assertTrue(fuel.getAmountAsInt(0) == 0, "Starting a cycle must consume one fuel rod");
            var water = coolant.getTanks().getFirst();
            var vapor = steam.getTanks().getFirst();
            int expectedFlow = ratings[i] / 8192 * 2;
            water.fill(ModFluids.chemical("process_water"), expectedFlow);
            cycle.tick(dimensions[i], output, java.util.List.of(fuel), java.util.List.of(waste),
                java.util.List.of(coolant), java.util.List.of(steam));
            test.assertTrue(cycle.generated() == ratings[i], "The cooled plant must supply its rated output at " + dimensions[i]);
            test.assertTrue(water.isEmpty() && vapor.getAmount() == expectedFlow, "The coolant must leave as piped steam");
            vapor.drain(expectedFlow);
        }
        test.succeed();
    }
}
