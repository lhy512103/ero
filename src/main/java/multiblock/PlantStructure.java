package multiblock;

import block.EnergyHatchBlock;
import block.HatchBlock;
import block.MachineBlock;
import block.ModBlocks;
import block.PlantControllerBlock;
import block.PlantTankBlock;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.world.level.block.RotatedPillarBlock;
import net.minecraft.world.level.block.StairBlock;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.level.levelgen.structure.BoundingBox;

import java.util.ArrayList;
import java.util.List;

public final class PlantStructure {
    public static final int ORE_LENGTH = 7;

    public enum Part {
        CASING, SOCKET, INPUT, OUTPUT, POWER, FRAME_UP, FRAME_ALONG, FRAME_ACROSS, DRUM_UP, DRUM_ALONG, DRUM_ACROSS,
        FLUID_IN, FLUID_OUT, MAINTENANCE, GENERATION, HV, SEGMENT,
        GRATING, CHECKER, HANDRAIL, REFRACTORY, SHELL, TANK, PIPE_UP, PIPE_ALONG, PIPE_ACROSS,
        STAIRS_BACK, STAIRS_FRONT, STAIRS_RIGHT, STAIRS_LEFT, GAS_OUT, ELECTRODE,
        LADDER_BACK, LADDER_FRONT, LADDER_RIGHT, LADDER_LEFT, EV, CLOCK_MASONRY, CLOCK_BRASS, CLOCK_GLASS,
        // Structure-block library for the large plants.
        COLUMN_SHELL, COLUMN_MANWAY, COLUMN_HEAD, COLUMN_SKIRT, REACTOR_JACKET, AGITATOR_DRIVE, EXCHANGER_SHELL, COMPRESSOR_CASING,
        COUPLING_GUARD, FURNACE_WALL, RADIANT_COIL, BURNER_BLOCK, FURNACE_PEEPHOLE, CONVECTION_BANK, STACK_SEGMENT, TANK_WALL,
        TANK_ROOF, SPIRAL_STAIR, SILO_HOPPER, BUCKET_ELEVATOR, BUND_WALL, STEEL_COLUMN, CROSS_BRACING, PIPE_RACK,
        INSULATED_PIPE, VALVE_STATION, HAZARD_PLATE, LOUVER_VENT, FILM_DIE_BLOCK, BUBBLE_CAGE, NIP_ROLL, COLLAPSING_FRAME,
        BARREL_HEATER, COOLING_TROUGH, HAUL_OFF, PLATEN, TIE_BAR, HOPPER_DRYER, ARCHED_WINDOW, CORNICE,
        COPPER_ROOF, CLOCK_FACE, FLOODLIGHT, AVIATION_LIGHT, IV, SECOND_FEED, GENERATION_IV, GENERATION_ZPM, GENERATION_UV,
        PRESSURE_VESSEL_WALL, CONTROL_ROD_DRIVE, COOLING_TOWER_SHELL, IONIZATION_COIL, PORCELAIN_INSULATOR_STACK,
        GANTRY_RAIL, CONTAINER_WALL, ESTERIFIER_SHELL, VACUUM_HEADER, SSP_HOPPER, STRETCH_ROLL, TENTER_RAIL, TENTER_HOOD,
        SPIN_BEAM, QUENCH_CABINET, PAINT_BOOTH_WALL, OVERHEAD_CONVEYOR, SORTING_BELT, OPTICAL_SCANNER, SHREDDER_HOUSING,
        // Fission station building materials.
        CONTAINMENT_CONCRETE, STATION_CONCRETE, TURBINE_CLADDING, FASCIA_PANEL, CURTAIN_GLAZING, SEAM_ROOF, STATION_ROAD, STATION_PAVING, LANDSCAPE_TURF, HEDGE, VENT_STACK_SEGMENT, POWER_TRANSFORMER;

