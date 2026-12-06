package block;

import com.mojang.serialization.MapCodec;
import net.minecraft.core.BlockPos;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.util.RandomSource;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.LightLayer;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.level.block.state.StateDefinition;
import net.minecraft.world.level.block.state.properties.BlockStateProperties;

/** Conducts skylight to the end of a vertical run of up to sixteen blocks. */
public final class LightPipeBlock extends Block {
    private static final MapCodec<LightPipeBlock> CODEC = simpleCodec(LightPipeBlock::new);
    private static final int MAX_LENGTH = 16, UPDATE_TICKS = 20;

    public LightPipeBlock(Properties properties) {
        super(properties.lightLevel(state -> state.getValue(BlockStateProperties.LEVEL)));
        registerDefaultState(defaultBlockState().setValue(BlockStateProperties.LEVEL, 0));
    }

    @Override protected MapCodec<LightPipeBlock> codec() { return CODEC; }

    @Override protected void createBlockStateDefinition(StateDefinition.Builder<Block, BlockState> builder) {
        builder.add(BlockStateProperties.LEVEL);
    }

    @Override
    protected void onPlace(BlockState state, Level level, BlockPos pos, BlockState previous, boolean moved) {
        super.onPlace(state, level, pos, previous, moved);
        if (level instanceof ServerLevel server && !previous.is(this)) server.scheduleTick(pos, this, 1);
    }

    @Override
    protected void tick(BlockState state, ServerLevel level, BlockPos pos, RandomSource random) {
        int brightness = skylight(level, pos);
        if (brightness != state.getValue(BlockStateProperties.LEVEL)) {
            level.setBlock(pos, state.setValue(BlockStateProperties.LEVEL, brightness), Block.UPDATE_CLIENTS);
        }
        level.scheduleTick(pos, this, UPDATE_TICKS);
    }

    private int skylight(ServerLevel level, BlockPos pos) {
        if (level.getBlockState(pos.below()).is(this)) return 0;
        BlockPos top = pos.above();
        for (int pipes = 1; pipes <= MAX_LENGTH; pipes++, top = top.above()) {
            if (level.getBlockState(top).is(this)) continue;
            if (!level.canSeeSky(top)) return 0;
            return Math.max(0, level.getBrightness(LightLayer.SKY, top) - level.getSkyDarken());
        }
        return 0;
    }
}
