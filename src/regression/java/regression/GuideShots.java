package regression;

import block.ModBlocks;
import block.PlantControllerBlock;
import client.guide.GuideBook;
import client.guide.GuideScreen;
import multiblock.PlantStructure;
import net.minecraft.client.Minecraft;
import net.minecraft.client.Screenshot;
import net.minecraft.client.gui.screens.TitleScreen;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.world.level.GameType;
import net.minecraft.world.level.block.Blocks;
import net.neoforged.neoforge.client.event.ClientTickEvent;
import net.neoforged.neoforge.common.NeoForge;

import java.util.ArrayList;
import java.util.List;
import java.util.Set;

/**
 * Development tool: opens every guide page and saves screenshots to {@code screenshots/guide_*.png},
 * then quits. Run with {@code gradlew runClient -PsmokeTest -PregressionTests -PguideShots[=page,page]}.
 * Recipes only appear when a world is loaded (add {@code -PguideWorld=<save folder>}).
 */
public final class GuideShots {
    private GuideShots() {}

    private static final List<String> pages = new ArrayList<>();
    private static int ticks, settle = -1, index, part;
    private static boolean started;
    private static BlockPos industrialOrigin;
    private static volatile BlockPos projectionOrigin;
    private static volatile int stationCells;
    private static volatile boolean stationPlaced;
    private static int stationWait, previousFov;
    private static long uploadsBefore, drawsBefore, sampleStart, previousFrame;
    private static boolean measureFrames, previousVsync;
    private static int previousFrameCap;
    private static final ArrayList<Double> frameTimes = new ArrayList<>();
    private static com.mojang.blaze3d.textures.GpuTexture stationTexture;
    private static net.minecraft.client.CloudStatus previousClouds;
    private static volatile boolean migrationVerified;
    private static final Set<net.minecraft.world.level.ChunkPos> stage4Chunks = new java.util.HashSet<>();
    private static final boolean REDRAW_STORAGE = "redraw-storage".equals(System.getProperty("iuce.guideShots"));
    private static final boolean REDRAW = REDRAW_STORAGE || "redraw".equals(System.getProperty("iuce.guideShots"));
    private static int redrawStage, sceneTick;

    public static void register() {
        if ("projection-benchmark".equals(System.getProperty("iuce.guideShots"))) {
            ProjectionBenchmark.register();
            return;
        }
        if ("recipe-interactions".equals(System.getProperty("iuce.guideShots"))) {
            client.guide.GuideRecipeChecks.register();
            return;
        }
        if ("structure-interactions".equals(System.getProperty("iuce.guideShots"))) {
            compat.jei.StructureChecks.register();
            return;
        }
        if ("fission-sites".equals(System.getProperty("iuce.guideShots")))
            NeoForge.EVENT_BUS.addListener(GuideShots::stationFrame);
        NeoForge.EVENT_BUS.addListener(GuideShots::tick);
    }

    private static void stationFrame(net.neoforged.neoforge.client.event.RenderFrameEvent.Post event) {
        if (!measureFrames) return;
        long now = System.nanoTime();
        if (previousFrame != 0) frameTimes.add((now-previousFrame)/1e6);
        previousFrame = now;
    }

    private static void startFrames() {
        frameTimes.clear();
        previousFrame = 0;
        sampleStart = System.nanoTime();
        measureFrames = true;
    }

    private static boolean finishFrames(String mode) {
        if (System.nanoTime()-sampleStart < 5_000_000_000L) return false;
        measureFrames = false;
        if (frameTimes.isEmpty() || Minecraft.getInstance().getFramerateLimitTracker().getFramerateLimit() != 260)
            throw new IllegalStateException("Invalid station frame sample");
        frameTimes.sort(Double::compare);
        System.out.printf(java.util.Locale.ROOT, "[StationFrames] %s frames=%d median=%.3fms p95=%.3fms%n",
            mode, frameTimes.size(), frameTimes.get(frameTimes.size()/2), frameTimes.get((frameTimes.size()*95-1)/100));
        return true;
    }

