package client;

import block.PlantControllerBlock;
import blockentity.PlantControllerBlockEntity;
import com.mojang.blaze3d.vertex.PoseStack;
import com.mojang.math.Axis;
import multiblock.PlantStructure;
import net.minecraft.client.renderer.LevelRenderer;
import net.minecraft.util.LightCoordsUtil;
import net.minecraft.client.renderer.SubmitNodeCollector;
import net.minecraft.client.renderer.blockentity.BlockEntityRenderer;
import net.minecraft.client.renderer.blockentity.BlockEntityRendererProvider;
import net.minecraft.client.renderer.feature.ModelFeatureRenderer;
import net.minecraft.client.renderer.state.level.CameraRenderState;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.level.levelgen.structure.BoundingBox;
import net.minecraft.world.phys.AABB;
import net.minecraft.world.phys.Vec3;
import org.joml.Quaternionf;
import org.joml.Vector3f;
import org.jspecify.annotations.Nullable;

/**
 * Renders the assembled 3D model of a formed large machine in place of its block parts: the ore
 * plant's crusher rollers and washing drum, the rolling mill's roll stands, each spinning while
 * the machine works.
 */
public class PlantControllerBlockEntityRenderer implements BlockEntityRenderer<PlantControllerBlockEntity, PlantControllerRenderState> {

    public PlantControllerBlockEntityRenderer(BlockEntityRendererProvider.Context context) {}

    @Override
    public PlantControllerRenderState createRenderState() {
        return new PlantControllerRenderState();
    }

    @Override
    public void extractRenderState(
        PlantControllerBlockEntity blockEntity,
        PlantControllerRenderState state,
        float partialTicks,
        Vec3 cameraPosition,
        ModelFeatureRenderer.@Nullable CrumblingOverlay breakProgress
    ) {
        BlockEntityRenderer.super.extractRenderState(blockEntity, state, partialTicks, cameraPosition, breakProgress);
        BlockState blockState = blockEntity.getBlockState();
        state.model = PlantStructure.renderModel(blockState);
        state.formed = blockState.getValue(PlantControllerBlock.FORMED) && state.model != null;
        state.mill = blockEntity.isMill();
        state.legacy = blockState.getValue(PlantControllerBlock.LEGACY);
        state.working = blockEntity.isWorking();
        state.facing = blockState.getValue(PlantControllerBlock.FACING);
        state.length = PlantControllerBlockEntity.targetLength(blockState);

        Level level = blockEntity.getLevel();
        if (level != null && state.formed && !state.legacy) {
            state.lightCoords = samplePerimeterLight(level, blockEntity.getBlockPos(), state.facing);
            state.spinAngle = state.working ? (float) (((level.getGameTime() + partialTicks) * 8.0) % 7200.0) : 0.0F;
        }
    }

    private static int samplePerimeterLight(Level level, BlockPos origin, Direction facing) {
        Direction back = facing.getOpposite();
        BlockPos[] samples = {
            origin.relative(facing),
            origin.relative(facing).above(2),
            origin.relative(back, 3).above(6),
            origin.relative(back, 3).relative(facing.getClockWise(), 3).above(2),
            origin.relative(back, 3).relative(facing.getCounterClockWise(), 3).above(2),
            origin.relative(back, 7).above(1)
        };
        int maxBlock = 0;
        int maxSky = 0;
        for (BlockPos sample : samples) {
            if (!level.isLoaded(sample)) continue;
            int packed = LevelRenderer.getLightCoords(level, sample);
            maxBlock = Math.max(maxBlock, LightCoordsUtil.block(packed));
            maxSky = Math.max(maxSky, LightCoordsUtil.sky(packed));
        }
        return LightCoordsUtil.pack(maxBlock, maxSky);
    }

