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
import recipe.ProcessRecipe.CardRequirement;
import machine.process.ProcessCards;

import java.util.List;
import java.util.Map;
import java.util.function.Consumer;

final class Stage4Tests {
    private Stage4Tests() {}

    static void register(Map<String, Consumer<GameTestHelper>> tests) {
        tests.put("p3_pet_bottle_finish", Stage4Tests::petBottleFinish);
        tests.put("p3_eg_loop", Stage4Tests::glycolLoop);
        tests.put("p3_pet_bottle_from_crude", Stage4LineTests::crudeBottles);
        tests.put("p4_four_circulation_loops", Stage4LineTests::circulation);
        tests.put("p3_piped_polyester_loops", Stage4LineTests::polyesterPipes);
        tests.put("p7_chemical_loop", Stage4LineTests::recycledPolyethylene);
        tests.put("p7_physical_loop", Stage4LineTests::physicalRecycling);
        tests.put("p3_ssp_nitrogen_loop", Stage4Tests::nitrogenLoop);
        tests.put("p3_vacuum_required", Stage4Tests::vacuumRequired);
        tests.put("p4_abs_blend_balance", Stage4Tests::absBlend);
        tests.put("p5_formed_line_lengths", Stage4Tests::formedLineLengths);
        tests.put("p7_recycling_generations", Stage4Tests::sorting);
        tests.put("p8_boat_and_rope", Stage4Tests::boatAndRope);
        tests.put("p9_station_layouts", Stage4Tests::stationLayouts);
        tests.put("p9_fission_scale", Stage4Tests::fissionScale);
        tests.put("p9_fission_busbar", Stage4Tests::stationBusbar);
        tests.put("p9_aurora_planter", Stage4Tests::auroraPlanter);
        tests.put("p8_diving_gear_recipes", Stage4Tests::divingGearRecipes);
        tests.put("p10_container_round_trip", Stage4Tests::dockRoundTrip);
        tests.put("p10_star_4", Stage4Tests::fourStars);
        tests.put("p9_formed_parts_hidden", Stage4Tests::formedPartsHidden);
    }

