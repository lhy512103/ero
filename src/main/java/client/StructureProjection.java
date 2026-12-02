package client;

import block.PlantControllerBlock;
import com.mojang.blaze3d.buffers.GpuBuffer;
import com.mojang.blaze3d.systems.RenderSystem;
import com.mojang.blaze3d.textures.FilterMode;
import com.mojang.blaze3d.vertex.*;
import multiblock.PlantStructure;
import net.minecraft.client.Minecraft;
import net.minecraft.client.multiplayer.ClientLevel;
import net.minecraft.client.renderer.DynamicUniforms;
import net.minecraft.client.renderer.block.dispatch.BlockStateModelPart;
import net.minecraft.client.renderer.rendertype.RenderType;
import net.minecraft.client.renderer.rendertype.RenderTypes;
import net.minecraft.client.renderer.texture.TextureAtlas;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.core.SectionPos;
import net.minecraft.util.RandomSource;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.phys.BlockHitResult;
import net.minecraft.world.phys.HitResult;
import net.minecraft.world.phys.Vec3;
import net.minecraft.world.phys.shapes.Shapes;
import net.neoforged.neoforge.client.event.RenderLevelStageEvent;
import org.joml.Matrix4f;
import org.joml.Vector3f;
import org.joml.Vector4f;

import java.util.*;

/** Retained preview geometry. Rebuild only sections whose blocks or connections have changed. */
public final class StructureProjection {
    private StructureProjection() {}
    private static final Set<BlockPos> PINNED = new HashSet<>();
    private static final Map<BlockPos, Preview> CACHE = new HashMap<>();
    private static final Set<BlockPos> MUTED = new HashSet<>();
    private static final PlantIndices lineIndices = new PlantIndices();
    public static boolean hasBuffers() { return !CACHE.isEmpty() || lineIndices.allocated(); }
    private static final Direction[] SIDES = Direction.values();
    private static ClientLevel world;

    public static boolean pinned(BlockPos pos) { return PINNED.contains(pos); }

    /** Number of missing/wrong cells included in uploaded sections, for client diagnostics. */
    public static int uploadedCells(BlockPos pos) {
        var preview = CACHE.get(pos);
        return preview == null ? 0 : preview.sections.values().stream().mapToInt(section -> section.uploadedCells).sum();
    }

    public static void togglePin(BlockPos pos) {
        if (PINNED.remove(pos)) {
            MUTED.add(pos.immutable());
            var removed = CACHE.remove(pos);
            if (removed != null) removed.close();
            if (CACHE.isEmpty()) lineIndices.close();
        } else {
            MUTED.remove(pos);
            PINNED.add(pos.immutable());
        }
    }

    public static void invalidate() {
        CACHE.values().forEach(Preview::close);
        CACHE.clear();
        lineIndices.close();
    }

    public static void changed(BlockPos pos) {
        if (world != null && MUTED.contains(pos) && !(world.getBlockState(pos).getBlock() instanceof PlantControllerBlock)) MUTED.remove(pos);

        for (var preview : CACHE.values()) {
            var section = preview.sections.get(SectionPos.of(pos));
            if (section != null && preview.expected.containsKey(pos)) preview.dirty.add(section);
        }
    }

    public static void changed(net.minecraft.world.level.ChunkPos chunk) {
        for (var preview : CACHE.values()) for (var entry : preview.sections.entrySet()) {
            if (entry.getKey().x()==chunk.x() && entry.getKey().z()==chunk.z()) preview.dirty.add(entry.getValue());
        }
    }

    public static void unload(net.neoforged.neoforge.event.level.LevelEvent.Unload event) {
        if (event.getLevel() instanceof ClientLevel) resetWorld();
    }

    public static void leave(net.neoforged.neoforge.client.event.ClientPlayerNetworkEvent.LoggingOut event) { resetWorld(); }

    private static void resetWorld() {
        invalidate();
        PINNED.clear();
        MUTED.clear();
        world = null;
        FormedPlantMeshes.release();
        PlantModel.releaseTextures();
        client.guide.GuideBook.invalidate();
    }

