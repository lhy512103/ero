package regression;

import block.ModBlocks;
import energy.EUEnergyStorageImpl;
import init.ModFluids;
import machine.process.ProcessMachineBlockEntity;
import machine.process.ProcessMachines;
import machine.utility.UtilityNetwork;
import net.minecraft.core.BlockPos;
import net.minecraft.gametest.framework.GameTestHelper;

import java.util.List;
import java.util.Map;
import java.util.function.Consumer;

final class N3Tests {
    private N3Tests() {}

    static void register(Map<String, Consumer<GameTestHelper>> tests) {
        tests.put("cracking_furnace_feedstocks_and_fuels", N3Tests::feedstocksAndFuels);
        tests.put("cracking_furnace_requires_steam", N3Tests::requiresSteam);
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
}
