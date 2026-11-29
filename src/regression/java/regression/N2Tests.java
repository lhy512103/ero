package regression;

import block.ModBlocks;
import block.PlantControllerBlock;
import block.PlantTankBlock;
import blockentity.EnergyDisplay;
import blockentity.EnergyHatchBlockEntity;
import blockentity.PlantControllerBlockEntity;
import blockentity.PlantTankEntity;
import energy.EUEnergyStorageImpl;
import fluid.MachineTank;
import init.ModFluids;
import item.ModItems;
import machine.gas_power_plant.GasPowerPlantBlockEntity;
import machine.process.ProcessMachineBlockEntity;
import machine.process.ProcessMachines;
import multiblock.PlantStructure;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.gametest.framework.GameTestHelper;
import net.minecraft.world.item.Item;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.material.Fluid;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.function.Consumer;

/** Stage 3 N2 crude distillation and residue upgrading: desalter, fired heater, small atmospheric column, vacuum column, delayed coker, carbon black reactor, gas power plant and atmospheric distillation tower. */
final class N2Tests {
    private N2Tests() {}

    static void register(Map<String, Consumer<GameTestHelper>> tests) {
        tests.put("desalter_desalting", N2Tests::desalter);
        tests.put("fired_heater_fuels", N2Tests::heater);
        tests.put("atmospheric_column_small_cuts", N2Tests::column);
        tests.put("vacuum_column_cuts", N2Tests::vacuum);
        tests.put("delayed_coker_coking", N2Tests::coker);
        tests.put("carbon_black_reactor_black", N2Tests::carbonBlack);
        tests.put("gas_power_plant_burns", N2Tests::gasPower);
        for (int height : TOWER_PARALLEL.keySet()) tests.put("atmospheric_distillation_tower_" + height, helper -> tower(helper, height));
    }

    /** Light crude cuts of each tower height in mB per 1000 mB of crude, salty wastewater included. */
    private static final Map<Integer, Map<String, Integer>> TOWER_CUTS = Map.of(
        17, Map.of("refinery_gas", 100, "naphtha", 300, "atmospheric_residue", 600, "salty_wastewater", 50),
        25, Map.of("refinery_gas", 100, "naphtha", 300, "diesel", 350, "atmospheric_residue", 250, "salty_wastewater", 50),
        33, Map.of("refinery_gas", 100, "naphtha", 250, "kerosene", 150, "diesel", 250, "atmospheric_residue", 250,
            "salty_wastewater", 50),
        49, Map.of("refinery_gas", 100, "naphtha", 250, "kerosene", 150, "diesel", 200, "heavy_gas_oil", 100,
            "atmospheric_residue", 200, "salty_wastewater", 50));
    /** Most batches a tower of each height runs at once with EV energy hatches. */
    private static final Map<Integer, Integer> TOWER_PARALLEL = Map.of(17, 32, 25, 64, 33, 128, 49, 256);

    /** A chemical fluid id and an amount in mB. */
    private record Amount(String fluid, int mb) {}

    /** A finished run: the machine, its tanks with the input tanks first, the ticks taken and the EU spent. */
    private record Run(ProcessMachineBlockEntity machine, List<MachineTank> tanks, int inputs, int ticks, long spent) {
        List<MachineTank> in() { return tanks.subList(0, inputs); }
        List<MachineTank> out() { return tanks.subList(inputs, tanks.size()); }
        /** Input: an item. Output: how many of it the output slots hold. */
        int items(Item item) {
            var handler = machine.getItemHandler();
            return Arrays.stream(machine.getOutputSlots()).filter(s -> handler.getResource(s).getItem() == item)
                .map(handler::getAmountAsInt).sum();
        }
        /** Output: whether any output tank or output slot holds something. */
        boolean produced() {
            var handler = machine.getItemHandler();
            return out().stream().anyMatch(t -> t.getAmount() > 0)
                || Arrays.stream(machine.getOutputSlots()).anyMatch(s -> handler.getAmountAsInt(s) > 0);
        }
    }

    private static int amount(List<MachineTank> tanks, Fluid fluid) {
        return tanks.stream().filter(t -> t.getResource().getFluid().isSame(fluid)).mapToInt(MachineTank::getAmount).sum();
    }