    public static void onRenderLevel(RenderLevelStageEvent.AfterTranslucentBlocks event) {
        Minecraft mc = Minecraft.getInstance();
        ClientLevel level = mc.level;
        if (world != level) {
            invalidate();
            PINNED.clear();
            MUTED.clear();
            world = level;
        }
        if (level == null || !init.ClientOptions.SHOW_STRUCTURE_PREVIEWS.get()) {
            if (hasBuffers()) invalidate();
            return;
        }
        BlockPos hovered = mc.hitResult instanceof BlockHitResult hit && hit.getType() == HitResult.Type.BLOCK
            && level.getBlockState(hit.getBlockPos()).getBlock() instanceof PlantControllerBlock ? hit.getBlockPos() : null;
        if (MUTED.contains(hovered)) hovered = null;
        if (hovered == null && PINNED.isEmpty() && CACHE.isEmpty()) return;
        PINNED.removeIf(pos -> level.isLoaded(pos) && !(level.getBlockState(pos).getBlock() instanceof PlantControllerBlock));
        var visible = new ArrayList<Section>();
        var activeHover = hovered;
        CACHE.entrySet().removeIf(entry -> {
            var pos = entry.getKey();
            if ((pos.equals(activeHover) || PINNED.contains(pos)) && level.isLoaded(pos)
                && level.getBlockState(pos).getBlock() instanceof PlantControllerBlock
                && !level.getBlockState(pos).getValue(PlantControllerBlock.FORMED)) return false;
            entry.getValue().close();
            return true;
        });
        var frustum = event.getLevelRenderState().cameraRenderState.cullFrustum;
        for (var pos : PINNED) collect(level, pos, frustum, visible);
        if (hovered != null && !PINNED.contains(hovered)) collect(level, hovered, frustum, visible);
        if (visible.isEmpty()) {
            if (CACHE.isEmpty()) lineIndices.close();
            return;
        }
        Vec3 camera = event.getLevelRenderState().cameraRenderState.pos;
        visible.sort(Comparator.comparingDouble((Section section) -> section.center.distanceToSqr(camera)).reversed());
        var view = new Matrix4f(RenderSystem.getModelViewMatrix()).mul(event.getPoseStack().last().pose());
        var transforms = new DynamicUniforms.Transform[visible.size()];
        var white = new Vector4f(1);
        var offset = new Vector3f();
        var identity = new Matrix4f();
        for (int i=0; i<visible.size(); i++) {
            var section = visible.get(i);
            var p = section.origin;
            var transform = new Matrix4f(view).translate((float)(p.getX()-camera.x),(float)(p.getY()-camera.y),(float)(p.getZ()-camera.z));
            transforms[i] = new DynamicUniforms.Transform(transform,white,offset,identity);
        }
        var slices = RenderSystem.getDynamicUniforms().writeTransforms(transforms);
        for (int i=0;i<visible.size();i++) visible.get(i).transform = slices[i];
        draw(visible, RenderTypes.translucentMovingBlock(), camera, true);
        draw(visible, RenderTypes.lines(), camera, false);
    }

    private static void collect(ClientLevel level, BlockPos pos, net.minecraft.client.renderer.culling.Frustum frustum, List<Section> visible) {
        if (!level.isLoaded(pos)) return;
        BlockState state = level.getBlockState(pos);
        if (!(state.getBlock() instanceof PlantControllerBlock) || state.getValue(PlantControllerBlock.FORMED)) return;
        Preview preview = CACHE.get(pos);
        if (preview == null || state != preview.state) {
            if (preview != null) preview.close();
            preview = new Preview(pos, state);
            CACHE.put(pos.immutable(), preview);
        }
        float width = Minecraft.getInstance().gameRenderer.getGameRenderState().windowRenderState.appropriateLineWidth;
        if (!preview.dirty.isEmpty() || width != preview.lineWidth) preview.refresh(level, width);
        preview.uploadPending(level, width);
        for (Section section : preview.sections.values()) if (section.lines != null && frustum.isVisible(section.bounds)) visible.add(section);
    }