        /** Layout symbol of each part, in declaration order. */
        public static final String SYMBOLS = "CSIOEVABXYZLRMJHGgcfkutpqrswxyQelmnoD123abdhijvzFKNPTUW0456789#$%&*+-=?^~!<>[]{}|/;:_(ικλμνξοπρσαβγδεζηθΛΞΨΩΦБГДЖЗИЛПФЦЧШ";
        private static final Part[] BY_SYMBOL = new Part[SYMBOLS.chars().max().orElseThrow()+1];
        static {
            for (Part part : values()) BY_SYMBOL[SYMBOLS.charAt(part.ordinal())] = part;
        }

        public boolean canFillWithCasing() { return this == CASING || this == SOCKET; }

        public BlockState sample(Direction facing) {
            return switch (this) {
                case CASING, SOCKET -> ModBlocks.PLANT_CASING.get().defaultBlockState();
                case FLUID_IN -> ModBlocks.FLUID_INPUT_HATCH.get().defaultBlockState();
                case FLUID_OUT -> ModBlocks.FLUID_OUTPUT_HATCH.get().defaultBlockState();
                case GAS_OUT -> ModBlocks.GAS_OUTPUT_HATCH.get().defaultBlockState();
                case GRATING -> ModBlocks.STEEL_GRATING.get().defaultBlockState();
                case ELECTRODE -> ModBlocks.GRAPHITE_ELECTRODE.get().defaultBlockState();
                case CHECKER -> ModBlocks.CHECKER_PLATE.get().defaultBlockState();
                case HANDRAIL -> ModBlocks.STEEL_HANDRAIL.get().defaultBlockState();
                case REFRACTORY -> ModBlocks.REFRACTORY_BRICKS.get().defaultBlockState();
                case SHELL -> ModBlocks.FURNACE_SHELL.get().defaultBlockState();
                case TANK -> ModBlocks.TANK_SHELL.get().defaultBlockState();
                case PIPE_UP, PIPE_ALONG, PIPE_ACROSS -> ModBlocks.PROCESS_PIPE.get().defaultBlockState()
                    .setValue(RotatedPillarBlock.AXIS, axis(facing));
                case STAIRS_BACK, STAIRS_FRONT, STAIRS_RIGHT, STAIRS_LEFT -> ModBlocks.STEEL_STAIRS.get().defaultBlockState()
                    .setValue(StairBlock.FACING, climb(facing));
                case LADDER_BACK, LADDER_FRONT, LADDER_RIGHT, LADDER_LEFT -> ModBlocks.STEEL_LADDER.get().defaultBlockState()
                    .setValue(net.minecraft.world.level.block.LadderBlock.FACING, ladderFacing(facing));
                case MAINTENANCE -> ModBlocks.MAINTENANCE_HATCH.get().defaultBlockState();
                case GENERATION -> ModBlocks.GENERATION_HATCH.get().defaultBlockState();
                case HV -> ModBlocks.ENERGY_HATCH_HV.get().defaultBlockState();
                case EV -> ModBlocks.ENERGY_HATCH_EV.get().defaultBlockState();
                case IV -> ModBlocks.ENERGY_HATCH_IV.get().defaultBlockState();
                case GENERATION_IV -> ModBlocks.GENERATION_HATCH_IV.get().defaultBlockState();
                case GENERATION_ZPM -> ModBlocks.GENERATION_HATCH_ZPM.get().defaultBlockState();
                case GENERATION_UV -> ModBlocks.GENERATION_HATCH_UV.get().defaultBlockState();
                case PRESSURE_VESSEL_WALL -> ModBlocks.PRESSURE_VESSEL_WALL.get().defaultBlockState();
                case CONTROL_ROD_DRIVE -> ModBlocks.CONTROL_ROD_DRIVE.get().defaultBlockState();
                case COOLING_TOWER_SHELL -> ModBlocks.COOLING_TOWER_SHELL.get().defaultBlockState();
                case IONIZATION_COIL -> ModBlocks.IONIZATION_COIL.get().defaultBlockState();
                case PORCELAIN_INSULATOR_STACK -> ModBlocks.PORCELAIN_INSULATOR_STACK.get().defaultBlockState();
                case GANTRY_RAIL -> ModBlocks.GANTRY_RAIL.get().defaultBlockState();
                case CONTAINER_WALL -> ModBlocks.CONTAINER_WALL.get().defaultBlockState();
                case ESTERIFIER_SHELL -> ModBlocks.ESTERIFIER_SHELL.get().defaultBlockState();
                case VACUUM_HEADER -> ModBlocks.VACUUM_HEADER.get().defaultBlockState().setValue(RotatedPillarBlock.AXIS,facing.getAxis());
                case SSP_HOPPER -> ModBlocks.SSP_HOPPER.get().defaultBlockState();
                case STRETCH_ROLL -> ModBlocks.STRETCH_ROLL.get().defaultBlockState().setValue(RotatedPillarBlock.AXIS,facing.getClockWise().getAxis());
                case TENTER_RAIL -> ModBlocks.TENTER_RAIL.get().defaultBlockState();
                case TENTER_HOOD -> ModBlocks.TENTER_HOOD.get().defaultBlockState();
                case SPIN_BEAM -> ModBlocks.SPIN_BEAM.get().defaultBlockState();
                case QUENCH_CABINET -> ModBlocks.QUENCH_CABINET.get().defaultBlockState();
                case PAINT_BOOTH_WALL -> ModBlocks.PAINT_BOOTH_WALL.get().defaultBlockState();
                case OVERHEAD_CONVEYOR -> ModBlocks.OVERHEAD_CONVEYOR.get().defaultBlockState();
                case SORTING_BELT -> ModBlocks.SORTING_BELT.get().defaultBlockState();
                case OPTICAL_SCANNER -> ModBlocks.OPTICAL_SCANNER.get().defaultBlockState();
                case SHREDDER_HOUSING -> ModBlocks.SHREDDER_HOUSING.get().defaultBlockState();
                case CONTAINMENT_CONCRETE -> ModBlocks.CONTAINMENT_CONCRETE.get().defaultBlockState();
                case STATION_CONCRETE -> ModBlocks.STATION_CONCRETE.get().defaultBlockState();
                case TURBINE_CLADDING -> ModBlocks.TURBINE_CLADDING.get().defaultBlockState();
                case FASCIA_PANEL -> ModBlocks.FASCIA_PANEL.get().defaultBlockState();
                case CURTAIN_GLAZING -> ModBlocks.CURTAIN_GLAZING.get().defaultBlockState();
                case SEAM_ROOF -> ModBlocks.SEAM_ROOF.get().defaultBlockState();
                case STATION_ROAD -> ModBlocks.STATION_ROAD.get().defaultBlockState();
                case STATION_PAVING -> ModBlocks.STATION_PAVING.get().defaultBlockState();
                case LANDSCAPE_TURF -> ModBlocks.LANDSCAPE_TURF.get().defaultBlockState();
                case HEDGE -> ModBlocks.HEDGE.get().defaultBlockState();
                case VENT_STACK_SEGMENT -> ModBlocks.VENT_STACK_SEGMENT.get().defaultBlockState();
                case POWER_TRANSFORMER -> ModBlocks.POWER_TRANSFORMER.get().defaultBlockState();
                case CLOCK_MASONRY -> ModBlocks.CLOCK_MASONRY.get().defaultBlockState();
                case CLOCK_BRASS -> ModBlocks.CLOCK_BRASS.get().defaultBlockState();
                case CLOCK_GLASS -> ModBlocks.CLOCK_GLASS.get().defaultBlockState();
                case COLUMN_SHELL -> ModBlocks.COLUMN_SHELL.get().defaultBlockState();
                case COLUMN_MANWAY -> ModBlocks.COLUMN_MANWAY.get().defaultBlockState();
                case COLUMN_HEAD -> ModBlocks.COLUMN_HEAD.get().defaultBlockState();
                case COLUMN_SKIRT -> ModBlocks.COLUMN_SKIRT.get().defaultBlockState();
                case REACTOR_JACKET -> ModBlocks.REACTOR_JACKET.get().defaultBlockState();
                case AGITATOR_DRIVE -> ModBlocks.AGITATOR_DRIVE.get().defaultBlockState();
                case EXCHANGER_SHELL -> ModBlocks.EXCHANGER_SHELL.get().defaultBlockState();
                case COMPRESSOR_CASING -> ModBlocks.COMPRESSOR_CASING.get().defaultBlockState();
                case COUPLING_GUARD -> ModBlocks.COUPLING_GUARD.get().defaultBlockState();
                case FURNACE_WALL -> ModBlocks.FURNACE_WALL.get().defaultBlockState();
                case RADIANT_COIL -> ModBlocks.RADIANT_COIL.get().defaultBlockState();
                case BURNER_BLOCK -> ModBlocks.BURNER_BLOCK.get().defaultBlockState();
                case FURNACE_PEEPHOLE -> ModBlocks.FURNACE_PEEPHOLE.get().defaultBlockState();
                case CONVECTION_BANK -> ModBlocks.CONVECTION_BANK.get().defaultBlockState();
                case STACK_SEGMENT -> ModBlocks.STACK_SEGMENT.get().defaultBlockState();
                case TANK_WALL -> ModBlocks.TANK_WALL.get().defaultBlockState();
                case TANK_ROOF -> ModBlocks.TANK_ROOF.get().defaultBlockState();
                case SPIRAL_STAIR -> ModBlocks.SPIRAL_STAIR.get().defaultBlockState();
                case SILO_HOPPER -> ModBlocks.SILO_HOPPER.get().defaultBlockState();
                case BUCKET_ELEVATOR -> ModBlocks.BUCKET_ELEVATOR.get().defaultBlockState();
                case BUND_WALL -> ModBlocks.BUND_WALL.get().defaultBlockState();
                case STEEL_COLUMN -> ModBlocks.STEEL_COLUMN.get().defaultBlockState();
                case CROSS_BRACING -> ModBlocks.CROSS_BRACING.get().defaultBlockState();
                case PIPE_RACK -> ModBlocks.PIPE_RACK.get().defaultBlockState();
                case INSULATED_PIPE -> ModBlocks.INSULATED_PIPE.get().defaultBlockState();
                case VALVE_STATION -> ModBlocks.VALVE_STATION.get().defaultBlockState();
                case HAZARD_PLATE -> ModBlocks.HAZARD_PLATE.get().defaultBlockState();
                case LOUVER_VENT -> ModBlocks.LOUVER_VENT.get().defaultBlockState();
                case FILM_DIE_BLOCK -> ModBlocks.FILM_DIE_BLOCK.get().defaultBlockState();
                case BUBBLE_CAGE -> ModBlocks.BUBBLE_CAGE.get().defaultBlockState();
                case NIP_ROLL -> ModBlocks.NIP_ROLL.get().defaultBlockState();
                case COLLAPSING_FRAME -> ModBlocks.COLLAPSING_FRAME.get().defaultBlockState();
                case BARREL_HEATER -> ModBlocks.BARREL_HEATER.get().defaultBlockState();
                case COOLING_TROUGH -> ModBlocks.COOLING_TROUGH.get().defaultBlockState();
                case HAUL_OFF -> ModBlocks.HAUL_OFF.get().defaultBlockState();
                case PLATEN -> ModBlocks.PLATEN.get().defaultBlockState();
                case TIE_BAR -> ModBlocks.TIE_BAR.get().defaultBlockState();
                case HOPPER_DRYER -> ModBlocks.HOPPER_DRYER.get().defaultBlockState();
                case ARCHED_WINDOW -> ModBlocks.ARCHED_WINDOW.get().defaultBlockState();
                case CORNICE -> ModBlocks.CORNICE.get().defaultBlockState();
                case COPPER_ROOF -> ModBlocks.COPPER_ROOF.get().defaultBlockState();
                case CLOCK_FACE -> ModBlocks.CLOCK_FACE.get().defaultBlockState();
                case FLOODLIGHT -> ModBlocks.FLOODLIGHT.get().defaultBlockState();
                case AVIATION_LIGHT -> ModBlocks.AVIATION_LIGHT.get().defaultBlockState();
                case SEGMENT -> ModBlocks.MELTING_SEGMENT.get().defaultBlockState();
                case INPUT, SECOND_FEED -> ModBlocks.ITEM_INPUT_HATCH.get().defaultBlockState();
                case OUTPUT -> ModBlocks.ITEM_OUTPUT_HATCH.get().defaultBlockState();
                case POWER -> ModBlocks.ENERGY_HATCH.get().defaultBlockState()
                    .setValue(block.MachineBlock.FACING, facing.getOpposite());
                case FRAME_UP, FRAME_ALONG, FRAME_ACROSS -> ModBlocks.PLANT_FRAME.get().defaultBlockState()
                    .setValue(RotatedPillarBlock.AXIS, axis(facing));
                case DRUM_UP, DRUM_ALONG, DRUM_ACROSS -> ModBlocks.PLANT_DRUM.get().defaultBlockState()
                    .setValue(RotatedPillarBlock.AXIS, axis(facing));
            };
        }

