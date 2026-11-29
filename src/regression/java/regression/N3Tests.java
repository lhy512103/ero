package regression;

import block.ModBlocks;
import block.PlantControllerBlock;
import block.PlantTankBlock;
import blockentity.EnergyHatchBlockEntity;
import blockentity.PlantControllerBlockEntity;
import blockentity.PlantTankEntity;
import energy.EUEnergyStorageImpl;
import init.ModFluids;
import machine.process.ProcessMachineBlockEntity;
import machine.process.ProcessMachines;
import machine.utility.UtilityNetwork;
import machine.gas_power_plant.GasPowerPlantBlockEntity;
import fluid.MachineTank;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.gametest.framework.GameTestHelper;
import net.minecraft.world.level.block.Block;
import multiblock.PlantStructure;

import java.util.ArrayList;
import java.util.List;
import java.util.HashMap;
import java.util.Map;
import java.util.function.Consumer;

final class N3Tests {
    private N3Tests() {}

    static void register(Map<String, Consumer<GameTestHelper>> tests) {
        tests.put("cracking_furnace_feedstocks_and_fuels", N3Tests::feedstocksAndFuels);
        tests.put("cracking_furnace_requires_steam", N3Tests::requiresSteam);
        tests.put("cracker_separation_yields", N3Tests::separationYields);
        tests.put("cracker_derivatives_and_turbine_fuels", N3Tests::derivativesAndFuels);
        tests.put("ethylene_cracker_game_day", N3Tests::crackerGameDay);
    }

    private static void feedstocksAndFuels(GameTestHelper helper) {
        var fuels = List.of("refinery_gas", "methane", "associated_gas");
        var feeds = List.of("naphtha", "ethane", "propane");
        UtilityNetwork.of(helper.getLevel()).clear();
        for (int f = 0; f < feeds.size(); f++) {
            for (int g = 0; g < fuels.size(); g++) {
                String feed = feeds.get(f), fuel = fuels.get(g);
                BlockPos pos = new BlockPos(1 + f * 2, 1, 1 + g * 2);
                helper.setBlock(pos.above(), ModBlocks.STEAM_PIPE.get());
                helper.setBlock(pos.above(2), ModBlocks.CREATIVE_UTILITY_SOURCE.get());
                var furnace = place(helper, pos, feed, fuel);
                var output = furnace.getTanks().get(2);
                var energy = (EUEnergyStorageImpl) furnace.getEnergyStorage();
                long total = 0;
                for (int tick = 0; tick < 100; tick++) {
                    helper.assertTrue(output.isEmpty(), "the furnace must take 100 ticks");
                    energy.setEnergy(energy.getMaxEnergyStored());
                    furnace.tick();
                    total += energy.getMaxEnergyStored() - energy.getEnergyStored();
                }
                helper.assertTrue(total == 25_600, "a batch must use 25,600 EU");
                helper.assertTrue(output.getAmount() == 1000
                        && output.getResource().getFluid().isSame(ModFluids.chemical(feed + "_cracked_gas")),
                    feed + " and " + fuel + " must produce the correct cracked gas");
                helper.assertTrue(furnace.getTanks().get(0).isEmpty() && furnace.getTanks().get(1).isEmpty(),
                    "a batch must consume the feed and fuel once");
            }
        }
        helper.succeed();
    }

    private static void requiresSteam(GameTestHelper helper) {
        var furnace = place(helper, new BlockPos(2, 1, 2), "ethane", "methane");
        var energy = (EUEnergyStorageImpl) furnace.getEnergyStorage();
        energy.setEnergy(energy.getMaxEnergyStored());
        furnace.tick();
        helper.assertTrue(energy.getEnergyStored() == energy.getMaxEnergyStored()
                && furnace.getTanks().get(2).isEmpty(), "the furnace must wait for steam before using power");
        helper.assertTrue(furnace.getTanks().get(0).getAmount() == 1000 && furnace.getTanks().get(1).getAmount() == 100,
            "the furnace must keep both inputs while waiting for steam");
        helper.succeed();
    }

    private static ProcessMachineBlockEntity place(GameTestHelper helper, BlockPos pos, String feed, String fuel) {
        helper.setBlock(pos, ProcessMachines.get("cracking_furnace").block().get());
        var furnace = helper.getBlockEntity(pos, ProcessMachineBlockEntity.class);
        helper.assertTrue(furnace.getInputTankCount() == 2 && furnace.getTanks().size() == 3,
            "the furnace must have two input tanks and one output tank");
        furnace.getTanks().get(0).fill(ModFluids.chemical(feed), 1000);
        furnace.getTanks().get(1).fill(ModFluids.chemical(fuel), 100);
        return furnace;
    }

    private static final List<String> SEPARATION = List.of(
        "quench_boiler", "cracked_gas_compressor", "caustic_drying_tower", "cracker_cold_box",
        "demethanizer", "deethanizer", "depropanizer", "debutanizer", "debutanizer");