    /**
     * Input: the machine id, the position to place it at, its expected input and output tank counts, and the
     * fluids poured into the input tanks in order. Output: the run after ticking with the buffer refilled to
     * full before every tick until any output tank or output slot holds something (at most 400 ticks).
     */
    private static Run run(GameTestHelper helper, String id, BlockPos pos, int inputs, int outputs, Amount... fill) {
        helper.setBlock(pos, ProcessMachines.get(id).block().get());
        var machine = helper.getBlockEntity(pos, ProcessMachineBlockEntity.class);
        List<MachineTank> tanks = machine.getTanks();
        helper.assertTrue(machine.getInputTankCount() == inputs && tanks.size() == inputs + outputs,
            id + " must have " + inputs + " fluid inputs and " + outputs + " fluid outputs");
        for (int i = 0; i < fill.length; i++) tanks.get(i).fill(ModFluids.chemical(fill[i].fluid()), fill[i].mb());
        EUEnergyStorageImpl energy = (EUEnergyStorageImpl) ((EnergyDisplay) machine).getEnergyStorage();
        long full = energy.getMaxEnergyStored(), spent = 0;
        int ticks = 0;
        Run run = new Run(machine, tanks, inputs, 0, 0);
        while (ticks < 400 && !run.produced()) {
            energy.setEnergy(full);
            machine.tick();
            spent += full - energy.getEnergyStored();
            ticks++;
        }
        return new Run(machine, tanks, inputs, ticks, spent);
    }

    private static Run run(GameTestHelper helper, String id, int x, int inputs, int outputs, Amount... fill) {
        return run(helper, id, new BlockPos(x, 1, 1), inputs, outputs, fill);
    }

    /** Input: a run and its expected ticks, EU and fluid outputs. Fails the test on a mismatch or on an input left over. */
    private static void expect(GameTestHelper helper, String what, Run run, int ticks, long eu, Amount... outputs) {
        helper.assertTrue(run.ticks() == ticks && run.spent() == eu,
            what + " must take " + ticks + " ticks and " + eu + " EU, took " + run.ticks() + " ticks, " + run.spent() + " EU");
        for (Amount o : outputs) {
            int got = amount(run.out(), ModFluids.chemical(o.fluid()));
            helper.assertTrue(got == o.mb(), what + " must yield " + o.mb() + " mB " + o.fluid() + ", got " + got);
        }
        helper.assertTrue(run.in().stream().allMatch(t -> t.getAmount() == 0), what + " must use up its inputs");
    }

    /** Input: a run, an item and its expected count. Fails the test when the output slots hold a different count. */
    private static void expectItem(GameTestHelper helper, String what, Run run, Item item, int count) {
        int got = run.items(item);
        helper.assertTrue(got == count, what + " must yield " + count + " " + item + ", got " + got);
    }

    /** Desalter. Input: 1000 mB light or heavy crude and 50 mB process water. Output: after 50 ticks and 6400 EU, 1000 mB desalted crude and 50 mB salty wastewater. */
    private static void desalter(GameTestHelper helper) {
        List<String> grades = List.of("light", "heavy");
        for (int i = 0; i < grades.size(); i++) {
            String g = grades.get(i);
            Run run = run(helper, "desalter", 1 + 2 * i, 2, 2, new Amount(g + "_crude_oil", 1000), new Amount("process_water", 50));
            expect(helper, "desalter " + g, run, 50, 6400, new Amount("desalted_" + g + "_crude", 1000), new Amount("salty_wastewater", 50));
        }
        helper.succeed();
    }

    /** Fired heater. Input: 1000 mB desalted crude of either grade and 100 mB of each of the four fuel gases. Output: after 50 ticks and 6400 EU, 1000 mB hot crude. */
    private static void heater(GameTestHelper helper) {
        List<String> grades = List.of("light", "heavy"), fuels = List.of("refinery_gas", "methane", "associated_gas", "coker_gas");
        for (int i = 0; i < grades.size(); i++) for (int j = 0; j < fuels.size(); j++) {
            String g = grades.get(i), fuel = fuels.get(j);
            Run run = run(helper, "fired_heater", new BlockPos(1 + 2 * j, 1, 1 + 2 * i), 2, 1,
                new Amount("desalted_" + g + "_crude", 1000), new Amount(fuel, 100));
            expect(helper, "fired heater " + g + " on " + fuel, run, 50, 6400, new Amount("hot_" + g + "_crude", 1000));
        }
        helper.succeed();
    }

    /** Small atmospheric column. Input: 1000 mB hot crude. Output: after 100 ticks and 25600 EU, light 100/300/350/250 and heavy 50/150/250/550 mB of refinery gas, naphtha, diesel and residue. */
    private static void column(GameTestHelper helper) {
        Map<String, int[]> cuts = Map.of("light", new int[]{100, 300, 350, 250}, "heavy", new int[]{50, 150, 250, 550});
        int x = 1;
        for (String g : List.of("light", "heavy")) {
            int[] c = cuts.get(g);
            Run run = run(helper, "atmospheric_column_small", x, 1, 4, new Amount("hot_" + g + "_crude", 1000));
            expect(helper, "atmospheric column " + g, run, 100, 25600, new Amount("refinery_gas", c[0]), new Amount("naphtha", c[1]),
                new Amount("diesel", c[2]), new Amount("atmospheric_residue", c[3]));
            x += 2;
        }
        helper.succeed();
    }

