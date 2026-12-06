package client;

import com.mojang.blaze3d.buffers.GpuBuffer;
import com.mojang.blaze3d.pipeline.RenderPipeline;
import com.mojang.blaze3d.systems.RenderSystem;
import com.mojang.blaze3d.textures.FilterMode;
import com.mojang.blaze3d.vertex.*;
import init.ClientOptions;
import net.minecraft.client.Minecraft;
import net.minecraft.client.renderer.RenderPipelines;
import net.minecraft.core.Direction;
import net.minecraft.resources.Identifier;
import net.neoforged.neoforge.client.event.RegisterRenderPipelinesEvent;
import net.neoforged.neoforge.client.event.RenderLevelStageEvent;
import org.joml.Matrix4f;
import org.joml.Vector3f;
import org.joml.Vector4f;

import java.util.HashMap;
import java.util.Map;
import java.util.OptionalDouble;
import java.util.OptionalInt;

/** Retain only opaque mesh variants actually drawn in the current world view. */
public final class FormedPlantMeshes {
    private FormedPlantMeshes() {}
    private static final RenderPipeline PIPELINE = RenderPipeline.builder(RenderPipelines.ENTITY_SNIPPET)
        .withLocation(Identifier.parse("iuce:pipeline/formed_plant"))
        .withVertexShader(Identifier.parse("iuce:core/formed_plant"))
        .withShaderDefine("ALPHA_CUTOUT", 0.1F).withShaderDefine("NO_OVERLAY").build();
    private record Key(PlantModel model, int length, Direction facing, int light, boolean working) {}
    private static final Map<Key, Mesh> visible = new HashMap<>();
    private static final PlantIndices indices = new PlantIndices();
    private static long frame, uploads, submissions;
    private static boolean worldModelsEnabled;

    public static void register(RegisterRenderPipelinesEvent event) { event.registerPipeline(PIPELINE); }

    private static final class Mesh {
        final GpuBuffer buffer;
        final int count;
        long used;
        Mesh(Key key) {
            uploads++;
            var pose = new PoseStack();
            PlantControllerBlockEntityRenderer.orient(pose, key.facing);
            try (var scratch = new ByteBufferBuilder(64 * 1024)) {
                var builder = new BufferBuilder(scratch, VertexFormat.Mode.QUADS, DefaultVertexFormat.ENTITY);
                PlantModelRenderer.draw(key.model, (stack, type, quads, light) ->
                    PlantModel.emitList(quads, stack.last(), builder, light),
                    pose, key.length, 0, key.working, key.light, PlantModelRenderer.Parts.STATIC);
                try (var data = builder.build()) {
                    count = data == null ? 0 : data.drawState().indexCount();
                    buffer = data == null ? null : RenderSystem.getDevice().createBuffer(
                        () -> "IUCE formed plant vertices", GpuBuffer.USAGE_VERTEX, data.vertexBuffer());
                }
            }
        }
        void close() { if (buffer != null) buffer.close(); }
    }

    /** Renderer diagnostics exclude resources shared with vanilla or another mod. */
    public static long bufferBytes() {
        return indices.bytes() + visible.values().stream().filter(mesh -> mesh.buffer != null).mapToLong(mesh -> mesh.buffer.size()).sum();
    }
    public static long uploads() { return uploads; }
    public static long submissions() { return submissions; }
    public static boolean hasBuffers() { return !visible.isEmpty() || indices.allocated(); }
    public static void release() {
        visible.values().forEach(Mesh::close);
        visible.clear();
        indices.close();
    }

    public static void draw(RenderLevelStageEvent.AfterOpaqueFeatures event) {
        if (!ClientOptions.SHOW_FORMED_MODELS.get()) {
            if (worldModelsEnabled) {
                release();
                PlantModel.releaseTextures();
                worldModelsEnabled = false;
            }
            return;
        }
        worldModelsEnabled = true;
        frame++;
        var scene = event.getLevelRenderState();
        var mc = Minecraft.getInstance();
        var eye = scene.cameraRenderState.pos;
        var target = mc.getMainRenderTarget();
        var color = RenderSystem.outputColorTextureOverride != null ? RenderSystem.outputColorTextureOverride : target.getColorTextureView();
        var depth = RenderSystem.outputDepthTextureOverride != null ? RenderSystem.outputDepthTextureOverride : target.getDepthTextureView();
        for (var state : scene.blockEntityRenderStates) {
            if (!(state instanceof PlantControllerRenderState plant) || !plant.formed || plant.legacy || plant.breakProgress != null) continue;
            var model = PlantModel.get(plant.model);
            if (model == null) continue;
            var key = new Key(model, plant.length, plant.facing, plant.lightCoords, plant.working);
            var mesh = visible.computeIfAbsent(key, Mesh::new);
            mesh.used = frame;
            if (mesh.count == 0) continue;
            var ib = indices.get(mesh.count, false);
            var pos = plant.blockPos;
            var offset = new Vector3f((float)(pos.getX()-eye.x), (float)(pos.getY()-eye.y), (float)(pos.getZ()-eye.z));
            var transform = RenderSystem.getDynamicUniforms().writeTransform(RenderSystem.getModelViewMatrix(),
                new Vector4f(1), offset, new Matrix4f());
            var atlas = mc.getTextureManager().getTexture(model.texture);
            try (var pass = RenderSystem.getDevice().createCommandEncoder().createRenderPass(() -> "IUCE formed plant",
                color, OptionalInt.empty(), depth, OptionalDouble.empty())) {
                pass.setPipeline(PIPELINE);
                RenderSystem.bindDefaultUniforms(pass);
                pass.setUniform("DynamicTransforms", transform);
                pass.bindTexture("Sampler0", atlas.getTextureView(), atlas.getSampler());
                pass.bindTexture("Sampler2", mc.gameRenderer.lightmap(), RenderSystem.getSamplerCache().getClampToEdge(FilterMode.LINEAR));
                pass.setIndexBuffer(ib, indices.type());
                pass.setVertexBuffer(0, mesh.buffer);
                pass.drawIndexed(0,0,mesh.count,1);
                submissions++;
            }
        }
        visible.values().removeIf(mesh -> {
            if (mesh.used == frame) return false;
            mesh.close();
            return true;
        });
        if (visible.isEmpty()) indices.close();
    }
}
