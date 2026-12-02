package blockentity;

import block.ModBlocks;
import energy.EUEnergyStorage;
import energy.EUEnergyStorageImpl;
import energy.EUVoltage;
import net.minecraft.core.BlockPos;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.level.storage.ValueInput;
import net.minecraft.world.level.storage.ValueOutput;

/**
 * Energy hatch: where a large machine takes its power from the cables. Its voltage tier decides
 * how many operations the machine runs side by side: MV 16, HV 64. Swapping the hatch for a
 * higher tier is how an existing machine keeps up with a later stage.
 */
public class EnergyHatchBlockEntity extends MachineBlockEntity implements EnergyDisplay {
    private final EUEnergyStorageImpl storage;
    private final int parallel;
    private final boolean generation;

    public EnergyHatchBlockEntity(BlockPos pos, BlockState state) {
        super(ModBlockEntities.ENERGY_HATCH.get(), pos, state);
        EUVoltage voltage = EUVoltage.MV;
        generation = generates(state);
        if (state.is(ModBlocks.GENERATION_HATCH_UV.get())) voltage = EUVoltage.UV;
        else if (state.is(ModBlocks.GENERATION_HATCH_ZPM.get())) voltage = EUVoltage.ZPM;
        else if (state.is(ModBlocks.ENERGY_HATCH_IV.get()) || state.is(ModBlocks.GENERATION_HATCH_IV.get())) voltage = EUVoltage.IV;
        else if (state.is(ModBlocks.ENERGY_HATCH_EV.get())) voltage = EUVoltage.EV;
        else if (state.is(ModBlocks.ENERGY_HATCH_HV.get()) || state.is(ModBlocks.GENERATION_HATCH.get())) voltage = EUVoltage.HV;
        int tierFactor = switch (voltage) {
            case IV -> 64;
            case EV -> 16;
            case HV -> 4;
            default -> 1;
        };
        long capacity = generation ? voltage.getMaxVoltage() * 160L : 20_000L * tierFactor;
        if (state.is(ModBlocks.GENERATION_HATCH.get())) capacity = 80_000;
        long rate = voltage.getMaxVoltage();
        if (generation && !state.is(ModBlocks.GENERATION_HATCH.get())) {
            rate = multiblock.FissionCycle.unitOutput(voltage);
            capacity = rate * 160;
        }
        storage = new EUEnergyStorageImpl(capacity, rate, voltage);
        parallel = 16 * tierFactor;
    }

    /** Operations a machine powered through this hatch runs in parallel. */
    public int parallel() { return parallel; }

    @Override public String getMachineName() { return "energy_hatch"; }
    @Override public EUEnergyStorage getEnergyStorage() { return storage; }
    public EUEnergyStorageImpl storage() { return storage; }
    @Override protected boolean canReceiveEU() { return !generation; }
    @Override protected boolean canExtractEU() { return generation; }

    public static boolean generates(BlockState state) {
        return state.is(ModBlocks.GENERATION_HATCH.get()) || state.is(ModBlocks.GENERATION_HATCH_IV.get())
            || state.is(ModBlocks.GENERATION_HATCH_ZPM.get()) || state.is(ModBlocks.GENERATION_HATCH_UV.get());
    }

    @Override
    protected void saveAdditional(ValueOutput output) {
        super.saveAdditional(output);
        output.putLong("energy", storage.getEnergyStored());
    }

    @Override
    public void loadAdditional(ValueInput input) {
        super.loadAdditional(input);
        input.getLong("energy").ifPresent(storage::setEnergy);
    }
}
