package regression;

import block.ModBlocks;
import blockentity.EnergyDisplay;
import com.google.gson.JsonParser;
import com.mojang.serialization.JsonOps;
import energy.EUEnergyStorageImpl;
import fluid.MachineTank;
import init.ModFluids;
import item.ModItems;
import machine.process.PlasticComponents;
import machine.process.ProcessCards;
import machine.process.ProcessMachineBlockEntity;
import machine.process.ProcessMachines;
import machine.utility.Utility;
import machine.utility.UtilityNetwork;
import machine.utility.UtilityPlantBlockEntity;
import net.minecraft.core.BlockPos;
import net.minecraft.gametest.framework.GameTestHelper;
import net.minecraft.resources.Identifier;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.Items;
import net.minecraft.world.level.block.Blocks;
import net.minecraft.world.level.material.Fluid;
import net.minecraft.world.level.material.Fluids;
import net.neoforged.neoforge.transfer.fluid.FluidResource;
import net.neoforged.neoforge.transfer.item.ItemResource;
import net.neoforged.neoforge.transfer.transaction.Transaction;
import recipe.ProcessRecipe.CardRequirement;

import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.function.Consumer;

/**
 * The M1 line: biological ethylene, and the utility shares that keep it running.
 * <p>
 * The boiler and pipe tests use the boiler's eight steam shares with liquefaction tanks, whose only
 * shipped recipe needs steam. The line tests drive every machine by hand the way the test press
 * tests do, so they do not depend on the game loop's timing; the network is reset whenever the
 * layout changes so that the next tick sees it.
 * </p>
 */
final class M1LineTests {
    private M1LineTests() {}

    static void register(Map<String, Consumer<GameTestHelper>> tests) {
        tests.put("m1_steam_shares", M1LineTests::steamShares);
        tests.put("m1_boiler_gas", M1LineTests::boilerGas);
        tests.put("m1_pipe_reach", M1LineTests::pipeReach);
        tests.put("m1_ethylene_line", M1LineTests::ethyleneLine);
        tests.put("m1_byproducts", M1LineTests::byproducts);
        tests.put("m2_pla_line", M1LineTests::plaLine);
        tests.put("m3_injection", M1LineTests::injection);
        tests.put("legacy_pla_layout", M1LineTests::legacyLayout);
        tests.put("m4_pvc", PvcLineTest::run);
        tests.put("m5_solvent", M1LineTests::solvent);
        tests.put("m6_colored_strand", M1LineTests::coloredStrand);
        tests.put("m7_drip", M1LineTests::drip);
        tests.put("m8_vulcanizer", M1LineTests::rubber);
        tests.put("n4_hexane_balance", M1LineTests::hexaneBalance);
        tests.put("n4_gas_recycle", M1LineTests::gasRecycle);
        tests.put("n4_ldpe_routes", M1LineTests::ldpeRoutes);
        tests.put("n4_legacy_polyethylene", M1LineTests::legacyPolyethylene);
        tests.put("n5_polypropylene_combined", M1LineTests::polypropyleneCombined);
        tests.put("n5_styrenics", M1LineTests::styrenics);
        tests.put("n5_synthetic_rubber", M1LineTests::syntheticRubber);
        tests.put("n6_vcm_chloride_loop", M1LineTests::vcmChlorideLoop);
        tests.put("n7_forming_lines", M1LineTests::formingLines);
        tests.put("n9_cases_and_pallets", M1LineTests::packing);
    }

    // ------------------------------------------------------------------ helpers

    private static final BlockPos ORIGIN = new BlockPos(1, 1, 1);

    private static ProcessMachineBlockEntity machine(GameTestHelper helper, String id, int x) {
        BlockPos pos = ORIGIN.offset(x, 0, 0);
        helper.setBlock(pos, ProcessMachines.get(id).block().get());
        return helper.getBlockEntity(pos, ProcessMachineBlockEntity.class);
    }

    private static EUEnergyStorageImpl energy(ProcessMachineBlockEntity machine) {
        return (EUEnergyStorageImpl) ((EnergyDisplay) machine).getEnergyStorage();
    }

    /** Tops the machine up and ticks it once; every hand-driven test does this before each tick. */
    private static void poweredTick(ProcessMachineBlockEntity machine) {
        energy(machine).setEnergy(energy(machine).getMaxEnergyStored());
        machine.tick();
    }

    private static void give(blockentity.MachineBlockEntity machine, int slot, ItemStack stack) {
        var handler = machine.getItemHandler();
        try (Transaction tx = Transaction.openRoot()) {
            if (handler.insert(slot, ItemResource.of(stack), stack.getCount(), tx) != stack.getCount())
                throw new IllegalStateException("Could not insert " + stack + " into slot " + slot + " of " + machine);
            tx.commit();
        }
    }

    /** A fresh utility round, so a layout built a moment ago is seen on the very next tick. */
    private static void newRound(GameTestHelper helper) {
        UtilityNetwork.of((ServerLevel) helper.getLevel()).clear();
    }

    private static UtilityNetwork network(GameTestHelper helper) {
        return UtilityNetwork.of((ServerLevel) helper.getLevel());
    }

    private static void check(GameTestHelper helper, boolean value, String message) {
        helper.assertTrue(value, message);
    }

    private static int count(ProcessMachineBlockEntity machine, int slot) {
        return machine.getItemHandler().getAmountAsInt(slot);
    }

    private static MachineTank input(ProcessMachineBlockEntity machine, int index) {
        return machine.getTanks().get(index);
    }

    private static MachineTank output(ProcessMachineBlockEntity machine, int index) {
        return machine.getTanks().get(machine.getInputTankCount() + index);
    }

    private static int amount(MachineTank tank, Fluid fluid) {
        return tank.getResource().getFluid().isSame(fluid) ? tank.getAmount() : 0;
    }

    /** Moves up to {@code amount} of {@code fluid} between two tanks; returns how much moved. */
    private static int transfer(MachineTank from, MachineTank to, Fluid fluid, int amount) {
        try (Transaction tx = Transaction.openRoot()) {
            FluidResource resource = FluidResource.of(fluid);
            int taken = from.extract(0, resource, amount, tx);
            int moved = to.insert(0, resource, taken, tx);
            if (moved < taken) from.insert(0, resource, taken - moved, tx);
            tx.commit();
            return moved;
        }
    }

    /** Carries a product tank into the next machine's input tank, the way a pump would. */
    private static int pump(ProcessMachineBlockEntity from, int fromTank, ProcessMachineBlockEntity to, int toTank,
                            Fluid fluid, int amount) {
        var source = output(from, fromTank);
        return source.isEmpty() ? 0 : transfer(source, input(to, toTank), fluid, amount);
    }

    /** A creative source touching the given spot: the machine there gets all the steam and cooling water it asks for. */
    private static void creativeUtilities(GameTestHelper helper, int x) {
        helper.setBlock(ORIGIN.offset(x, 0, 0), ModBlocks.CREATIVE_UTILITY_SOURCE.get());
    }

    /** A run of steam pipes behind the line, touching every machine from {@code from} to {@code to}. */
    private static void utilityBus(GameTestHelper helper, int from, int to) {
        for (int x = from; x < to; x++) helper.setBlock(ORIGIN.offset(x, 0, 1), ModBlocks.STEAM_PIPE.get());
        helper.setBlock(ORIGIN.offset(to, 0, 1), ModBlocks.CREATIVE_UTILITY_SOURCE.get());
    }

    // ------------------------------------------------------------------ utility shares