    /** Vacuum column. Input: 1000 mB atmospheric residue. Output: after 100 ticks and 25600 EU, 450 mB vacuum gas oil and 550 mB vacuum residue. */
    private static void vacuum(GameTestHelper helper) {
        Run run = run(helper, "vacuum_column", 1, 1, 2, new Amount("atmospheric_residue", 1000));
        expect(helper, "vacuum column", run, 100, 25600, new Amount("vacuum_gas_oil", 450), new Amount("vacuum_residue", 550));
        helper.succeed();
    }

    /** Delayed coker. Input: 1000 mB vacuum residue. Output: after 200 ticks and 51200 EU, 4 petroleum coke, 250 mB asphalt and 200 mB coker gas. */
    private static void coker(GameTestHelper helper) {
        Run run = run(helper, "delayed_coker", 1, 1, 2, new Amount("vacuum_residue", 1000));
        expect(helper, "delayed coker", run, 200, 51200, new Amount("asphalt", 250), new Amount("coker_gas", 200));
        expectItem(helper, "delayed coker", run, ModItems.PETROLEUM_COKE.get(), 4);
        helper.succeed();
    }

    /** Carbon black reactor. Input: 250 mB vacuum gas oil. Output: after 100 ticks and 12800 EU, 2 carbon black. */
    private static void carbonBlack(GameTestHelper helper) {
        Run run = run(helper, "carbon_black_reactor", 1, 1, 0, new Amount("vacuum_gas_oil", 250));
        expect(helper, "carbon black reactor", run, 100, 12800);
        expectItem(helper, "carbon black reactor", run, ModItems.CARBON_BLACK.get(), 2);
        helper.succeed();
    }

    /** Input: the x to place a gas power plant at. Output: the plant, freshly placed. */
    private static GasPowerPlantBlockEntity plant(GameTestHelper helper, int x) {
        BlockPos pos = new BlockPos(x, 1, 1);
        helper.setBlock(pos, ModBlocks.GAS_POWER_PLANT.get());
        return helper.getBlockEntity(pos, GasPowerPlantBlockEntity.class);
    }

    /**
     * Gas power plant. Input: 1000 mB of each of refinery gas, methane, associated gas and coker gas, then 20
     * ticks. Output: 5120 EU made and 40 mB burnt for every gas, naphtha refused, and nothing burnt while the
     * buffer is full.
     */
    private static void gasPower(GameTestHelper helper) {
        List<String> gases = List.of("refinery_gas", "methane", "associated_gas", "coker_gas");
        for (int i = 0; i < gases.size(); i++) {
            String gas = gases.get(i);
            var plant = plant(helper, 1 + 2 * i);
            MachineTank tank = plant.getTank();
            var energy = (EUEnergyStorageImpl) plant.getEnergyStorage();
            helper.assertTrue(tank.fill(ModFluids.chemical("naphtha"), 1000) == 0, "gas power plant must refuse naphtha");
            helper.assertTrue(tank.fill(ModFluids.chemical(gas), 1000) == 1000, "gas power plant must take 1000 mB " + gas);
            for (int t = 0; t < 20; t++) plant.tick();
            helper.assertTrue(energy.getEnergyStored() == 5120 && tank.getAmount() == 960 && plant.isRunning(),
                "gas power plant on " + gas + " must make 5120 EU from 40 mB in 20 ticks, made " + energy.getEnergyStored()
                    + " EU and left " + tank.getAmount() + " mB");
        }
        var full = plant(helper, 9);
        var energy = (EUEnergyStorageImpl) full.getEnergyStorage();
        energy.setEnergy(energy.getMaxEnergyStored());
        full.getTank().fill(ModFluids.chemical("methane"), 1000);
        for (int t = 0; t < 20; t++) full.tick();
        helper.assertTrue(full.getTank().getAmount() == 1000 && !full.isRunning(), "a full gas power plant must not burn gas");
        helper.succeed();
    }

    /** Input: plant tank hatches. Output: all their tanks. */
    private static List<MachineTank> tanks(List<PlantTankEntity> hatches) {
        return hatches.stream().flatMap(h -> h.getTanks().stream()).toList();
    }