    private static void tick(ClientTickEvent.Post event) {
        Minecraft minecraft = Minecraft.getInstance();
        minecraft.options.pauseOnLostFocus = false;
        ticks++;
        if (!started) {
            boolean wantWorld = Boolean.getBoolean("iuce.guideShots.world");
            boolean inWorld = minecraft.player != null && minecraft.level != null;
            boolean atTitle = minecraft.screen instanceof TitleScreen;
            if (wantWorld ? !(inWorld || (atTitle && ticks > 2400)) : !(atTitle || inWorld)) return;
            if (settle < 0) settle = ticks + (inWorld ? 100 : 40);
            if (ticks < settle) return;
            started = true;
            String filter = System.getProperty("iuce.guideShots", "");
            if (filter.isBlank() || filter.equals("true")) {
                for (GuideBook.Page page : GuideBook.get().ordered()) pages.add(page.id);
            } else {
                for (String id : filter.split(",")) pages.add(id.trim());
            }
            System.out.println("[GuideShots] capturing " + pages.size() + " pages, world=" + inWorld);
            settle = 0;
        }
        if ("hand".equals(System.getProperty("iuce.guideShots"))) {
            handShots(minecraft);
            return;
        }
        if ("panels".equals(System.getProperty("iuce.guideShots"))) {
            panelShots(minecraft);
            return;
        }
        if ("industrial".equals(System.getProperty("iuce.guideShots"))) {
            if (industrialShots(minecraft, SHOTS)) minecraft.stop();
            return;
        }
        if ("tower".equals(System.getProperty("iuce.guideShots"))) {
            if (industrialShots(minecraft, TOWER_SHOTS)) minecraft.stop();
            return;
        }
        if ("cracker".equals(System.getProperty("iuce.guideShots"))) {
            if (industrialShots(minecraft, CRACKER_SHOTS)) minecraft.stop();
            return;
        }
        if ("forming_plants".equals(System.getProperty("iuce.guideShots"))) {
            if (industrialShots(minecraft, FORMING_SHOTS)) minecraft.stop();
            return;
        }
        if ("complexes".equals(System.getProperty("iuce.guideShots"))) {
            if (industrialShots(minecraft, COMPLEX_SHOTS)) minecraft.stop();
            return;
        }
        if ("bulk_storage".equals(System.getProperty("iuce.guideShots"))) {
            if (industrialShots(minecraft, STORAGE_SHOTS)) minecraft.stop();
            return;
        }
        if ("clock_tower".equals(System.getProperty("iuce.guideShots"))) {
            if (industrialShots(minecraft, CLOCK_SHOTS)) minecraft.stop();
            return;
        }
        String mode = System.getProperty("iuce.guideShots");
        if ("fission-sites".equals(mode)) {
            minecraft.getFramerateLimitTracker().onInputReceived();
            if (industrialShots(minecraft, STATION_SHOTS)) {
                if (!client.FormedPlantMeshes.hasBuffers()) throw new IllegalStateException("No live plant mesh before disconnect");
                var texture = minecraft.getTextureManager().getTexture(client.PlantModel.get("fission_power_plant_129").texture).getTexture();
                minecraft.disconnectFromWorld(net.minecraft.network.chat.Component.literal("Plant renderer regression"));
                if (!texture.isClosed()) throw new IllegalStateException("Plant texture survived world exit");
                if (client.FormedPlantMeshes.hasBuffers() || client.StructureProjection.hasBuffers())
                    throw new IllegalStateException("Plant buffers survived world exit");
                System.out.println("[GuideShots] PASS formed mesh release on world exit");
                minecraft.stop();
            }
            return;
        }
        if ("stage4-aurora".equals(mode)) {
            if (industrialShots(minecraft, AURORA_SHOT)) minecraft.stop();
            return;
        }
        if ("stage4-migration".equals(mode) && !migrationVerified) {
            if (settle++ == 0) {
                var server = minecraft.getSingleplayerServer();
                var playerId = minecraft.player.getUUID();
                server.execute(() -> {
                    var level = server.overworld();
                    var tankPos = server.getPlayerList().getPlayer(playerId).blockPosition().offset(0,0,3);
                    var siloPos = tankPos.west(80);
                    level.getChunkAt(siloPos);
                    var silo = (blockentity.PlantControllerBlockEntity)level.getBlockEntity(siloPos);
                    var plant = (blockentity.PlantControllerBlockEntity)level.getBlockEntity(tankPos);
                    if (silo == null || plant == null || !silo.getBlockState().is(ModBlocks.SILO_TOWER.get())
                        || !plant.getBlockState().is(ModBlocks.TANK_FARM.get())) throw new IllegalStateException("Lost Stage 3 controllers at " + tankPos);
                    var stock = silo.bulkStorage().silo();
                    var tanks = plant.bulkStorage().tanks();
                    if (!stock.getResource().is(net.minecraft.world.item.Items.IRON_INGOT) || stock.getAmount()!=614_400_000)
                        throw new IllegalStateException("Stage 3 silo stock changed");
                    var reactorPos = new BlockPos(16,-56,26);
                    level.getChunkAt(reactorPos);
                    if (!(level.getBlockEntity(reactorPos) instanceof machine.process.ProcessMachineBlockEntity reactor)
                        || !reactor.def().id().equals("depolymerization_reactor") || reactor.getItemHandler().size()!=reactor.def().slotCount())
                        throw new IllegalStateException("Stage 3 depolymerization inventory failed to expand");
                    String[] fluids = {"nitrogen","hydrogen","hexane"};
                    int[] amounts = {86_000_000,12_000_000,193_000_000};
                    for(int i=0;i<3;i++) if (tanks.get(i).getAmount()!=amounts[i]
                        || tanks.get(i).getResource().getFluid()!=init.ModFluids.chemical(fluids[i]))
                        throw new IllegalStateException("Stage 3 tank changed: "+fluids[i]);
                    String manifest = System.getProperty("iuce.stage3RecipeIds");
                    if (manifest != null) {
                        var loaded = level.recipeAccess().getRecipes().stream().map(r -> r.id().identifier().toString())
                            .collect(java.util.stream.Collectors.toSet());
                        try {
                            var ids = java.nio.file.Files.readAllLines(java.nio.file.Path.of(manifest));
                            for (String id:ids) if (!loaded.contains(id)) throw new IllegalStateException("Lost Stage 3 recipe "+id);
                            System.out.println("[GuideShots] PASS "+ids.size()+" Stage 3 recipe IDs");
                        } catch(java.io.IOException ex) { throw new java.io.UncheckedIOException(ex); }
                    }
                    System.out.println("[GuideShots] PASS Stage 3 controllers, bulk item and three fluid stocks");
                    migrationVerified=true;
                });
            }
            if (settle > 400) throw new IllegalStateException("Stage 3 migration verification timed out");
            return;
        }
        boolean architecture = "stage4-migration".equals(mode);
        if ("stage4".equals(mode) || architecture) {
            if (redrawStage == 0) {
                if (architecture && industrialOrigin == null) settle = 0;
                if (!industrialShots(minecraft, STAGE4_SHOTS)) return;
                redrawStage++;
                settle = 0;
                pages.clear();
                pages.addAll(List.of("plastic/pet", "plastic/film_fibers", "plastic/surface_finishing",
                    "plastic/recycling", "power/stage4_power", "automation/logistics_iv"));
            }
        }
        if (REDRAW) {
            redrawShots(minecraft);
            return;
        }
        if ("design".equals(System.getProperty("iuce.guideShots"))) {
            designShot(minecraft);
            return;
        }
        if ("polyethylene".equals(System.getProperty("iuce.guideShots"))) {
            processShots(minecraft, false);
            return;
        }
        if ("forming".equals(System.getProperty("iuce.guideShots"))) {
            processShots(minecraft, true);
            return;
        }
        if (index >= pages.size()) {
            settle++;
            if ("stage4".equals(mode) || architecture) {
                if (settle == 1) minecraft.setScreen(null);
                compat.jei.StructureChecks.captureStage4(minecraft, settle);
            }
            if (settle > 23) minecraft.stop();
            return;
        }
        if (!(minecraft.screen instanceof GuideScreen screen) || settle == 0) {
            minecraft.setScreen(new GuideScreen(null, pages.get(index)));
            part = 0;
            settle = 1;
            return;
        }
        if (++settle < 8) return;
        String name = "guide_" + pages.get(index).replace('/', '-') + (part == 0 ? "" : "_" + part) + ".png";
        Screenshot.grab(minecraft.gameDirectory, name, minecraft.getMainRenderTarget(), 1, message -> { });
        int step = Integer.getInteger("iuce.guideShots.step", 280);
        int next = (part + 1) * step;
        if (part < 5 && screen.maxScroll() > 0 && next - step < screen.maxScroll()) {
            part++;
            screen.scrollTo(Math.min(next, screen.maxScroll()));
            settle = 4;
        } else {
            index++;
            settle = 0;
        }
    }

    /** Machines built side by side for {@code -PguideShots=industrial}: controller, length, screenshot, camera offset. */
    private record Shot(java.util.function.Supplier<? extends net.minecraft.world.level.block.Block> controller, int length,
                        String file, int dx, int camX, int camY, int camZ, float pitch, float yaw) {
        Shot(java.util.function.Supplier<? extends net.minecraft.world.level.block.Block> controller, int length, String file, int dx, int camX, int camY, int camZ, float pitch) {
            this(controller, length, file, dx, camX, camY, camZ, pitch, camX > 0 ? 44 : -44);
        }
    }
    private static final List<Shot> SHOTS = List.of(
        new Shot(ModBlocks.PLANT_CONTROLLER, 0, "iuce_ore_plant.png", -52, 15, 10, -10, 14),
        new Shot(ModBlocks.MILL_CONTROLLER, 17, "iuce_rolling_mill.png", 52, 15, 9, -10, 14),
        new Shot(ModBlocks.CARBIDE_FURNACE_PLANT, 0, "iuce_carbide_furnace_plant.png", 0, 21, 14, -15, 12, 45),
        new Shot(ModBlocks.CARBIDE_FURNACE_PLANT, 0, "iuce_carbide_furnace_plant_back.png", 0, -20, 8, 26, 2, -135),
        new Shot(ModBlocks.CARBIDE_FURNACE_PLANT, 0, "iuce_carbide_furnace_plant_front.png", 0, 5, 3, -6, 12, 32),
        new Shot(ModBlocks.CARBIDE_FURNACE_PLANT, 0, "iuce_carbide_furnace_plant_top.png", 0, 12, 14, -4, 30, 60),
        new Shot(ModBlocks.BIO_ETHYLENE_PLANT, 0, "iuce_bio_ethylene_plant.png", -104, 22, 16, -14, 24, 45),
        new Shot(ModBlocks.WASTE_HEAT_POWER_PLANT, 0, "iuce_waste_heat_power_plant.png", 104, 22, 16, -14, 24, 45),
        new Shot(ModBlocks.COKE_OVEN_BATTERY, 21, "iuce_coke_oven_battery.png", -156, -22, 18, -14, 24, -45),
        new Shot(ModBlocks.TWIN_SCREW_EXTRUDER, 21, "iuce_twin_screw_extruder.png", 156, 16, 10, -10, 20, 45));
    private static final List<Shot> TOWER_SHOTS = List.of(
        new Shot(ModBlocks.ATMOSPHERIC_DISTILLATION_TOWER, 49, "iuce_tower_high_look_up.png", -32, 0, 33, -4, -38, 0),
        new Shot(ModBlocks.ATMOSPHERIC_DISTILLATION_TOWER, 33, "iuce_tower_mid_look_up.png", 0, 0, 20, -5, -28, 0),
        new Shot(ModBlocks.ATMOSPHERIC_DISTILLATION_TOWER, 17, "iuce_tower_flush_ports.png", 32, 0, 2, -6, 24, 5));
    private static final List<Shot> CRACKER_SHOTS = List.of(
        new Shot(ModBlocks.ETHYLENE_CRACKER, 33, "iuce_cracker_front.png", -72, 26, 16, -16, 18, 45),
        new Shot(ModBlocks.ETHYLENE_CRACKER, 65, "iuce_cracker_rear.png", 72, -22, 10, 76, 10, -131),
        new Shot(ModBlocks.ETHYLENE_CRACKER, 65, "iuce_cracker_look_up.png", 72, -9, 3, 70, -24, -144));
    private static final List<Shot> COMPLEX_SHOTS = List.of(
        new Shot(ModBlocks.POLYOLEFIN_COMPLEX, 33, "iuce_polyolefin_complex.png", -66, 29, 18, -13, 16, 46),
        new Shot(ModBlocks.CHLOR_ALKALI_VCM_COMPLEX, 33, "iuce_chlor_alkali_vcm_complex.png", 66, -27, 17, -12, 17, -46));

