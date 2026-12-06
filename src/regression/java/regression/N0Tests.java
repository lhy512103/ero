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
        tests.put("iv_energy_hatch_tier", N0Tests::ivHatch);
        tests.put("oil_reservoir_draw_and_floor", N0Tests::oil);
        tests.put("seismic_survey_snapshot", N0Tests::survey);
    }

    /** The scanner's survey matches the reservoirs, survives the trip to the client, and ranks reserves. */
    private static void survey(GameTestHelper helper) {
        var level = helper.getLevel();
        long seed = level.getSeed();
        ChunkPos centre = null;
        for (int x = 600; x < 1000 && centre == null; x++)
            if (OilReservoirData.natural(seed, new ChunkPos(x, -40)) != null) centre = new ChunkPos(x, -40);
        helper.assertTrue(centre != null, "No reservoir in 400 chunks");
        var data = OilReservoirData.get(level);
        data.draw(level, centre, 1000);
        var survey = item.SeismicMenu.Survey.scan(level, centre);
        int n = item.SeismicMenu.Survey.SIZE, r = n / 2, middle = survey.index(r, r);
        var here = data.current(level, centre);
        helper.assertTrue(survey.cx() == centre.x() && survey.cz() == centre.z(), "Survey must be centred on the player's chunk");
        helper.assertTrue(survey.type(middle) == here.type().ordinal() && survey.amount(middle) == here.amount()
            && survey.floor(middle) == here.floor(), "Survey must report what is left after pumping");
        int reservoirs = 0;
        for (int j = 0; j < n; j++) for (int i = 0; i < n; i++) {
            var expected = data.current(level, new ChunkPos(centre.x() + i - r, centre.z() + j - r));
            int index = survey.index(i, j);
            helper.assertTrue((expected == null) == (survey.type(index) < 0), "Survey cell " + i + "," + j + " disagrees with the reservoir map");
            if (expected != null) reservoirs++;
        }
        int best = survey.best();
        helper.assertTrue(best >= 0, "Survey with " + reservoirs + " reservoirs must name the richest");
        for (int index = 0; index < n * n; index++)
            helper.assertTrue(survey.type(index) < 0 || survey.amount(index) <= survey.amount(best), "Richest chunk must hold the largest reserve");
        var buf = new net.minecraft.network.FriendlyByteBuf(io.netty.buffer.Unpooled.buffer());
        survey.write(buf);
        var copy = item.SeismicMenu.Survey.read(buf);
        helper.assertTrue(buf.readableBytes() == 0, "Survey must read back everything it wrote");
        helper.assertTrue(copy.cx() == survey.cx() && copy.cz() == survey.cz()
            && java.util.Arrays.equals(copy.types(), survey.types())
            && java.util.Arrays.equals(copy.amounts(), survey.amounts())
            && java.util.Arrays.equals(copy.floors(), survey.floors()), "Survey must survive the trip to the client");
        helper.assertTrue(item.SeismicMenu.Survey.tier(100_000, 100_000) == 0, "A reservoir at its floor must show as spent");
        helper.assertTrue(item.SeismicMenu.Survey.tier(2_500_000, 100_000) == 1
            && item.SeismicMenu.Survey.tier(5_000_000, 250_000) == 2
            && item.SeismicMenu.Survey.tier(9_000_000, 450_000) == 3, "Reserve tiers must rise with what is left");
        helper.succeed();
    }

    private static void evHatch(GameTestHelper helper) {
        BlockPos pos = new BlockPos(1, 1, 1);
        helper.setBlock(pos, ModBlocks.ENERGY_HATCH_EV.get());
        var hatch = helper.getBlockEntity(pos, blockentity.EnergyHatchBlockEntity.class);
        helper.assertTrue(hatch.parallel() == 256, "EV hatch must allow 256 parallel, got " + hatch.parallel());
        helper.assertTrue(hatch.storage().getMaxEnergyStored() == 320000, "EV hatch must buffer 320k EU");
        helper.succeed();
    }

    private static void ivHatch(GameTestHelper helper) {
        BlockPos pos = new BlockPos(1, 1, 1);
        helper.setBlock(pos, ModBlocks.ENERGY_HATCH_IV.get());
        var hatch = helper.getBlockEntity(pos, blockentity.EnergyHatchBlockEntity.class);
        helper.assertTrue(hatch.parallel() == 1024, "IV hatch must allow 1024 parallel operations");
        helper.assertTrue(hatch.storage().getVoltage() == energy.EUVoltage.IV, "IV hatch must accept IV power");
        helper.assertTrue(multiblock.PlantStructure.Part.POWER.accepts(hatch.getBlockState(), net.minecraft.core.Direction.NORTH),
            "Tier-neutral power positions must accept an IV hatch");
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
