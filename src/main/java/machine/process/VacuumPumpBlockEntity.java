package machine.process;

import machine.utility.Utility;
import machine.utility.UtilitySupplier;
import net.minecraft.core.BlockPos;
import net.minecraft.world.level.block.state.BlockState;

/** Supplies vacuum through the utility network and draws power for each occupied share. */
public final class VacuumPumpBlockEntity extends ProcessMachineBlockEntity implements UtilitySupplier {
    private static final int MAX_SHARES = 4;
    private static final long EU_PER_SHARE = 64;
    private int occupied;
    private long draw;

    public VacuumPumpBlockEntity(BlockPos pos, BlockState state) {
        super(pos, state);
    }

    @Override
    public void tick() {
        super.tick();
        if (level == null || level.isClientSide()) return;
        long needed = occupied * EU_PER_SHARE;
        draw = needed > 0 && payForTick(needed) ? needed : 0;
        progress = draw > 0 ? progress % Math.max(1, getMaxProgress() - 1) + 1 : 0;
        updateRunningState();
    }

    @Override public long currentEnergyPerTick() { return draw; }
    @Override public BlockPos position() { return getBlockPos(); }

    @Override
    public int shares(Utility utility) {
        if (utility != Utility.VACUUM) return 0;
        return (int) Math.min(MAX_SHARES, getEnergyStorage().getEnergyStored() / EU_PER_SHARE);
    }

    @Override
    public boolean ready() {
        return shares(Utility.VACUUM) > 0;
    }

    @Override
    public void setOccupied(Utility utility, int occupied) {
        if (utility == Utility.VACUUM) this.occupied = occupied;
    }
}