    /**
     * A boiler with gas in its second tank: the tank only takes a gas on the flammable tag, and one
     * charge of 250 mB fires the firebox for longer than a lump of coal would. Gas and the fuel slot
     * both feed the same firebox; the slot goes first when it holds something burnable.
     */
    private static void boilerGas(GameTestHelper helper) {
        newRound(helper);
        helper.setBlock(ORIGIN, ModBlocks.BOILER.get());
        UtilityPlantBlockEntity boiler = helper.getBlockEntity(ORIGIN, UtilityPlantBlockEntity.class);
        check(helper, boiler.getInputTankCount() == 2, "the boiler must have a water tank and a gas tank");
        boiler.getTank().fill(Fluids.WATER, 8_000);

        Fluid ethylene = ModFluids.chemical("ethylene");
        Fluid co2 = ModFluids.chemical("carbon_dioxide");
        MachineTank firebox = boiler.getTanks().get(1);
        check(helper, firebox.fill(co2, 1_000) == 0, "the firebox must not take a gas that is not flammable");
        check(helper, firebox.fill(ethylene, 500) == 500, "the firebox must take flammable gas");
        check(helper, boiler.ready(), "a boiler with gas and water must be ready");

        ProcessMachineBlockEntity tank = machine(helper, "liquefaction_tank", 1);
        give(tank, 0, new ItemStack(ModItems.ENZYME_PREPARATION.get()));
        input(tank, 0).fill(ModFluids.chemical("starch_slurry"), 1_000);

        newRound(helper);
        poweredTick(tank);
        newRound(helper);
        poweredTick(tank);
        boiler.tick();
        check(helper, boiler.occupied() == 1, "the boiler must hand its share to the tank, it serves " + boiler.occupied());
        check(helper, boiler.burningGas(), "the firebox must be running on gas when the fuel slot is empty");
        check(helper, firebox.getAmount() == 250, "one ignition must take 250 mB of gas, " + firebox.getAmount() + " is left");
        check(helper, boiler.getBurnTime() > UtilityPlantBlockEntity.GAS_SHARE_TICKS - 10,
            "one charge of gas must keep the firebox lit, " + boiler.getBurnTime() + " share ticks are left");
        helper.succeed();
    }

    /**
     * The boiler gives eight steam shares, so eight tanks next to it run and the ninth stays idle
     * with "missing_utility" and the numbers the menu shows.
     */
    private static void steamShares(GameTestHelper helper) {
        newRound(helper);
        helper.setBlock(ORIGIN, ModBlocks.BOILER.get());
        UtilityPlantBlockEntity boiler = helper.getBlockEntity(ORIGIN, UtilityPlantBlockEntity.class);
        give(boiler, 0, new ItemStack(Items.COAL_BLOCK, 4));
        boiler.getTank().fill(Fluids.WATER, 8_000);

        List<ProcessMachineBlockEntity> tanks = new ArrayList<>();
        for (int i = 1; i <= 9; i++) tanks.add(machine(helper, "liquefaction_tank", i));
        for (ProcessMachineBlockEntity tank : tanks) {
            give(tank, 0, new ItemStack(ModItems.ENZYME_PREPARATION.get()));
            input(tank, 0).fill(ModFluids.chemical("starch_slurry"), 1_000);
        }

        newRound(helper);
        for (ProcessMachineBlockEntity tank : tanks) poweredTick(tank);

        int running = 0, shortOfSteam = 0;
        ProcessMachineBlockEntity idle = null;
        for (ProcessMachineBlockEntity tank : tanks) {
            if (tank.currentRecipe() != null) running++;
            if ("missing_utility".equals(tank.reason())) { shortOfSteam++; idle = tank; }
        }
        check(helper, boiler.occupied() == 8, "the boiler must serve eight shares, it serves " + boiler.occupied());
        check(helper, running == 8, "eight tanks must run on eight shares, " + running + " do");
        check(helper, shortOfSteam == 1, "exactly one tank must report missing_utility, " + shortOfSteam + " do");
        check(helper, idle != null && idle.shortUtility() == Utility.STEAM, "the idle tank must be short of steam");
        check(helper, idle.neededShares() == 1 && idle.freeShares() == 0,
            "the idle tank must say it needs 1 share and 0 are free, it says "
                + idle.neededShares() + " and " + idle.freeShares());
        check(helper, count(idle, 0) == 1 && input(idle, 0).getAmount() >= 1_000, "the idle tank must keep its inputs");

        // the same layout hands out the same shares in a second round
        newRound(helper);
        for (ProcessMachineBlockEntity tank : tanks) poweredTick(tank);
        check(helper, boiler.occupied() == 8, "the second round must also serve eight shares");
        helper.succeed();
    }

    /** Steam crosses a run of pipes; breaking a pipe or running the boiler dry cuts the whole run off. */
    private static void pipeReach(GameTestHelper helper) {
        newRound(helper);
        helper.setBlock(ORIGIN, ModBlocks.BOILER.get());
        UtilityPlantBlockEntity boiler = helper.getBlockEntity(ORIGIN, UtilityPlantBlockEntity.class);
        give(boiler, 0, new ItemStack(Items.COAL_BLOCK, 2));
        boiler.getTank().fill(Fluids.WATER, 8_000);
        for (int i = 1; i <= 4; i++) helper.setBlock(ORIGIN.offset(i, 0, 0), ModBlocks.STEAM_PIPE.get());

        ProcessMachineBlockEntity tank = machine(helper, "liquefaction_tank", 5);
        give(tank, 0, new ItemStack(ModItems.ENZYME_PREPARATION.get()));
        input(tank, 0).fill(ModFluids.chemical("starch_slurry"), 4_000);

        newRound(helper);
        poweredTick(tank);
        check(helper, tank.currentRecipe() != null, "a run of pipes must carry steam to the tank");
        check(helper, network(helper).granted(tank.position(), Utility.STEAM) == 1, "the tank must hold one steam share");

        // break the line in the middle
        helper.setBlock(ORIGIN.offset(2, 0, 0), Blocks.AIR);
        newRound(helper);
        for (int i = 0; i < UtilityNetwork.PERIOD; i++) poweredTick(tank);
        check(helper, "missing_utility".equals(tank.reason()), "a broken pipe must cut the steam off, got '" + tank.reason() + "'");

        // mend it, then run the boiler dry while it burns
        helper.setBlock(ORIGIN.offset(2, 0, 0), ModBlocks.STEAM_PIPE.get());
        boiler.getTank().drain(8_000);
        newRound(helper);
        for (int i = 0; i < UtilityNetwork.PERIOD * 2; i++) poweredTick(tank);
        check(helper, "missing_utility".equals(tank.reason()), "the tank must say the steam is missing, got '" + tank.reason() + "'");
        int stalled = tank.getProgress();
        for (int i = 0; i < UtilityNetwork.PERIOD * 2; i++) poweredTick(tank);
        check(helper, tank.getProgress() == stalled, "a tank without steam must not advance, it went from "
            + stalled + " to " + tank.getProgress());
        helper.succeed();
    }

    // ------------------------------------------------------------------ the line