        private Direction.Axis axis(Direction facing) {
            return switch (this) {
                case FRAME_ALONG, DRUM_ALONG, PIPE_ALONG -> facing.getAxis();
                case FRAME_ACROSS, DRUM_ACROSS, PIPE_ACROSS -> facing.getClockWise().getAxis();
                default -> Direction.Axis.Y;
            };
        }

        /** The way a flight of stairs climbs: away from the controller, towards it, or across. */
        private Direction climb(Direction facing) {
            return switch (this) {
                case STAIRS_FRONT -> facing;
                case STAIRS_RIGHT -> facing.getClockWise();
                case STAIRS_LEFT -> facing.getCounterClockWise();
                default -> facing.getOpposite();
            };
        }

        private Direction ladderFacing(Direction facing) {
            return switch (this) {
                case LADDER_FRONT -> facing;
                case LADDER_RIGHT -> facing.getClockWise();
                case LADDER_LEFT -> facing.getCounterClockWise();
                default -> facing.getOpposite();
            };
        }

        public boolean accepts(BlockState state, Direction facing) {
            return switch (this) {
                case SOCKET -> state.is(ModBlocks.PLANT_CASING.get()) || state.is(ModBlocks.ITEM_INPUT_HATCH.get())
                    || state.is(ModBlocks.ITEM_OUTPUT_HATCH.get()) || state.is(ModBlocks.ENERGY_HATCH.get())
                    || state.is(ModBlocks.ENERGY_HATCH_HV.get()) || state.is(ModBlocks.ENERGY_HATCH_EV.get()) || state.is(ModBlocks.ENERGY_HATCH_IV.get());
                case POWER -> state.getBlock() instanceof EnergyHatchBlock && !blockentity.EnergyHatchBlockEntity.generates(state);
                case SECOND_FEED -> state.is(ModBlocks.CHECKER_PLATE.get()) || state.is(ModBlocks.ITEM_INPUT_HATCH.get());
                case INPUT, OUTPUT, CASING, FLUID_IN, FLUID_OUT, GAS_OUT, MAINTENANCE, GENERATION, HV, EV, IV,
                     GENERATION_IV, GENERATION_ZPM, GENERATION_UV, PRESSURE_VESSEL_WALL, CONTROL_ROD_DRIVE,
                     COOLING_TOWER_SHELL, IONIZATION_COIL, PORCELAIN_INSULATOR_STACK, GANTRY_RAIL, CONTAINER_WALL,
                     ESTERIFIER_SHELL, VACUUM_HEADER, SSP_HOPPER, STRETCH_ROLL, TENTER_RAIL, TENTER_HOOD,
                     SPIN_BEAM, QUENCH_CABINET, PAINT_BOOTH_WALL, OVERHEAD_CONVEYOR, SORTING_BELT, OPTICAL_SCANNER, SHREDDER_HOUSING,
                     CONTAINMENT_CONCRETE, STATION_CONCRETE, TURBINE_CLADDING, FASCIA_PANEL, CURTAIN_GLAZING, SEAM_ROOF, STATION_ROAD, STATION_PAVING, LANDSCAPE_TURF, HEDGE, VENT_STACK_SEGMENT, POWER_TRANSFORMER,
                     GRATING, CHECKER, HANDRAIL, REFRACTORY, SHELL, TANK, CLOCK_MASONRY, CLOCK_BRASS, CLOCK_GLASS,
                     COLUMN_SHELL, COLUMN_MANWAY, COLUMN_HEAD, COLUMN_SKIRT, REACTOR_JACKET, AGITATOR_DRIVE, EXCHANGER_SHELL, COMPRESSOR_CASING, COUPLING_GUARD, FURNACE_WALL, RADIANT_COIL, BURNER_BLOCK, FURNACE_PEEPHOLE, CONVECTION_BANK, STACK_SEGMENT, TANK_WALL, TANK_ROOF, SPIRAL_STAIR, SILO_HOPPER, BUCKET_ELEVATOR, BUND_WALL, STEEL_COLUMN, CROSS_BRACING, PIPE_RACK, INSULATED_PIPE, VALVE_STATION, HAZARD_PLATE, LOUVER_VENT, FILM_DIE_BLOCK, BUBBLE_CAGE, NIP_ROLL, COLLAPSING_FRAME, BARREL_HEATER, COOLING_TROUGH, HAUL_OFF, PLATEN, TIE_BAR, HOPPER_DRYER, ARCHED_WINDOW, CORNICE, COPPER_ROOF, CLOCK_FACE, FLOODLIGHT, AVIATION_LIGHT ->
                    state.is(sample(facing).getBlock());
                case STAIRS_BACK, STAIRS_FRONT, STAIRS_RIGHT, STAIRS_LEFT -> state.is(ModBlocks.STEEL_STAIRS.get())
                    && state.getValue(StairBlock.FACING) == climb(facing);
                case LADDER_BACK, LADDER_FRONT, LADDER_RIGHT, LADDER_LEFT -> state.is(ModBlocks.STEEL_LADDER.get())
                    && state.getValue(net.minecraft.world.level.block.LadderBlock.FACING) == ladderFacing(facing);
                case SEGMENT -> state.is(net.minecraft.tags.TagKey.create(net.minecraft.core.registries.Registries.BLOCK,net.minecraft.resources.Identifier.parse("iuce:screw_segments")));
                default -> state.is(sample(facing).getBlock()) && state.getValue(RotatedPillarBlock.AXIS) == axis(facing);
            };
        }
    }

