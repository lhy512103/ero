package regression;

import block.ModBlocks;
import net.minecraft.gametest.framework.GameTestHelper;
import net.minecraft.core.BlockPos;
import net.minecraft.world.level.ChunkPos;
import world.OilReservoirData;

import java.util.Map;
import java.util.function.Consumer;

/** Stage 3 N0 framework: EV hatch tier and deterministic oil reservoirs. */
final class N0Tests {
    private N0Tests() {}

    static void register(Map<String, Consumer<GameTestHelper>> tests) {
        tests.put("ev_energy_hatch_tier", N0Tests::evHatch);
        tests.put("oil_reservoir_draw_and_floor", N0Tests::oil);
    }

    private static void evHatch(GameTestHelper helper) {
        BlockPos pos = new BlockPos(1, 1, 1);
        helper.setBlock(pos, ModBlocks.ENERGY_HATCH_EV.get());
        var hatch = helper.getBlockEntity(pos, blockentity.EnergyHatchBlockEntity.class);
        helper.assertTrue(hatch.parallel() == 256, "EV hatch must allow 256 parallel, got " + hatch.parallel());
        helper.assertTrue(hatch.storage().getMaxEnergyStored() == 320000, "EV hatch must buffer 320k EU");
        helper.succeed();
    }

    private static void oil(GameTestHelper helper) {
        var level = helper.getLevel();
        long seed = level.getSeed();
        ChunkPos found = null;
        for (int x = 0; x < 400 && found == null; x++)
            if (OilReservoirData.natural(seed, new ChunkPos(x, 7)) != null) found = new ChunkPos(x, 7);
        helper.assertTrue(found != null, "No reservoir in 400 chunks");
        var a = OilReservoirData.natural(seed, found);
        var b = OilReservoirData.natural(seed, found);
        helper.assertTrue(a.equals(b), "Reservoirs must be deterministic");
        var data = OilReservoirData.get(level);
        long before = data.current(level, found).amount();
        long taken = data.draw(level, found, 1000);
        helper.assertTrue(taken == 1000 && data.current(level, found).amount() == before - 1000, "Draw must reduce the reservoir");
        data.draw(level, found, Long.MAX_VALUE / 4);
        var floor = data.current(level, found);
        helper.assertTrue(floor.amount() == floor.floor(), "Reservoir must stop at its floor");
        helper.assertTrue(data.draw(level, found, 1000) == 100, "Depleted reservoir must yield a tenth");
        helper.succeed();
    }
}