    private static final class Preview {
        final BlockState state;
        final Direction facing;
        final Map<BlockPos,BlockState> expected = new HashMap<>();
        final Set<BlockPos> fullGhosts = new HashSet<>();
        final Map<SectionPos,Section> sections = new HashMap<>();
        final Set<Section> dirty = new HashSet<>();
        final Set<Section> pending = new LinkedHashSet<>();
        float lineWidth;

        Preview(BlockPos pos, BlockState state) {
            this.state = state;
            facing = state.getValue(PlantControllerBlock.FACING);
            expected.put(pos,state);
            for (var cell : PlantStructure.cells(pos,facing,state)) {
                expected.put(cell.pos(),cell.sample(facing));
                sections.computeIfAbsent(SectionPos.of(cell.pos()), Section::new).cells.add(cell);
            }
            for (var section : sections.values()) section.actual = new BlockState[section.cells.size()];
            dirty.addAll(sections.values());
        }

        void refresh(ClientLevel level, float width) {
            if (width != lineWidth) dirty.addAll(sections.values());
            var changed = new HashSet<Section>();
            for (var section : dirty) {
                if (width != lineWidth) changed.add(section);
                boolean loaded = level.isLoaded(section.origin);
                for (int i = 0; i < section.cells.size(); i++) {
                    var cell = section.cells.get(i);
                    var actual = loaded ? level.getBlockState(cell.pos()) : null;
                    if (actual == section.actual[i]) continue;
                    section.actual[i] = actual;
                    changed.add(section);
                    boolean accepted = actual != null && cell.part().accepts(actual,facing);
                    var chosen = accepted ? actual : cell.sample(facing);
                    boolean full = !accepted && actual != null && actual.canBeReplaced() && chosen.isSolidRender();
                    boolean maskChanged = full ? fullGhosts.add(cell.pos()) : fullGhosts.remove(cell.pos());
                    if (expected.put(cell.pos(), chosen) == chosen && !maskChanged) continue;
                    for (var side : SIDES) {
                        var adjacent = sections.get(SectionPos.of(cell.pos().relative(side)));
                        if (adjacent != null) changed.add(adjacent);
                    }
                }
            }
            pending.addAll(changed);
            dirty.clear();
            lineWidth = width;
        }

        void uploadPending(ClientLevel level, float width) {
            if (pending.isEmpty()) return;
            // Never split an individual section or change the requested block count.
            long deadline = System.nanoTime() + 3_000_000L;
            var it = pending.iterator();
            do {
                it.next().bake(level,this,width);
                it.remove();
            } while (it.hasNext() && System.nanoTime() < deadline);
        }

        void close() { sections.values().forEach(Section::close); }
    }

    private static final class Section {
        final BlockPos origin;
        final Vec3 center;
        final net.minecraft.world.phys.AABB bounds;
        final List<PlantStructure.Cell> cells = new ArrayList<>();
        BlockState[] actual;
        Mesh ghosts, lines;
        int uploadedCells;
        com.mojang.blaze3d.buffers.GpuBufferSlice transform;

        Section(SectionPos section) {
            origin = section.origin();
            bounds = new net.minecraft.world.phys.AABB(origin).expandTowards(15,15,15).inflate(1);
            center = Vec3.atCenterOf(section.center());
        }

        void close() {
            if (ghosts != null) ghosts.close();
            if (lines != null) lines.close();
            ghosts = lines = null;
            uploadedCells = 0;
        }

