package regression;

import blockentity.EnergyDisplay;
import energy.EUEnergyStorageImpl;
import fluid.MachineTank;
import init.ModFluids;
import machine.process.ProcessMachineBlockEntity;
import machine.process.ProcessMachines;
import net.minecraft.core.BlockPos;
import net.minecraft.gametest.framework.GameTestHelper;
import net.minecraft.world.level.material.Fluid;

import java.util.List;
import java.util.Map;
import java.util.function.Consumer;

/** Stage 3 N2 crude distillation front end: the desalter, the fired heater and the small atmospheric column. */
final class N2Tests {
    private N2Tests() {}

    static void register(Map<String, Consumer<GameTestHelper>> tests) {
        tests.put("desalter_desalting", N2Tests::desalter);
        tests.put("fired_heater_fuels", N2Tests::heater);
        tests.put("atmospheric_column_small_cuts", N2Tests::column);
    }

    /** A chemical fluid id and an amount in mB. */
    private record Amount(String fluid, int mb) {}

    /** A finished run: the machine's tanks with the input tanks first, the ticks taken and the EU spent. */
    private record Run(List<MachineTank> tanks, int inputs, int ticks, long spent) {
        List<MachineTank> in() { return tanks.subList(0, inputs); }
        List<MachineTank> out() { return tanks.subList(inputs, tanks.size()); }
    }

    private static int amount(List<MachineTank> tanks, Fluid fluid) {
        return tanks.stream().filter(t -> t.getResource().getFluid().isSame(fluid)).mapToInt(MachineTank::getAmount).sum();
    }

    /**
     * Input: the machine id, the x to place it at, its expected input and output tank counts, and the fluids
     * poured into the input tanks in order. Output: the run after ticking with the buffer refilled to full
     * before every tick until any output tank holds fluid (at most 400 ticks).
     */
    private static Run run(GameTestHelper helper, String id, int x, int inputs, int outputs, Amount... fill) {
        BlockPos pos = new BlockPos(x, 1, 1);
        helper.setBlock(pos, ProcessMachines.get(id).block().get());
        var machine = helper.getBlockEntity(pos, ProcessMachineBlockEntity.class);
        List<MachineTank> tanks = machine.getTanks();
        helper.assertTrue(machine.getInputTankCount() == inputs && tanks.size() == inputs + outputs,
            id + " must have " + inputs + " fluid inputs and " + outputs + " fluid outputs");
        for (int i = 0; i < fill.length; i++) tanks.get(i).fill(ModFluids.chemical(fill[i].fluid()), fill[i].mb());
        EUEnergyStorageImpl energy = (EUEnergyStorageImpl) ((EnergyDisplay) machine).getEnergyStorage();
        long full = energy.getMaxEnergyStored(), spent = 0;
        int ticks = 0;
        List<MachineTank> out = tanks.subList(inputs, tanks.size());
        while (ticks < 400 && out.stream().allMatch(t -> t.getAmount() == 0)) {
            energy.setEnergy(full);
            machine.tick();
            spent += full - energy.getEnergyStored();
            ticks++;
        }
        return new Run(tanks, inputs, ticks, spent);
    }

    /** Input: a run and its expected ticks, EU and outputs. Fails the test on a mismatch or on an input left over. */
    private static void expect(GameTestHelper helper, String what, Run run, int ticks, long eu, Amount... outputs) {
        helper.assertTrue(run.ticks() == ticks && run.spent() == eu,
            what + " must take " + ticks + " ticks and " + eu + " EU, took " + run.ticks() + " ticks, " + run.spent() + " EU");
        for (Amount o : outputs) {
            int got = amount(run.out(), ModFluids.chemical(o.fluid()));
            helper.assertTrue(got == o.mb(), what + " must yield " + o.mb() + " mB " + o.fluid() + ", got " + got);
        }
        helper.assertTrue(run.in().stream().allMatch(t -> t.getAmount() == 0), what + " must use up its inputs");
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

    /** Fired heater. Input: 1000 mB desalted crude of either grade and 100 mB of each of the three fuel gases. Output: after 50 ticks and 6400 EU, 1000 mB hot crude. */
    private static void heater(GameTestHelper helper) {
        int x = 1;
        for (String g : List.of("light", "heavy")) for (String fuel : List.of("refinery_gas", "methane", "associated_gas")) {
            Run run = run(helper, "fired_heater", x, 2, 1, new Amount("desalted_" + g + "_crude", 1000), new Amount(fuel, 100));
            expect(helper, "fired heater " + g + " on " + fuel, run, 50, 6400, new Amount("hot_" + g + "_crude", 1000));
            x += 2;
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
}
