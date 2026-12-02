package iuce.mixin;

import client.StructureProjection;
import net.minecraft.client.multiplayer.ClientLevel;
import net.minecraft.core.BlockPos;
import net.minecraft.world.level.ChunkPos;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.level.chunk.LevelChunk;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

@Mixin(ClientLevel.class)
abstract class PreviewChanges {
    @Inject(method="setBlocksDirty", at=@At("RETURN"))
    private void iuce$blockChanged(BlockPos pos, BlockState before, BlockState after, CallbackInfo ci) {
        StructureProjection.changed(pos);
    }

    @Inject(method="onChunkLoaded", at=@At("RETURN"))
    private void iuce$chunkLoaded(ChunkPos chunk, CallbackInfo ci) { StructureProjection.changed(chunk); }

    @Inject(method="unload", at=@At("RETURN"))
    private void iuce$chunkUnloaded(LevelChunk chunk, CallbackInfo ci) { StructureProjection.changed(chunk.getPos()); }
}