    private static final List<Shot> FORMING_SHOTS = List.of(
        new Shot(ModBlocks.BLOWN_FILM_TOWER, 17, "iuce_blown_film_17.png", -80, 13, 10, -11, 4, 42),
        new Shot(ModBlocks.BLOWN_FILM_TOWER, 49, "iuce_blown_film_49.png", -40, -14, 8, -16, -42, -35),
        new Shot(ModBlocks.EXTRUSION_LINE, 65, "iuce_extrusion_line.png", 26, 32, 20, 6, 25, 55),
        new Shot(ModBlocks.INJECTION_ISLAND, 9, "iuce_injection_island.png", 89, -12, 11, -9, 23, -42));
    private static final List<Shot> STORAGE_SHOTS = List.of(
        new Shot(ModBlocks.SILO_TOWER, 17, "iuce_silo_tower.png", -40, 13, 14, -14, 13, 36),
        new Shot(ModBlocks.TANK_FARM, 19, "iuce_tank_farm.png", 40, -24, 20, -22, 23, -36));
    private static final List<Shot> CLOCK_SHOTS = List.of(
        new Shot(ModBlocks.ASTRONOMICAL_CLOCK_TOWER, 49, "iuce_clock_tower.png", 0, 33, 29, -41, 5, 35),
        new Shot(ModBlocks.ASTRONOMICAL_CLOCK_TOWER, 49, "iuce_clock_tower_look_up.png", 56, -13, 4, -20, -48, -26));
    private static final List<Shot> STAGE4_SHOTS = List.of(
        new Shot(ModBlocks.POLYESTER_COMPLEX, 33, "stage4_polyester.png", 0, 27, 19, -13, 23, 45),
        new Shot(ModBlocks.SSP_TOWER, 33, "stage4_ssp.png", 112, 26, 26, -26, 16, 44),
        new Shot(ModBlocks.BIAXIAL_ORIENTATION_LINE, 65, "stage4_biaxial.png", 224, 36, 33, 3, 31, 52),
        new Shot(ModBlocks.SPINNING_TOWER, 33, "stage4_spinning.png", 336, 26, 26, -26, 16, 44),
        new Shot(ModBlocks.COATING_LINE, 33, "stage4_coating.png", 448, 28, 19, -13, 24, 45),
        new Shot(ModBlocks.RECYCLING_CENTER, 33, "stage4_recycling.png", 560, 27, 18, -14, 23, 45),
        new Shot(ModBlocks.FISSION_POWER_PLANT, 129, "stage4_fission.png", 1430, 150, 118, -92, 26, 38),
        new Shot(ModBlocks.AURORA_TOWER, 97, "stage4_aurora.png", 784, 54, 62, -54, 11, 45),
        new Shot(ModBlocks.CONTAINER_DOCK, 65, "stage4_dock.png", 896, 46, 39, 4, 30, 55));
    private static final List<Shot> STATION_SHOTS = List.of(
        new Shot(ModBlocks.FISSION_POWER_PLANT, 65, "station_coastal.png", 0, 62, 52, -40, 27, 37),
        new Shot(ModBlocks.FISSION_POWER_PLANT, 97, "station_inland.png", 460, 104, 86, -64, 27, 37),
        new Shot(ModBlocks.FISSION_POWER_PLANT, 129, "station_regional.png", 920, 150, 118, -92, 26, 38));
    private static final List<Shot> AURORA_SHOT = List.of(
        new Shot(ModBlocks.AURORA_TOWER, 97, "stage4_aurora.png", 0, 54, 62, -54, 11, 45));