    /**
     * Potato to ethylene, one machine per step, every fluid carried over by hand. The line has eight
     * machines: wet mill, liquefaction, saccharification, fermenter, column, dehydration reactor,
     * dryer and vent stack. The dryer and the vent stack get the byproducts the other steps make, so
     * nothing fills up: distiller's grains out of the stillage, and the carbon dioxide burnt off.
     * The creative source beside the vent stack feeds the whole line its steam and cooling water.
     */
    private static void ethyleneLine(GameTestHelper helper) {
        newRound(helper);
        ProcessMachineBlockEntity mill = machine(helper, "wet_mill", 1);
        ProcessMachineBlockEntity liquefaction = machine(helper, "liquefaction_tank", 2);
        ProcessMachineBlockEntity saccharification = machine(helper, "saccharification_tank", 3);
        ProcessMachineBlockEntity fermenter = machine(helper, "fermenter", 4);
        ProcessMachineBlockEntity column = machine(helper, "distillation_column", 5);
        ProcessMachineBlockEntity reactor = machine(helper, "dehydration_reactor", 6);
        ProcessMachineBlockEntity dryer = machine(helper, "dryer", 7);
        ProcessMachineBlockEntity vent = machine(helper, "vent_stack", 8);
        // the bus sits one block behind the line, so every machine and the source are in one cluster
        utilityBus(helper, 1, 9);

        Fluid slurry = ModFluids.chemical("starch_slurry");
        Fluid mash = ModFluids.chemical("liquefied_mash");
        Fluid sugar = ModFluids.chemical("sugar_solution");
        Fluid wash = ModFluids.chemical("fermented_wash");
        Fluid co2 = ModFluids.chemical("carbon_dioxide");
        Fluid ethanol = ModFluids.chemical("ethanol");
        Fluid stillage = ModFluids.chemical("stillage");
        Fluid ethylene = ModFluids.chemical("ethylene");
        Fluid processWater = ModFluids.chemical("process_water");

        // two runs of the mill: 8 potatoes and 2 buckets of water make 2 litres of slurry
        give(mill, 0, new ItemStack(Items.POTATO, 8));
        input(mill, 0).fill(Fluids.WATER, 2_000);
        give(liquefaction, 0, new ItemStack(ModItems.ENZYME_PREPARATION.get(), 2));
        give(saccharification, saccharification.def().catalystIndex(), new ItemStack(ModItems.ENZYME_PREPARATION.get()));
        give(fermenter, fermenter.def().catalystIndex(), new ItemStack(ModItems.YEAST_CULTURE.get()));
        give(reactor, reactor.def().catalystIndex(), new ItemStack(ModItems.ACTIVATED_ALUMINA.get()));

        int millRuns = 0, liquefied = 0, saccharified = 0, fermented = 0, distilled = 0, dehydrated = 0;
        boolean millWasRunning = false;
        int tick = 0;
        for (; tick < 3_000; tick++) {
            if (tick % UtilityNetwork.PERIOD == 0) newRound(helper);
            // the pump between each pair of machines
            while (pump(mill, 0, liquefaction, 0, slurry, 1_000) == 1_000) liquefied++;
            while (pump(liquefaction, 0, saccharification, 0, mash, 1_000) == 1_000) saccharified++;
            while (pump(saccharification, 0, fermenter, 0, sugar, 1_000) == 1_000) fermented++;
            while (pump(fermenter, 0, column, 0, wash, 1_000) == 1_000) distilled++;
            while (pump(column, 0, reactor, 0, ethanol, 500) == 500) dehydrated++;
            // byproducts leave on their own machine
            while (transfer(output(fermenter, 1), input(vent, 0), co2, 250) == 250) {}
            while (transfer(output(column, 1), input(dryer, 0), stillage, 500) == 500) {}

            for (ProcessMachineBlockEntity machine : List.of(mill, liquefaction, saccharification, fermenter,
                column, reactor, dryer, vent)) poweredTick(machine);

            boolean millRunning = mill.currentRecipe() != null;
            if (millWasRunning && !millRunning) millRuns++;
            millWasRunning = millRunning;
            if (millRuns >= 2 && ethylene(reactor, ethylene) >= 1_000 && processWater(reactor, processWater) >= 500
                && count(dryer, dryer.def().outputStart()) >= 1) break;
        }

        check(helper, millRuns == 2, "the mill must have run twice, it ran " + millRuns + " time(s)");
        check(helper, liquefied >= 2 && saccharified >= 2 && fermented >= 2 && distilled >= 2 && dehydrated >= 2,
            "every step must have run twice: liquefied " + liquefied + ", saccharified " + saccharified
                + ", fermented " + fermented + ", distilled " + distilled + ", dehydrated " + dehydrated);
        check(helper, amount(output(reactor, 0), ethylene) == 1_000,
            "the line must end with 1 litre of ethylene, it has " + amount(output(reactor, 0), ethylene));
        check(helper, amount(output(reactor, 1), processWater) == 500,
            "the line must also make 500 mB of process water, it has " + amount(output(reactor, 1), processWater));
        check(helper, amount(input(dryer, 0), stillage) == 0, "the dryer must keep up with the stillage");
        check(helper, amount(input(vent, 0), co2) < 1_000,
            "the vent stack must keep up with the carbon dioxide, it holds " + amount(input(vent, 0), co2) + " mB");

        // nothing jammed: every machine is either idle or still has everything it needs
        for (ProcessMachineBlockEntity machine : List.of(mill, liquefaction, saccharification, fermenter,
            column, reactor, dryer, vent)) {
            check(helper, !"output_full".equals(machine.reason()) && !"tank_full".equals(machine.reason()),
                machine.def().id() + " jammed with '" + machine.reason() + "' after " + tick + " ticks");
        }
        helper.succeed();
    }

