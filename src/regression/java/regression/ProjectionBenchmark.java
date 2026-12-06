package regression;

import block.ModBlocks;
import block.PlantControllerBlock;
import client.StructureProjection;
import net.minecraft.client.Minecraft;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.world.level.GameType;
import net.neoforged.neoforge.client.event.ClientTickEvent;
import net.neoforged.neoforge.client.event.RenderFrameEvent;
import net.neoforged.neoforge.common.NeoForge;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Locale;
import java.util.Set;

/** Compares the same stationary view with an unbuilt 65-block ethylene cracker pinned and unpinned. */
public final class ProjectionBenchmark {
    private static BlockPos origin;
    private static int age, cap, cells;
    private static boolean vsync, measuring, pauseOnBlur;
    private static long last;
    private static final ArrayList<Double> frames = new ArrayList<>();

    public static void register() {
        NeoForge.EVENT_BUS.addListener(ProjectionBenchmark::tick);
        NeoForge.EVENT_BUS.addListener(ProjectionBenchmark::frame);
    }

    private static void frame(RenderFrameEvent.Post event) {
        long now = System.nanoTime();
        if (measuring && last != 0) frames.add((now-last)/1e6);
        last=now;
    }

    private static void tick(ClientTickEvent.Post event) {
        var mc=Minecraft.getInstance();
        if (mc.player==null || mc.getSingleplayerServer()==null) return;
        mc.getFramerateLimitTracker().onInputReceived();
        age++;
        if (age==40) {
            cap=mc.options.framerateLimit().get(); vsync=mc.options.enableVsync().get();
            mc.options.framerateLimit().set(260); mc.options.enableVsync().set(false);
            pauseOnBlur=mc.options.pauseOnLostFocus;
            mc.options.pauseOnLostFocus=false;
            origin=mc.player.blockPosition().atY(135).south(360);
            var server=mc.getSingleplayerServer();
            var uuid=mc.player.getUUID();
            server.execute(()->{
                var world=server.overworld();
                var state=ModBlocks.ETHYLENE_CRACKER.get().defaultBlockState().setValue(PlantControllerBlock.LEGACY,false)
                    .setValue(PlantControllerBlock.LENGTH,65);
                world.setBlockAndUpdate(origin,state);
                cells=multiblock.PlantStructure.cells(origin,Direction.NORTH,state).size();
                var player=server.getPlayerList().getPlayer(uuid);
                player.setGameMode(GameType.SPECTATOR);
                player.teleportTo(world,origin.getX()+47,origin.getY()+26,origin.getZ()-26,Set.of(),48,18,true);
            });
        }
        if (age==160 || age==360 || age==560) { frames.clear(); measuring=true; }
        if (age==260 || age==460 || age==660) {
            measuring=false;
            if (mc.getFramerateLimitTracker().getFramerateLimit() != 260)
                throw new IllegalStateException("Frame limiter active during projection benchmark");
            if (age==460 && StructureProjection.uploadedCells(origin)!=cells)
                throw new IllegalStateException("Preview did not include every cell: "+StructureProjection.uploadedCells(origin)+"/"+cells);
            if(frames.isEmpty()) throw new IllegalStateException("No rendered frames");
            Collections.sort(frames);
            System.out.printf(Locale.ROOT,"[ProjectionBenchmark] %s cells=%d frames=%d median=%.3fms p95=%.3fms%n",
                age==260?"off":age==460?"on":"off-after",cells,frames.size(),frames.get(frames.size()/2),frames.get((frames.size()*95-1)/100));
            if (age==660 && StructureProjection.hasBuffers()) throw new IllegalStateException("Buffers survived the disabled interval");
            StructureProjection.togglePin(origin);
            if (age==460 && StructureProjection.hasBuffers()) throw new IllegalStateException("Unpin retained buffers");
        }
        if (age>=700) {
            if (StructureProjection.uploadedCells(origin)!=cells && age<1000) return;
            if (!StructureProjection.hasBuffers()) throw new IllegalStateException("No live preview before quit");
            mc.options.pauseOnLostFocus=pauseOnBlur;
            mc.options.framerateLimit().set(cap); mc.options.enableVsync().set(vsync);
            mc.disconnectFromWorld(net.minecraft.network.chat.Component.literal("Preview lifecycle regression"));
            if (StructureProjection.hasBuffers() || client.FormedPlantMeshes.hasBuffers() || StructureProjection.pinned(origin))
                throw new IllegalStateException("Renderer retained state after logout");
            System.out.println("[ProjectionBenchmark] PASS unpin, disabled interval and world exit");
            mc.stop();
        }
    }
}