    public record Cell(BlockPos pos, Part part, Direction portFacing) {
        public BlockState sample(Direction facing) {
            BlockState state = part.sample(facing);
            if (state.getBlock() instanceof PlantTankBlock) return state.setValue(PlantTankBlock.FACING, portFacing);
            if (state.getBlock() instanceof HatchBlock) return state.setValue(HatchBlock.FACING, portFacing);
            if (state.getBlock() instanceof EnergyHatchBlock) return state.setValue(MachineBlock.FACING, portFacing);
            return state;
        }
    }

    /** One height a structure growing upwards can be built at: the cuts it draws and the most batches it runs at once. */
    public record Tier(int height, int cuts, int parallel) {}

    private PlantStructure() {}

    public static BlockPos at(BlockPos origin, Direction facing, int depth, int across, int up) {
        Direction back = facing.getOpposite();
        return origin.relative(back, depth).relative(back.getCounterClockWise(), across).above(up);
    }

    private record Definition(int base_y, int minimum, int maximum, int repeat_start, int repeat_size,
                              java.util.Map<String,List<List<String>>> layouts, List<List<String>> layers, String axis,
                              List<Tier> tiers) {
        /** True when the structure grows upwards: its length is its height and layers repeat instead of rows. */
        boolean vertical() { return "y".equals(axis); }
        List<List<String>> layersAt(int length) {
            if (vertical()) return layouts == null ? layers : layouts.getOrDefault(Integer.toString(length), layouts.get(Integer.toString(minimum)));
            return layouts == null ? layers : layouts.get(Integer.toString(length));
        }
        int sourceDepth(int depth,int length) {
            if (layouts != null || length == minimum || depth < repeat_start) return depth;
            int extra=length-minimum;
            return depth < repeat_start+extra ? repeat_start+(depth-repeat_start)%repeat_size : depth-extra;
        }
    }
    private static final java.util.Map<String,Definition> DEFINITIONS = new java.util.concurrent.ConcurrentHashMap<>();
    public static String industrialId(BlockState state) {
        String id = net.minecraft.core.registries.BuiltInRegistries.BLOCK.getKey(state.getBlock()).getPath();
        return switch(id) {
            case "twin_screw_extruder","bio_ethylene_plant","carbide_furnace_plant","coke_oven_battery","waste_heat_power_plant","pumpjack","atmospheric_distillation_tower","ethylene_cracker", "polyolefin_complex", "chlor_alkali_vcm_complex",
        "blown_film_tower", "extrusion_line", "injection_island", "silo_tower", "tank_farm", "astronomical_clock_tower",
        "polyester_complex", "ssp_tower", "biaxial_orientation_line", "spinning_tower", "coating_line", "recycling_center",
        "fission_power_plant", "aurora_tower", "container_dock" -> id;
            default -> null;
        };
    }
    private static final java.util.Set<String> MODELLED = java.util.Set.of("twin_screw_extruder", "carbide_furnace_plant", "coke_oven_battery",
        "bio_ethylene_plant", "waste_heat_power_plant", "pumpjack", "atmospheric_distillation_tower", "ethylene_cracker", "injection_island", "extrusion_line", "blown_film_tower", "polyolefin_complex", "chlor_alkali_vcm_complex", "silo_tower", "tank_farm", "astronomical_clock_tower", "polyester_complex", "biaxial_orientation_line", "recycling_center", "fission_power_plant", "ssp_tower", "coating_line", "aurora_tower", "container_dock");
    /** Name of the assembled 3D model drawn once the machine forms, or null when its blocks stay visible. A tower has one per tier: {@code <id>_<height>}. */
    public static String formedModel(BlockState state) {
        if (!(state.getBlock() instanceof PlantControllerBlock) || state.getValue(PlantControllerBlock.LEGACY)) return null;
        String id = industrialId(state);
        if (id == null) return state.is(ModBlocks.MILL_CONTROLLER.get()) ? "rolling_mill" : "ore_processing_plant";
        if (id.equals("spinning_tower")) return id + "_" + length(state);
        if (!MODELLED.contains(id)) return null;
        var tier = tier(state);
        return tier == null ? id : id + "_" + tier.height();
    }
    private static Definition definition(BlockState state) {
        String id=industrialId(state);
        if(id==null) {
            boolean old=state.getValue(PlantControllerBlock.LEGACY);
            id=state.is(ModBlocks.MILL_CONTROLLER.get()) ? (old?"legacy_mill":"mill") : (old?"legacy":"ore");
        }
        return DEFINITIONS.computeIfAbsent(id, name -> {
            try(var stream=PlantStructure.class.getResourceAsStream("/iuce/plants/"+name+".json")) {
                if(stream==null) throw new IllegalStateException("Missing plant layout "+name);
                return new com.google.gson.Gson().fromJson(new java.io.InputStreamReader(stream,java.nio.charset.StandardCharsets.UTF_8),Definition.class);
            } catch(java.io.IOException ex) { throw new IllegalStateException(name,ex); }
        });
    }
    public static int length(BlockState state) {
        var d=definition(state);
        if(d.layouts()!=null && d.maximum()==0) return state.is(ModBlocks.MILL_CONTROLLER.get()) ? Math.clamp(state.getValue(PlantControllerBlock.LENGTH),9,17)
            : state.getValue(PlantControllerBlock.LEGACY)?5:ORE_LENGTH;
        int selected = state.getValue(PlantControllerBlock.LENGTH);
        if (state.is(ModBlocks.FISSION_POWER_PLANT.get()) && selected < d.minimum()) {
            return switch (selected) { case 25, 73 -> 97; case 33, 113 -> 129; default -> d.minimum(); };
        }
        int requested = Math.clamp(selected, d.minimum(), d.maximum());
        if (d.layouts() != null) {
            while (requested > d.minimum() && !d.layouts().containsKey(Integer.toString(requested))) requested--;
        }
        return requested;
    }
    public static int minimumLength(BlockState state) { return definition(state).minimum(); }
    public static int maximumLength(BlockState state) { return definition(state).maximum(); }
    public static boolean growsUpward(BlockState state) { return definition(state).vertical(); }