    /** Builds and captures one machine of {@code shots} every 150 ticks; true once the list is done. */
    private static boolean industrialShots(Minecraft minecraft, List<Shot> shots) {
        var server = minecraft.getSingleplayerServer();
        if (server == null || minecraft.player == null) return true;
        settle++;
        int index = (settle - 1) / 150, step = (settle - 1) % 150;
        if (index >= shots.size()) {
            minecraft.options.hideGui = false;
            return true;
        }
        Shot shot = shots.get(index);
        boolean tower = shots == TOWER_SHOTS;
        boolean cracker = shots == CRACKER_SHOTS;
        boolean forming = shots == FORMING_SHOTS;
        boolean clock = shots == CLOCK_SHOTS;
        boolean stage4 = shots == STAGE4_SHOTS || shots == AURORA_SHOT || shots == STATION_SHOTS;
        boolean station = stage4 && shot.controller().get() == ModBlocks.FISSION_POWER_PLANT.get();
        boolean film = forming && shot.controller().get() == ModBlocks.BLOWN_FILM_TOWER.get();
        if (step == 0) {
            var uuid = minecraft.player.getUUID();
            if (REDRAW) {
                if (industrialOrigin == null) industrialOrigin = minecraft.player.blockPosition().offset(0, 0, 700);
            } else if (index == 0) industrialOrigin = minecraft.player.blockPosition().offset(0,0,stage4 ? 300 : 0);
            var playerPos = industrialOrigin;
            if (shots == STATION_SHOTS && shot.length() == 129) {
                previousFrameCap = minecraft.options.framerateLimit().get();
                previousVsync = minecraft.options.enableVsync().get();
                minecraft.options.framerateLimit().set(260);
                minecraft.options.enableVsync().set(false);
            }
            if (station) {
                stationWait = 0;
                stationPlaced = false;
                projectionOrigin = null;
                previousFov = minecraft.options.fov().get();
                minecraft.options.fov().set(50);
                previousClouds = minecraft.options.cloudStatus().get();
                minecraft.options.cloudStatus().set(net.minecraft.client.CloudStatus.OFF);
            }
            minecraft.setScreen(null);
            minecraft.options.hideGui = true;
            server.execute(() -> {
                var player = server.getPlayerList().getPlayer(uuid);
                if (player == null) return;
                var level = server.overworld();
                if (station) level.getChunk(playerPos.getX() + shot.dx() >> 4, playerPos.getZ() + 8 >> 4);
                int height = station ? Math.max(level.getMinY() + 2, level.getHeight(net.minecraft.world.level.levelgen.Heightmap.Types.WORLD_SURFACE,
                    playerPos.getX() + shot.dx(), playerPos.getZ() + 8)) : stage4 ? 150 : cracker ? 260 : tower ? 200 : forming ? 170 : clock ? 180
                    : Math.min(level.getMaxY() - 32, Math.max(playerPos.getY() + 28, 120));
                var origin = new BlockPos(playerPos.getX() + shot.dx(), height, playerPos.getZ() + 8);
                if (stage4) {
                    var controller = shot.controller().get().defaultBlockState().setValue(PlantControllerBlock.LEGACY, false)
                        .setValue(PlantControllerBlock.LENGTH, shot.length());
                    var bounds = PlantStructure.bounds(origin, Direction.NORTH, controller);
                    for (int x = bounds.minX() >> 4; x <= bounds.maxX() >> 4; x++) {
                        for (int z = bounds.minZ() >> 4; z <= bounds.maxZ() >> 4; z++) {
                            if (level.setChunkForced(x, z, true)) stage4Chunks.add(new net.minecraft.world.level.ChunkPos(x, z));
                        }
                    }
                    if (station) {
                        // Flatten the screenshot fixture, including village decorations around its perimeter.
                        for (int x = bounds.minX()-20; x <= bounds.maxX()+20; x++) for (int z = bounds.minZ()-20; z <= bounds.maxZ()+20; z++) {
                            var lawn = new BlockPos(x,height-1,z);
                            level.getChunkAt(lawn);
                            int surface = level.getHeight(net.minecraft.world.level.levelgen.Heightmap.Types.WORLD_SURFACE,x,z);
                            for (int y = height; y < surface; y++) level.setBlockAndUpdate(new BlockPos(x,y,z),Blocks.AIR.defaultBlockState());
                            for (int y = Math.min(surface,height-2); y < height-1; y++) level.setBlockAndUpdate(new BlockPos(x,y,z),Blocks.DIRT.defaultBlockState());
                            level.setBlockAndUpdate(lawn, Blocks.GRASS_BLOCK.defaultBlockState());
                        }
                    }
                    for (int x = bounds.minX(); x <= bounds.maxX(); x++) {
                        for (int z = bounds.minZ(); z <= bounds.maxZ(); z++) {
                            level.setBlockAndUpdate(new BlockPos(x, bounds.minY() - 1, z), Blocks.SMOOTH_STONE.defaultBlockState());
                        }
                    }
                    level.setBlockAndUpdate(origin, controller);
                }
                for (int x = -10; x <= 10; x++) {
                    for (int z = -12; z <= (cracker || forming ? Math.max(18, shot.length() + 3) : 40); z++) {
                        BlockPos floor = origin.offset(x, -2, z);
                        level.getChunkAt(floor);
                        level.setBlockAndUpdate(floor, Blocks.SMOOTH_STONE.defaultBlockState());
                        level.setBlockAndUpdate(origin.offset(x, -1, z), Blocks.SMOOTH_STONE.defaultBlockState());
                        for (int y = 0; y < (tower || film ? shot.length() : 23); y++) {
                            BlockPos air = origin.offset(x, y, z);
                            if (!level.getBlockState(air).isAir()) level.setBlockAndUpdate(air, Blocks.AIR.defaultBlockState());
                        }
                    }
                }
                var state = shot.controller().get().defaultBlockState().setValue(PlantControllerBlock.LEGACY, false);
                if (shot.length() > 0) state = state.setValue(PlantControllerBlock.LENGTH, shot.length());
                var builtCells = PlantStructure.cells(origin, Direction.NORTH, state);
                boolean preview = stage4 && shot.controller().get() == ModBlocks.FISSION_POWER_PLANT.get();
                if (preview) {
                    level.setBlockAndUpdate(origin,state);
                    stationCells = builtCells.size();
                    projectionOrigin = origin;
                }
                for (var cell : builtCells) {
                    if (preview) break;
                    var part = cell.sample(Direction.NORTH);
                    if (part.is(ModBlocks.PLANT_CASING.get())) part = ModBlocks.PLANT_CASING.get().joinedState(level, cell.pos());
                    level.setBlockAndUpdate(cell.pos(), part);
                }
                for (var cell : builtCells) {
                    if (preview) break;
                    if (cell.part().canFillWithCasing() && level.getBlockState(cell.pos()).is(ModBlocks.PLANT_CASING.get())) {
                        level.setBlockAndUpdate(cell.pos(), ModBlocks.PLANT_CASING.get().joinedState(level, cell.pos()));
                    }
                }
                server.getCommands().performPrefixedCommand(server.createCommandSourceStack(), "time set day");
                player.setGameMode(GameType.SPECTATOR);
                player.teleportTo(level, origin.getX() + shot.camX(), height + shot.camY(), origin.getZ() + shot.camZ(), Set.of(),
                    shot.yaw(), shot.pitch(), true);
            });
        } else if (station && step == 10) {
            if (projectionOrigin == null || !minecraft.level.getBlockState(projectionOrigin).is(ModBlocks.FISSION_POWER_PLANT.get())) {
                return waitForStation("controller chunk");
            }
            stationWait = 0;
            client.StructureProjection.togglePin(projectionOrigin);
        } else if (station && step == 30) {
            if (client.StructureProjection.uploadedCells(projectionOrigin) != stationCells) {
                return waitForStation("projection " + client.StructureProjection.uploadedCells(projectionOrigin) + "/" + stationCells);
            }
            System.out.println("[GuideShots] PASS full station preview: " + stationCells + " cells");
            stationWait = 0;
            Screenshot.grab(minecraft.gameDirectory,"preview_" + shot.file(),minecraft.getMainRenderTarget(),1,message -> {});
            client.StructureProjection.togglePin(projectionOrigin);
            if (client.StructureProjection.hasBuffers()) throw new IllegalStateException("Unpin retained preview buffers");
            var origin = projectionOrigin;
            server.execute(() -> {
                var level = server.overworld();
                var state=level.getBlockState(origin);
                level.removeBlock(origin,false);
                for(var cell:PlantStructure.cells(origin,Direction.NORTH,state)) level.setBlockAndUpdate(cell.pos(),cell.sample(Direction.NORTH));
                stationPlaced = true;
            });
        } else if (step == 40) {
            if (station && (!stationPlaced || stationWait < 120 || minecraft.level.getBlockState(projectionOrigin.east()).isAir())) {
                return waitForStation("unformed station chunks");
            }
            Screenshot.grab(minecraft.gameDirectory, "unformed_" + shot.file(), minecraft.getMainRenderTarget(), 1, message -> { });
        } else if (step == 45) {
            var playerPos = industrialOrigin;
            server.execute(() -> {
                var level = server.overworld();
                int height = station ? projectionOrigin.getY() : stage4 ? 150 : cracker ? 260 : tower ? 200 : forming ? 170 : clock ? 180
                    : Math.min(level.getMaxY() - 32, Math.max(playerPos.getY() + 28, 120));
                var origin = new BlockPos(playerPos.getX() + shot.dx(), height, playerPos.getZ() + 8);
                var state = shot.controller().get().defaultBlockState().setValue(PlantControllerBlock.LEGACY, false);
                if (shot.length() > 0) state = state.setValue(PlantControllerBlock.LENGTH, shot.length());
                level.setBlockAndUpdate(origin, state);
                if (level.getBlockEntity(origin) instanceof blockentity.PlantControllerBlockEntity controller) {
                    controller.assembleCreative();
                    if ((cracker || forming || clock || stage4 || shots == COMPLEX_SHOTS || shots == STORAGE_SHOTS) && !controller.isFormed()) {
                        throw new IllegalStateException(shot.file() + ": " + controller.describe().getString());
                    }
                    if (tower) {
                        if (!controller.isFormed()) throw new IllegalStateException(controller.describe().getString());
                        if (shot.length() == 17) {
                            BlockPos pipePos = origin.west().north();
                            var pipe = ModBlocks.PROCESS_PIPE.get();
                            level.setBlockAndUpdate(pipePos, pipe.joinedState(pipe.defaultBlockState(), level, pipePos));
                        }
                    }
                }
            });
        } else if (shots == STATION_SHOTS && step == 58) {
            if (!client.FormedPlantMeshes.hasBuffers()) return waitForStation("visible formed mesh");
            stationTexture = minecraft.getTextureManager().getTexture(client.PlantModel.get("fission_power_plant_"+shot.length()).texture).getTexture();
            if (shot.length()==129) startFrames();
            uploadsBefore = client.FormedPlantMeshes.uploads();
            drawsBefore = client.FormedPlantMeshes.submissions();
        } else if (shots == STATION_SHOTS && step == 65) {
            if (!client.FormedPlantMeshes.hasBuffers()) return waitForStation("visible formed mesh");
            if (shot.length()==129 && !finishFrames("formed")) return waitForStation("formed sample");
            long draws = client.FormedPlantMeshes.submissions()-drawsBefore;
            long uploads = client.FormedPlantMeshes.uploads()-uploadsBefore;
            if (draws <= 0 || uploads != 0) throw new IllegalStateException("Static plant mesh was not reused");
            System.out.println("[GuideShots] retained depth="+shot.length()+" bytes="+client.FormedPlantMeshes.bufferBytes()
                +" draws="+draws+" reuploads="+uploads);
            drawsBefore = client.FormedPlantMeshes.submissions();
            init.ClientOptions.SHOW_FORMED_MODELS.set(false);
        } else if (shots == STATION_SHOTS && shot.length()==129 && step == 68) {
            startFrames();
        } else if (shots == STATION_SHOTS && step == 70) {
            if (shot.length()==129 && !finishFrames("disabled")) return waitForStation("disabled sample");
            if (!stationTexture.isClosed()) throw new IllegalStateException("Disabling world models retained the atlas");
            stationTexture = null;
            if (client.FormedPlantMeshes.hasBuffers() || client.FormedPlantMeshes.submissions()!=drawsBefore)
                throw new IllegalStateException("Disabled formed rendering retained buffers or submitted draws");
            init.ClientOptions.SHOW_FORMED_MODELS.set(true);
            System.out.println("[GuideShots] PASS formed mesh disable at depth " + shot.length());
        } else if (station && step == 80) {
            Screenshot.grab(minecraft.gameDirectory,shot.file(),minecraft.getMainRenderTarget(),1,message -> {});
            var id=minecraft.player.getUUID();
            server.execute(() -> {
                var player=server.getPlayerList().getPlayer(id);
                var pos=projectionOrigin;
                // straight down into the main cooling tower, or the vent stack on the coastal site
                double x = shot.length() == 129 ? 63 : shot.length() == 97 ? 44 : -12;
                double z = shot.length() == 129 ? 42 : shot.length() == 97 ? 66 : 18;
                int h = shot.length() == 129 ? 102 : shot.length() == 97 ? 86 : 61;
                player.teleportTo(server.overworld(),pos.getX()+x, pos.getY()+h, pos.getZ()+z,Set.of(),0,88,true);
            });
        } else if (station && step == 105) {
            Screenshot.grab(minecraft.gameDirectory,"top_" + shot.file(),minecraft.getMainRenderTarget(),1,message -> {});
            var id=minecraft.player.getUUID();
            server.execute(() -> {
                var pos=projectionOrigin;
                double x = shot.length() == 129 ? 62 : shot.length() == 97 ? 44 : -22;
                double z = shot.length() == 129 ? 9 : shot.length() == 97 ? 40 : 12;
                server.getPlayerList().getPlayer(id).teleportTo(server.overworld(),pos.getX()+x, pos.getY()+1.2,
                    pos.getZ()+z,Set.of(),0,-13,true);
            });
        } else if (step == 124) {
            if (tower) System.out.println("[GuideShots] " + shot.file() + " from " + minecraft.player.position()
                + " pitch=" + minecraft.player.getXRot() + " yaw=" + minecraft.player.getYRot());
            String file = station ? "foundation_" + shot.file() : shot.file();
            Screenshot.grab(minecraft.gameDirectory, file, minecraft.getMainRenderTarget(), 1, message -> { });
        } else if (shots == STATION_SHOTS && station && step == 128 && index == shots.size()-1) {
            minecraft.options.cloudStatus().set(previousClouds);
            minecraft.options.fov().set(previousFov);
            minecraft.options.framerateLimit().set(previousFrameCap);
            minecraft.options.enableVsync().set(previousVsync);
            minecraft.options.hideGui = false;
            server.execute(() -> {
                for (var chunk : stage4Chunks) server.overworld().setChunkForced(chunk.x(), chunk.z(), false);
                stage4Chunks.clear();
            });
            return true;
        } else if (step == 129 && (stage4 || clock && index == 0 || shots == STORAGE_SHOTS || REDRAW && shots != CRACKER_SHOTS || REDRAW && index == 0)) {
            if (station) { minecraft.options.cloudStatus().set(previousClouds); minecraft.options.fov().set(previousFov); }
            if (stage4) minecraft.options.hideGui = false;
            var playerId = minecraft.player.getUUID();
            var start = industrialOrigin;
            server.execute(() -> {
                var player = server.getPlayerList().getPlayer(playerId);
                if (player == null) return;
                var level = server.overworld();
                int height = station ? projectionOrigin.getY() : stage4 ? 150 : cracker ? 260 : forming ? 170 : clock ? 180 : Math.min(level.getMaxY() - 32, Math.max(start.getY() + 28, 120));
                var origin = new BlockPos(start.getX() + shot.dx(), height, start.getZ() + 8);
                if (!(level.getBlockEntity(origin) instanceof blockentity.PlantControllerBlockEntity plant)) return;
                player.setGameMode(GameType.CREATIVE);
                player.teleportTo(level, origin.getX() + 0.5, height, origin.getZ() - 3, Set.of(), 0, -12, true);
                if (plant.clock() != null) {
                    var roll = plant.clock().roll();
                    roll.set(0, net.neoforged.neoforge.transfer.item.ItemResource.of(item.ModItems.MUSIC_ROLL.get()), 1);
                    plant.clock().nextMelody();
                    if (level.getBlockEntity(origin.west()) instanceof blockentity.EnergyHatchBlockEntity hatch) {
                        hatch.storage().setEnergy(hatch.storage().getMaxEnergyStored());
                    }
                } else if (plant.bulkStorage() != null) {
                    var storage = plant.bulkStorage();
                    if (storage.silo() != null) {
                        storage.silo().set(net.neoforged.neoforge.transfer.item.ItemResource.of(net.minecraft.world.item.Items.IRON_INGOT), 614_400_000);
                    } else {
                        storage.tanks().get(0).fill(init.ModFluids.chemical("nitrogen"), 86_000_000);
                        storage.tanks().get(1).fill(init.ModFluids.chemical("hydrogen"), 12_000_000);
                        storage.tanks().get(2).fill(init.ModFluids.chemical("hexane"), 193_000_000);
                    }
                }
                if (stage4) {
                    var id = net.minecraft.core.registries.BuiltInRegistries.BLOCK.getKey(plant.getBlockState().getBlock());
                    System.out.println("[GuideShots] " + id + " formed=" + plant.isFormed());
                    for (var chunk : stage4Chunks) level.setChunkForced(chunk.x(), chunk.z(), false);
                    stage4Chunks.clear();
                }
                multiblock.MultiblockMenu.open(player, plant);
            });
        } else if (step == 145 && (stage4 || clock && index == 0 || shots == STORAGE_SHOTS || REDRAW)
            && minecraft.screen instanceof client.gui.MultiblockScreen) {
            Screenshot.grab(minecraft.gameDirectory, "panel_" + shot.file(), minecraft.getMainRenderTarget(), 1, message -> { });
        }
        return false;
    }

