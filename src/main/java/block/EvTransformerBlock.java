package block;

import blockentity.ModBlockEntities;
import com.mojang.serialization.MapCodec;
import machine.transformer.EvTransformerBlockEntity;
import net.minecraft.world.level.block.BaseEntityBlock;
import net.minecraft.world.level.block.state.BlockBehaviour;

/** EV 变压器方块：空手右键在 HV / EV 输出间切换。 */
public class EvTransformerBlock extends TransformerBlock {

    public static final MapCodec<EvTransformerBlock> EV_TRANSFORMER_CODEC = BlockBehaviour.simpleCodec(EvTransformerBlock::new);

    public EvTransformerBlock(Properties properties) {
        super(properties, EvTransformerBlockEntity::new, () -> ModBlockEntities.EV_TRANSFORMER.get());
    }

    @Override
    protected MapCodec<? extends BaseEntityBlock> codec() {
        return EV_TRANSFORMER_CODEC;
    }
}