    @Override
    public void submit(PlantControllerRenderState state, PoseStack poseStack, SubmitNodeCollector collector, CameraRenderState camera) {
        if (!init.ClientOptions.SHOW_FORMED_MODELS.get() || !state.formed || state.legacy) return;
        PlantModel model = PlantModel.get(state.model);
        if (model == null) return;

        poseStack.pushPose();
        orient(poseStack, state.facing);
        PlantModelRenderer.draw(model, PlantModelRenderer.Sink.of(collector), poseStack, state.length, state.spinAngle, state.working, state.lightCoords,
            state.breakProgress == null ? PlantModelRenderer.Parts.MOVING_AND_TRANSLUCENT : PlantModelRenderer.Parts.ALL);
        poseStack.popPose();
    }

    static void orient(PoseStack pose, Direction facing) {
        pose.translate(0.5F, 0, 0.5F);
        pose.mulPose(Axis.YP.rotationDegrees(facingAngle(facing)));
        pose.translate(-0.5F, 0, -0.5F);
    }

    private static float facingAngle(Direction facing) {
        return switch (facing) {
            case WEST -> 90.0F;
            case SOUTH -> 180.0F;
            case EAST -> 270.0F;
            default -> 0.0F;
        };
    }

    @Override
    public boolean shouldRenderOffScreen() {
        // Register with the client level so the controller's section need not be in the frustum.
        return true;
    }

    @Override
    public boolean shouldRender(PlantControllerBlockEntity blockEntity, Vec3 cameraPosition) {
        return init.ClientOptions.SHOW_FORMED_MODELS.get() && blockEntity.getBlockState().getValue(PlantControllerBlock.FORMED)
            && PlantStructure.renderModel(blockEntity.getBlockState()) != null
            && getRenderBoundingBox(blockEntity).distanceToSqr(cameraPosition) <= (double) getViewDistance() * getViewDistance();
    }

    @Override
    public AABB getRenderBoundingBox(PlantControllerBlockEntity blockEntity) {
        BlockState state = blockEntity.getBlockState();
        if (!init.ClientOptions.SHOW_FORMED_MODELS.get() || !state.getValue(PlantControllerBlock.FORMED)) return new AABB(blockEntity.getBlockPos());
        String name = PlantStructure.renderModel(state);
        if (name == null) return new AABB(blockEntity.getBlockPos());

        BoundingBox box = blockEntity.box();
        double minX = box.minX() - 1.0, minY = box.minY(), minZ = box.minZ() - 1.0;
        double maxX = box.maxX() + 2.0, maxY = box.maxY() + 5.0, maxZ = box.maxZ() + 2.0;
        // Formed models may overhang the block footprint on any side (platforms, drums, side draws) and
        // rise well above it (stacks, electrode columns); widen the box to the model's own mesh bounds,
        // rotated the same way submit() turns the model, so the frustum never clips real geometry away.
        PlantModel model = PlantModel.get(name);
        if (model != null) {
            BlockPos origin = blockEntity.getBlockPos();
            float angle = facingAngle(state.getValue(PlantControllerBlock.FACING));
            Quaternionf rot = Axis.YP.rotationDegrees(angle);
            int extra = model.stretch.baseLength() == 0 ? 0 : Math.max(0, PlantControllerBlockEntity.targetLength(state) - model.stretch.baseLength());
            for (float dx : new float[]{model.min.x, model.max.x}) {
                for (float dz : new float[]{model.min.z, model.max.z + extra}) {
                    Vector3f corner = new Vector3f(dx - 0.5F, 0, dz - 0.5F).rotate(rot);
                    double wx = origin.getX() + corner.x + 0.5, wz = origin.getZ() + corner.z + 0.5;
                    minX = Math.min(minX, wx); maxX = Math.max(maxX, wx);
                    minZ = Math.min(minZ, wz); maxZ = Math.max(maxZ, wz);
                }
            }
            minY = Math.min(minY, origin.getY() + model.min.y);
            maxY = Math.max(maxY, origin.getY() + model.max.y + 1.0);
        }
        return new AABB(minX, minY, minZ, maxX, maxY, maxZ);
    }

    @Override
    public int getViewDistance() {
        return Math.max(96, net.minecraft.client.Minecraft.getInstance().options.getEffectiveRenderDistance() * 16);
    }
}