    /**
     * Atmospheric distillation tower. Input: a tier height, EV energy hatches, 3000 mB light crude oil and 150 mB
     * process water. Output: the tower forms with that tier's parallel, runs all three batches at once and gives three
     * times that height's light crude cuts and nothing else, refinery gas through the gas hatch, with the feed used
     * up; 41 is no tower height and 49 is.
     */
    private static void tower(GameTestHelper helper, int height) {
        BlockPos at = new BlockPos(12, 24, 12); // above the arena roof, with room to build in every direction
        Direction selectedFacing = Direction.from2DDataValue(List.of(17, 25, 33, 49).indexOf(height));
        helper.setBlock(at, ModBlocks.ATMOSPHERIC_DISTILLATION_TOWER.get().defaultBlockState()
            .setValue(PlantControllerBlock.LEGACY, false).setValue(PlantControllerBlock.FACING, selectedFacing)
            .setValue(PlantControllerBlock.LENGTH, height));
        var tower = helper.getBlockEntity(at, PlantControllerBlockEntity.class);
        var level = helper.getLevel();
        Direction facing = tower.getBlockState().getValue(PlantControllerBlock.FACING);
        var cells = PlantStructure.cells(tower.getBlockPos(), facing, tower.getBlockState());
        for (var cell : cells) if (cell.part() == PlantStructure.Part.POWER) level.setBlock(cell.pos(),
            ModBlocks.ENERGY_HATCH_EV.get().withPropertiesOf(cell.sample(facing)), Block.UPDATE_ALL);
        tower.assembleCreative();
        helper.assertTrue(tower.isFormed() && tower.getParallel() == TOWER_PARALLEL.get(height),
            "tower " + height + " must form with parallel " + TOWER_PARALLEL.get(height) + ": " + tower.describe().getString()
                + ", parallel " + tower.getParallel());
        List<PlantTankEntity> in = new ArrayList<>(), out = new ArrayList<>(), gas = new ArrayList<>();
        List<EnergyHatchBlockEntity> power = new ArrayList<>();
        for (var cell : cells) {
            var entity = level.getBlockEntity(cell.pos());
            switch (cell.part()) {
                case FLUID_IN -> {
                    assertPortFacing(helper, cell, facing);
                    in.add((PlantTankEntity) entity);
                }
                case FLUID_OUT -> {
                    int across = (cell.pos().getX() - tower.getBlockPos().getX()) * facing.getClockWise().getStepX()
                        + (cell.pos().getZ() - tower.getBlockPos().getZ()) * facing.getClockWise().getStepZ();
                    assertPortFacing(helper, cell, across < 0 ? facing.getCounterClockWise() : facing.getClockWise());
                    out.add((PlantTankEntity) entity);
                }
                case GAS_OUT -> {
                    assertPortFacing(helper, cell, Direction.UP);
                    gas.add((PlantTankEntity) entity);
                }
                case POWER -> power.add((EnergyHatchBlockEntity) entity);
                default -> {}
            }
        }
        in.getFirst().getTanks().get(0).fill(ModFluids.chemical("light_crude_oil"), 3000);
        in.getFirst().getTanks().get(1).fill(ModFluids.chemical("process_water"), 150);
        Fluid residue = ModFluids.chemical("atmospheric_residue");
        for (int t = 0; t < 300 && amount(tanks(out), residue) == 0; t++) {
            for (var hatch : power) hatch.storage().setEnergy(hatch.storage().getMaxEnergyStored());
            tower.tick();
        }
        var cuts = TOWER_CUTS.get(height);
        for (var cut : cuts.entrySet()) {
            int got = amount(tanks(cut.getKey().equals("refinery_gas") ? gas : out), ModFluids.chemical(cut.getKey()));
            helper.assertTrue(got == 3 * cut.getValue(), "tower " + height + " must yield " + 3 * cut.getValue() + " mB " + cut.getKey() + ", got " + got);
        }
        helper.assertTrue(tanks(out).stream().filter(t -> t.getAmount() > 0).count() == cuts.size() - 1,
            "tower " + height + " must yield only its own cuts");
        helper.assertTrue(tanks(in).stream().allMatch(t -> t.getAmount() == 0), "tower " + height + " must use up its feed");
        helper.assertTrue(!tower.buildable(41) && tower.buildable(49), "towers are 17, 25, 33 or 49 tall");
        helper.succeed();
    }

    private static void assertPortFacing(GameTestHelper helper, PlantStructure.Cell cell, Direction expected) {
        var state = helper.getLevel().getBlockState(cell.pos());
        helper.assertTrue(state.getValue(PlantTankBlock.FORMED) && state.getValue(PlantTankBlock.FACING) == expected,
            cell.part() + " should face " + expected + " when formed");
    }
}