    /** Drives the sugar and recovery branches for ten minutes of machine time. */
    private static void plaLine(GameTestHelper helper) {
        newRound(helper);
        var mill = machine(helper, "wet_mill", 1);
        var fermenter = machine(helper, "fermenter", 2);
        var evaporator = machine(helper, "evaporator", 3);
        var oligomer = machine(helper, "oligomerization_reactor", 4);
        var depolymer = machine(helper, "depolymerization_reactor", 5);
        var crystals = machine(helper, "crystallizer", 6);
        var polymer = machine(helper, "polymerization_reactor", 7);
        var cutter = machine(helper, "strand_pelletizer", 8);
        var recovery = machine(helper, "evaporator", 9);
        var prep = machine(helper, "catalyst_prep_tank", 10);
        utilityBus(helper, 1, 11);
        give(fermenter, fermenter.def().catalystIndex(), new ItemStack(ModItems.LACTIC_CULTURE.get()));
        give(prep, 0, new ItemStack(ModItems.PURIFIED_TIN_DUST.get(), 4));
        input(prep, 0).fill(ModFluids.chemical("ethanol"), 500);
        for (var target : List.of(depolymer, polymer)) {
            for (int i = 0; i < 110; i++) poweredTick(prep);
            int slot = prep.def().outputStart();
            check(helper, count(prep, slot) == 1, "catalyst preparation must supply one catalyst");
            give(target, target.def().catalystIndex(), prep.getItemHandler().getResource(slot).toStack(1));
            prep.getItemHandler().set(slot, ItemResource.EMPTY, 0);
        }
        int fresh = 0, recycled = 0, mother = 0, fed = 0, pellets = 0;
        boolean wroteCard = false;
        for (int tick = 0; tick < 12000; tick++) {
            if (count(mill, 0) == 0) give(mill, 0, new ItemStack(Items.SUGAR_CANE, 64));
            input(mill, 0).fill(Fluids.WATER, 500);
            mill.getItemHandler().set(mill.def().outputStart(), ItemResource.EMPTY, 0);
            pump(mill, 0, fermenter, 0, ModFluids.chemical("sugar_solution"), 8000);
            pump(fermenter, 0, evaporator, 0, ModFluids.chemical("lactic_broth"), 8000);
            fresh += pump(evaporator, 0, oligomer, 0, ModFluids.chemical("lactic_acid"), 8000);
            recycled += pump(recovery, 0, oligomer, 0, ModFluids.chemical("lactic_acid"), 8000);
            output(evaporator, 1).drain(8000);
            output(oligomer, 1).drain(8000);
            pump(oligomer, 0, depolymer, 0, ModFluids.chemical("pla_oligomer"), 8000);
            pump(depolymer, 0, crystals, 0, ModFluids.chemical("crude_lactide"), 8000);
            mother += pump(crystals, 0, recovery, 0, ModFluids.chemical("lactide_mother_liquor"), 8000);
            int slot = crystals.def().outputStart();
            if (count(crystals, slot) > 0) {
                int n = count(crystals, slot);
                give(polymer, 0, crystals.getItemHandler().getResource(slot).toStack(n));
                crystals.getItemHandler().set(slot, ItemResource.EMPTY, 0);
                fed += n;
            }
            pump(polymer, 0, cutter, 0, ModFluids.chemical("pla_melt_film"), 8000);
            for (var m : List.of(mill, fermenter, evaporator, oligomer, depolymer, crystals, polymer, cutter, recovery)) poweredTick(m);
            if (!wroteCard && fed > 0) {
                check(helper, "no_card".equals(polymer.reason()), "polymerization requires a card");
                give(polymer, polymer.def().cardIndex(), machine.process.ProcessCards.write(
                    new recipe.ProcessRecipe.CardRequirement("pla", Map.of("grade", 2))));
                wroteCard = true;
            }
            int finished = count(cutter, cutter.def().outputStart());
            if (finished > 0) {
                check(helper, cutter.getItemHandler().getResource(cutter.def().outputStart()).toStack(1)
                    .is(ModItems.PLA_FILM_PELLET.get()), "film card must produce film pellets");
                pellets += finished;
                cutter.getItemHandler().set(cutter.def().outputStart(), ItemResource.EMPTY, 0);
            }
        }
        check(helper, fresh > 0 && recycled >= 1000 && pellets > 0, "both feeds and the pelletizer must run");
        check(helper, mother == input(recovery, 0).getAmount() + 2 * (recycled + output(recovery, 0).getAmount()),
            "mother liquor recovery drifted");
        var film=machine(helper,"single_screw_extruder",1);
        var winder=machine(helper,"film_winder",2);
        give(film,0,new ItemStack(ModItems.PLA_FILM_PELLET.get(),8));
        give(film,film.def().catalystIndex(),new ItemStack(ModItems.FILM_DIE.get()));
        newRound(helper);
        for(int t=0;t<205;t++) poweredTick(film);
        int bubbles=film.def().outputStart();
        give(winder,0,film.getItemHandler().getResource(bubbles).toStack(count(film,bubbles)));
        for(int t=0;t<125;t++) poweredTick(winder);
        var rolls=winder.getItemHandler().getResource(winder.def().outputStart()).toStack(count(winder,winder.def().outputStart()));
        check(helper,rolls.is(ModItems.PLA_FILM_ROLL.get()) && rolls.getCount()==2,"sugar line must supply two film rolls");
        var grid=net.minecraft.world.item.crafting.CraftingInput.of(2,1,List.of(rolls.copyWithCount(1),rolls.copyWithCount(1)));
        var assembly=helper.getLevel().recipeAccess().getRecipeFor(net.minecraft.world.item.crafting.RecipeType.CRAFTING,grid,helper.getLevel()).orElseThrow();
        check(helper,assembly.value().assemble(grid).is(ModItems.MULCH_FILM_PLA.get()),"two rolls must assemble into mulch");
        helper.succeed();
    }

    private static void solvent(GameTestHelper helper) {
        newRound(helper);
        var reactor=machine(helper,"polymerization_reactor",1);
        var centrifuge=machine(helper,"centrifuge",2);
        var dryer=machine(helper,"dryer",3);
        var tower=machine(helper,"solvent_recovery_tower",4);
        utilityBus(helper,1,4);
        var solvent=ModFluids.chemical("solvent_naphtha");
        int used=0, recovered=0, reserve=1000;
        for(int t=0;t<24000;t++) {
            if (count(reactor,0)==0 && reserve>=1000) {
                give(reactor,0,new ItemStack(ModItems.POLYOLEFIN_CATALYST.get()));
                input(reactor,0).fill(ModFluids.chemical("ethylene"),1000);
                input(reactor,1).fill(solvent,1000); reserve-=1000;used+=1000;
            }
            pump(reactor,0,centrifuge,0,ModFluids.chemical("pe_slurry"),1000);
            output(reactor,1).drain(1000);
            pump(centrifuge,0,tower,0,ModFluids.chemical("pe_mother_liquor"),900);
            int slot=centrifuge.def().outputStart();
            if(count(centrifuge,slot)>0) {
                give(dryer,0,centrifuge.getItemHandler().getResource(slot).toStack(count(centrifuge,slot)));
                centrifuge.getItemHandler().set(slot,ItemResource.EMPTY,0);
            }
            for(var m:List.of(reactor,centrifuge,dryer,tower)) poweredTick(m);
            int returned=output(dryer,0).drain(1000)+output(tower,0).drain(1000);
            reserve+=returned;recovered+=returned;
            if(reserve==980) reserve+=20;
            dryer.getItemHandler().set(dryer.def().outputStart(),ItemResource.EMPTY,0);
            tower.getItemHandler().set(tower.def().outputStart(),ItemResource.EMPTY,0);
        }
        int complete=recovered/980;
        check(helper,complete>35 && recovered%980<=100 && used/1000-complete<=1,"PE solvent inventory drifted: "+used+" / "+recovered);
        helper.succeed();
    }

    private static void coloredStrand(GameTestHelper helper) {
        newRound(helper);
        var extruder=machine(helper,"compounding_extruder",1);
        var pelletizer=machine(helper,"strand_pelletizer",2);
        utilityBus(helper,1,2);
        give(extruder,0,new ItemStack(ModItems.HDPE_INJECTION_PELLET.get(),4));
        give(extruder,1,new ItemStack(Items.RED_DYE,4));
        for(int t=0;t<105;t++) poweredTick(extruder);
        int slot=extruder.def().outputStart();
        var strand=extruder.getItemHandler().getResource(slot).toStack(count(extruder,slot));
        check(helper,strand.is(ModItems.STRAND.get()) && strand.getCount()==4,"red dye must create four strands");
        give(pelletizer,0,strand);
        for(int t=0;t<90;t++) poweredTick(pelletizer);
        var pellets=pelletizer.getItemHandler().getResource(pelletizer.def().outputStart()).toStack(1);
        check(helper,pellets.is(ModItems.COLOR_MASTERBATCH.get()) && pellets.get(net.minecraft.core.component.DataComponents.DYE)==net.minecraft.world.item.DyeColor.RED,"red masterbatch must retain its grade and color");
        helper.succeed();
    }

    private static void hexaneBalance(GameTestHelper helper) {
        var reactor = machine(helper, "pe_slurry_reactor", 1);
        var flash = machine(helper, "pe_flash_drum", 2);
        var centrifuge = machine(helper, "centrifuge", 3);
        var tower = machine(helper, "solvent_recovery_tower", 4);
        utilityBus(helper, 1, 4);
        newRound(helper);
        var solvent = ModFluids.chemical("hexane");
        give(reactor, reactor.def().catalystIndex(), new ItemStack(ModItems.POLYOLEFIN_CATALYST.get()));
        var card = new CardRequirement("pe_slurry", Map.of("comonomer", 3, "molecular_weight", 1));
        give(reactor, reactor.def().cardIndex(), ProcessCards.write(card));
        var stages = List.of(reactor, flash, centrifuge, tower);
        int ticksPerCharge = 600, charges = 48_000 / ticksPerCharge;
        int makeup = 0, recovered = 0, wetPowder = 0;
        for (int charge = 0; charge < charges; charge++) {
            input(reactor, 0).fill(ModFluids.chemical("ethylene"), 950);
            makeup += input(reactor, 1).fill(solvent, charge == 0 ? 1000 : 20);
            input(reactor, 2).fill(ModFluids.chemical("hydrogen"), 10);
            input(reactor, 3).fill(ModFluids.chemical("hexene"), 50);
            for (int tick = 0; tick < ticksPerCharge; tick++) {
                for (var stage : stages) poweredTick(stage);
                pump(reactor, 0, flash, 0, ModFluids.chemical("hdpe_film_slurry"), 2000);
                pump(flash, 0, centrifuge, 0, ModFluids.chemical("hdpe_film_flashed_slurry"), 2000);
                pump(centrifuge, 0, tower, 0, ModFluids.chemical("hexane_mother_liquor"), 1000);
            }
            check(helper, input(reactor, 1).isEmpty(), "The reactor must consume its full solvent charge");
            recovered += pump(tower, 0, reactor, 1, solvent, 1000);
            wetPowder += count(centrifuge, centrifuge.def().outputStart());
            centrifuge.getItemHandler().set(centrifuge.def().outputStart(), ItemResource.EMPTY, 0);
            tower.getItemHandler().set(tower.def().outputStart(), ItemResource.EMPTY, 0);
            check(helper, amount(input(reactor, 1), solvent) == 980 && output(tower, 0).isEmpty(),
                "Charge " + (charge + 1) + " must return exactly 980 mB of hexane");
        }
        check(helper, makeup == charges * 20 + 980 && recovered == charges * 980 && wetPowder == charges * 8,
            "Two days of slurry production must consume 20 mB of fresh hexane per charge and keep its circulating inventory");
        helper.succeed();
    }

