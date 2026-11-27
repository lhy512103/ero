package machine.gas_power_plant;

import block.MachineBlock;
import blockentity.EnergyDisplay;
import blockentity.MachineBlockEntity;
import blockentity.ModBlockEntities;
import energy.EUEnergyStorage;
import energy.EUEnergyStorageImpl;
import energy.EUVoltage;
import fluid.FluidProvider;
import fluid.FluidTags;
import fluid.MachineTank;
import init.ModFluids;
import net.minecraft.core.BlockPos;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.level.material.Fluid;
import net.minecraft.world.level.material.Fluids;
import net.minecraft.world.level.storage.ValueInput;
import net.minecraft.world.level.storage.ValueOutput;
import network.performance.MachinePriority;

/**
 * Gas power plant. Input: any gas on the flammable tag, piped into its 8000 mB tank. Output: 256 EU/t on HV
 * for every 2 mB burnt, i.e. 128000 EU per 1000 mB. It burns nothing while its 16000 EU buffer has no room
 * for a tick's output. It has no screen: gas comes in through pipes and EU leaves through cables.
 */
public class GasPowerPlantBlockEntity extends MachineBlockEntity implements EnergyDisplay, FluidProvider {

    public static final int GAS_PER_TICK = 2;
    public static final long EU_PER_TICK = 256;
    private static final int TANK_CAPACITY = 8000;
    private static final long BUFFER = 16000;
    /** Ticks without burning before the front goes dark, so a buffer hovering at full does not make it flicker. */
    private static final int LINGER = 20;

    private final EUEnergyStorageImpl energyStorage = new EUEnergyStorageImpl(BUFFER, EUVoltage.HV);
    private final MachineTank tank = new MachineTank(TANK_CAPACITY,
        resource -> resource.getFluid().is(FluidTags.FLAMMABLE_GASES), this::setChanged);
    /** Ticks since the last burn, capped at {@link #LINGER}. */
    private int idle = LINGER;

    public GasPowerPlantBlockEntity(BlockPos pos, BlockState state) {
        super(ModBlockEntities.GAS_POWER_PLANT.get(), pos, state);
    }

    /** Burns one tick of gas when there is gas and room for its EU, then shows on the block whether it is running. */
    @Override
    public void tick() {
        super.tick();
        if (level == null || level.isClientSide()) return;
        boolean burn = tank.getAmount() >= GAS_PER_TICK
            && energyStorage.getMaxEnergyStored() - energyStorage.getEnergyStored() >= EU_PER_TICK;
        if (burn) {
            tank.drain(GAS_PER_TICK);
            energyStorage.addEnergy(EU_PER_TICK);
            setChanged();
        }
        idle = burn ? 0 : Math.min(LINGER, idle + 1);
        BlockState state = getBlockState();
        if (state.hasProperty(MachineBlock.RUNNING) && state.getValue(MachineBlock.RUNNING) != isRunning()) {
            level.setBlockAndUpdate(worldPosition, state.setValue(MachineBlock.RUNNING, isRunning()));
        }
    }

    /** Output: whether it burnt gas within the last {@link #LINGER} ticks. */
    public boolean isRunning() { return idle < LINGER; }

    @Override public MachineTank getTank() { return tank; }

    /** Output: the gas in the tank, or methane when it is empty, for the amount-based transfers. */
    @Override public Fluid getTankFluid() { return tank.isEmpty() ? ModFluids.chemical("methane") : tank.getResource().getFluid(); }

    @Override public EUEnergyStorage getEnergyStorage() { return energyStorage; }

    @Override public String getMachineName() { return "燃气发电机"; }

    @Override public MachinePriority getMachinePriority() { return MachinePriority.CRITICAL; }

    @Override
    protected void saveAdditional(ValueOutput output) {
        super.saveAdditional(output);
        output.putLong("energy", energyStorage.getEnergyStored());
        tank.save(output, "tank");
    }

    @Override
    public void loadAdditional(ValueInput input) {
        super.loadAdditional(input);
        input.getLong("energy").ifPresent(energyStorage::setEnergy);
        tank.load(input, "tank", "tank", Fluids.EMPTY, 0);
    }

    @Override protected boolean canReceiveEU() { return false; }
    @Override protected boolean canExtractEU() { return true; }
}