    private static boolean waitForStation(String detail) {
        if (++stationWait > 1200) throw new IllegalStateException("Station capture timed out waiting for " + detail);
        settle--;
        return false;
    }

    /** {@code -PguideShots=hand}: puts the guide book in the player's hand and captures first/third person views. */
    private static void handShots(Minecraft minecraft) {
        settle++;
        var server = minecraft.getSingleplayerServer();
        if (server == null || minecraft.player == null) { minecraft.stop(); return; }
        if (settle == 1) {
            var uuid = minecraft.player.getUUID();
            server.execute(() -> {
                var player = server.getPlayerList().getPlayer(uuid);
                if (player == null) return;
                var book = new net.minecraft.world.item.ItemStack(item.ModItems.GUIDE.get());
                player.setItemInHand(net.minecraft.world.InteractionHand.MAIN_HAND, book);
                player.getInventory().setItem(9, book.copy());
                player.getInventory().setItem(10, new net.minecraft.world.item.ItemStack(net.minecraft.world.item.Items.ENCHANTED_BOOK));
                player.getInventory().setItem(11, new net.minecraft.world.item.ItemStack(item.ModItems.OVERCLOCKER_UPGRADE.get(), 16));
                player.drop(book.copy(), false);
            });
            minecraft.setScreen(null);
            minecraft.options.setCameraType(net.minecraft.client.CameraType.FIRST_PERSON);
        } else if (settle == 30) {
            Screenshot.grab(minecraft.gameDirectory, "guide_hand_first.png", minecraft.getMainRenderTarget(), 1, message -> { });
        } else if (settle == 34) {
            minecraft.options.setCameraType(net.minecraft.client.CameraType.THIRD_PERSON_FRONT);
        } else if (settle == 50) {
            Screenshot.grab(minecraft.gameDirectory, "guide_hand_third.png", minecraft.getMainRenderTarget(), 1, message -> { });
        } else if (settle == 54) {
            minecraft.options.setCameraType(net.minecraft.client.CameraType.FIRST_PERSON);
            minecraft.setScreen(new net.minecraft.client.gui.screens.inventory.InventoryScreen(minecraft.player));
        } else if (settle == 70) {
            Screenshot.grab(minecraft.gameDirectory, "guide_inventory.png", minecraft.getMainRenderTarget(), 1, message -> { });
        } else if (settle > 76) {
            minecraft.stop();
        }
    }