    private static void separationYields(GameTestHelper helper) {
        assertYields(helper, "naphtha", 300, 150, 100, 200, 20, 150, 80);
        assertYields(helper, "ethane", 780, 20, 20, 20, 60, 100, 0);
        assertYields(helper, "propane", 400, 180, 30, 50, 20, 300, 20);
        helper.succeed();
    }

    private static void assertYields(GameTestHelper helper, String feed, int ethylene, int propylene, int c4,
                                     int gasoline, int hydrogen, int methane, int fuelOil) {
        Map<String, Integer> allProducts = new HashMap<>();
        Map<String, Integer> charge = Map.of(feed + "_cracked_gas", 1000);
        for (int step = 0; step < SEPARATION.size(); step++) {
            BlockPos pos = new BlockPos(1 + step % 3 * 2, 1, 1 + step / 3 * 2);
            String id = SEPARATION.get(step);
            if (id.equals("quench_boiler")) charge = Map.of(feed + "_cracked_gas", 1000, "process_water", 250);
            if (id.equals("caustic_drying_tower")) {
                String stream = feed + "_compressed_cracked_gas";
                charge = Map.of(stream, charge.get(stream), "caustic_solution", 50);
            }
            if (id.equals("cracker_cold_box")) {
                helper.setBlock(pos.above(), ModBlocks.COOLING_WATER_PIPE.get());
                helper.setBlock(pos.above(2), ModBlocks.CREATIVE_UTILITY_SOURCE.get());
            }
            Map<String, Integer> outputs = process(helper, pos, id, charge);
            charge = new HashMap<>();
            for (var output : outputs.entrySet()) {
                if (output.getKey().startsWith(feed + "_")) charge.put(output.getKey(), output.getValue());
                else allProducts.merge(output.getKey(), output.getValue(), Integer::sum);
            }
        }
        var expected = new HashMap<>(Map.of("ethylene", ethylene, "propylene", propylene, "mixed_c4", c4,
            "pyrolysis_gasoline", gasoline, "hydrogen", hydrogen, "methane", methane,
            "high_pressure_steam", 250, "spent_lye", 50));
        if (fuelOil > 0) expected.put("pyrolysis_fuel_oil", fuelOil);
        helper.assertTrue(charge.isEmpty() && allProducts.equals(expected),
            feed + " separation should match the complete material balance, got " + allProducts);
    }

    private static void derivativesAndFuels(GameTestHelper helper) {
        var c4 = process(helper, new BlockPos(1, 1, 1), "butadiene_extractor", Map.of("mixed_c4", 100));
        helper.assertTrue(c4.equals(Map.of("butadiene", 45, "raffinate_c4", 55)), "C4 split");
        var aromatics = process(helper, new BlockPos(3, 1, 1), "aromatics_unit",
            Map.of("pyrolysis_gasoline", 100, "hydrogen", 10));
        helper.assertTrue(aromatics.equals(Map.of("benzene", 45, "toluene", 35, "xylene", 20)), "aromatic split");
        var styrene = process(helper, new BlockPos(5, 1, 1), "styrene_unit",
            Map.of("benzene", aromatics.get("benzene"), "ethylene", 55));
        helper.assertTrue(styrene.equals(Map.of("styrene", 100)), "styrene yield");
        BlockPos pos = new BlockPos(1, 1, 3);
        helper.setBlock(pos, ModBlocks.GAS_POWER_PLANT.get());
        var plant = helper.getBlockEntity(pos, GasPowerPlantBlockEntity.class);
        for (String fuel : List.of("raffinate_c4", "pyrolysis_fuel_oil")) {
            long before = plant.getEnergyStorage().getEnergyStored();
            helper.assertTrue(plant.getTank().fill(ModFluids.chemical(fuel), 2) == 2, "turbine must accept " + fuel);
            plant.tick();
            helper.assertTrue(plant.getTank().isEmpty() && plant.getEnergyStorage().getEnergyStored() == before + 256,
                fuel + " must generate power");
        }
        helper.succeed();
    }

    private static Map<String, Integer> process(GameTestHelper helper, BlockPos pos, String id, Map<String, Integer> charge) {
        helper.setBlock(pos, ProcessMachines.get(id).block().get());
        var machine = helper.getBlockEntity(pos, ProcessMachineBlockEntity.class);
        int index = 0;
        for (var input : charge.entrySet()) {
            helper.assertTrue(machine.getTanks().get(index++).fill(ModFluids.chemical(input.getKey()), input.getValue())
                == input.getValue(), id + " must accept " + input);
        }
        var outputs = machine.getTanks().subList(machine.getInputTankCount(), machine.getTanks().size());
        var energy = (EUEnergyStorageImpl) machine.getEnergyStorage();
        for (int tick = 0; tick < 150 && outputs.stream().allMatch(MachineTank::isEmpty); tick++) {
            energy.setEnergy(energy.getMaxEnergyStored());
            machine.tick();
        }
        var products = new HashMap<String, Integer>();
        for (MachineTank tank : outputs) {
            if (tank.isEmpty()) continue;
            String fluid = BuiltInRegistries.FLUID.getKey(tank.getResource().getFluid()).getPath();
            products.merge(fluid, tank.getAmount(), Integer::sum);
            tank.drain(tank.getAmount());
        }
        helper.assertTrue(!products.isEmpty(), id + " must complete for " + charge);
        return products;
    }