        void bake(ClientLevel level, Preview preview, float width) {
            close();
            var models = Minecraft.getInstance().getModelManager().getBlockStateModelSet();
            var random = RandomSource.create();
            var parts = new ArrayList<BlockStateModelPart>();
            var pose = new PoseStack();
            var instance = new QuadInstance();
            var edges = new Outline();
            try (var vertices = new ByteBufferBuilder(65536); var wires = new ByteBufferBuilder(32768)) {
                var block = new BufferBuilder(vertices, RenderTypes.translucentMovingBlock().mode(), RenderTypes.translucentMovingBlock().format());
                var line = new BufferBuilder(wires, RenderTypes.lines().mode(), RenderTypes.lines().format());
                for (int i=0; i<cells.size(); i++) {
                    var cell = cells.get(i);
                    var there = actual[i];
                    if (there == null || cell.part().accepts(there,preview.facing)) continue;
                    uploadedCells++;
                    var p = cell.pos();
                    int x=p.getX()-origin.getX(), y=p.getY()-origin.getY(), z=p.getZ()-origin.getZ();
                    boolean wrong = !there.canBeReplaced(), casing = cell.part().canFillWithCasing();
                    var shape = Shapes.block();
                    if (!wrong) {
                        var expected = preview.expected.get(p);
                        if (expected.getBlock() instanceof block.ConnectedStructureBlock part) expected = part.joinedInLayout(expected,p,preview.expected);
                        else if (expected.getBlock() instanceof block.PlantDrumBlock part) expected = part.joinedInLayout(expected,p,preview.expected);
                        else if (expected.getBlock() instanceof block.PlantFrameBlock part) expected = part.joinedInLayout(expected,p,preview.expected);
                        parts.clear();
                        random.setSeed(expected.getSeed(p));
                        models.get(expected).collectParts(level,p,expected,random,parts);
                        var outline = expected.getShape(level,p);
                        if (!outline.isEmpty()) shape = outline;
                        pose.pushPose();
                        pose.translate(x,y,z);
                        instance.setColor(casing ? 0x70FFE090 : 0x9888E8FF);
                        for (var part : parts) {
                            for (var quad : part.getQuads(null)) block.putBakedQuad(pose.last(),quad,instance);
                            for (var side : SIDES) {
                                if (preview.fullGhosts.contains(p.relative(side))) continue;
                                for (var quad : part.getQuads(side)) block.putBakedQuad(pose.last(),quad,instance);
                            }
                        }
                        pose.popPose();
                    }
                    int color = wrong ? 0xFFFF5050 : casing ? 0xAAFFD21E : 0xFF64D3FF;
                    shape.forAllEdges((a,b,c,d,e,f) -> edges.add(x+a,y+b,z+c,x+d,y+e,z+f,color));
                }
                edges.emit(line,width);
                ghosts = Mesh.upload(block, true);
                lines = Mesh.upload(line, false);
            }
        }
    }

    /** Collinear edges of the same colour have exactly the same projection at every camera angle. */
    private static final class Outline {
        private record AxisLine(int axis, float u, float v, int color) {}
        private record Span(float start, float end) {}
        final Map<AxisLine,List<Span>> runs = new HashMap<>();

        void add(double x, double y, double z, double ex, double ey, double ez, int color) {
            int axis = x!=ex ? 0 : y!=ey ? 1 : 2;
            float u = (float)(axis==0 ? y : axis==1 ? z : x), v = (float)(axis==0 ? z : axis==1 ? x : y);
            float a = (float)(axis==0 ? x : axis==1 ? y : z), b = (float)(axis==0 ? ex : axis==1 ? ey : ez);
            runs.computeIfAbsent(new AxisLine(axis,u,v,color), k -> new ArrayList<>()).add(new Span(Math.min(a,b),Math.max(a,b)));
        }

        void emit(VertexConsumer out, float width) {
            runs.forEach((key,spans) -> {
                spans.sort(Comparator.comparingDouble(Span::start));
                float start=spans.getFirst().start, end=spans.getFirst().end;
                for (int i=1;i<spans.size();i++) {
                    var s=spans.get(i);
                    if (s.start>end) {
                        vertex(out,key,start,width); vertex(out,key,end,width);
                        start=s.start;
                    }
                    end=Math.max(end,s.end);
                }
                vertex(out,key,start,width); vertex(out,key,end,width);
            });
        }