    /** {@code -PguideShots=panels}: places each multiblock terminal next to the player and captures its panel. */
    private static void panelShots(Minecraft minecraft) {
        var server = minecraft.getSingleplayerServer();
        if (server == null || minecraft.player == null) { minecraft.stop(); return; }
        var blocks = List.of(ModBlocks.PLANT_CONTROLLER, ModBlocks.MILL_CONTROLLER, ModBlocks.ITEM_INPUT_HATCH,
            ModBlocks.ITEM_OUTPUT_HATCH, ModBlocks.ENERGY_HATCH_HV, ModBlocks.FACTORY_HUB);
        settle++;
        int step = (settle - 1) / 40, phase = (settle - 1) % 40;
        if (step >= blocks.size()) { minecraft.stop(); return; }
        if (phase == 0) {
            var uuid = minecraft.player.getUUID();
            var block = blocks.get(step).get();
            server.execute(() -> {
                var player = server.getPlayerList().getPlayer(uuid);
                if (player == null) return;
                var level = player.level();
                BlockPos pos = player.blockPosition().offset(2 + step, 0, 2);
                level.setBlockAndUpdate(pos, block.defaultBlockState());
                var target = level.getBlockEntity(pos);
                if (target instanceof blockentity.HatchBlockEntity hatch) {
                    hatch.getInventory().set(0, net.neoforged.neoforge.transfer.item.ItemResource.of(net.minecraft.world.item.Items.RAW_IRON), 48);
                    hatch.getInventory().set(4, net.neoforged.neoforge.transfer.item.ItemResource.of(net.minecraft.world.item.Items.COPPER_INGOT), 12);
                }
                if (target instanceof blockentity.EnergyHatchBlockEntity hatch) hatch.storage().setEnergy(52_000);
                if (target instanceof blockentity.FactoryHubBlockEntity hub) {
                    // Some products stocked, one short of a minute's worth, to show both gauge colours.
                    var items = factory.FactoryRating.candidates(0);
                    int[] amounts = {32, 32, 20, 9, 0, 32};
                    for (int i = 0; i < items.size() && i < amounts.length; i++) {
                        if (amounts[i] == 0) continue;
                        try (var transaction = net.neoforged.neoforge.transfer.transaction.Transaction.openRoot()) {
                            hub.getIntake().insert(i, net.neoforged.neoforge.transfer.item.ItemResource.of(items.get(i)), amounts[i], transaction);
                            transaction.commit();
                        }
                    }
                    player.openMenu(hub, pos);
                } else if (target != null) multiblock.MultiblockMenu.open(player, target);
            });
        } else if (phase == 30) {
            String[] names = {"plant", "mill", "input", "output", "energy", "hub"};
            Screenshot.grab(minecraft.gameDirectory, "panel_" + names[step] + ".png", minecraft.getMainRenderTarget(), 1, message -> { });
        }
    }

    private static void designShot(Minecraft minecraft) {
        var server = minecraft.getSingleplayerServer();
        if (server == null || minecraft.player == null) { minecraft.stop(); return; }
        if (++settle == 1) {
            var uuid = minecraft.player.getUUID();
            server.execute(() -> {
                var player = server.getPlayerList().getPlayer(uuid);
                if (player == null) return;
                player.setGameMode(GameType.CREATIVE);
                var level = player.level();
                var pos = player.blockPosition().offset(2, 0, 0);
                var table = ModBlocks.PROCESS_DESIGN_TABLE.get();
                level.setBlockAndUpdate(pos, table.defaultBlockState());
                player.openMenu(new net.minecraft.world.SimpleMenuProvider(
                    (id, inventory, user) -> new machine.process.DesignMenu(id, inventory, pos), table.getName()), buf -> {
                        buf.writeBlockPos(pos);
                        machine.process.DesignMenu.sendChoices(level, buf);
                    });
                if (player.containerMenu instanceof machine.process.DesignMenu design && design.selected() != null) {
                    design.getSlot(0).set(new net.minecraft.world.item.ItemStack(item.ModItems.PROCESS_CARD.get()));
                    design.getSlot(1).set(machine.process.ProcessCards.write(design.selected().card().orElseThrow()));
                }
            });
        } else if (settle == 34) {
            Screenshot.grab(minecraft.gameDirectory, "iuce_design_table.png", minecraft.getMainRenderTarget(), 1, message -> { });
        } else if (settle > 42) minecraft.stop();
    }