    private static void gasRecycle(GameTestHelper helper) {
        var reactor = machine(helper, "fluidized_bed_reactor", 1);
        var cooler = machine(helper, "pe_cycle_cooler", 2);
        var compressor = machine(helper, "pe_cycle_compressor", 3);
        var degasser = machine(helper, "polymer_degasser", 4);
        utilityBus(helper, 1, 4);
        newRound(helper);
        give(reactor, reactor.def().catalystIndex(), new ItemStack(ModItems.POLYOLEFIN_CATALYST.get()));
        give(reactor, reactor.def().cardIndex(), ProcessCards.write(new CardRequirement("pe_gas", Map.of("comonomer", 3))));
        input(compressor, 0).fill(ModFluids.chemical("nitrogen"), 500);
        runBatch(compressor, 55);
        for (int lot = 0; lot < 4; lot++) {
            input(reactor, 0).fill(ModFluids.chemical("ethylene"), 900);
            input(reactor, 1).fill(ModFluids.chemical("hexene"), 100);
            input(reactor, 2).fill(ModFluids.chemical("hydrogen"), 10);
            moveFluid(helper, compressor, 0, reactor, 3, "polymer_cycle_gas", 500);
            runBatch(reactor, 140);
            moveFluid(helper, reactor, 0, cooler, 0, "warm_polymer_cycle_gas", 500);
            runBatch(cooler, 55);
            moveFluid(helper, cooler, 0, compressor, 0, "cool_polymer_cycle_gas", 500);
            runBatch(compressor, 55);
        }
        var powder = reactor.getItemHandler().getResource(reactor.def().outputStart()).toStack(32);
        check(helper, powder.is(ModItems.LLDPE_FILM_RAW_POWDER.get())
            && count(reactor, reactor.def().outputStart()) == 32, "The recycle charge must sustain four lots of LLDPE");
        give(degasser, 0, powder);
        input(degasser, 0).fill(ModFluids.chemical("nitrogen"), 400);
        runBatch(degasser, 320);
        check(helper, count(degasser, degasser.def().outputStart()) == 32, "The degassing line must return all four lots");
        helper.succeed();
    }

    private static void ldpeRoutes(GameTestHelper helper) {
        var primary = machine(helper, "pe_primary_compressor", 1);
        var secondary = machine(helper, "pe_high_pressure_compressor", 2);
        var reactor = machine(helper, "pe_tubular_reactor", 3);
        var high = machine(helper, "pe_high_pressure_separator", 4);
        var low = machine(helper, "pe_low_pressure_separator", 5);
        var cooler = machine(helper, "pe_recycle_cooler", 6);
        var pelletizer = machine(helper, "strand_pelletizer", 7);
        utilityBus(helper, 1, 7);
        newRound(helper);
        input(primary, 0).fill(ModFluids.chemical("ethylene"), 2000);
        runBatch(primary, 130);
        moveFluid(helper, primary, 0, secondary, 0, "compressed_ethylene", 2000);
        runBatch(secondary, 170);
        moveFluid(helper, secondary, 0, reactor, 0, "high_pressure_ethylene", 2000);
        for (String grade : List.of("film", "cable")) {
            give(reactor, 0, new ItemStack(grade.equals("film") ? ModItems.INITIATOR.get() : ModItems.PE_CABLE_INITIATOR.get()));
            runBatch(reactor, 170);
            moveFluid(helper, reactor, 0, high, 0, "ldpe_" + grade + "_effluent", 1000);
            runBatch(high, 80);
            moveFluid(helper, high, 0, low, 0, "ldpe_" + grade + "_melt", 800);
            runBatch(low, 80);
            moveFluid(helper, high, 1, cooler, 0, "waxy_ethylene", 200);
            moveFluid(helper, low, 0, cooler, 0, "waxy_ethylene", 50);
            var strands = low.getItemHandler().getResource(low.def().outputStart()).toStack(8);
            give(pelletizer, 0, strands);
            low.getItemHandler().set(low.def().outputStart(), ItemResource.EMPTY, 0);
            runBatch(pelletizer, 90);
            int slot = pelletizer.def().outputStart();
            var expected = grade.equals("film") ? ModItems.LDPE_FILM_PELLET.get() : ModItems.LDPE_CABLE_PELLET.get();
            check(helper, count(pelletizer, slot) == 8 && pelletizer.getItemHandler().getResource(slot).is(expected),
                "The " + grade + " initiator must select its own grade through pelletizing");
            pelletizer.getItemHandler().set(slot, ItemResource.EMPTY, 0);
        }
        runBatch(cooler, 130);
        moveFluid(helper, cooler, 0, primary, 0, "ethylene_recycle", 500);
        runBatch(primary, 40);
        check(helper, amount(output(primary, 0), ModFluids.chemical("compressed_ethylene")) == 500,
            "Recovered ethylene must re-enter primary compression");
        helper.succeed();
    }

    private static void legacyPolyethylene(GameTestHelper helper) {
        var ops = helper.getLevel().registryAccess().createSerializationContext(JsonOps.INSTANCE);
        var oldPellets = ItemStack.CODEC.parse(ops, JsonParser.parseString(
            """
            {"id":"iuce:bio_pe_pellet","count":16,"components":{"minecraft:dye":"green"}}
            """)).getOrThrow();
        check(helper, oldPellets.is(ModItems.HDPE_INJECTION_PELLET.get()) && oldPellets.getCount() == 16
            && oldPellets.get(net.minecraft.core.component.DataComponents.DYE) == net.minecraft.world.item.DyeColor.GREEN,
            "Old polyethylene pellets must retain count and color when remapped");
        var strands = ItemStack.CODEC.parse(ops, JsonParser.parseString(
            """
            {"id":"iuce:strand","count":4,"components":{"iuce:strand_product":"iuce:bio_pe_pellet"}}
            """)).getOrThrow();
        check(helper, Identifier.fromNamespaceAndPath("iuce", "hdpe_injection_pellet")
            .equals(strands.get(PlasticComponents.STRAND_PRODUCT.get())), "Old polyethylene strands must migrate their grade");
        helper.succeed();
    }

    private static void runBatch(ProcessMachineBlockEntity machine, int ticks) {
        for (int tick = 0; tick < ticks; tick++) poweredTick(machine);
    }

