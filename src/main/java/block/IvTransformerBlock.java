package block;

import blockentity.ModBlockEntities;
import com.mojang.serialization.MapCodec;
import machine.transformer.IvTransformerBlockEntity;
import net.minecraft.world.level.block.BaseEntityBlock;
import net.minecraft.world.level.block.state.BlockBehaviour;

/** Steps higher-voltage power down to EV or IV. */
public class IvTransformerBlock extends TransformerBlock {
    private static final MapCodec<IvTransformerBlock> CODEC = BlockBehaviour.simpleCodec(IvTransformerBlock::new);

    public IvTransformerBlock(Properties properties) {
        super(properties, IvTransformerBlockEntity::new, ModBlockEntities.IV_TRANSFORMER);
    }

    @Override
    protected MapCodec<? extends BaseEntityBlock> codec() {
        return CODEC;
    }
}