    /** Blockbench detail placed in a gap inside the structural shell. */
    public static String renderModel(BlockState state) {
        if (state.is(ModBlocks.BLOWN_FILM_TOWER.get())) return "blown_film_tower_" + length(state);
        return formedModel(state);
    }

    /** Input: a controller. Output: the tier of its height, or null when its structure has no tiers. */
    public static Tier tier(BlockState state) {
        var tiers = definition(state).tiers();
        if (tiers == null) return null;
        int length = length(state);
        return tiers.stream().filter(t -> t.height() == length).findFirst().orElse(null);
    }
    /** Input: a controller and a length. Output: whether its structure can be built at that length. */
    public static boolean buildable(BlockState state, int length) {
        var definition = definition(state);
        if (definition.layouts() != null && definition.maximum() > 0) {
            return definition.layouts().containsKey(Integer.toString(length));
        }
        var tiers = definition.tiers();
        return tiers == null || tiers.stream().anyMatch(t -> t.height() == length);
    }
    public static List<Cell> cells(BlockPos origin,Direction facing,BlockState state) {
        Definition d=definition(state);
        int length=length(state);
        var layers=d.layersAt(length);
        List<Cell> cells=new ArrayList<>();
        boolean atmosphericTower = state.is(ModBlocks.ATMOSPHERIC_DISTILLATION_TOWER.get());
        if(d.vertical()) {
            boolean exact=d.layouts()!=null && d.layouts().containsKey(Integer.toString(length));
            for(int y=0;y<length;y++) {
                var layer=layers.get(exact?y:d.sourceDepth(y,length));
                for(int depth=0;depth<layer.size();depth++) {
                    String row=layer.get(depth);
                    for(int x=0;x<row.length();x++) {
                        char symbol=row.charAt(x);
                        if(symbol=='.'||symbol=='@') continue;
                        Part part = Part.BY_SYMBOL[symbol];
                        int across = x - row.length() / 2;
                        Direction outward = depth == layer.size() - 1 ? facing.getOpposite() : facing;
                        if (atmosphericTower && part == Part.GAS_OUT) outward = Direction.UP;
                        if (atmosphericTower && part == Part.FLUID_OUT) {
                            outward = across < 0 ? facing.getCounterClockWise() : facing.getClockWise();
                        }
                        cells.add(new Cell(at(origin, facing, depth, across, y + d.base_y()), part, outward));
                    }
                }
            }
            return List.copyOf(cells);
        }
        for(int y=0;y<layers.size();y++) for(int depth=0;depth<length;depth++) {
            String row=layers.get(y).get(d.sourceDepth(depth,length));
            for(int x=0;x<row.length();x++) {
                char symbol=row.charAt(x);
                if(symbol=='.'||symbol=='@') continue;
                Part part=Part.BY_SYMBOL[symbol];
                Direction outward = depth == length - 1 ? facing.getOpposite() : facing;
                cells.add(new Cell(at(origin, facing, depth, x - row.length() / 2, y + d.base_y()), part, outward));
            }
        }
        return List.copyOf(cells);
    }
    public static BoundingBox bounds(BlockPos origin,Direction facing,BlockState state) {
        var d=definition(state);
        if(d.vertical()) {
            var base=d.layersAt(d.maximum()).getFirst();
            int r=base.getFirst().length()/2;
            return BoundingBox.fromCorners(at(origin,facing,0,-r,d.base_y()),at(origin,facing,base.size()-1,r,d.base_y()+d.maximum()-1));
        }
        int max=d.maximum()>0?d.maximum():state.is(ModBlocks.MILL_CONTROLLER.get())?17:length(state);
        if (state.is(ModBlocks.FISSION_POWER_PLANT.get())) max = length(state);
        var layers=d.layersAt(max);
        int radius=layers.getFirst().getFirst().length()/2;
        return BoundingBox.fromCorners(at(origin,facing,0,-radius,d.base_y()),at(origin,facing,max-1,radius,d.base_y()+layers.size()-1));
    }
}