    private static void processShots(Minecraft minecraft, boolean forming) {
        var server = minecraft.getSingleplayerServer();
        if (server == null || minecraft.player == null) { minecraft.stop(); return; }
        var ids = forming ? List.of("cast_film_line", "extrusion_blow_molder", "thermoformer")
            : List.of("pe_high_pressure_compressor", "pe_slurry_reactor", "fluidized_bed_reactor");
        int step = settle / 42, phase = settle++ % 42;
        if (step >= ids.size()) { minecraft.stop(); return; }
        String id = ids.get(step);
        if (phase == 0) {
            var uuid = minecraft.player.getUUID();
            server.execute(() -> {
                var player = server.getPlayerList().getPlayer(uuid);
                if (player == null) return;
                var level = player.level();
                var pos = player.blockPosition().offset(2, 0, step - 1);
                var block = machine.process.ProcessMachines.get(id).block().get();
                level.setBlockAndUpdate(pos, block.defaultBlockState());
                var be = (machine.process.ProcessMachineBlockEntity) level.getBlockEntity(pos);
                if (be == null) return;
                var storage = (energy.EUEnergyStorageImpl) be.getEnergyStorage();
                storage.setEnergy(storage.getMaxEnergyStored());
                level.setBlockAndUpdate(pos.below(), ModBlocks.CREATIVE_UTILITY_SOURCE.get().defaultBlockState());
                if (forming) {
                    var material = switch (step) {
                        case 0 -> item.ModItems.PP_RANDOM_PELLET.get();
                        case 1 -> item.ModItems.HDPE_BLOW_MOLDING_PELLET.get();
                        default -> item.ModItems.THERMOFORMING_SHEET.get();
                    };
                    var tool = switch (step) {
                        case 0 -> item.ModItems.FILM_DIE.get();
                        case 1 -> item.ModItems.PAIL_MOLD.get();
                        default -> item.ModItems.TRAY_MOLD.get();
                    };
                    be.getItemHandler().set(0, net.neoforged.neoforge.transfer.item.ItemResource.of(material), 16);
                    be.getItemHandler().set(be.def().catalystIndex(), net.neoforged.neoforge.transfer.item.ItemResource.of(tool), 1);
                    return;
                }
                String[] feeds = switch (step) {
                    case 0 -> new String[] {"compressed_ethylene"};
                    case 1 -> new String[] {"ethylene", "hexane", "hydrogen", "hexene"};
                    default -> new String[] {"ethylene", "hexene", "hydrogen", "polymer_cycle_gas"};
                };
                for (int i = 0; i < feeds.length; i++) be.getTanks().get(i).fill(init.ModFluids.chemical(feeds[i]), 3000);
                if (be.def().cardSlot()) {
                    var inventory = be.getItemHandler();
                    var catalyst = net.neoforged.neoforge.transfer.item.ItemResource.of(item.ModItems.POLYOLEFIN_CATALYST.get());
                    inventory.set(be.def().catalystIndex(), catalyst, 1);
                    var options = step == 1 ? java.util.Map.of("comonomer", 3, "molecular_weight", 1)
                        : java.util.Map.of("comonomer", 3);
                    var card = machine.process.ProcessCards.write(new recipe.ProcessRecipe.CardRequirement(
                        step == 1 ? "pe_slurry" : "pe_gas", options));
                    inventory.set(be.def().cardIndex(), net.neoforged.neoforge.transfer.item.ItemResource.of(card), 1);
                }
            });
        } else if (phase == 10) {
            var uuid = minecraft.player.getUUID();
            server.execute(() -> {
                var player = server.getPlayerList().getPlayer(uuid);
                if (player == null) return;
                var pos = player.blockPosition().offset(2, 0, step - 1);
                if (player.level().getBlockEntity(pos) instanceof machine.process.ProcessMachineBlockEntity machine) {
                    player.openMenu(machine, pos);
                }
            });
        } else if (phase == 32) {
            Screenshot.grab(minecraft.gameDirectory, "iuce_" + id + ".png", minecraft.getMainRenderTarget(), 1, message -> { });
        }
    }

    /** Where process machine {@code i} stands in the redraw yard: rows of 13, each row a step higher and further back. */
    private static BlockPos machineCell(BlockPos yard, int i) {
        return yard.offset(i % 13 - 6, i / 13, 16 + i / 13);
    }