    private static void moveFluid(GameTestHelper helper, ProcessMachineBlockEntity from, int fromTank,
                                  ProcessMachineBlockEntity to, int toTank, String fluid, int expected) {
        int moved = pump(from, fromTank, to, toTank, ModFluids.chemical(fluid), expected);
        check(helper, moved == expected, "Expected " + expected + " mB of " + fluid + ", transferred " + moved);
    }

    private static void polypropyleneCombined(GameTestHelper helper) {
        var loop = machine(helper, "pp_loop_reactor", 1);
        var flash = machine(helper, "pp_flash_drum", 2);
        var bed = machine(helper, "fluidized_bed_reactor", 3);
        var compressor = machine(helper, "pp_recovery_compressor", 4);
        var degasser = machine(helper, "polymer_degasser", 5);
        utilityBus(helper, 1, 5);
        newRound(helper);
        var card = ProcessCards.write(new CardRequirement("pp_combined", Map.of("pp_grade", 3)));
        for (var m : List.of(loop, bed)) {
            give(m, m.def().cardIndex(), card.copy());
            give(m, m.def().catalystIndex(), new ItemStack(ModItems.POLYOLEFIN_CATALYST.get()));
        }
        input(loop, 0).fill(ModFluids.chemical("propylene"), 1200);
        runBatch(loop, 140);
        moveFluid(helper, loop, 0, flash, 0, "pp_combined_slurry", 1200);
        runBatch(flash, 75);
        moveFluid(helper, flash, 1, compressor, 0, "recovered_propylene", 200);
        runBatch(compressor, 70);
        moveFluid(helper, compressor, 0, loop, 0, "propylene", 200);
        moveFluid(helper, flash, 0, bed, 0, "pp_combined_bed_feed", 1000);
        input(bed, 1).fill(ModFluids.chemical("ethylene"), 100);
        input(bed, 2).fill(ModFluids.chemical("hydrogen"), 10);
        input(bed, 3).fill(ModFluids.chemical("polymer_cycle_gas"), 500);
        runBatch(bed, 160);
        moveItem(helper, bed, degasser, ModItems.PP_IMPACT_RAW_POWDER.get(), 10);
        input(degasser, 0).fill(ModFluids.chemical("nitrogen"), 100);
        runBatch(degasser, 90);
        check(helper, count(degasser, degasser.def().outputStart()) == 8, "Combined PP must degas to impact-grade powder");
        helper.succeed();
    }

    private static void styrenics(GameTestHelper helper) {
        var first = machine(helper, "styrene_stirred_reactor", 1);
        var second = machine(helper, "styrene_stirred_reactor", 2);
        var vacuum = machine(helper, "vacuum_devolatilizer", 3);
        var suspension = machine(helper, "styrene_suspension_reactor", 4);
        var centrifuge = machine(helper, "centrifuge", 5);
        var dryer = machine(helper, "dryer", 6);
        utilityBus(helper, 1, 6);
        newRound(helper);
        input(first, 0).fill(ModFluids.chemical("styrene"), 1000);
        runBatch(first, 120);
        moveFluid(helper, first, 0, second, 0, "styrene_prepolymer", 1000);
        runBatch(second, 130);
        moveFluid(helper, second, 0, vacuum, 0, "gpps_melt", 1000);
        runBatch(vacuum, 100);
        check(helper, count(vacuum, vacuum.def().outputStart()) == 8, "Vacuum unit must draw eight GPPS strands");
        moveFluid(helper, vacuum, 0, suspension, 0, "styrene", 100);
        input(suspension, 0).fill(ModFluids.chemical("styrene"), 900);
        input(suspension, 1).fill(ModFluids.chemical("deionized_water"), 500);
        input(suspension, 2).fill(ModFluids.chemical("pentane"), 100);
        give(suspension, 0, new ItemStack(ModItems.DISPERSANT.get()));
        give(suspension, 1, new ItemStack(ModItems.INITIATOR.get()));
        runBatch(suspension, 140);
        moveFluid(helper, suspension, 0, centrifuge, 0, "eps_suspension", 500);
        runBatch(centrifuge, 110);
        moveItem(helper, centrifuge, dryer, ModItems.EPS_WET_BEADS.get(), 8);
        runBatch(dryer, 105);
        check(helper, count(dryer, dryer.def().outputStart()) == 8, "Suspension route must finish eight expandable beads");
        helper.succeed();
    }

    private static void syntheticRubber(GameTestHelper helper) {
        var reactor = machine(helper, "emulsion_reactor", 1);
        var vacuum = machine(helper, "vacuum_devolatilizer", 2);
        var coagulator = machine(helper, "coagulation_tank", 3);
        var dewaterer = machine(helper, "dewatering_extruder", 4);
        var dryer = machine(helper, "dryer", 5);
        var baler = machine(helper, "rubber_baler", 6);
        utilityBus(helper, 1, 6);
        newRound(helper);
        input(reactor, 0).fill(ModFluids.chemical("butadiene"), 750);
        input(reactor, 1).fill(ModFluids.chemical("styrene"), 250);
        input(reactor, 2).fill(ModFluids.chemical("deionized_water"), 500);
        give(reactor, 0, new ItemStack(ModItems.DISPERSANT.get()));
        give(reactor, 1, new ItemStack(ModItems.INITIATOR.get()));
        runBatch(reactor, 130);
        moveFluid(helper, reactor, 0, reactor, 0, "sbr_prepolymer", 1500);
        runBatch(reactor, 140);
        moveFluid(helper, reactor, 0, vacuum, 0, "sbr_latex", 1500);
        runBatch(vacuum, 85);
        moveFluid(helper, vacuum, 0, coagulator, 0, "degassed_sbr_latex", 1400);
        give(coagulator, 0, new ItemStack(Items.BONE_MEAL));
        runBatch(coagulator, 100);
        moveItem(helper, coagulator, dewaterer, ModItems.SBR_COAGULUM.get(), 8);
        runBatch(dewaterer, 100);
        moveItem(helper, dewaterer, dryer, ModItems.SBR_DEWATERED_CRUMB.get(), 8);
        runBatch(dryer, 110);
        moveItem(helper, dryer, baler, ModItems.SBR_DRY_CRUMB.get(), 8);
        runBatch(baler, 90);
        check(helper, count(baler, baler.def().outputStart()) == 2, "The emulsion line must finish two SBR bales");
        helper.succeed();
    }

    private static void moveItem(GameTestHelper helper, ProcessMachineBlockEntity from, ProcessMachineBlockEntity to,
                                 net.minecraft.world.item.Item expectedItem, int expectedCount) {
        int slot = from.def().outputStart();
        var resource = from.getItemHandler().getResource(slot);
        check(helper, resource.is(expectedItem) && count(from, slot) == expectedCount,
            "Expected " + expectedCount + " units of " + expectedItem);
        give(to, 0, resource.toStack(expectedCount));
        from.getItemHandler().set(slot, ItemResource.EMPTY, 0);
    }

