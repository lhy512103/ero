package regression;

import block.ModBlocks;
import blockentity.EnergyDisplay;
import energy.EUEnergyStorageImpl;
import fluid.MachineTank;
import init.ModFluids;
import item.ModItems;
import machine.process.ProcessMachineBlockEntity;
import machine.process.ProcessMachines;
import net.minecraft.core.BlockPos;
import net.minecraft.gametest.framework.GameTestHelper;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.material.Fluid;
import net.neoforged.neoforge.transfer.item.ItemResource;
import net.neoforged.neoforge.transfer.transaction.Transaction;

import java.util.Map;
import java.util.function.Consumer;

/** Stage 3 N1 oil production: oil shale and the retort furnace. */
final class N1Tests {
    private N1Tests() {}

    static void register(Map<String, Consumer<GameTestHelper>> tests) {
        tests.put("retort_furnace_shale_oil", N1Tests::retort);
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
}