    /**
     * {@code -PguideShots=redraw}: every stage three multiblock unformed, formed and with its panel open, then one
     * yard holding the belts, ports, crates, consoles, building materials and all process machines, the workwear
     * on the player and every console and process machine screen, all in a single launch.
     */
    private static void redrawShots(Minecraft minecraft) {
        var lists = REDRAW_STORAGE ? List.of(STORAGE_SHOTS, CLOCK_SHOTS)
            : List.of(FORMING_SHOTS, COMPLEX_SHOTS, STORAGE_SHOTS, CLOCK_SHOTS, CRACKER_SHOTS);
        if (REDRAW_STORAGE && redrawStage >= lists.size()) { minecraft.stop(); return; }
        if (redrawStage < lists.size()) {
            if (industrialShots(minecraft, lists.get(redrawStage))) {
                if (minecraft.getSingleplayerServer() == null) { minecraft.stop(); return; }
                redrawStage++;
                settle = 0;
            }
            return;
        }
        var server = minecraft.getSingleplayerServer();
        if (server == null || minecraft.player == null || industrialOrigin == null) { minecraft.stop(); return; }
        var uuid = minecraft.player.getUUID();
        var yard = new BlockPos(industrialOrigin.getX(), 150, industrialOrigin.getZ() - 80);
        var machines = new ArrayList<>(machine.process.ProcessMachines.all());
        int t = ++sceneTick;
        java.util.function.BiConsumer<double[], float[]> look = (at, angle) -> server.execute(() -> {
            var player = server.getPlayerList().getPlayer(uuid);
            if (player != null) player.teleportTo(server.overworld(), yard.getX() + at[0], yard.getY() + at[1], yard.getZ() + at[2],
                Set.of(), angle[0], angle[1], true);
        });
        java.util.function.Consumer<String> grab = name ->
            Screenshot.grab(minecraft.gameDirectory, name + ".png", minecraft.getMainRenderTarget(), 1, message -> { });
        Runnable run = () -> server.execute(() -> {
            var level = server.overworld();
            for (int i = 0; i < machines.size(); i++) {
                var pos = machineCell(yard, i);
                var state = level.getBlockState(pos);
                if (state.hasProperty(block.MachineBlock.RUNNING)) level.setBlock(pos, state.setValue(block.MachineBlock.RUNNING, true), 2);
            }
        });
        if (t == 1) {
            minecraft.setScreen(null);
            minecraft.options.hideGui = true;
            server.execute(() -> {
                var player = server.getPlayerList().getPlayer(uuid);
                if (player == null) return;
                var level = server.overworld();
                for (int x = -10; x <= 16; x++) for (int z = -10; z <= 24; z++) {
                    level.getChunkAt(yard.offset(x, -1, z));
                    level.setBlockAndUpdate(yard.offset(x, -1, z), Blocks.SMOOTH_STONE.defaultBlockState());
                    for (int y = 0; y < 8; y++) level.setBlockAndUpdate(yard.offset(x, y, z), Blocks.AIR.defaultBlockState());
                }
                var belt = ModBlocks.CONVEYOR_III.get().defaultBlockState();
                Object[][] belts = {
                    {0, 0, 0, Direction.EAST}, {1, 0, 0, Direction.EAST}, {2, 0, 0, Direction.EAST}, {3, 0, 0, Direction.EAST},
                    {4, 0, 0, Direction.SOUTH}, {4, 0, 1, Direction.SOUTH}, {4, 0, 2, Direction.SOUTH},
                    {4, 0, 3, Direction.WEST}, {3, 0, 3, Direction.WEST}, {2, 0, 3, Direction.WEST},
                    {1, 1, 3, Direction.WEST}, {0, 1, 3, Direction.WEST}, {-1, 0, 3, Direction.WEST}, {-2, 0, 3, Direction.WEST},
                    {-3, 0, 3, Direction.SOUTH}, {-3, 0, 4, Direction.SOUTH}};
                for (var b : belts) level.setBlockAndUpdate(yard.offset((int) b[0], (int) b[1], (int) b[2]),
                    belt.setValue(block.ConveyorBlock.FACING, (Direction) b[3]));
                for (var b : belts) {
                    var pos = yard.offset((int) b[0], (int) b[1], (int) b[2]);
                    level.setBlockAndUpdate(pos, block.ConveyorBlock.shaped(level, pos, belt.setValue(block.ConveyorBlock.FACING, (Direction) b[3])));
                }
                level.setBlockAndUpdate(yard.offset(-5, 0, 7), ModBlocks.PROCESS_DESIGN_TABLE.get().defaultBlockState());
                level.setBlockAndUpdate(yard.offset(-3, 0, 7), ModBlocks.BUILDER_II.get().defaultBlockState());
                level.setBlockAndUpdate(yard.offset(-2, 0, 7), ModBlocks.ME_COUPLER.get().defaultBlockState());
                level.setBlockAndUpdate(yard.offset(-1, 0, 7), ModBlocks.ORDER_BOARD.get().defaultBlockState());
                if (level.getBlockEntity(yard.offset(-1, 0, 7)) instanceof blockentity.OrderBoardBlockEntity board) board.setOwner(uuid);
                var crate = ModBlocks.PACKING_CRATE.get().defaultBlockState();
                level.setBlockAndUpdate(yard.offset(1, 0, 7), crate);
                level.setBlockAndUpdate(yard.offset(2, 0, 7), crate.setValue(block.CrateBlock.OPEN, true));
                level.setBlockAndUpdate(yard.offset(4, 0, 7), crate);
                level.setBlockAndUpdate(yard.offset(4, 1, 7), crate.setValue(block.CrateBlock.STACKED, true));
                var port = ModBlocks.LOGISTICS_PORT_III.get().defaultBlockState();
                level.setBlockAndUpdate(yard.offset(7, 0, 7), Blocks.IRON_BLOCK.defaultBlockState());
                level.setBlockAndUpdate(yard.offset(7, 0, 6), port.setValue(block.LogisticsPortBlock.FACING, Direction.SOUTH));
                level.setBlockAndUpdate(yard.offset(7, 1, 7), port.setValue(block.LogisticsPortBlock.FACING, Direction.DOWN));
                level.setBlockAndUpdate(yard.offset(6, 0, 7), port.setValue(block.LogisticsPortBlock.FACING, Direction.EAST));
                for (int i = 0; i < 3; i++) for (int j = 0; j < 3; j++) {
                    level.setBlockAndUpdate(yard.offset(8 + i, -1, j), ModBlocks.ASPHALT_ROAD.get().defaultBlockState());
                    level.setBlockAndUpdate(yard.offset(11 + i, -1, j), ModBlocks.PVC_FLOORING.get().defaultBlockState());
                    level.setBlockAndUpdate(yard.offset(8 + i, j, 4), ModBlocks.FOAM_INSULATION_BOARD.get().defaultBlockState());
                    level.setBlockAndUpdate(yard.offset(11 + i, j, 4), ModBlocks.GREENHOUSE_FILM.get().defaultBlockState());
                }
                for (int i = 0; i < machines.size(); i++) {
                    level.setBlockAndUpdate(machineCell(yard, i), machines.get(i).block().get().defaultBlockState());
                }
                server.getCommands().performPrefixedCommand(server.createCommandSourceStack(), "time set day");
                player.setGameMode(GameType.SPECTATOR);
            });
            look.accept(new double[] {2.5, 6, -6}, new float[] {0, 32});
        } else if (t == 40) { grab.accept("redraw_yard");
        } else if (t == 42) { look.accept(new double[] {1, 3.2, -2.2}, new float[] {0, 38});
        } else if (t == 70) { grab.accept("redraw_belts");
        } else if (t == 72) { look.accept(new double[] {-2.5, 2.4, 6}, new float[] {-150, 40});
        } else if (t == 100) { grab.accept("redraw_belt_curve");
        } else if (t == 102) { look.accept(new double[] {-1.5, 1.6, 4}, new float[] {0, 16});
        } else if (t == 130) { grab.accept("redraw_consoles");
        } else if (t == 132) { look.accept(new double[] {4.5, 1.8, 3.6}, new float[] {0, 14});
        } else if (t == 160) { grab.accept("redraw_crates_ports");
        } else if (t == 162) { look.accept(new double[] {11, 3.5, -4}, new float[] {0, 28});
        } else if (t == 190) { grab.accept("redraw_materials");
        } else if (t == 192) { look.accept(new double[] {-2.5, 2.6, 11.5}, new float[] {0, 6});
        } else if (t == 220) { grab.accept("redraw_machines_left");
        } else if (t == 222) { look.accept(new double[] {3.5, 2.6, 11.5}, new float[] {0, 6});
        } else if (t == 250) { grab.accept("redraw_machines_right");
        } else if (t == 252) { run.run();
        } else if (t == 262) { grab.accept("redraw_machines_right_running");
        } else if (t == 264) { look.accept(new double[] {-2.5, 2.6, 11.5}, new float[] {0, 6}); run.run();
        } else if (t == 284) { grab.accept("redraw_machines_left_running");
        } else if (t == 286) {
            server.execute(() -> {
                var player = server.getPlayerList().getPlayer(uuid);
                if (player == null) return;
                player.setGameMode(GameType.CREATIVE);
                player.setItemSlot(net.minecraft.world.entity.EquipmentSlot.HEAD, new net.minecraft.world.item.ItemStack(item.ModItems.HARD_HAT.get()));
                player.setItemSlot(net.minecraft.world.entity.EquipmentSlot.CHEST, new net.minecraft.world.item.ItemStack(item.ModItems.RAINCOAT.get()));
            });
            look.accept(new double[] {0.5, 0, -6.5}, new float[] {20, 4});
            minecraft.options.setCameraType(net.minecraft.client.CameraType.THIRD_PERSON_FRONT);
        } else if (t == 316) { grab.accept("redraw_wear_front");
        } else if (t == 318) { minecraft.options.setCameraType(net.minecraft.client.CameraType.THIRD_PERSON_BACK);
        } else if (t == 334) { grab.accept("redraw_wear_back");
        } else if (t == 336) {
            minecraft.options.setCameraType(net.minecraft.client.CameraType.FIRST_PERSON);
            minecraft.options.hideGui = false;
            look.accept(new double[] {-1.5, 0, 5.5}, new float[] {0, 20});
        } else if (t == 346) {
            server.execute(() -> {
                var player = server.getPlayerList().getPlayer(uuid);
                if (player == null) return;
                var level = player.level();
                var pos = yard.offset(-5, 0, 7);
                player.openMenu(new net.minecraft.world.SimpleMenuProvider(
                    (id, inventory, user) -> new machine.process.DesignMenu(id, inventory, pos), ModBlocks.PROCESS_DESIGN_TABLE.get().getName()), buf -> {
                        buf.writeBlockPos(pos);
                        machine.process.DesignMenu.sendChoices(level, buf);
                    });
                if (player.containerMenu instanceof machine.process.DesignMenu design && design.selected() != null) {
                    design.getSlot(0).set(new net.minecraft.world.item.ItemStack(item.ModItems.PROCESS_CARD.get()));
                    design.getSlot(1).set(machine.process.ProcessCards.write(design.selected().card().orElseThrow()));
                }
            });
        } else if (t == 371) { grab.accept("redraw_screen_design_table");
        } else if (t == 374) {
            server.execute(() -> {
                var player = server.getPlayerList().getPlayer(uuid);
                var pos = yard.offset(-2, 0, 7);
                if (player != null && player.level().getBlockEntity(pos) instanceof blockentity.MeCouplerBlockEntity coupler) player.openMenu(coupler, pos);
            });
        } else if (t == 394) { grab.accept("redraw_screen_me_coupler");
        } else if (t == 396) {
            server.execute(() -> {
                var player = server.getPlayerList().getPlayer(uuid);
                var pos = yard.offset(-1, 0, 7);
                if (player != null && player.level().getBlockEntity(pos) instanceof blockentity.OrderBoardBlockEntity board) player.openMenu(board, pos);
            });
        } else if (t == 416) { grab.accept("redraw_screen_order_board");
        } else if (t >= 420) {
            int k = (t - 420) / 16, phase = (t - 420) % 16;
            if (k >= machines.size()) {
                minecraft.stop();
                return;
            }
            if (phase == 0) {
                var cell = machineCell(yard, k);
                server.execute(() -> {
                    var player = server.getPlayerList().getPlayer(uuid);
                    if (player == null) return;
                    player.teleportTo(server.overworld(), cell.getX() + 0.5, cell.getY(), cell.getZ() - 1.5, Set.of(), 0, 0, true);
                    if (player.level().getBlockEntity(cell) instanceof machine.process.ProcessMachineBlockEntity be) player.openMenu(be, cell);
                });
            } else if (phase == 13) grab.accept("redraw_screen_" + machines.get(k).def().id());
        }
    }
}