    /** Every modelled plant, at every length it builds at, must hide each block of its layout once formed. */
    private static void formedPartsHidden(GameTestHelper test) {
        var level = test.getLevel();
        var facing = net.minecraft.core.Direction.NORTH;
        var origin = test.absolutePos(new BlockPos(0, 0, 0)).offset(4000, 0, 4000).atY(level.getMinY() + 80);
        var failures = new java.util.ArrayList<String>();
        for (var holder : ModBlocks.BLOCKS.getEntries()) {
            if (!(holder.get() instanceof block.PlantControllerBlock) || holder.get() instanceof block.ClockTowerBlock) continue;
            var base = holder.get().defaultBlockState().setValue(block.PlantControllerBlock.LEGACY, false);
            if (multiblock.PlantStructure.industrialId(base) == null) continue;
            var lengths = new java.util.TreeSet<Integer>();
            for (int length = 9; length <= 129; length++) {
                var state = base.setValue(block.PlantControllerBlock.LENGTH, length);
                if (multiblock.PlantStructure.buildable(state, length) && multiblock.PlantStructure.length(state) == length) lengths.add(length);
            }
            if (lengths.isEmpty()) lengths.add(multiblock.PlantStructure.length(base));
            for (int length : lengths) {
                var state = base.setValue(block.PlantControllerBlock.LENGTH, length);
                if (multiblock.PlantStructure.formedModel(state) == null) continue;
                var box = multiblock.PlantStructure.bounds(origin, facing, state);
                for (int x = box.minX() >> 4; x <= box.maxX() >> 4; x++)
                    for (int z = box.minZ() >> 4; z <= box.maxZ() >> 4; z++) level.getChunk(x, z);
                level.setBlockAndUpdate(origin, state);
                var plant = (blockentity.PlantControllerBlockEntity) level.getBlockEntity(origin);
                plant.assembleCreative();
                for (int i = 0; i < 4 && !plant.isFormed(); i++) plant.tick();
                var cells = multiblock.PlantStructure.cells(origin, facing, level.getBlockState(origin));
                long shown = 0;
                String sample = "";
                for (var cell : cells) {
                    var part = level.getBlockState(cell.pos());
                    if (part.isAir()) continue;
                    boolean hidden = part.getProperties().stream().anyMatch(p -> p.getName().equals("formed") && Boolean.TRUE.equals(part.getValue(p)));
                    if (!hidden) {
                        if (shown++ == 0) sample = net.minecraft.core.registries.BuiltInRegistries.BLOCK.getKey(part.getBlock()) + " " + cell.part();
                    }
                }
                String name = holder.getId().getPath() + "_" + length;
                if (!plant.isFormed()) failures.add(name + " did not form: " + plant.describe().getString());
                else if (shown > 0) failures.add(name + " shows " + shown + "/" + cells.size() + " blocks, e.g. " + sample);
                System.out.println("[FormedParts] checked " + name + " cells=" + cells.size() + " shown=" + shown + " formed=" + plant.isFormed());
                level.removeBlock(origin, false);
                for (var cell : cells) level.setBlock(cell.pos(), net.minecraft.world.level.block.Blocks.AIR.defaultBlockState(), 2 | 16);
            }
        }
        failures.forEach(f -> System.out.println("[FormedParts] " + f));
        test.assertTrue(failures.isEmpty(), "Formed plants left blocks visible: " + failures);
        test.succeed();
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

    private static void nitrogenLoop(GameTestHelper test) {
        var ssp = place(test, "ssp_reactor", new BlockPos(1, 1, 1));
        var purifier = place(test, "nitrogen_purifier", new BlockPos(2, 1, 1));
        feed(purifier, purifier.def().catalystIndex(), ModItems.ACTIVATED_CARBON.get(), 1);
        var nitrogen = ModFluids.chemical("nitrogen");
        var exhaust = ModFluids.chemical("aldehyde_nitrogen");
        var reservoir = ssp.getTanks().getFirst();
        int makeup = 0, bottles = 0, purged = 0;
        int charges = 48;
        for (int batch = 0; batch < charges; batch++) {
            makeup += reservoir.fill(nitrogen, batch == 0 ? 1000 : 10);
            feed(ssp, 0, ModItems.PET_CRYSTALLIZED_CHIP.get(), 6);
            run(ssp, 900);
            test.assertTrue(M1LineTests.pump(ssp, 0, purifier, 0, exhaust, 1000) == 1000,
                "Each SSP batch must release 1000 mB of spent nitrogen");
            run(purifier, 100);
            test.assertTrue(M1LineTests.pump(purifier, 0, ssp, 0, nitrogen, 1000) == 990 && reservoir.getAmount() == 990,
                "Each purification must return exactly 990 mB of nitrogen");
            purged += M1LineTests.output(purifier, 1).drain(10);
            bottles += product(ssp, ModItems.PET_BOTTLE_CHIP.get());
            ssp.getItemHandler().set(ssp.def().outputStart(), ItemResource.EMPTY, 0);
        }
        test.assertTrue(makeup == 1000 + 47 * 10 && purged == 480 && bottles == 288,
            "Two days of charges must retain the circulating nitrogen and purge only the declared loss");
        test.succeed();
    }

    private static void glycolLoop(GameTestHelper test) {
        var slurry = place(test, "pet_slurry_tank", new BlockPos(1, 1, 1));
        var first = place(test, "pet_esterifier", new BlockPos(2, 1, 1));
        var second = place(test, "pet_esterifier", new BlockPos(3, 1, 1));
        var prepolymer = place(test, "pet_prepolymerizer", new BlockPos(4, 1, 1));
        var finisher = place(test, "pet_finisher", new BlockPos(5, 1, 1));
        var recovery = place(test, "eg_recovery_column", new BlockPos(6, 1, 1));
        test.setBlock(new BlockPos(5, 1, 2), ModBlocks.CREATIVE_UTILITY_SOURCE.get());
        test.setBlock(new BlockPos(6, 1, 2), ModBlocks.CREATIVE_UTILITY_SOURCE.get());
        for (var esterifier : List.of(first, second)) {
            int stage = esterifier == first ? 1 : 2;
            var card = ProcessCards.write(new CardRequirement("pet_esterification", Map.of("esterification_pass", stage)));
            esterifier.getItemHandler().set(esterifier.def().cardIndex(), ItemResource.of(card), 1);
        }
        var glycol = ModFluids.chemical("ethylene_glycol");
        var slurryFluid = ModFluids.chemical("pet_slurry");
        var firstEster = ModFluids.chemical("pet_first_ester");
        var secondEster = ModFluids.chemical("pet_second_ester");
        var oligomer = ModFluids.chemical("pet_oligomer");
        var vapor = ModFluids.chemical("ethylene_glycol_vapor");
        var reservoir = slurry.getTanks().getFirst();
        var machines = List.of(slurry, first, second, prepolymer, finisher, recovery);
        int makeup = 0, melt = 0, purge = 0;
        for (int batch = 0; batch < 48; batch++) {
            makeup += reservoir.fill(glycol, batch == 0 ? 1000 : 804);
            feed(slurry, 0, ModItems.PTA_POWDER.get(), 8);
            for (int tick = 0; tick < 1000; tick++) {
                for (var machine : machines) run(machine, 1);
                if (tick % 4 != 0) continue;
                M1LineTests.pump(slurry, 0, first, 0, slurryFluid, 1800);
                M1LineTests.pump(first, 0, second, 0, firstEster, 1450);
                M1LineTests.pump(second, 0, prepolymer, 0, secondEster, 1300);
                M1LineTests.pump(prepolymer, 0, finisher, 0, oligomer, 1150);
                M1LineTests.pump(prepolymer, 1, recovery, 0, vapor, 100);
                M1LineTests.pump(finisher, 1, recovery, 0, vapor, 100);
            }
            M1LineTests.output(first, 1).drain(300);
            M1LineTests.output(second, 1).drain(100);
            melt += M1LineTests.output(finisher, 0).drain(1000);
            purge += M1LineTests.output(recovery, 1).drain(4);
            test.assertTrue(M1LineTests.pump(recovery, 0, slurry, 0, glycol, 200) == 196 && reservoir.getAmount() == 196,
                "Each polyester batch must circulate 196 mB and leave exactly 804 mB of glycol to replace");
        }
        test.assertTrue(makeup == 1000 + 47 * 804 && melt == 48_000 && purge == 192,
            "Repeated polyester charges must maintain their glycol inventory and remove the declared residue");
        test.succeed();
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
        var lines = Stage4LineTests.absFeeds(test);
        lines.deliver("abs_graft_powder",4,first);
        for (int tick = 0; tick < 20; tick++) plant.tick();
        test.assertTrue(plant.missingInput() == InputStatus.item(ModItems.SAN_RESIN.get()),
            "A stopped second feed must name SAN resin: " + plant.describe().getString() + " (" + plant.missingInput() + ")");
        for (int batch = 0; batch < 6; batch++) {
            if (batch > 0) lines.deliver("abs_graft_powder",4,first);
            lines.deliver("san_resin",8,second);
            power.storage().setEnergy(power.storage().getMaxEnergyStored());
            for (int tick = 0; tick < 160; tick++) plant.tick();
        }
        var inventory = output.getInventory();
        test.assertTrue(inventory.getResource(0).is(ModItems.ABS_GENERAL_PELLET.get())
            && java.util.stream.IntStream.range(0,inventory.size()).map(inventory::getAmountAsInt).sum() == 72,
            "The paired lines must supply six balanced batches");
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

    private static void stationLayouts(GameTestHelper test) {
        var pos = new BlockPos(3, 40, 3);
        var origin = test.absolutePos(pos);
        var station = ModBlocks.FISSION_POWER_PLANT.get().defaultBlockState().setValue(block.PlantControllerBlock.LEGACY, false);
        int[] depths = {65, 97, 129}, widths = {81, 141, 201}, heights = {58, 85, 101}, circuits = {3, 5, 11};
        for (int i = 0; i < depths.length; i++) {
            var state = station.setValue(block.PlantControllerBlock.LENGTH, depths[i]);
            for (var facing : net.minecraft.core.Direction.Plane.HORIZONTAL) {
                var box = multiblock.PlantStructure.bounds(origin, facing, state);
                boolean acrossX = facing.getAxis() == net.minecraft.core.Direction.Axis.Z;
                test.assertTrue(box.getXSpan() == (acrossX ? widths[i] : depths[i]) && box.getYSpan() == heights[i]
                    && box.getZSpan() == (acrossX ? depths[i] : widths[i]), "Station envelope rotated incorrectly");
                var cells = multiblock.PlantStructure.cells(origin, facing, state);
                test.assertTrue(cells.stream().allMatch(cell -> box.isInside(cell.pos()))
                    && cells.stream().filter(cell -> blockentity.EnergyHatchBlockEntity.generates(cell.sample(facing))).count() == circuits[i],
                    "Station must contain its entire layout and all generator circuits");
            }
        }
        var level = test.getLevel();
        var old = station.setValue(block.PlantControllerBlock.FORMED, true).setValue(block.PlantControllerBlock.LENGTH, 17);
        test.setBlock(pos, old);
        var controller = test.getBlockEntity(pos, blockentity.PlantControllerBlockEntity.class);
        var wing = pos.east(24);
        test.setBlock(wing, ModBlocks.PLANT_CASING.get().defaultBlockState().setValue(block.PlantCasingBlock.FORMED,true));
        var tag = controller.saveWithoutMetadata(level.registryAccess());
        tag.remove("StationCampus");
        controller.loadWithComponents(net.minecraft.world.level.storage.TagValueInput.create(
            net.minecraft.util.ProblemReporter.DISCARDING,level.registryAccess(),tag));
        for (int tick = 0; tick < 14; tick++) controller.tick();
        test.assertTrue(!test.getBlockState(wing).getValue(block.PlantCasingBlock.FORMED)
            && test.getBlockState(pos).getValue(block.PlantControllerBlock.LENGTH)==65,
            "Loading a legacy station must restore the outer hidden blocks before rebuilding");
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
        int[] dimensions = {65, 97, 129}, ratings = {393216, 10485760, 92274688}, units = {3, 5, 11};
        for (int i = 0; i < dimensions.length; i++) {
            var outputs = new java.util.ArrayList<blockentity.EnergyHatchBlockEntity>();
            for (int outlet = 0; outlet < units[i]; outlet++) {
                var pos = powerPos.above(outlet);
                test.setBlock(pos, hatches.get(i).get());
                outputs.add(test.getBlockEntity(pos, blockentity.EnergyHatchBlockEntity.class));
            }
            var fuel = new net.neoforged.neoforge.transfer.item.ItemStacksResourceHandler(1);
            var waste = new net.neoforged.neoforge.transfer.item.ItemStacksResourceHandler(1);
            fuel.set(0, ItemResource.of(ModItems.FUEL_ROD.get()), units[i]);
            var cycle = new multiblock.FissionCycle();
            cycle.tick(dimensions[i], outputs, java.util.List.of(fuel), java.util.List.of(waste),
                java.util.List.of(coolant), java.util.List.of(steam));
            test.assertTrue(cycle.generated() == ratings[i] / 8, "Dry operation must derate the plant");
            test.assertTrue(fuel.getAmountAsInt(0) == 0, "Starting a cycle must consume one rod per generating unit");
            var water = coolant.getTanks().getFirst();
            var vapor = steam.getTanks().getFirst();
            int expectedFlow = ratings[i] / (8192 * 16) * 2;
            water.fill(ModFluids.chemical("process_water"), expectedFlow);
            cycle.tick(dimensions[i], outputs, java.util.List.of(fuel), java.util.List.of(waste),
                java.util.List.of(coolant), java.util.List.of(steam));
            test.assertTrue(cycle.generated() == ratings[i], "The cooled plant must supply its rated output at " + dimensions[i]);
            for (var output : outputs) test.assertTrue(output.storage().getEnergyStored() == ratings[i] / units[i] * 9L / 8,
                "Each generator outlet must share the dry and cooled charges");
            test.assertTrue(water.isEmpty() && vapor.getAmount() == expectedFlow, "The coolant must leave as piped steam");
            vapor.drain(expectedFlow);
            for (int tick = 2; tick < 2400; tick++) {
                outputs.forEach(out -> out.storage().clearEnergy());
                cycle.tick(dimensions[i], outputs, List.of(fuel), List.of(waste), List.of(coolant), List.of(steam));
            }
            test.assertTrue(waste.getResource(0).is(ModItems.SPENT_FUEL_ROD.get()) && waste.getAmountAsInt(0) == units[i],
                "Each unit must discharge its spent rod after 2400 generating ticks");
        }
        test.succeed();
    }

    private static void stationBusbar(GameTestHelper test) {
        var origin = new BlockPos(3, 2, 3);
        test.setBlock(origin, ModBlocks.GENERATION_HATCH_UV.get());
        var generator = test.getBlockEntity(origin, blockentity.EnergyHatchBlockEntity.class);
        var transformers = new java.util.ArrayList<machine.transformer.IvTransformerBlockEntity>();
        for (int height = 1; height <= 16; height++) {
            var junction = origin.above(height);
            test.setBlock(junction, ModBlocks.STATION_BUSBAR.get());
            for (var side : net.minecraft.core.Direction.Plane.HORIZONTAL) {
                var pos = junction.relative(side);
                test.setBlock(pos, ModBlocks.IV_TRANSFORMER.get());
                var transformer = test.getBlockEntity(pos, machine.transformer.IvTransformerBlockEntity.class);
                transformer.setOutputVoltage(energy.EUVoltage.IV);
                transformers.add(transformer);
            }
        }
        long fullOutput = multiblock.FissionCycle.unitOutput(energy.EUVoltage.UV);
        generator.storage().setEnergy(fullOutput);
        network.EnergyTransferManager.register(generator);
        network.EnergyTransferManager.tick(test.getLevel());
        test.assertTrue(generator.storage().getEnergyStored() == 0 && transformers.stream().allMatch(
            transformer -> transformer.getEnergyStorage().getEnergyStored() == fullOutput / 64),
            "A station busbar must carry the full UV outlet to 64 IV transformer loads in one tick");
        test.succeed();
    }

    private static void dockRoundTrip(GameTestHelper test) {
        var inA = new net.neoforged.neoforge.transfer.item.ItemStacksResourceHandler(2);
        var inB = new net.neoforged.neoforge.transfer.item.ItemStacksResourceHandler(2);
        var output = new net.neoforged.neoforge.transfer.item.ItemStacksResourceHandler(2);
        var pallet = item.PackedGoodsItem.pack(ModItems.PACKED_PALLET.get(), ModItems.BOTTLED_WATER.get());
        var resource = ItemResource.of(pallet);
        inA.set(0, resource, 32);
        inB.set(0, resource, 31);
        inB.set(1, ItemResource.of(item.PackedGoodsItem.pack(ModItems.PACKED_PALLET.get(), ModItems.RC_CAR.get())), 1);
        var dock = new multiblock.ContainerDockCycle();
        var inputs = java.util.List.of(inA, inB);
        var outputs = java.util.List.of(output);
        for (int i = 0; i < 130; i++) dock.tick(inputs, outputs, () -> 8192);
        test.assertTrue(!dock.working() && inA.getAmountAsInt(0) == 32 && inB.getAmountAsInt(0) == 31,
            "Different products must never combine into one container");
        inB.set(0, resource, 32);
        for (int i = 0; i < 130; i++) dock.tick(inputs, outputs, () -> 8192);
        var container = output.getResource(0).toStack(1);
        var contents = item.PackedGoodsItem.contents(container);
        test.assertTrue(contents != null && contents.units() == 262144 && contents.product() == ModItems.BOTTLED_WATER.get(),
            "A shipping container must contain the same product as its 64 pallets");
        inA.set(0, ItemResource.of(container), 1);
        output.set(0, ItemResource.EMPTY, 0);
        for (int i = 0; i < 130; i++) dock.tick(inputs, outputs, () -> 8192);
        test.assertTrue(output.getResource(0).equals(resource) && output.getAmountAsInt(0) == 64,
            "Unloading the container must return all 64 matching pallets");
        test.succeed();
    }

    private static void boatAndRope(GameTestHelper test) {
        var boat=entity.PlasticChestBoat.TYPE.get().create(test.getLevel(),net.minecraft.world.entity.EntitySpawnReason.COMMAND);
        test.assertTrue(boat!=null && boat.getContainerSize()==27 && boat.getPickResult().is(ModItems.PLASTIC_CHEST_BOAT.get()),
            "The cargo boat must have a working chest and drop its own item");
        var player=test.makeMockPlayer(net.minecraft.world.level.GameType.SURVIVAL);
        var cow=test.spawn(net.minecraft.world.entity.EntityType.COW,new BlockPos(1,1,1));
        player.setPos(cow.position());
        player.setItemInHand(net.minecraft.world.InteractionHand.MAIN_HAND,new net.minecraft.world.item.ItemStack(block.ModBlockItems.NYLON_ROPE.get()));
        var event=new net.neoforged.neoforge.event.entity.player.PlayerInteractEvent.EntityInteract(player,net.minecraft.world.InteractionHand.MAIN_HAND,cow);
        item.NylonLeash.interact(event);
        player.setPos(cow.position().add(18,0,0));
        net.minecraft.world.entity.Leashable.tickLeash(test.getLevel(),cow);
        test.assertTrue(cow.isLeashed() && player.getMainHandItem().isEmpty(),"Nylon leash must hold at 18 blocks");
        player.setPos(cow.position().add(26,0,0));
        net.minecraft.world.entity.Leashable.tickLeash(test.getLevel(),cow);
        test.assertTrue(!cow.isLeashed() && !item.NylonLeash.attached(cow),"Broken nylon leash must detach and clear its material");
        test.succeed();
    }

    private static void auroraPlanter(GameTestHelper test) {
        var pos = new BlockPos(1, 1, 1);
        test.setBlock(pos, ModBlocks.PLANTER.get());
        var planter = test.getBlockEntity(pos, machine.planter.PlanterBlockEntity.class);
        var level = test.getLevel();
        var clock = level.registryAccess().getOrThrow(net.minecraft.world.clock.WorldClocks.OVERWORLD);
        var manager = level.clockManager();
        long previous = manager.getTotalTicks(clock);
        var base = planter.getBlockPos().east();
        try {
            manager.setTotalTicks(clock, 18_000);
            test.assertTrue(!planter.isDaytime() && planter.getSpeedMultiplierPercent() == 100,
                "The planter must run at night speed without the tower");
            multiblock.AuroraFields.set(level, base, true);
            test.assertTrue(planter.isDaytime() && planter.getSpeedMultiplierPercent() == 300,
                "An active Aurora field must give nearby planters their noon speed");
        } finally {
            multiblock.AuroraFields.set(level, base, false);
            manager.setTotalTicks(clock, previous);
        }
        test.succeed();
    }

    private static void divingGearRecipes(GameTestHelper test) {
        for (String part : java.util.List.of("diving_leggings", "diving_fins")) {
            var key = net.minecraft.resources.ResourceKey.create(net.minecraft.core.registries.Registries.RECIPE,
                net.minecraft.resources.Identifier.parse("iuce:assembly/" + part));
            var recipe = test.getLevel().recipeAccess().byKey(key).orElseThrow().value();
            test.assertTrue(recipe instanceof recipe.CraftingRecipe craft && craft.isShaped(),
                part + " must load as a shaped recipe with empty slots");
        }
        test.succeed();
    }

    private static void fourStars(GameTestHelper test) {
        var owner = test.makeMockPlayer(net.minecraft.world.level.GameType.SURVIVAL);
        var data = factory.FactoryData.get(test.getLevel());
        data.setStars(owner.getUUID(), 3);
        var pos = new BlockPos(1, 1, 1);
        test.setBlock(pos, ModBlocks.FACTORY_HUB.get());
        var hub = test.getBlockEntity(pos, blockentity.FactoryHubBlockEntity.class);
        hub.setOwner(owner.getUUID(), "Stage 4");
        try {
            var candidates = factory.FactoryRating.candidates(3);
            var stock = candidates.stream().filter(item -> !factory.FactoryRating.isRecycled(item)).limit(10).toList();
            test.assertTrue(stock.size() == 10, "Fourth star needs a selectable group of ten ordinary products");
            for (Item product : stock) fillHub(hub, product);
            hub.endMinute();
            test.assertTrue(hub.getProgressMinutes() == 0, "Ten products without any recycled product must not count");
            var recycled = candidates.stream().filter(factory.FactoryRating::isRecycled).findFirst().orElseThrow();
            fillHub(hub, recycled);
            for (int minute = 0; minute < 10; minute++) {
                for (Item product : stock) {
                    if (hub.getStock(product) < 65_536) fillHub(hub, product);
                }
                if (hub.getStock(recycled) < 65_536) fillHub(hub, recycled);
                hub.endMinute();
            }
            test.assertTrue(hub.getStars() == 4 && hub.recycledShare() > 0,
                "Ten qualifying minutes with recycled product must award the fourth star");
        } finally {
            data.setStars(owner.getUUID(), 0);
        }
        test.succeed();
    }

    private static void fillHub(blockentity.FactoryHubBlockEntity hub, Item product) {
        var container = item.PackedGoodsItem.pack(ModItems.CONTAINER.get(), product);
        hub.getIntake().set(0, ItemResource.of(container), 1);
        hub.tick();
    }
}
