package machine.transformer;

import blockentity.ModBlockEntities;
import energy.EUVoltage;
import net.minecraft.core.BlockPos;
import net.minecraft.world.level.block.state.BlockState;

public class IvTransformerBlockEntity extends TransformerBlockEntity {
    private static final EUVoltage[] OUTPUT_TIERS = {EUVoltage.EV, EUVoltage.IV};

    public IvTransformerBlockEntity(BlockPos pos, BlockState state) {
        super(ModBlockEntities.IV_TRANSFORMER.get(), pos, state, OUTPUT_TIERS, 16, "IV 变压器");
    }
}
