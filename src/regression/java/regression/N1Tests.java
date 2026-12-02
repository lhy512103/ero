package regression;

import block.ModBlocks;
import block.PlantControllerBlock;
import blockentity.EnergyHatchBlockEntity;
import blockentity.PlantControllerBlockEntity;
import blockentity.PlantTankEntity;
import blockentity.EnergyDisplay;
import energy.EUEnergyStorageImpl;
import fluid.MachineTank;
import init.ModFluids;
import item.ModItems;
import machine.process.ProcessMachineBlockEntity;
import machine.process.ProcessMachines;
import multiblock.PlantStructure;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.gametest.framework.GameTestHelper;
import net.minecraft.network.chat.Component;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.ChunkPos;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.Blocks;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.level.material.Fluid;
import net.neoforged.neoforge.transfer.item.ItemResource;
import net.neoforged.neoforge.transfer.transaction.Transaction;
import world.OilReservoirData;

import java.util.EnumMap;
import java.util.List;
import java.util.Map;
import java.util.function.Consumer;

/** Stage 3 N1 oil production: oil shale, the retort furnace, the pumpjack, the three-phase separator and the gas processing unit. */
final class N1Tests {
    private N1Tests() {}

    static void register(Map<String, Consumer<GameTestHelper>> tests) {
        tests.put("retort_furnace_shale_oil", N1Tests::retort);
        tests.put("pumpjack_well_fluid", N1Tests::pumpjack);
        tests.put("three_phase_separator_split", N1Tests::separator);
        tests.put("gas_processing_unit_split", N1Tests::gasUnit);
    }

    /** Four oil shale become three spent shale and 250 mB of shale oil; the machine then idles. */
    private static void retort(GameTestHelper helper) {
        BlockPos pos = new BlockPos(1, 1, 1);
        helper.setBlock(pos, ProcessMachines.get("retort_furnace").block().get());
        var machine = helper.getBlockEntity(pos, ProcessMachineBlockEntity.class);
        helper.assertTrue(machine.getInputTankCount() == 0 && machine.getTanks().size() == 1,
            "Retort furnace must have one fluid output and no fluid input");
        // eight shale: enough for two runs, so the test also sees the second batch start and finish
        ItemStack shale = new ItemStack(ModBlocks.OIL_SHALE.get(), 8);
        try (Transaction tx = Transaction.openRoot()) {
            int moved = machine.getItemHandler().insert(0, ItemResource.of(shale), shale.getCount(), tx);
            helper.assertTrue(moved == shale.getCount(), "Retort furnace must accept oil shale, took " + moved);
            tx.commit();
        }
        Fluid oil = ModFluids.chemical("shale_oil");
        MachineTank tank = machine.getTanks().get(0);
        int out = machine.def().outputStart();
        EUEnergyStorageImpl energy = (EUEnergyStorageImpl) ((EnergyDisplay) machine).getEnergyStorage();
        for (int t = 0; t < 1000 && machine.getItemHandler().getAmountAsInt(out) < 6; t++) {
            energy.setEnergy(energy.getMaxEnergyStored());
            machine.tick();
        }
        helper.assertTrue(machine.getItemHandler().getAmountAsInt(0) == 0, "All oil shale must be retorted");
        helper.assertTrue(machine.getItemHandler().getResource(out).toStack(1).is(ModItems.SPENT_SHALE.get())
            && machine.getItemHandler().getAmountAsInt(out) == 6,
            "Two runs must leave 6 spent shale, got " + machine.getItemHandler().getAmountAsInt(out));
        helper.assertTrue(tank.getResource().getFluid().isSame(oil) && tank.getAmount() == 500,
            "Two runs must make 500 mB shale oil, got " + tank.getAmount());
        helper.succeed();
    }

