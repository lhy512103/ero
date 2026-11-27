package machine.transformer;

import blockentity.ModBlockEntities;
import energy.EUVoltage;
import net.minecraft.core.BlockPos;
import net.minecraft.world.level.block.state.BlockState;

/**
 * EV 变压器：把 IV 及以上的电源降到 HV 或 EV，每 tick 吞吐为输出电压的 16 倍。
 * 其余行为（电击、运行状态、只给同等级储电充电）与普通变压器相同。
 */
public class EvTransformerBlockEntity extends TransformerBlockEntity {

    /** 可选的输出电压等级 */
    public static final EUVoltage[] EV_TIERS = {EUVoltage.HV, EUVoltage.EV};
    public static final int EV_AMPERES = 16;

    public EvTransformerBlockEntity(BlockPos pos, BlockState state) {
        super(ModBlockEntities.EV_TRANSFORMER.get(), pos, state, EV_TIERS, EV_AMPERES, "EV 变压器");
    }
}
