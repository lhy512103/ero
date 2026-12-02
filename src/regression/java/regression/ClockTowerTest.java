package regression;

import block.ModBlocks;
import block.PlantControllerBlock;
import blockentity.EnergyHatchBlockEntity;
import blockentity.MachineBlockEntity;
import blockentity.PlantControllerBlockEntity;
import item.ModItems;
import multiblock.ClockTowerSchedule;
import multiblock.PlantStructure;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.gametest.framework.GameTestHelper;
import net.minecraft.util.ProblemReporter;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.block.Blocks;
import net.minecraft.world.level.storage.TagValueInput;
import net.neoforged.neoforge.transfer.item.ItemResource;

final class ClockTowerTest {
    static void run(GameTestHelper helper) {
        var pos = new BlockPos(11, 20, 2);
        var state = ModBlocks.ASTRONOMICAL_CLOCK_TOWER.get().defaultBlockState().setValue(PlantControllerBlock.LEGACY, false);
        helper.setBlock(pos, state);
        var tower = helper.getBlockEntity(pos, PlantControllerBlockEntity.class);
        var level = helper.getLevel();
        var structure = tower.box();
        helper.assertTrue(structure.getXSpan() == 13 && structure.getYSpan() == 49 && structure.getZSpan() == 13, "Clock tower footprint");
        tower.assembleCreative();
        helper.assertTrue(tower.isFormed() && PlantStructure.renderModel(state) != null, tower.describe().getString());
        var evPos = PlantStructure.cells(tower.getBlockPos(), Direction.NORTH, state).stream()
            .filter(cell -> cell.part() == PlantStructure.Part.EV).findFirst().orElseThrow().pos();
        var ev = (EnergyHatchBlockEntity) level.getBlockEntity(evPos);
        var schedule = tower.clock();
        schedule.adjust(true, 14);
        schedule.adjust(false, -16);
        schedule.roll().set(0, ItemResource.of(new ItemStack(ModItems.MUSIC_ROLL.get())), 1);
        schedule.nextMelody();
        helper.assertTrue(ClockTowerSchedule.onShift(20, 2, 0) && ClockTowerSchedule.onShift(20, 2, 20)
            && !ClockTowerSchedule.onShift(20, 2, 2), "Night shifts wrap at midnight and exclude the closing hour");
        var reg = level.registryAccess();
        var copy = new PlantControllerBlockEntity(tower.getBlockPos(), tower.getBlockState());
        copy.loadWithComponents(TagValueInput.create(ProblemReporter.DISCARDING, reg, tower.saveWithoutMetadata(reg)));
        helper.assertTrue(copy.clock().start() == 20 && copy.clock().end() == 2
            && ClockTowerSchedule.melody(copy.clock().roll().getResource(0).toStack(1)) == 1, "Schedule and selected tune survive saving");

        var machinePos = new BlockPos(11, 20, 1);
        helper.setBlock(machinePos, ModBlocks.MACERATOR.get());
        var machine = helper.getBlockEntity(machinePos, MachineBlockEntity.class);
        int hour = ClockTowerSchedule.minute(level.getOverworldClockTime()) / 60;
        schedule.adjust(true, hour + 1 - schedule.start());
        schedule.adjust(false, hour + 2 - schedule.end());
        ev.storage().setEnergy(4096);
        helper.runAfterDelay(1, () -> {
            helper.assertTrue(ev.storage().getEnergyStored() == 2048, "Consume exactly 2,048 EU, leaving " + ev.storage().getEnergyStored());
            helper.assertTrue(schedule.powered() && machine.shiftPaused(level) && signal(helper, tower) == 0,
                "Pause local machinery during a powered off shift");
            helper.assertFalse(ClockTowerSchedule.pauses(level, tower.getBlockPos().east(65)), "A distant machine must keep running");
            // No other tests should inherit this shift while the world advances.
            schedule.detach(level);
            schedule.adjust(false, schedule.start() - schedule.end());
            ev.storage().setEnergy(4096);
            helper.runAfterDelay(1, () -> {
                helper.assertTrue(signal(helper, tower) == 15 && !machine.shiftPaused(level), "Redstone and production resume during a shift");
                ev.storage().setEnergy(2047);
                helper.runAfterDelay(1, () -> {
                    helper.assertTrue(!schedule.powered() && signal(helper, tower) == 0 && !machine.shiftPaused(level)
                        && ev.storage().getEnergyStored() == 2047, "A power shortage releases machines and leaves a partial charge untouched");
                    level.setBlockAndUpdate(evPos, Blocks.AIR.defaultBlockState());
                    tower.markStructureDirty();
                    tower.tick();
                    helper.assertFalse(tower.isFormed(), "Removing the EV hatch breaks the tower");
                    helper.succeed();
                });
            });
        });
    }

    private static int signal(GameTestHelper helper, PlantControllerBlockEntity tower) {
        return helper.getLevel().getBlockState(tower.getBlockPos()).getSignal(helper.getLevel(), tower.getBlockPos(), Direction.NORTH);
    }

}