    /**
     * Pumpjack. On a chunk without oil it forms (no item hatches needed) and reports no reservoir. On a chunk
     * with oil it reports starved without power; 20 ticks of 128 EU make one stroke of 400 mB of that reservoir's
     * well fluid, taking 400 mB from the reservoir; with 100 mB produced water in the input hatch the next stroke
     * uses the water, still yields 400 mB and takes only 200 mB. Built at y 200 inside chunks picked from the
     * seed, because the arena's own chunk may hold no oil; the blocks are removed afterwards.
     */
    private static void pumpjack(GameTestHelper helper) {
        ServerLevel level = helper.getLevel();
        long seed = level.getSeed();
        ChunkPos oil = null, dry = null;
        // row 113 is used by no other test, so its reservoirs are untouched apart from earlier runs of this one
        for (int x = 0; x < 400 && (oil == null || dry == null); x++) {
            ChunkPos pos = new ChunkPos(x, 113);
            if (OilReservoirData.natural(seed, pos) == null) { if (dry == null) dry = pos; }
            else if (oil == null) oil = pos;
        }
        helper.assertTrue(oil != null && dry != null, "Need a chunk with oil and one without in 400 chunks");
        var data = OilReservoirData.get(level);
        Fluid well = ModFluids.chemical(switch (data.current(level, oil).type()) {
            case LIGHT -> "light_well_fluid"; case HEAVY -> "heavy_well_fluid"; case GASSY -> "gassy_well_fluid"; });
        Fluid water = ModFluids.chemical("produced_water");
        try {
            var idle = placePumpjack(level, dry);
            helper.assertTrue(idle.isFormed(), "Pumpjack must form without item hatches: " + idle.describe().getString());
            idle.tick();
            helper.assertTrue(idle.describe().equals(Component.translatable("message.iuce.plant.no_reservoir")),
                "Pumpjack without oil must say so, got " + idle.describe().getString());

            var machine = placePumpjack(level, oil);
            helper.assertTrue(machine.isFormed(), "Pumpjack must form: " + machine.describe().getString());
            var hatches = new EnumMap<PlantStructure.Part, BlockPos>(PlantStructure.Part.class);
            for (var cell : PlantStructure.cells(machine.getBlockPos(), Direction.NORTH, machine.getBlockState()))
                hatches.putIfAbsent(cell.part(), cell.pos());
            var energy = ((EnergyHatchBlockEntity) level.getBlockEntity(hatches.get(PlantStructure.Part.POWER))).storage();
            var tankIn = ((PlantTankEntity) level.getBlockEntity(hatches.get(PlantStructure.Part.FLUID_IN))).getTanks();
            var tankOut = ((PlantTankEntity) level.getBlockEntity(hatches.get(PlantStructure.Part.FLUID_OUT))).getTanks();
            long before = data.current(level, oil).amount();

            machine.tick();
            helper.assertTrue(machine.describe().equals(Component.translatable("message.iuce.plant.pump_starved")) && !machine.isWorking(),
                "Unpowered pumpjack must stop, got " + machine.describe().getString());

            energy.setEnergy(20 * 128);
            for (int t = 0; t < 20; t++) machine.tick();
            helper.assertTrue(energy.getEnergyStored() == 0, "A stroke must cost 20 x 128 EU, left " + energy.getEnergyStored());
            helper.assertTrue(amount(tankOut, well) == 400, "A stroke must pump 400 mB well fluid, got " + amount(tankOut, well));
            helper.assertTrue(data.current(level, oil).amount() == before - 400, "A stroke must take 400 mB from the reservoir");
            helper.assertTrue(machine.describe().equals(Component.translatable("message.iuce.plant.pumping")) && machine.isWorking(),
                "Paid pumpjack must report pumping, got " + machine.describe().getString());
            machine.tick();
            helper.assertTrue(amount(tankOut, well) == 400 && !machine.isWorking(), "Out of power the pumpjack must not pump");

            tankIn.get(0).fill(water, 100);
            energy.setEnergy(20 * 128);
            for (int t = 0; t < 20; t++) machine.tick();
            helper.assertTrue(amount(tankOut, well) == 800, "Reinjected stroke must still pump 400 mB, total " + amount(tankOut, well));
            helper.assertTrue(amount(tankIn, water) == 0, "Reinjection must use 100 mB produced water");
            helper.assertTrue(data.current(level, oil).amount() == before - 600, "Reinjected stroke must take only 200 mB from the reservoir");
        } finally {
            removePumpjack(level, dry);
            removePumpjack(level, oil);
        }
        helper.succeed();
    }

    /** Output: the formed-style pumpjack controller facing north. Read at run time, after the block registry is bound. */
    private static BlockState pumpjackNorth() {
        return ModBlocks.PUMPJACK.get().defaultBlockState()
            .setValue(PlantControllerBlock.LEGACY, false).setValue(PlantControllerBlock.FACING, Direction.NORTH);
    }

    /** Controller spot in a chunk: facing north at x 8, z 2, y 200, so the 5 x 9 x 9 machine stays inside the chunk. */
    private static BlockPos pumpjackAt(ChunkPos chunk) { return new BlockPos((chunk.x() << 4) + 8, 200, (chunk.z() << 4) + 2); }

    /** Input: a chunk. Output: the formed pumpjack controller built there; the chunk stays force-loaded until removed. */
    private static PlantControllerBlockEntity placePumpjack(ServerLevel level, ChunkPos chunk) {
        level.setChunkForced(chunk.x(), chunk.z(), true);
        level.getChunk(chunk.x(), chunk.z());
        BlockPos at = pumpjackAt(chunk);
        level.setBlock(at, pumpjackNorth(), Block.UPDATE_ALL);
        var machine = (PlantControllerBlockEntity) level.getBlockEntity(at);
        machine.assembleCreative();
        return machine;
    }

    /** Input: a chunk a pumpjack may have been built in, or null. Clears the machine's bounds and releases the chunk. */
    private static void removePumpjack(ServerLevel level, ChunkPos chunk) {
        if (chunk == null) return;
        var box = PlantStructure.bounds(pumpjackAt(chunk), Direction.NORTH, pumpjackNorth());
        for (BlockPos pos : BlockPos.betweenClosed(box.minX(), box.minY(), box.minZ(), box.maxX(), box.maxY(), box.maxZ()))
            level.setBlock(pos, Blocks.AIR.defaultBlockState(), Block.UPDATE_CLIENTS);
        level.setChunkForced(chunk.x(), chunk.z(), false);
    }