    private static void vcmChlorideLoop(GameTestHelper helper) {
        var direct = machine(helper, "ethylene_chlorinator", 1);
        var oxy = machine(helper, "oxychlorination_reactor", 2);
        var column = machine(helper, "edc_distillation_column", 3);
        var furnace = machine(helper, "edc_cracking_furnace", 4);
        var quench = machine(helper, "edc_quench_boiler", 5);
        var rectifier = machine(helper, "vcm_rectifier", 6);
        utilityBus(helper, 1, 6);
        newRound(helper);
        var ethylene = ModFluids.chemical("ethylene");
        var chlorine = ModFluids.chemical("chlorine");
        var hcl = ModFluids.chemical("hydrogen_chloride");
        var edc = ModFluids.chemical("crude_edc");
        var purified = ModFluids.chemical("purified_edc");
        var hot = ModFluids.chemical("hot_vcm");
        var crudeVcm = ModFluids.chemical("crude_ethylene_vcm");
        var water = ModFluids.chemical("process_water");
        var stages = List.of(direct, oxy, column, furnace, quench, rectifier);
        int ticksPerPair = 1000, pairs = 48_000 / ticksPerPair;
        int freshChlorine = 0, recycledHcl = 0, directEdc = 0, recycledEdc = 0, crackedEdc = 0, vcm = 0, steam = 0;
        for (int pair = 0; pair < pairs; pair++) {
            int charge = pair == 0 ? 1000 : 500;
            input(direct, 0).fill(ethylene, charge);
            freshChlorine += input(direct, 1).fill(chlorine, charge);
            input(oxy, 0).fill(ethylene, 500);
            input(quench, 1).fill(water, pair == 0 ? 400 : 300);
            for (int tick = 0; tick < ticksPerPair; tick++) {
                for (var stage : stages) poweredTick(stage);
                directEdc += pump(direct, 0, column, 0, edc, 2000);
                crackedEdc += pump(column, 0, furnace, 0, purified, 2000);
                pump(furnace, 0, quench, 0, hot, 2000);
                pump(quench, 0, rectifier, 0, crudeVcm, 1000);
                recycledHcl += pump(quench, 1, oxy, 1, hcl, 500);
                pump(oxy, 1, quench, 1, water, 100);
            }
            // Reserve the recovered EDC for the next pair; there is no external HCl feed.
            recycledEdc += pump(oxy, 0, column, 0, edc, 1000);
            check(helper, amount(input(column, 0), edc) == 1000 && input(oxy, 1).isEmpty() && output(quench, 1).isEmpty(),
                "Pair " + (pair + 1) + " must carry forward exactly one EDC charge and no stranded HCl");
            vcm += output(rectifier, 0).drain(950);
            steam += output(quench, 2).drain(400);
            rectifier.getItemHandler().set(rectifier.def().outputStart(), ItemResource.EMPTY, 0);
        }
        check(helper, freshChlorine == 500 * (pairs + 1) && recycledHcl == 500 * pairs
            && directEdc == 1000 * (pairs + 1) && recycledEdc == 1000 * pairs && crackedEdc == 2000 * pairs
            && directEdc + recycledEdc == crackedEdc + 1000, "The two-day chlorine and EDC ledger must close");
        check(helper, vcm == 950 * pairs && steam == 400 * pairs, "Each paired pass must recover 950 mB of VCM and 400 mB of steam");
        helper.succeed();
    }

    private static void formingLines(GameTestHelper helper) {
        var caster = machine(helper, "cast_film_line", 1);
        var former = machine(helper, "thermoformer", 2);
        var mixer = machine(helper, "internal_mixer", 3);
        var mill = machine(helper, "open_mill", 4);
        var calender = machine(helper, "calender", 5);
        var vulcanizer = machine(helper, "vulcanizer", 6);
        var crosslinker = machine(helper, "xlpe_crosslinker", 7);
        utilityBus(helper, 1, 7);
        newRound(helper);
        give(caster, 0, new ItemStack(ModItems.GPPS_PELLET.get(), 4));
        give(caster, caster.def().catalystIndex(), new ItemStack(ModItems.SHEET_DIE.get()));
        runBatch(caster, 120);
        moveItem(helper, caster, former, ModItems.THERMOFORMING_SHEET.get(), 4);
        give(former, former.def().catalystIndex(), new ItemStack(ModItems.TRAY_MOLD.get()));
        runBatch(former, 110);
        check(helper, count(former, former.def().outputStart()) == 4
            && former.getItemHandler().getResource(former.def().outputStart()).is(ModItems.PLASTIC_TRAY.get()),
            "Cast sheet must form four plastic trays");

        give(mixer, 0, new ItemStack(ModItems.SBR_BALE.get()));
        give(mixer, 1, new ItemStack(ModItems.SULFUR.get()));
        give(mixer, 2, new ItemStack(ModItems.CARBON_BLACK.get()));
        runBatch(mixer, 110);
        moveItem(helper, mixer, mill, ModItems.RUBBER_COMPOUND.get(), 12);
        runBatch(mill, 280);
        moveItem(helper, mill, calender, ModItems.MILLED_RUBBER.get(), 12);
        give(calender, 1, new ItemStack(Items.STRING, 2));
        give(calender, calender.def().catalystIndex(), new ItemStack(ModItems.SHEET_DIE.get()));
        runBatch(calender, 130);
        moveItem(helper, calender, vulcanizer, ModItems.REINFORCED_RUBBER_SHEET.get(), 4);
        give(vulcanizer, vulcanizer.def().catalystIndex(), new ItemStack(ModItems.BELT_MOLD.get()));
        runBatch(vulcanizer, 170);
        check(helper, count(vulcanizer, vulcanizer.def().outputStart()) == 2
            && vulcanizer.getItemHandler().getResource(vulcanizer.def().outputStart()).is(ModItems.REINFORCED_RUBBER_BELT.get()),
            "The laminated rubber stock must cure into two reinforced belts");

        give(crosslinker, 0, new ItemStack(ModItems.LDPE_CABLE_PELLET.get(), 8));
        give(crosslinker, 1, new ItemStack(ModItems.PE_CABLE_INITIATOR.get()));
        runBatch(crosslinker, 135);
        check(helper, count(crosslinker, crosslinker.def().outputStart()) == 16
            && crosslinker.getItemHandler().getResource(crosslinker.def().outputStart()).is(ModItems.XLPE_INSULATION.get()),
            "Crosslinking cable-grade LDPE must yield sixteen insulation layers");
        helper.succeed();
    }

    private static void packing(GameTestHelper helper) {
        var casePacker = machine(helper, "case_packer", 1);
        var palletizer = machine(helper, "palletizer", 2);
        utilityBus(helper, 1, 2);
        newRound(helper);
        give(casePacker, 0, new ItemStack(ModItems.STEEL_PLATE.get(), 64));
        var occupied = new ItemStack(ModBlocks.CRATE.get());
        occupied.set(net.minecraft.core.component.DataComponents.CONTAINER,
            net.minecraft.world.item.component.ItemContainerContents.fromItems(List.of(new ItemStack(Items.DIAMOND))));
        try (Transaction transaction = Transaction.openRoot()) {
            check(helper, casePacker.getAutomationItemHandler().insert(1, ItemResource.of(occupied), 1, transaction) == 0,
                "The packer must reject a case with existing contents");
            check(helper, casePacker.getAutomationItemHandler().insert(1, ItemResource.of(ModItems.STEEL_PLATE.get()), 1, transaction) == 0,
                "The empty crate slot must remain available when product backs up");
        }
        give(casePacker, 1, new ItemStack(ModBlocks.CRATE.get()));
        runBatch(casePacker, 50);
        var packed = casePacker.getItemHandler().getResource(casePacker.def().outputStart()).toStack(1);
        var contents = item.PackedGoodsItem.contents(packed);
        check(helper, contents != null && contents.product() == ModItems.STEEL_PLATE.get() && contents.units() == 64,
            "One crate must hold 64 units of the selected product");
        give(palletizer, 0, packed.copyWithCount(64));
        give(palletizer, 1, new ItemStack(ModItems.PLASTIC_TRAY.get()));
        give(palletizer, 2, new ItemStack(ModItems.STRETCH_WRAP.get()));
        runBatch(palletizer, 110);
        var pallet = palletizer.getItemHandler().getResource(palletizer.def().outputStart()).toStack(1);
        var palletContents = item.PackedGoodsItem.contents(pallet);
        check(helper, palletContents != null && palletContents.product() == ModItems.STEEL_PLATE.get() && palletContents.units() == 4096,
            "The palletizer must use all 64 matching crates");
        helper.succeed();
    }