        private static void vertex(VertexConsumer out, AxisLine k, float t, float width) {
            int a=k.axis;
            out.addVertex(a==0?t:a==1?k.v:k.u,a==1?t:a==2?k.v:k.u,a==2?t:a==0?k.v:k.u)
                .setColor(k.color).setNormal(a==0?1:0,a==1?1:0,a==2?1:0).setLineWidth(width);
        }
    }

    private static final class Mesh {
        GpuBuffer vertices, indices;
        int count;
        MeshData.SortState sorting;
        Vec3 lastSort;

        static Mesh upload(BufferBuilder builder, boolean sort) {
            try (MeshData data = builder.build()) {
                if (data == null) return null;
                Mesh mesh = new Mesh();
                mesh.count = data.drawState().indexCount();
                mesh.vertices = RenderSystem.getDevice().createBuffer(() -> "IUCE projection vertices", GpuBuffer.USAGE_VERTEX,data.vertexBuffer());
                if (sort) try (var scratch = new ByteBufferBuilder(1024)) {
                    mesh.sorting = data.sortQuads(scratch,VertexSorting.DISTANCE_TO_ORIGIN);
                }
                return mesh;
            }
        }

        void sort(Vec3 eye) {
            if (sorting == null || lastSort != null && eye.distanceToSqr(lastSort)<4) return;
            try (var scratch = new ByteBufferBuilder(1024);
                 var data = sorting.buildSortedIndexBuffer(scratch, VertexSorting.byDistance((float)eye.x,(float)eye.y,(float)eye.z))) {
                if (indices != null) indices.close();
                indices = RenderSystem.getDevice().createBuffer(() -> "IUCE projection indices",GpuBuffer.USAGE_INDEX,data.byteBuffer());
            }
            lastSort = eye;
        }

        void close() {
            vertices.close();
            if (indices != null) indices.close();
        }
    }

    private static void draw(List<Section> sections, RenderType type, Vec3 camera, boolean ghosts) {
        var device = RenderSystem.getDevice();
        var target = type.outputTarget().getRenderTarget();
        var color = RenderSystem.outputColorTextureOverride != null ? RenderSystem.outputColorTextureOverride : target.getColorTextureView();
        var depth = RenderSystem.outputDepthTextureOverride != null ? RenderSystem.outputDepthTextureOverride : target.getDepthTextureView();
        int max = 0;
        for (var section : sections) {
            if (ghosts && section.ghosts != null) section.ghosts.sort(camera.subtract(Vec3.atLowerCornerOf(section.origin)));
            if (!ghosts) max = Math.max(max,section.lines.count);
        }
        var indexBuffer = ghosts ? null : lineIndices.get(max,true);
        try (var pass = device.createCommandEncoder().createRenderPass(() -> "IUCE structure preview",color,OptionalInt.empty(),depth,OptionalDouble.empty())) {
            RenderSystem.bindDefaultUniforms(pass);
            pass.setPipeline(type.pipeline());
            if (ghosts) {
                var mc = Minecraft.getInstance();
                var atlas = mc.getTextureManager().getTexture(TextureAtlas.LOCATION_BLOCKS);
                pass.bindTexture("Sampler0",atlas.getTextureView(),atlas.getSampler());
                pass.bindTexture("Sampler2",mc.gameRenderer.lightmap(),RenderSystem.getSamplerCache().getClampToEdge(FilterMode.LINEAR));
            }
            for (var section : sections) {
                Mesh mesh = ghosts ? section.ghosts : section.lines;
                if (mesh == null) continue;
                pass.setUniform("DynamicTransforms",section.transform);
                pass.setIndexBuffer(ghosts ? mesh.indices : indexBuffer, ghosts ? mesh.sorting.indexType() : lineIndices.type());
                pass.setVertexBuffer(0,mesh.vertices);
                pass.drawIndexed(0,0,mesh.count,1);
            }
        }
    }
}