    private static void crackerGameDay(GameTestHelper helper) {
        BlockPos at = new BlockPos(12, 100, 12);
        Direction facing = Direction.WEST;
        var state = ModBlocks.ETHYLENE_CRACKER.get().defaultBlockState()
            .setValue(PlantControllerBlock.LEGACY, false).setValue(PlantControllerBlock.FACING, facing)
            .setValue(PlantControllerBlock.LENGTH, 65);
        helper.setBlock(at, state);
        var cracker = helper.getBlockEntity(at, PlantControllerBlockEntity.class);
        var level = helper.getLevel();
        var cells = PlantStructure.cells(cracker.getBlockPos(), facing, state);
        helper.assertTrue(cracker.minimumLength() == 33 && cracker.maximumLength() == 65,
            "the cracker must extend from 33 to 65 blocks");
        for (var cell : cells) {
            if (cell.part() == PlantStructure.Part.POWER) level.setBlock(cell.pos(),
                ModBlocks.ENERGY_HATCH_EV.get().withPropertiesOf(cell.sample(facing)), Block.UPDATE_ALL);
        }
        cracker.assembleCreative();
        helper.assertTrue(cracker.isFormed(), "the longest cracker must form: " + cracker.describe().getString());
        var inputs = new ArrayList<PlantTankEntity>();
        var products = new ArrayList<PlantTankEntity>();
        var power = new ArrayList<EnergyHatchBlockEntity>();
        for (var cell : cells) {
            var entity = level.getBlockEntity(cell.pos());
            switch (cell.part()) {
                case FLUID_IN, FLUID_OUT, GAS_OUT -> {
                    var hatch = (PlantTankEntity) entity;
                    var hatchState = hatch.getBlockState();
                    Direction side = cell.part() == PlantStructure.Part.FLUID_IN ? facing : facing.getOpposite();
                    helper.assertTrue(hatchState.getValue(PlantTankBlock.FACING) == side && hatchState.getValue(PlantTankBlock.FORMED),
                        cell.part() + " must face the outside of the skid");
                    (cell.part() == PlantStructure.Part.FLUID_IN ? inputs : products).add(hatch);
                }
                case POWER -> power.add((EnergyHatchBlockEntity) entity);
                default -> {}
            }
        }
        var charge = inputs.getFirst().getTanks();
        var feed = ModFluids.chemical("naphtha");
        var methane = ModFluids.chemical("methane");
        var water = ModFluids.chemical("process_water");
        var caustic = ModFluids.chemical("caustic_solution");
        charge.get(0).fill(feed, 1000);
        charge.get(1).fill(methane, 100);
        charge.get(2).fill(water, 250);
        charge.get(3).fill(caustic, 50);
        for (var hatch : power) hatch.storage().setEnergy(hatch.storage().getMaxEnergyStored());
        cracker.tick();
        helper.assertTrue(cracker.isWaitingForUtilities() && cracker.getProgress() == 0,
            "the integrated cracker must wait until it has steam and cooling water");
        helper.setBlock(at.above(), ModBlocks.CREATIVE_UTILITY_SOURCE.get());
        var totals = new HashMap<String, Integer>();
        for (int tick = 0; tick < 24000; tick++) {
            for (var hatch : power) hatch.storage().setEnergy(hatch.storage().getMaxEnergyStored());
            cracker.tick();
            if (!charge.getFirst().isEmpty()) continue;
            for (var hatch : products) for (MachineTank tank : hatch.getTanks()) {
                if (tank.isEmpty()) continue;
                String fluid = BuiltInRegistries.FLUID.getKey(tank.getResource().getFluid()).getPath();
                totals.merge(fluid, tank.getAmount(), Integer::sum);
                tank.drain(tank.getAmount());
            }
            charge.get(0).fill(feed, 1000);
            charge.get(1).fill(methane, 100);
            charge.get(2).fill(water, 250);
            charge.get(3).fill(caustic, 50);
        }
        int batches = totals.getOrDefault("ethylene", 0) / 300;
        helper.assertTrue(batches >= 25, "a day of operation should finish at least 25 batches, got " + batches);
        Map.of("ethylene", 300, "propylene", 150, "mixed_c4", 100, "pyrolysis_gasoline", 200, "hydrogen", 20,
            "methane", 150, "pyrolysis_fuel_oil", 80, "high_pressure_steam", 250, "spent_lye", 50).forEach((id, perBatch) ->
            helper.assertTrue(totals.getOrDefault(id, 0) == batches * perBatch, id + " yield during the game day"));
        helper.succeed();
    }
}