    private static void drip(GameTestHelper helper) {
        var tankPos=new BlockPos(1,1,2);
        helper.setBlock(tankPos,ModBlocks.FLUID_TANK.get());
        var tank=helper.getBlockEntity(tankPos,blockentity.FluidTankBlockEntity.class).getTank();
        tank.fill(Fluids.WATER,1000);
        for(int x=2;x<10;x++) {
            var p=new BlockPos(x,1,2);
            helper.setBlock(p,ModBlocks.DRIP_PIPE.get().defaultBlockState().setValue(net.minecraft.world.level.block.state.properties.BlockStateProperties.HORIZONTAL_FACING,net.minecraft.core.Direction.EAST));
            for(int z:List.of(1,3)) helper.setBlock(new BlockPos(x,1,z),Blocks.FARMLAND);
        }
        for(int pass=0;pass<2;pass++) {
            if(pass==1)tank.drain(1000);
            for(int x=2;x<10;x++) {
                helper.getBlockEntity(new BlockPos(x,1,2),blockentity.DripPipeBlockEntity.class).refresh();
                for(int z:List.of(1,3))check(helper,net.neoforged.neoforge.common.FarmlandWaterManager.hasBlockWaterTicket(helper.getLevel(),helper.absolutePos(new BlockPos(x,1,z)))==(pass==0),"drip supply follows tank");
            }
        }
        helper.succeed();
    }

    private static void rubber(GameTestHelper helper) {
        newRound(helper);
        var plant=machine(helper,"vulcanizer",1);
        utilityBus(helper,1,2);
        give(plant,0,new ItemStack(ModItems.RUBBER_COMPOUND.get(),4));
        give(plant,plant.def().catalystIndex(),new ItemStack(ModItems.BELT_MOLD.get()));
        for(int t=0;t<165;t++) poweredTick(plant);
        check(helper,plant.getItemHandler().getResource(plant.def().outputStart()).getItem()==ModItems.RUBBER_BELT.get(),"steam and belt mold must vulcanize one belt");
        helper.succeed();
    }

    private static void legacyLayout(GameTestHelper helper) {
        var original = machine(helper, "polymerization_reactor", 1);
        give(original, 2, new ItemStack(ModItems.TIN_CATALYST.get()));
        give(original, 3, machine.process.ProcessCards.write(new recipe.ProcessRecipe.CardRequirement("pla", Map.of("grade", 2))));
        output(original, 0).setAmount(ModFluids.chemical("pla_melt_film"), 700);
        var registries = helper.getLevel().registryAccess();
        var tag = original.saveWithoutMetadata(registries);
        tag.remove("ProcessLayout");
        tag.put("tank0", tag.get("tank2").copy());
        tag.remove("tank1");
        tag.remove("tank2");
        var copy = machine(helper, "polymerization_reactor", 3);
        copy.loadWithComponents(net.minecraft.world.level.storage.TagValueInput.create(net.minecraft.util.ProblemReporter.DISCARDING,registries,tag));
        check(helper, copy.getItemHandler().getResource(copy.def().catalystIndex()).getItem() == ModItems.TIN_CATALYST.get(), "legacy catalyst moved");
        check(helper, copy.getItemHandler().getResource(copy.def().cardIndex()).toStack(1).has(machine.process.ProcessCards.TYPE.get()), "legacy card moved");
        check(helper, amount(output(copy, 0), ModFluids.chemical("pla_melt_film")) == 700, "legacy melt moved");
        helper.succeed();
    }

    private static void injection(GameTestHelper helper) {
        newRound(helper);
        var dry = machine(helper, "dehumidifying_dryer", 1);
        var mold = machine(helper, "injection_molder", 2);
        var grind = machine(helper, "plastic_granulator", 3);
        utilityBus(helper, 1, 3);
        give(dry, 0, new ItemStack(ModItems.PLA_INJECTION_PELLET.get(), 8));
        give(mold, 0, new ItemStack(ModItems.PLA_INJECTION_PELLET.get(), 8));
        give(mold, mold.def().catalystIndex(), new ItemStack(ModItems.BRICK_MOLD.get()));
        poweredTick(mold);
        check(helper, mold.reason().equals("needs_drying"), "wet PLA must stop the injection molder");
        for (int tick = 0; tick < 105; tick++) poweredTick(dry);
        var dried = dry.getItemHandler().getResource(dry.def().outputStart());
        check(helper, dried.toStack(1).has(machine.process.PlasticComponents.DRIED.get()), "dryer must mark the batch");
        mold.getItemHandler().set(0, dried, 8);
        for (int tick = 0; tick < 401; tick++) poweredTick(mold);
        int out = mold.def().outputStart();
        check(helper, count(mold, out) == 32 && count(mold, out+1) == 4, "four shots must yield 32 bricks and four sprues");
        give(grind, 0, mold.getItemHandler().getResource(out+1).toStack(4));
        for (int tick = 0; tick < 65; tick++) poweredTick(grind);
        check(helper, count(grind, grind.def().outputStart()) == 1, "four sprues return one pellet");
        mold.getItemHandler().set(out, ItemResource.EMPTY, 0);
        mold.getItemHandler().set(0, dried, 6);
        mold.getItemHandler().set(mold.def().catalystIndex(), ItemResource.of(new ItemStack(ModItems.CRATE_MOLD.get())), 1);
        for (int tick = 0; tick < 105; tick++) poweredTick(mold);
        check(helper, mold.getItemHandler().getResource(out).toStack(1).is(ModBlocks.CRATE.get().asItem()), "crate mold must produce a crate");
        helper.succeed();
    }

    private static int ethylene(ProcessMachineBlockEntity reactor, Fluid ethylene) {
        return amount(output(reactor, 0), ethylene);
    }

    private static int processWater(ProcessMachineBlockEntity reactor, Fluid processWater) {
        return amount(output(reactor, 1), processWater);
    }

    /** Carbon dioxide vents and stillage dries, but the vent stack refuses anything but a ventable gas. */
    private static void byproducts(GameTestHelper helper) {
        newRound(helper);
        ProcessMachineBlockEntity vent = machine(helper, "vent_stack", 3);
        ProcessMachineBlockEntity dryer = machine(helper, "dryer", 1);
        creativeUtilities(helper, 2);

        Fluid co2 = ModFluids.chemical("carbon_dioxide");
        Fluid stillage = ModFluids.chemical("stillage");
        Fluid ethanol = ModFluids.chemical("ethanol");

        input(vent, 0).fill(co2, 1_000);
        input(dryer, 0).fill(stillage, 1_000);

        int ticks = 0;
        for (; ticks < 400; ticks++) {
            if (ticks % UtilityNetwork.PERIOD == 0) newRound(helper);
            poweredTick(vent);
            poweredTick(dryer);
            if (amount(input(vent, 0), co2) == 0 && amount(input(dryer, 0), stillage) == 0) break;
        }
        check(helper, amount(input(vent, 0), co2) == 0, "the vent stack must take a litre of carbon dioxide");
        check(helper, amount(input(dryer, 0), stillage) == 0, "the dryer must take a litre of stillage");
        check(helper, count(dryer, dryer.def().outputStart()) == 2,
            "a litre of stillage must give two distiller's grains, got " + count(dryer, dryer.def().outputStart()));

        // ethanol is not ventable, so the vent stack refuses it at the tank rather than running
        check(helper, input(vent, 0).fill(ethanol, 1_000) == 0, "the vent stack must not take ethanol");
        check(helper, input(vent, 0).isEmpty(), "the vent stack's tank must stay empty");
        check(helper, vent.currentRecipe() == null, "the vent stack must not run on ethanol");
        helper.succeed();
    }
}