    /** Input: tanks and a fluid. Output: mB of that fluid across the tanks. */
    private static int amount(List<MachineTank> tanks, Fluid fluid) {
        return tanks.stream().filter(t -> t.getResource().getFluid().isSame(fluid)).mapToInt(MachineTank::getAmount).sum();
    }

    /** One well fluid and what 1000 mB of it splits into, in mB. */
    private record Split(String well, String crude, int oil, int gas, int water) {}

    /**
     * Three-phase separator. Input: 1000 mB of each well fluid and 12800 EU in the buffer.
     * Output: after exactly 50 ticks and all 12800 EU, that fluid's crude oil, associated gas and
     * produced water in the three output tanks, with the well fluid used up.
     */
    private static void separator(GameTestHelper helper) {
        List<Split> splits = List.of(
            new Split("light_well_fluid", "light_crude_oil", 600, 150, 250),
            new Split("heavy_well_fluid", "heavy_crude_oil", 500, 50, 450),
            new Split("gassy_well_fluid", "light_crude_oil", 350, 400, 250));
        Fluid gas = ModFluids.chemical("associated_gas"), water = ModFluids.chemical("produced_water");
        for (int i = 0; i < splits.size(); i++) {
            Split split = splits.get(i);
            BlockPos pos = new BlockPos(1 + 2 * i, 1, 1);
            helper.setBlock(pos, ProcessMachines.get("three_phase_separator").block().get());
            var machine = helper.getBlockEntity(pos, ProcessMachineBlockEntity.class);
            helper.assertTrue(machine.getInputTankCount() == 1 && machine.getTanks().size() == 4,
                "Separator must have one fluid input and three fluid outputs");
            Fluid well = ModFluids.chemical(split.well()), crude = ModFluids.chemical(split.crude());
            List<MachineTank> in = machine.getTanks().subList(0, 1), out = machine.getTanks().subList(1, 4);
            in.get(0).fill(well, 1000);
            EUEnergyStorageImpl energy = (EUEnergyStorageImpl) ((EnergyDisplay) machine).getEnergyStorage();
            energy.setEnergy(12800);
            int ticks = 0;
            while (ticks < 200 && amount(out, crude) == 0) { machine.tick(); ticks++; }
            helper.assertTrue(ticks == 50 && energy.getEnergyStored() == 0,
                split.well() + " must take 50 ticks and 12800 EU, took " + ticks + " ticks, " + energy.getEnergyStored() + " EU left");
            helper.assertTrue(amount(out, crude) == split.oil() && amount(out, gas) == split.gas() && amount(out, water) == split.water(),
                split.well() + " must split into " + split + ", got " + amount(out, crude) + "/" + amount(out, gas) + "/" + amount(out, water));
            helper.assertTrue(amount(in, well) == 0, split.well() + " must be used up");
        }
        helper.succeed();
    }

    /**
     * Gas processing unit. Input: 1000 mB associated gas and a buffer refilled to 16000 EU before every tick
     * (the recipe's 25600 EU exceeds the buffer). Output: after exactly 100 ticks and 25600 EU spent in total,
     * 650 mB methane, 200 mB ethane and 150 mB propane in the three output tanks, with the associated gas used up.
     */
    private static void gasUnit(GameTestHelper helper) {
        BlockPos pos = new BlockPos(1, 1, 1);
        helper.setBlock(pos, ProcessMachines.get("gas_processing_unit").block().get());
        var machine = helper.getBlockEntity(pos, ProcessMachineBlockEntity.class);
        helper.assertTrue(machine.getInputTankCount() == 1 && machine.getTanks().size() == 4,
            "Gas unit must have one fluid input and three fluid outputs");
        Fluid gas = ModFluids.chemical("associated_gas");
        Fluid methane = ModFluids.chemical("methane"), ethane = ModFluids.chemical("ethane"), propane = ModFluids.chemical("propane");
        List<MachineTank> in = machine.getTanks().subList(0, 1), out = machine.getTanks().subList(1, 4);
        in.get(0).fill(gas, 1000);
        EUEnergyStorageImpl energy = (EUEnergyStorageImpl) ((EnergyDisplay) machine).getEnergyStorage();
        long full = energy.getMaxEnergyStored(), spent = 0;
        int ticks = 0;
        while (ticks < 300 && amount(out, methane) == 0) {
            energy.setEnergy(full);
            machine.tick();
            spent += full - energy.getEnergyStored();
            ticks++;
        }
        helper.assertTrue(ticks == 100 && spent == 25600,
            "Gas unit must take 100 ticks and 25600 EU, took " + ticks + " ticks, " + spent + " EU");
        helper.assertTrue(amount(out, methane) == 650 && amount(out, ethane) == 200 && amount(out, propane) == 150,
            "Gas unit must split into 650/200/150, got " + amount(out, methane) + "/" + amount(out, ethane) + "/" + amount(out, propane));
        helper.assertTrue(amount(in, gas) == 0, "Associated gas must be used up");
        helper.succeed();
    }
}
