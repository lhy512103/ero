package block;
import ero.Ero;
import block.cable.CableBlock;
import block.FissionControllerBlock;
import block.ReactorCasingBlock;
import blockentity.ModBlockEntities;
import energy.EUVoltage;
import machine.compressor.CompressorBlockEntity;
import machine.electric_furnace.ElectricFurnaceBlockEntity;
import machine.generator.GeneratorBlockEntity;
import machine.macerator.MaceratorBlockEntity;
import machine.electrolyzer.ElectrolyzerBlockEntity;
import machine.extractor.ExtractorBlockEntity;
import machine.planter.PlanterBlockEntity;
import machine.workbench.IndustrialWorkbenchBlockEntity;
import machine.solar_generator.SolarGeneratorBlockEntity;
import machine.advanced_solar_generator.AdvancedSolarGeneratorBlockEntity;
import machine.quantum_solar_generator.QuantumSolarGeneratorBlockEntity;
import machine.hybrid_solar_generator.HybridSolarGeneratorBlockEntity;
import machine.singulary_solar_generator.SingularySolarGeneratorBlockEntity;
import machine.perfect_hybrid_solar_generator.PerfectHybridSolarGeneratorBlockEntity;
import machine.storage.BatboxBlockEntity;
import machine.storage.CesuBlockEntity;
import machine.storage.MfeBlockEntity;
import machine.storage.MfsuBlockEntity;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.RotatedPillarBlock;
import net.minecraft.world.level.block.SoundType;
import net.minecraft.world.level.block.state.BlockBehaviour;
import net.neoforged.neoforge.registries.DeferredBlock;
import net.neoforged.neoforge.registries.DeferredRegister;
import java.util.function.Supplier;
public class ModBlocks {
    public static final DeferredRegister.Blocks BLOCKS = DeferredRegister.createBlocks(Ero.MOD_ID);
    private static Supplier<BlockBehaviour.Properties> oreProperties() {
        return () -> BlockBehaviour.Properties.of()
            .destroyTime(3.0f)
            .explosionResistance(3.0f)
            .sound(SoundType.STONE)
            .requiresCorrectToolForDrops();
    }
    private static Supplier<BlockBehaviour.Properties> deepOreProperties() {
        return () -> BlockBehaviour.Properties.of()
            .destroyTime(4.5f)
            .explosionResistance(3.0f)
            .sound(SoundType.STONE)
            .requiresCorrectToolForDrops();
    }
    private static Supplier<BlockBehaviour.Properties> metalBlockProperties() {
        return () -> BlockBehaviour.Properties.of()
            .destroyTime(5.0f)
            .explosionResistance(6.0f)
            .sound(SoundType.METAL)
            .requiresCorrectToolForDrops();
    }
    private static Supplier<BlockBehaviour.Properties> softStoneProperties() {
        return () -> BlockBehaviour.Properties.of()
            .destroyTime(1.5f)
            .explosionResistance(6.0f)
            .sound(SoundType.STONE)
            .requiresCorrectToolForDrops();
    }
    private static Supplier<BlockBehaviour.Properties> machineProperties() {
        return () -> BlockBehaviour.Properties.of()
            .destroyTime(3.5f)
            .explosionResistance(6.0f)
            .sound(SoundType.METAL)
            .requiresCorrectToolForDrops();
    }
    private static Supplier<BlockBehaviour.Properties> cableProperties() {
        return () -> BlockBehaviour.Properties.of()
            .destroyTime(0.5f)
            .explosionResistance(1.0f)
            .sound(SoundType.METAL)
            .noOcclusion();
    }

    public static final DeferredBlock<ToyBrickBlock> TOY_BRICK = BLOCKS.registerBlock("toy_brick", ToyBrickBlock::new, () -> metalBlockProperties().get().noOcclusion());
    public static final DeferredBlock<CrateBlock> CRATE = BLOCKS.registerBlock("crate", CrateBlock::new, metalBlockProperties());
    public static final DeferredBlock<CrateBlock> PACKING_CRATE = BLOCKS.registerBlock("packing_crate", CrateBlock::new, () -> metalBlockProperties().get().noOcclusion());
    public static final DeferredBlock<Block> ROCK_SALT_ORE = BLOCKS.registerSimpleBlock("rock_salt_ore", oreProperties());
    public static final DeferredBlock<Block> LIMESTONE = BLOCKS.registerSimpleBlock("limestone", softStoneProperties());
    public static final DeferredBlock<Block> OIL_SHALE = BLOCKS.registerSimpleBlock("oil_shale", softStoneProperties());
    public static final DeferredBlock<Block> TIN_ORE = BLOCKS.registerSimpleBlock("tin_ore", oreProperties());
    public static final DeferredBlock<Block> ZINC_ORE = BLOCKS.registerSimpleBlock("zinc_ore", oreProperties());
    public static final DeferredBlock<Block> ALUMINIUM_ORE = BLOCKS.registerSimpleBlock("aluminium_ore", oreProperties());
    public static final DeferredBlock<Block> COBALT_ORE = BLOCKS.registerSimpleBlock("cobalt_ore", oreProperties());
    public static final DeferredBlock<Block> LEAD_ORE = BLOCKS.registerSimpleBlock("lead_ore", oreProperties());
    public static final DeferredBlock<Block> NICKEL_ORE = BLOCKS.registerSimpleBlock("nickel_ore", oreProperties());
    public static final DeferredBlock<Block> SILVER_ORE = BLOCKS.registerSimpleBlock("silver_ore", oreProperties());
    public static final DeferredBlock<Block> URANIUM_ORE = BLOCKS.registerSimpleBlock("uranium_ore", oreProperties());
    public static final DeferredBlock<Block> DEEP_TIN_ORE = BLOCKS.registerSimpleBlock("deep_tin_ore", deepOreProperties());
    public static final DeferredBlock<Block> DEEP_ZINC_ORE = BLOCKS.registerSimpleBlock("deep_zinc_ore", deepOreProperties());
    public static final DeferredBlock<Block> DEEP_ALUMINIUM_ORE = BLOCKS.registerSimpleBlock("deep_aluminium_ore", deepOreProperties());
    public static final DeferredBlock<Block> DEEP_COBALT_ORE = BLOCKS.registerSimpleBlock("deep_cobalt_ore", deepOreProperties());
    public static final DeferredBlock<Block> DEEP_NICKEL_ORE = BLOCKS.registerSimpleBlock("deep_nickel_ore", deepOreProperties());
    public static final DeferredBlock<Block> DEEP_SILVER_ORE = BLOCKS.registerSimpleBlock("deep_silver_ore", deepOreProperties());
    public static final DeferredBlock<Block> DEEP_URANIUM_ORE = BLOCKS.registerSimpleBlock("deep_uranium_ore", deepOreProperties());
    public static final DeferredBlock<Block> TIN_BLOCK = BLOCKS.registerSimpleBlock("tin_block", metalBlockProperties());
    public static final DeferredBlock<Block> ZINC_BLOCK = BLOCKS.registerSimpleBlock("zinc_block", metalBlockProperties());
    public static final DeferredBlock<Block> ALUMINIUM_BLOCK = BLOCKS.registerSimpleBlock("aluminium_block", metalBlockProperties());
    public static final DeferredBlock<Block> COBALT_BLOCK = BLOCKS.registerSimpleBlock("cobalt_block", metalBlockProperties());
    public static final DeferredBlock<Block> LEAD_BLOCK = BLOCKS.registerSimpleBlock("lead_block", metalBlockProperties());
    public static final DeferredBlock<Block> NICKEL_BLOCK = BLOCKS.registerSimpleBlock("nickel_block", metalBlockProperties());
    public static final DeferredBlock<Block> SILVER_BLOCK = BLOCKS.registerSimpleBlock("silver_block", metalBlockProperties());
    public static final DeferredBlock<Block> URANIUM_BLOCK = BLOCKS.registerSimpleBlock("uranium_block", metalBlockProperties());
    public static final DeferredBlock<Block> BRONZE_BLOCK = BLOCKS.registerSimpleBlock("bronze_block", metalBlockProperties());
    public static final DeferredBlock<Block> MACHINE_CASING = BLOCKS.registerSimpleBlock("machine_casing", metalBlockProperties());
    public static final DeferredBlock<Block> MACHINE_CASING_2 = BLOCKS.registerSimpleBlock("machine_casing_2", metalBlockProperties());
    // 工业工作台 (Industrial Workbench)
    public static final DeferredBlock<MachineBlock> INDUSTRIAL_WORKBENCH = BLOCKS.registerBlock("industrial_workbench",
        p -> new MachineBlock(p, IndustrialWorkbenchBlockEntity::new, ModBlockEntities.INDUSTRIAL_WORKBENCH), machineProperties());
    public static final DeferredBlock<MachineBlock> GENERATOR = BLOCKS.registerBlock("generator",
        p -> new MachineBlock(p, GeneratorBlockEntity::new, ModBlockEntities.GENERATOR), machineProperties());
    public static final DeferredBlock<MachineBlock> MACERATOR = BLOCKS.registerBlock("macerator",
        p -> new MachineBlock(p, MaceratorBlockEntity::new, ModBlockEntities.MACERATOR), machineProperties());
    public static final DeferredBlock<MachineBlock> ELECTRIC_FURNACE = BLOCKS.registerBlock("electric_furnace",
        p -> new MachineBlock(p, ElectricFurnaceBlockEntity::new, ModBlockEntities.ELECTRIC_FURNACE), machineProperties());
    public static final DeferredBlock<MachineBlock> COMPRESSOR = BLOCKS.registerBlock("compressor",
        p -> new MachineBlock(p, CompressorBlockEntity::new, ModBlockEntities.COMPRESSOR), machineProperties());
    public static final DeferredBlock<MachineBlock> METAL_FORMER = BLOCKS.registerBlock("metal_former",
        p -> new MachineBlock(p, machine.metal_former.MetalFormerBlockEntity::new, ModBlockEntities.METAL_FORMER), machineProperties());
    public static final DeferredBlock<GeothermalGeneratorBlock> GEOTHERMAL_GENERATOR = BLOCKS.registerBlock("geothermal_generator",
        GeothermalGeneratorBlock::new, machineProperties());
    public static final DeferredBlock<MachineBlock> GAS_POWER_PLANT = BLOCKS.registerBlock("gas_power_plant",
        p -> new MachineBlock(p, machine.gas_power_plant.GasPowerPlantBlockEntity::new, ModBlockEntities.GAS_POWER_PLANT), machineProperties());
    public static final DeferredBlock<InductionFurnaceBlock> INDUCTION_FURNACE = BLOCKS.registerBlock("induction_furnace",
        InductionFurnaceBlock::new, machineProperties());
    public static final DeferredBlock<TransformerBlock> TRANSFORMER = BLOCKS.registerBlock("transformer",
        TransformerBlock::new, machineProperties());
    public static final DeferredBlock<EvTransformerBlock> EV_TRANSFORMER = BLOCKS.registerBlock("ev_transformer",
        EvTransformerBlock::new, machineProperties());
    public static final DeferredBlock<IvTransformerBlock> IV_TRANSFORMER = BLOCKS.registerBlock("iv_transformer",
        IvTransformerBlock::new, machineProperties());
    public static final DeferredBlock<ChuteBlock> CHUTE = BLOCKS.registerBlock("chute",
        ChuteBlock::new, () -> machineProperties().get().destroyTime(2.0f).noOcclusion());
    public static final DeferredBlock<Block> ASPHALT_ROAD = BLOCKS.registerBlock("asphalt_road", Block::new,
        () -> metalBlockProperties().get().speedFactor(1.25F));
    public static final DeferredBlock<Block> PVC_FLOORING = BLOCKS.registerBlock("pvc_flooring", Block::new,
        () -> metalBlockProperties().get());
    public static final DeferredBlock<Block> FOAM_INSULATION_BOARD = BLOCKS.registerBlock("foam_insulation_board", Block::new,
        () -> metalBlockProperties().get());
    public static final DeferredBlock<ConveyorBlock> CONVEYOR_II = BLOCKS.registerBlock("conveyor_ii", ConveyorBlock::new, () -> machineProperties().get().noOcclusion());
    public static final DeferredBlock<ConveyorBlock> CONVEYOR_III = BLOCKS.registerBlock("conveyor_iii", ConveyorBlock::new, () -> machineProperties().get().noOcclusion());
    public static final DeferredBlock<LogisticsPortBlock> LOGISTICS_PORT_II = BLOCKS.registerBlock("logistics_port_ii", LogisticsPortBlock::new, () -> machineProperties().get().noOcclusion());
    public static final DeferredBlock<LogisticsPortBlock> LOGISTICS_PORT_III = BLOCKS.registerBlock("logistics_port_iii", LogisticsPortBlock::new, () -> machineProperties().get().noOcclusion());
    public static final DeferredBlock<LogisticsPortBlock> LOGISTICS_PORT_IV = BLOCKS.registerBlock("logistics_port_iv", LogisticsPortBlock::new, () -> machineProperties().get().noOcclusion());
    public static final DeferredBlock<StorageBlock> BULK_SILO = BLOCKS.registerBlock("bulk_silo", p -> new StorageBlock(p, false), () -> machineProperties().get().noOcclusion());
    public static final DeferredBlock<StorageBlock> GAS_TANK = BLOCKS.registerBlock("gas_tank", p -> new StorageBlock(p, true), () -> machineProperties().get().noOcclusion());
    public static final DeferredBlock<FluidPipeBlock> FLUID_PIPE = BLOCKS.registerBlock("fluid_pipe", FluidPipeBlock::new, () -> machineProperties().get().noOcclusion());
    public static final DeferredBlock<FluidPipeBlock> BRONZE_FLUID_PIPE = BLOCKS.registerBlock("bronze_fluid_pipe", FluidPipeBlock::new, () -> machineProperties().get().noOcclusion());
    public static final DeferredBlock<DripPipeBlock> DRIP_PIPE = BLOCKS.registerBlock("drip_pipe", DripPipeBlock::new, () -> machineProperties().get().noOcclusion());
    public static final DeferredBlock<MulchedFarmland> MULCHED_FARMLAND = BLOCKS.registerBlock("mulched_farmland", MulchedFarmland::new, () -> net.minecraft.world.level.block.state.BlockBehaviour.Properties.ofFullCopy(net.minecraft.world.level.block.Blocks.FARMLAND));
    public static final DeferredBlock<ConveyorBlock> CONVEYOR = BLOCKS.registerBlock("conveyor",
        ConveyorBlock::new, () -> machineProperties().get().destroyTime(1.0f).noOcclusion());
    public static final DeferredBlock<FactoryHubBlock> FACTORY_HUB = BLOCKS.registerBlock("factory_hub",
        FactoryHubBlock::new, machineProperties());
    public static final DeferredBlock<OrderBoardBlock> ORDER_BOARD = BLOCKS.registerBlock("order_board",
        OrderBoardBlock::new, machineProperties());
    public static final DeferredBlock<PneumaticPipeBlock> PNEUMATIC_PIPE = BLOCKS.registerBlock("pneumatic_pipe",
        PneumaticPipeBlock::new, () -> machineProperties().get().destroyTime(1.0f).noOcclusion());
    public static final DeferredBlock<LogisticsPortBlock> LOGISTICS_PORT = BLOCKS.registerBlock("logistics_port",
        LogisticsPortBlock::new, () -> machineProperties().get().destroyTime(1.5f).noOcclusion());
    public static final DeferredBlock<StorageBlock> SILO = BLOCKS.registerBlock("silo",
        p -> new StorageBlock(p, false), machineProperties());
    public static final DeferredBlock<StorageBlock> FLUID_TANK = BLOCKS.registerBlock("fluid_tank",
        p -> new StorageBlock(p, true), machineProperties());
    public static final DeferredBlock<PlantCasingBlock> PLANT_CASING = BLOCKS.registerBlock("plant_casing", PlantCasingBlock::new, machineProperties());
    public static final DeferredBlock<RotatedPillarBlock> PLANT_FRAME = BLOCKS.registerBlock("plant_frame",
        PlantFrameBlock::new, () -> machineProperties().get().noOcclusion());
    public static final DeferredBlock<RotatedPillarBlock> PLANT_DRUM = BLOCKS.registerBlock("plant_drum",
        PlantDrumBlock::new, () -> machineProperties().get().noOcclusion());
    // Structural building blocks; machines are built from them and they hide once a machine forms.
    public static final DeferredBlock<ConnectedStructureBlock> CHECKER_PLATE = BLOCKS.registerBlock("checker_plate",
        p -> new ConnectedStructureBlock(p, s -> s.is(ModBlocks.CHECKER_PLATE.get()) || s.is(ModBlocks.STEEL_STAIRS.get())), metalBlockProperties());
    public static final DeferredBlock<StructureBlock> STEEL_GRATING = BLOCKS.registerBlock("steel_grating",
        p -> new StructureBlock(p, Block.box(0, 0, 0, 16, 2, 16)), () -> metalBlockProperties().get().noOcclusion());
    public static final DeferredBlock<SteelStairsBlock> STEEL_STAIRS = BLOCKS.registerBlock("steel_stairs",
        p -> new SteelStairsBlock(CHECKER_PLATE.get().defaultBlockState(), p), () -> metalBlockProperties().get().noOcclusion());
    public static final DeferredBlock<SteelHandrailBlock> STEEL_HANDRAIL = BLOCKS.registerBlock("steel_handrail",
        SteelHandrailBlock::new, () -> metalBlockProperties().get().noOcclusion());
    public static final DeferredBlock<SteelLadderBlock> STEEL_LADDER = BLOCKS.registerBlock("steel_ladder",
        SteelLadderBlock::new, () -> metalBlockProperties().get().noOcclusion());
    public static final DeferredBlock<ProcessPipeBlock> PROCESS_PIPE = BLOCKS.registerBlock("process_pipe",
        p -> new ProcessPipeBlock(p, true), () -> machineProperties().get().noOcclusion());
    public static final DeferredBlock<StructureBlock> FURNACE_SHELL = BLOCKS.registerBlock("furnace_shell", StructureBlock::new, metalBlockProperties());
    public static final DeferredBlock<StructureBlock> REFRACTORY_BRICKS = BLOCKS.registerBlock("refractory_bricks", StructureBlock::new, metalBlockProperties());
    public static final DeferredBlock<ProcessPipeBlock> GRAPHITE_ELECTRODE = BLOCKS.registerBlock("graphite_electrode",
        p -> new ProcessPipeBlock(p, false), () -> machineProperties().get().noOcclusion());
    public static final DeferredBlock<ConnectedStructureBlock> TANK_SHELL = BLOCKS.registerBlock("tank_shell",
        p -> new ConnectedStructureBlock(p, s -> s.is(ModBlocks.TANK_SHELL.get())), machineProperties());
    // Structure-block library for the large plants.
    public static final DeferredBlock<StructureBlock> COLUMN_SHELL = BLOCKS.registerBlock("column_shell", StructureBlock::new, () -> metalBlockProperties().get());
    public static final DeferredBlock<StructureBlock> COLUMN_MANWAY = BLOCKS.registerBlock("column_manway", StructureBlock::new, () -> metalBlockProperties().get());
    public static final DeferredBlock<StructureBlock> COLUMN_HEAD = BLOCKS.registerBlock("column_head", StructureBlock::new, () -> metalBlockProperties().get());
    public static final DeferredBlock<StructureBlock> COLUMN_SKIRT = BLOCKS.registerBlock("column_skirt", StructureBlock::new, () -> metalBlockProperties().get());
    public static final DeferredBlock<StructureBlock> REACTOR_JACKET = BLOCKS.registerBlock("reactor_jacket", StructureBlock::new, () -> metalBlockProperties().get());
    public static final DeferredBlock<StructureBlock> AGITATOR_DRIVE = BLOCKS.registerBlock("agitator_drive", StructureBlock::new, () -> metalBlockProperties().get());
    public static final DeferredBlock<StructureBlock> EXCHANGER_SHELL = BLOCKS.registerBlock("exchanger_shell", StructureBlock::new, () -> metalBlockProperties().get());
    public static final DeferredBlock<StructureBlock> COMPRESSOR_CASING = BLOCKS.registerBlock("compressor_casing", StructureBlock::new, () -> metalBlockProperties().get());
    public static final DeferredBlock<StructureBlock> COUPLING_GUARD = BLOCKS.registerBlock("coupling_guard", StructureBlock::new, () -> metalBlockProperties().get());
    public static final DeferredBlock<StructureBlock> FURNACE_WALL = BLOCKS.registerBlock("furnace_wall", StructureBlock::new, () -> metalBlockProperties().get());
    public static final DeferredBlock<StructureBlock> RADIANT_COIL = BLOCKS.registerBlock("radiant_coil", StructureBlock::new, () -> metalBlockProperties().get());
    public static final DeferredBlock<StructureBlock> BURNER_BLOCK = BLOCKS.registerBlock("burner_block", StructureBlock::new, () -> metalBlockProperties().get());
    public static final DeferredBlock<StructureBlock> FURNACE_PEEPHOLE = BLOCKS.registerBlock("furnace_peephole", StructureBlock::new, () -> metalBlockProperties().get());
    public static final DeferredBlock<StructureBlock> CONVECTION_BANK = BLOCKS.registerBlock("convection_bank", StructureBlock::new, () -> metalBlockProperties().get());
    public static final DeferredBlock<StructureBlock> STACK_SEGMENT = BLOCKS.registerBlock("stack_segment", StructureBlock::new, () -> metalBlockProperties().get());
    public static final DeferredBlock<StructureBlock> TANK_WALL = BLOCKS.registerBlock("tank_wall", StructureBlock::new, () -> metalBlockProperties().get());
    public static final DeferredBlock<StructureBlock> TANK_ROOF = BLOCKS.registerBlock("tank_roof", StructureBlock::new, () -> metalBlockProperties().get());
    public static final DeferredBlock<StructureBlock> SPIRAL_STAIR = BLOCKS.registerBlock("spiral_stair", p -> new StructureBlock(p, Block.box(0, 0, 0, 16, 14, 16)), () -> metalBlockProperties().get().noOcclusion());
    public static final DeferredBlock<StructureBlock> SILO_HOPPER = BLOCKS.registerBlock("silo_hopper", StructureBlock::new, () -> metalBlockProperties().get().noOcclusion());
    public static final DeferredBlock<StructureBlock> BUCKET_ELEVATOR = BLOCKS.registerBlock("bucket_elevator", StructureBlock::new, () -> metalBlockProperties().get());
    public static final DeferredBlock<StructureBlock> BUND_WALL = BLOCKS.registerBlock("bund_wall", StructureBlock::new, () -> metalBlockProperties().get());
    public static final DeferredBlock<StructureBlock> STEEL_COLUMN = BLOCKS.registerBlock("steel_column", StructureBlock::new, () -> metalBlockProperties().get());
    public static final DeferredBlock<StructureBlock> CROSS_BRACING = BLOCKS.registerBlock("cross_bracing", StructureBlock::new, () -> metalBlockProperties().get().noOcclusion());
    public static final DeferredBlock<StructureBlock> PIPE_RACK = BLOCKS.registerBlock("pipe_rack", StructureBlock::new, () -> metalBlockProperties().get().noOcclusion());
    public static final DeferredBlock<StructureBlock> INSULATED_PIPE = BLOCKS.registerBlock("insulated_pipe", StructureBlock::new, () -> metalBlockProperties().get());
    public static final DeferredBlock<StructureBlock> VALVE_STATION = BLOCKS.registerBlock("valve_station", StructureBlock::new, () -> metalBlockProperties().get());
    public static final DeferredBlock<StructureBlock> HAZARD_PLATE = BLOCKS.registerBlock("hazard_plate", StructureBlock::new, () -> metalBlockProperties().get());
    public static final DeferredBlock<StructureBlock> LOUVER_VENT = BLOCKS.registerBlock("louver_vent", StructureBlock::new, () -> metalBlockProperties().get());
    public static final DeferredBlock<StructureBlock> FILM_DIE_BLOCK = BLOCKS.registerBlock("film_die_block", StructureBlock::new, () -> metalBlockProperties().get());
    public static final DeferredBlock<StructureBlock> BUBBLE_CAGE = BLOCKS.registerBlock("bubble_cage", StructureBlock::new, () -> metalBlockProperties().get().noOcclusion());
    public static final DeferredBlock<StructureBlock> NIP_ROLL = BLOCKS.registerBlock("nip_roll", StructureBlock::new, () -> metalBlockProperties().get());
    public static final DeferredBlock<StructureBlock> COLLAPSING_FRAME = BLOCKS.registerBlock("collapsing_frame", StructureBlock::new, () -> metalBlockProperties().get().noOcclusion());
    public static final DeferredBlock<StructureBlock> BARREL_HEATER = BLOCKS.registerBlock("barrel_heater", StructureBlock::new, () -> metalBlockProperties().get());
    public static final DeferredBlock<StructureBlock> COOLING_TROUGH = BLOCKS.registerBlock("cooling_trough", StructureBlock::new, () -> metalBlockProperties().get());
    public static final DeferredBlock<StructureBlock> HAUL_OFF = BLOCKS.registerBlock("haul_off", StructureBlock::new, () -> metalBlockProperties().get());
    public static final DeferredBlock<StructureBlock> PLATEN = BLOCKS.registerBlock("platen", StructureBlock::new, () -> metalBlockProperties().get());
    public static final DeferredBlock<StructureBlock> TIE_BAR = BLOCKS.registerBlock("tie_bar", StructureBlock::new, () -> metalBlockProperties().get());
    public static final DeferredBlock<StructureBlock> HOPPER_DRYER = BLOCKS.registerBlock("hopper_dryer", StructureBlock::new, () -> metalBlockProperties().get());
    public static final DeferredBlock<StructureBlock> ARCHED_WINDOW = BLOCKS.registerBlock("arched_window", StructureBlock::new, () -> metalBlockProperties().get());
    public static final DeferredBlock<StructureBlock> CORNICE = BLOCKS.registerBlock("cornice", StructureBlock::new, () -> metalBlockProperties().get());
    public static final DeferredBlock<StructureBlock> COPPER_ROOF = BLOCKS.registerBlock("copper_roof", StructureBlock::new, () -> metalBlockProperties().get());
    public static final DeferredBlock<StructureBlock> CLOCK_FACE = BLOCKS.registerBlock("clock_face", StructureBlock::new, () -> metalBlockProperties().get());
    public static final DeferredBlock<StructureBlock> FLOODLIGHT = BLOCKS.registerBlock("floodlight", StructureBlock::new, () -> metalBlockProperties().get().lightLevel(state -> 15));
    public static final DeferredBlock<StructureBlock> AVIATION_LIGHT = BLOCKS.registerBlock("aviation_light", p -> new StructureBlock(p, Block.box(4, 0, 4, 12, 11, 12)), () -> metalBlockProperties().get().noOcclusion().lightLevel(state -> 12));
    public static final DeferredBlock<PlantControllerBlock> PLANT_CONTROLLER = BLOCKS.registerBlock("plant_controller",
        PlantControllerBlock::new, machineProperties());
    public static final DeferredBlock<PlantControllerBlock> TWIN_SCREW_EXTRUDER = BLOCKS.registerBlock("twin_screw_extruder", PlantControllerBlock::new, machineProperties());
    public static final DeferredBlock<PlantControllerBlock> BIO_ETHYLENE_PLANT = BLOCKS.registerBlock("bio_ethylene_plant", PlantControllerBlock::new, machineProperties());
    public static final DeferredBlock<PlantControllerBlock> CARBIDE_FURNACE_PLANT = BLOCKS.registerBlock("carbide_furnace_plant", PlantControllerBlock::new, machineProperties());
    public static final DeferredBlock<PlantControllerBlock> COKE_OVEN_BATTERY = BLOCKS.registerBlock("coke_oven_battery", PlantControllerBlock::new, machineProperties());
    public static final DeferredBlock<PlantControllerBlock> WASTE_HEAT_POWER_PLANT = BLOCKS.registerBlock("waste_heat_power_plant", PlantControllerBlock::new, machineProperties());
    public static final DeferredBlock<PlantControllerBlock> PUMPJACK = BLOCKS.registerBlock("pumpjack", PlantControllerBlock::new, machineProperties());
    public static final DeferredBlock<PlantControllerBlock> ATMOSPHERIC_DISTILLATION_TOWER = BLOCKS.registerBlock("atmospheric_distillation_tower", PlantControllerBlock::new, machineProperties());
    public static final DeferredBlock<PlantControllerBlock> ETHYLENE_CRACKER = BLOCKS.registerBlock("ethylene_cracker", PlantControllerBlock::new, machineProperties());
    public static final DeferredBlock<PlantControllerBlock> BLOWN_FILM_TOWER = BLOCKS.registerBlock("blown_film_tower", PlantControllerBlock::new, machineProperties());
    public static final DeferredBlock<PlantControllerBlock> EXTRUSION_LINE = BLOCKS.registerBlock("extrusion_line", PlantControllerBlock::new, machineProperties());
    public static final DeferredBlock<PlantControllerBlock> INJECTION_ISLAND = BLOCKS.registerBlock("injection_island", PlantControllerBlock::new, machineProperties());
    public static final DeferredBlock<PlantControllerBlock> POLYESTER_COMPLEX = BLOCKS.registerBlock("polyester_complex", PlantControllerBlock::new, machineProperties());
    public static final DeferredBlock<PlantControllerBlock> SSP_TOWER = BLOCKS.registerBlock("ssp_tower", PlantControllerBlock::new, machineProperties());
    public static final DeferredBlock<PlantControllerBlock> BIAXIAL_ORIENTATION_LINE = BLOCKS.registerBlock("biaxial_orientation_line", PlantControllerBlock::new, machineProperties());
    public static final DeferredBlock<PlantControllerBlock> SPINNING_TOWER = BLOCKS.registerBlock("spinning_tower", PlantControllerBlock::new, machineProperties());
    public static final DeferredBlock<PlantControllerBlock> COATING_LINE = BLOCKS.registerBlock("coating_line", PlantControllerBlock::new, machineProperties());
    public static final DeferredBlock<PlantControllerBlock> RECYCLING_CENTER = BLOCKS.registerBlock("recycling_center", PlantControllerBlock::new, machineProperties());
    public static final DeferredBlock<PlantControllerBlock> FISSION_POWER_PLANT = BLOCKS.registerBlock("fission_power_plant", PlantControllerBlock::new, machineProperties());
    public static final DeferredBlock<PlantControllerBlock> AURORA_TOWER = BLOCKS.registerBlock("aurora_tower", PlantControllerBlock::new, machineProperties());
    public static final DeferredBlock<PlantControllerBlock> CONTAINER_DOCK = BLOCKS.registerBlock("container_dock", PlantControllerBlock::new, machineProperties());
    public static final DeferredBlock<StructureBlock> GANTRY_RAIL = BLOCKS.registerBlock("gantry_rail", StructureBlock::new, metalBlockProperties());
    public static final DeferredBlock<StructureBlock> CONTAINER_WALL = BLOCKS.registerBlock("container_wall", StructureBlock::new, metalBlockProperties());
    public static final DeferredBlock<StructureBlock> ESTERIFIER_SHELL = BLOCKS.registerBlock("esterifier_shell", StructureBlock::new, metalBlockProperties());
    public static final DeferredBlock<ProcessPipeBlock> VACUUM_HEADER = BLOCKS.registerBlock("vacuum_header", ProcessPipeBlock::new,
        () -> metalBlockProperties().get().noOcclusion());
    public static final DeferredBlock<StructureBlock> SSP_HOPPER = BLOCKS.registerBlock("ssp_hopper", StructureBlock::new, metalBlockProperties());
    public static final DeferredBlock<PlantDrumBlock> STRETCH_ROLL = BLOCKS.registerBlock("stretch_roll", PlantDrumBlock::new,
        () -> metalBlockProperties().get().noOcclusion());
    public static final DeferredBlock<StructureBlock> TENTER_RAIL = BLOCKS.registerBlock("tenter_rail", StructureBlock::new, metalBlockProperties());
    public static final DeferredBlock<StructureBlock> TENTER_HOOD = BLOCKS.registerBlock("tenter_hood", StructureBlock::new, metalBlockProperties());
    public static final DeferredBlock<StructureBlock> SPIN_BEAM = BLOCKS.registerBlock("spin_beam", StructureBlock::new, metalBlockProperties());
    public static final DeferredBlock<StructureBlock> QUENCH_CABINET = BLOCKS.registerBlock("quench_cabinet", StructureBlock::new, metalBlockProperties());
    public static final DeferredBlock<StructureBlock> PAINT_BOOTH_WALL = BLOCKS.registerBlock("paint_booth_wall", StructureBlock::new, metalBlockProperties());
    public static final DeferredBlock<StructureBlock> OVERHEAD_CONVEYOR = BLOCKS.registerBlock("overhead_conveyor", StructureBlock::new, metalBlockProperties());
    public static final DeferredBlock<StructureBlock> SORTING_BELT = BLOCKS.registerBlock("sorting_belt", StructureBlock::new, metalBlockProperties());
    public static final DeferredBlock<StructureBlock> OPTICAL_SCANNER = BLOCKS.registerBlock("optical_scanner", StructureBlock::new, metalBlockProperties());
    public static final DeferredBlock<StructureBlock> SHREDDER_HOUSING = BLOCKS.registerBlock("shredder_housing", StructureBlock::new, metalBlockProperties());
    public static final DeferredBlock<StructureBlock> PRESSURE_VESSEL_WALL = BLOCKS.registerBlock("pressure_vessel_wall", StructureBlock::new, metalBlockProperties());
    public static final DeferredBlock<StructureBlock> CONTROL_ROD_DRIVE = BLOCKS.registerBlock("control_rod_drive", StructureBlock::new, metalBlockProperties());
    public static final DeferredBlock<ConnectedStructureBlock> COOLING_TOWER_SHELL = BLOCKS.registerBlock("cooling_tower_shell",
        p -> new ConnectedStructureBlock(p, s -> s.is(ModBlocks.COOLING_TOWER_SHELL.get())), metalBlockProperties());
    public static final DeferredBlock<ConnectedStructureBlock> CONTAINMENT_CONCRETE = BLOCKS.registerBlock("containment_concrete",
        p -> new ConnectedStructureBlock(p, s -> s.is(ModBlocks.CONTAINMENT_CONCRETE.get())), metalBlockProperties());
    public static final DeferredBlock<ConnectedStructureBlock> STATION_CONCRETE = BLOCKS.registerBlock("station_concrete",
        p -> new ConnectedStructureBlock(p, s -> s.is(ModBlocks.STATION_CONCRETE.get())), metalBlockProperties());
    public static final DeferredBlock<ConnectedStructureBlock> TURBINE_CLADDING = BLOCKS.registerBlock("turbine_cladding",
        p -> new ConnectedStructureBlock(p, s -> s.is(ModBlocks.TURBINE_CLADDING.get())), metalBlockProperties());
    public static final DeferredBlock<ConnectedStructureBlock> FASCIA_PANEL = BLOCKS.registerBlock("fascia_panel",
        p -> new ConnectedStructureBlock(p, s -> s.is(ModBlocks.FASCIA_PANEL.get())), metalBlockProperties());
    public static final DeferredBlock<ConnectedStructureBlock> CURTAIN_GLAZING = BLOCKS.registerBlock("curtain_glazing",
        p -> new ConnectedStructureBlock(p, s -> s.is(ModBlocks.CURTAIN_GLAZING.get())), metalBlockProperties());
    public static final DeferredBlock<ConnectedStructureBlock> SEAM_ROOF = BLOCKS.registerBlock("seam_roof",
        p -> new ConnectedStructureBlock(p, s -> s.is(ModBlocks.SEAM_ROOF.get())), metalBlockProperties());
    public static final DeferredBlock<ConnectedStructureBlock> STATION_ROAD = BLOCKS.registerBlock("station_road",
        p -> new ConnectedStructureBlock(p, s -> s.is(ModBlocks.STATION_ROAD.get())), metalBlockProperties());
    public static final DeferredBlock<ConnectedStructureBlock> STATION_PAVING = BLOCKS.registerBlock("station_paving",
        p -> new ConnectedStructureBlock(p, s -> s.is(ModBlocks.STATION_PAVING.get())), metalBlockProperties());
    public static final DeferredBlock<ConnectedStructureBlock> LANDSCAPE_TURF = BLOCKS.registerBlock("landscape_turf",
        p -> new ConnectedStructureBlock(p, s -> s.is(ModBlocks.LANDSCAPE_TURF.get())), metalBlockProperties());
    public static final DeferredBlock<ConnectedStructureBlock> HEDGE = BLOCKS.registerBlock("hedge",
        p -> new ConnectedStructureBlock(p, s -> s.is(ModBlocks.HEDGE.get())), metalBlockProperties());
    public static final DeferredBlock<ConnectedStructureBlock> VENT_STACK_SEGMENT = BLOCKS.registerBlock("vent_stack_segment",
        p -> new ConnectedStructureBlock(p, s -> s.is(ModBlocks.VENT_STACK_SEGMENT.get())), metalBlockProperties());
    public static final DeferredBlock<ConnectedStructureBlock> POWER_TRANSFORMER = BLOCKS.registerBlock("power_transformer",
        p -> new ConnectedStructureBlock(p, s -> s.is(ModBlocks.POWER_TRANSFORMER.get())), metalBlockProperties());
    public static final DeferredBlock<StructureBlock> IONIZATION_COIL = BLOCKS.registerBlock("ionization_coil", StructureBlock::new, metalBlockProperties());
    public static final DeferredBlock<StructureBlock> PORCELAIN_INSULATOR_STACK = BLOCKS.registerBlock("porcelain_insulator_stack",
        p -> new StructureBlock(p, Block.box(2, 0, 2, 14, 16, 14)), () -> metalBlockProperties().get().noOcclusion());
    public static final DeferredBlock<Block> VITRIFIED_WASTE = BLOCKS.registerBlock("vitrified_waste", Block::new, metalBlockProperties());
    public static final DeferredBlock<MachineBlock> SORTING_STATION = BLOCKS.registerBlock("sorting_station",
        p -> new MachineBlock(p, blockentity.SortingStationBlockEntity::new, ModBlockEntities.SORTING_STATION), machineProperties());
    public static final DeferredBlock<Block> WPC_FLOOR = BLOCKS.registerBlock("wpc_floor", Block::new, metalBlockProperties());
    public static final DeferredBlock<Block> WPC_RAILING = BLOCKS.registerBlock("wpc_railing", net.minecraft.world.level.block.FenceBlock::new,
        () -> metalBlockProperties().get().noOcclusion());
    public static final DeferredBlock<Block> TRASH_BIN = BLOCKS.registerBlock("trash_bin", Block::new, metalBlockProperties());
    public static final DeferredBlock<Block> TRAFFIC_BARRIER = BLOCKS.registerBlock("traffic_barrier", Block::new, metalBlockProperties());
    public static final DeferredBlock<Block> FRP_GRATING = BLOCKS.registerBlock("frp_grating",
        p -> new StructureBlock(p, Block.box(0, 0, 0, 16, 2, 16)), () -> metalBlockProperties().get().noOcclusion());
    public static final DeferredBlock<Block> PLASTIC_FLOAT = BLOCKS.registerBlock("plastic_float", Block::new, metalBlockProperties());
    public static final DeferredBlock<StorageBlock> ROTOMOLDED_TANK = BLOCKS.registerBlock("rotomolded_tank",
        p -> new StorageBlock(p, true), metalBlockProperties());
    public static final DeferredBlock<StorageBlock> SEALED_STORAGE_TANK = BLOCKS.registerBlock("sealed_storage_tank",
        p -> new StorageBlock(p, true), metalBlockProperties());
    public static final DeferredBlock<Block> PMMA_SHEET = BLOCKS.registerBlock("pmma_sheet", Block::new,
        () -> BlockBehaviour.Properties.of().strength(0.6F).sound(SoundType.GLASS).noOcclusion());
    public static final DeferredBlock<Block> PC_BLAST_PANEL = BLOCKS.registerBlock("pc_blast_panel", Block::new,
        () -> BlockBehaviour.Properties.of().strength(4.0F, 1200.0F).sound(SoundType.GLASS).noOcclusion());
    public static final DeferredBlock<Block> NYLON_ROPE = BLOCKS.registerBlock("nylon_rope", Block::new,
        () -> BlockBehaviour.Properties.of().strength(0.3F).sound(SoundType.WOOL).noCollision().noOcclusion());
    public static final DeferredBlock<LightPipeBlock> LIGHT_PIPE = BLOCKS.registerBlock("light_pipe", LightPipeBlock::new,
        () -> BlockBehaviour.Properties.of().strength(0.8F).sound(SoundType.GLASS).noOcclusion());
    public static final DeferredBlock<PlantControllerBlock> SILO_TOWER = BLOCKS.registerBlock("silo_tower", PlantControllerBlock::new, machineProperties());
    public static final DeferredBlock<PlantControllerBlock> TANK_FARM = BLOCKS.registerBlock("tank_farm", PlantControllerBlock::new, machineProperties());
    public static final DeferredBlock<ClockTowerBlock> ASTRONOMICAL_CLOCK_TOWER =
        BLOCKS.registerBlock("astronomical_clock_tower", ClockTowerBlock::new, machineProperties());
    public static final DeferredBlock<MeCouplerBlock> ME_COUPLER = BLOCKS.registerBlock("me_coupler", MeCouplerBlock::new, machineProperties());
    public static final DeferredBlock<StructureBlock> CLOCK_MASONRY = BLOCKS.registerBlock("clock_masonry", StructureBlock::new, metalBlockProperties());
    public static final DeferredBlock<StructureBlock> CLOCK_BRASS = BLOCKS.registerBlock("clock_brass", StructureBlock::new, metalBlockProperties());
    public static final DeferredBlock<StructureBlock> CLOCK_GLASS = BLOCKS.registerBlock("clock_glass", StructureBlock::new,
        () -> machineProperties().get().sound(net.minecraft.world.level.block.SoundType.GLASS).lightLevel(state -> 8));
    public static final DeferredBlock<Block> GREENHOUSE_FILM = BLOCKS.registerBlock("greenhouse_film", Block::new,
        () -> net.minecraft.world.level.block.state.BlockBehaviour.Properties.of().strength(0.2F).sound(net.minecraft.world.level.block.SoundType.GLASS).noOcclusion());
    public static final DeferredBlock<PlantControllerBlock> POLYOLEFIN_COMPLEX = BLOCKS.registerBlock("polyolefin_complex", PlantControllerBlock::new, machineProperties());
    public static final DeferredBlock<PlantControllerBlock> CHLOR_ALKALI_VCM_COMPLEX = BLOCKS.registerBlock("chlor_alkali_vcm_complex", PlantControllerBlock::new, machineProperties());
    public static final DeferredBlock<StructureBlock> MAIN_FEED_SEGMENT = BLOCKS.registerBlock("main_feed_segment", StructureBlock::new, metalBlockProperties());
    public static final DeferredBlock<StructureBlock> MELTING_SEGMENT = BLOCKS.registerBlock("melting_segment", StructureBlock::new, metalBlockProperties());
    public static final DeferredBlock<StructureBlock> SIDE_FEED_SEGMENT = BLOCKS.registerBlock("side_feed_segment", StructureBlock::new, metalBlockProperties());
    public static final DeferredBlock<StructureBlock> MIXING_SEGMENT = BLOCKS.registerBlock("mixing_segment", StructureBlock::new, metalBlockProperties());
    public static final DeferredBlock<StructureBlock> VENTING_SEGMENT = BLOCKS.registerBlock("venting_segment", StructureBlock::new, metalBlockProperties());
    public static final DeferredBlock<StructureBlock> DIE_SEGMENT = BLOCKS.registerBlock("die_segment", StructureBlock::new, metalBlockProperties());
    public static final DeferredBlock<StructureBlock> VACUUM_SEGMENT = BLOCKS.registerBlock("vacuum_segment", StructureBlock::new, metalBlockProperties());
    public static final DeferredBlock<StructureBlock> FILTER_SEGMENT = BLOCKS.registerBlock("filter_segment", StructureBlock::new, metalBlockProperties());
    public static final DeferredBlock<PlantTankBlock> FLUID_INPUT_HATCH = BLOCKS.registerBlock("fluid_input_hatch", PlantTankBlock::new, machineProperties());
    public static final DeferredBlock<PlantTankBlock> FLUID_OUTPUT_HATCH = BLOCKS.registerBlock("fluid_output_hatch", PlantTankBlock::new, machineProperties());
    public static final DeferredBlock<PlantTankBlock> GAS_OUTPUT_HATCH = BLOCKS.registerBlock("gas_output_hatch", PlantTankBlock::new, machineProperties());
    public static final DeferredBlock<MachineBlock> GENERATION_HATCH = BLOCKS.registerBlock("generation_hatch", p -> new EnergyHatchBlock(p, blockentity.EnergyHatchBlockEntity::new, ModBlockEntities.ENERGY_HATCH), machineProperties());
    public static final DeferredBlock<HatchBlock> MAINTENANCE_HATCH = BLOCKS.registerBlock("maintenance_hatch", HatchBlock::new, machineProperties());
    public static final DeferredBlock<HatchBlock> ITEM_INPUT_HATCH = BLOCKS.registerBlock("item_input_hatch",
        HatchBlock::new, machineProperties());
    public static final DeferredBlock<HatchBlock> ITEM_OUTPUT_HATCH = BLOCKS.registerBlock("item_output_hatch",
        HatchBlock::new, machineProperties());
    public static final DeferredBlock<MachineBlock> ENERGY_HATCH = BLOCKS.registerBlock("energy_hatch",
        p -> new EnergyHatchBlock(p, blockentity.EnergyHatchBlockEntity::new, ModBlockEntities.ENERGY_HATCH), machineProperties());
    public static final DeferredBlock<MachineBlock> ENERGY_HATCH_HV = BLOCKS.registerBlock("energy_hatch_hv",
        p -> new EnergyHatchBlock(p, blockentity.EnergyHatchBlockEntity::new, ModBlockEntities.ENERGY_HATCH), machineProperties());
    public static final DeferredBlock<MachineBlock> ENERGY_HATCH_EV = BLOCKS.registerBlock("energy_hatch_ev",
        p -> new EnergyHatchBlock(p, blockentity.EnergyHatchBlockEntity::new, ModBlockEntities.ENERGY_HATCH), machineProperties());
    public static final DeferredBlock<MachineBlock> ENERGY_HATCH_IV = BLOCKS.registerBlock("energy_hatch_iv",
        p -> new EnergyHatchBlock(p, blockentity.EnergyHatchBlockEntity::new, ModBlockEntities.ENERGY_HATCH), machineProperties());
    public static final DeferredBlock<MachineBlock> GENERATION_HATCH_IV = BLOCKS.registerBlock("generation_hatch_iv",
        p -> new EnergyHatchBlock(p, blockentity.EnergyHatchBlockEntity::new, ModBlockEntities.ENERGY_HATCH), machineProperties());
    public static final DeferredBlock<MachineBlock> GENERATION_HATCH_ZPM = BLOCKS.registerBlock("generation_hatch_zpm",
        p -> new EnergyHatchBlock(p, blockentity.EnergyHatchBlockEntity::new, ModBlockEntities.ENERGY_HATCH), machineProperties());
    public static final DeferredBlock<MachineBlock> GENERATION_HATCH_UV = BLOCKS.registerBlock("generation_hatch_uv",
        p -> new EnergyHatchBlock(p, blockentity.EnergyHatchBlockEntity::new, ModBlockEntities.ENERGY_HATCH), machineProperties());
    public static final DeferredBlock<PlantControllerBlock> MILL_CONTROLLER = BLOCKS.registerBlock("mill_controller",
        PlantControllerBlock::new, machineProperties());
    public static final DeferredBlock<ProcessDesignTableBlock> PROCESS_DESIGN_TABLE = BLOCKS.registerBlock("process_design_table", ProcessDesignTableBlock::new, machineProperties());
    public static final DeferredBlock<RepairBenchBlock> REPAIR_BENCH = BLOCKS.registerBlock("repair_bench",
        RepairBenchBlock::new, machineProperties());
    public static final DeferredBlock<MachineBlock> LAMP = BLOCKS.registerBlock("lamp",
        p -> new MachineBlock(p, blockentity.LampBlockEntity::new, ModBlockEntities.LAMP),
        () -> machineProperties().get().destroyTime(0.5f).lightLevel(state -> state.getValue(MachineBlock.RUNNING) ? 15 : 0));
    public static final DeferredBlock<MachineBlock> CONVERTER = BLOCKS.registerBlock("converter",
        p -> new MachineBlock(p, blockentity.ConverterBlockEntity::new, ModBlockEntities.CONVERTER), machineProperties());
    public static final DeferredBlock<BuilderBlock> BUILDER = BLOCKS.registerBlock("builder",
        BuilderBlock::new, machineProperties());
    public static final DeferredBlock<BuilderBlock> BUILDER_II = BLOCKS.registerBlock("builder_ii",
        BuilderBlock::new, machineProperties());
    public static final DeferredBlock<MachineBlock> BATBOX = BLOCKS.registerBlock("batbox",
        p -> new MachineBlock(p, BatboxBlockEntity::new, ModBlockEntities.BATBOX), machineProperties());
    public static final DeferredBlock<MachineBlock> CESU = BLOCKS.registerBlock("cesu",
        p -> new MachineBlock(p, CesuBlockEntity::new, ModBlockEntities.CESU), machineProperties());
    public static final DeferredBlock<MachineBlock> MFE = BLOCKS.registerBlock("mfe",
        p -> new MachineBlock(p, MfeBlockEntity::new, ModBlockEntities.MFE), machineProperties());
    public static final DeferredBlock<MachineBlock> MFSU = BLOCKS.registerBlock("mfsu",
        p -> new MachineBlock(p, MfsuBlockEntity::new, ModBlockEntities.MFSU), machineProperties());
    public static final DeferredBlock<PumpBlock> PUMP = BLOCKS.registerBlock("pump",
        p -> new PumpBlock(p), machineProperties());
    public static final DeferredBlock<OreWasherBlock> ORE_WASHER = BLOCKS.registerBlock("ore_washer",
        p -> new OreWasherBlock(p), machineProperties());
    public static final DeferredBlock<MachineBlock> ELECTROLYZER = BLOCKS.registerBlock("electrolyzer",
        p -> new MachineBlock(p, ElectrolyzerBlockEntity::new, ModBlockEntities.ELECTROLYZER), machineProperties());
    public static final DeferredBlock<MachineBlock> EXTRACTOR = BLOCKS.registerBlock("extractor",
        p -> new MachineBlock(p, ExtractorBlockEntity::new, ModBlockEntities.EXTRACTOR), machineProperties());
    public static final DeferredBlock<MachineBlock> PLANTER = BLOCKS.registerBlock("planter",
        p -> new MachineBlock(p, PlanterBlockEntity::new, ModBlockEntities.PLANTER), machineProperties());

    // 公用工程 (Utility plants)
    public static final DeferredBlock<UtilityPlantBlock> BOILER = BLOCKS.registerBlock("boiler",
        p -> new UtilityPlantBlock(p, machine.utility.UtilityPlantBlockEntity.Kind.BOILER), machineProperties());
    public static final DeferredBlock<UtilityPlantBlock> AIR_COMPRESSOR = BLOCKS.registerBlock("air_compressor",
        p -> new UtilityPlantBlock(p, machine.utility.UtilityPlantBlockEntity.Kind.AIR_COMPRESSOR), machineProperties());
    public static final DeferredBlock<UtilityPlantBlock> COOLING_TOWER = BLOCKS.registerBlock("cooling_tower",
        p -> new UtilityPlantBlock(p, machine.utility.UtilityPlantBlockEntity.Kind.COOLING_TOWER), machineProperties());
    public static final DeferredBlock<CreativeUtilitySourceBlock> CREATIVE_UTILITY_SOURCE = BLOCKS.registerBlock("creative_utility_source",
        CreativeUtilitySourceBlock::new, machineProperties());
    // 公用工程管道：只负责把机器连到供方，自身不存流体
    public static final DeferredBlock<UtilityPipeBlock> STEAM_PIPE = BLOCKS.registerBlock("steam_pipe",
        p -> new UtilityPipeBlock(machine.utility.Utility.STEAM, p), pipeProperties());
    public static final DeferredBlock<UtilityPipeBlock> COOLING_WATER_PIPE = BLOCKS.registerBlock("cooling_water_pipe",
        p -> new UtilityPipeBlock(machine.utility.Utility.COOLING_WATER, p), pipeProperties());
    public static final DeferredBlock<UtilityPipeBlock> AIR_PIPE = BLOCKS.registerBlock("air_pipe",
        p -> new UtilityPipeBlock(machine.utility.Utility.AIR, p), pipeProperties());

    private static Supplier<BlockBehaviour.Properties> pipeProperties() {
        return () -> BlockBehaviour.Properties.of()
            .destroyTime(0.5f)
            .explosionResistance(1.0f)
            .sound(SoundType.METAL)
            .requiresCorrectToolForDrops()
            .noOcclusion();
    }

    /** Whether the state is one of the utility pipes; the utility network walks through them. */
    public static boolean isUtilityPipe(net.minecraft.world.level.block.state.BlockState state) {
        return state.getBlock() instanceof UtilityPipeBlock || state.getBlock() instanceof FluidPipeBlock;
    }

    // 冷却液流体方块
    public static final DeferredBlock<net.minecraft.world.level.block.LiquidBlock> COOLANT_BLOCK =
        BLOCKS.registerBlock("coolant",
            p -> new net.minecraft.world.level.block.LiquidBlock(init.ModFluids.COOLANT.get(), p) {},
            () -> BlockBehaviour.Properties.of()
                .mapColor(net.minecraft.world.level.material.MapColor.COLOR_LIGHT_BLUE)
                .replaceable()
                .noCollision()
                .strength(100.0F)
                .pushReaction(net.minecraft.world.level.material.PushReaction.DESTROY)
                .noLootTable()
                .liquid()
                .sound(SoundType.EMPTY));
    // 太阳能发电机 (Solar Generators) - 保留到奇异
    public static final DeferredBlock<MachineBlock> SOLAR_GENERATOR = BLOCKS.registerBlock("solar_generator",
        p -> new MachineBlock(p, SolarGeneratorBlockEntity::new, ModBlockEntities.SOLAR_GENERATOR), machineProperties());
    public static final DeferredBlock<MachineBlock> ADVANCED_SOLAR_GENERATOR = BLOCKS.registerBlock("advanced_solar_generator",
        p -> new MachineBlock(p, AdvancedSolarGeneratorBlockEntity::new, ModBlockEntities.ADVANCED_SOLAR_GENERATOR), machineProperties());
    public static final DeferredBlock<MachineBlock> HYBRID_SOLAR_GENERATOR = BLOCKS.registerBlock("hybrid_solar_generator",
        p -> new MachineBlock(p, HybridSolarGeneratorBlockEntity::new, ModBlockEntities.HYBRID_SOLAR_GENERATOR), machineProperties());
    public static final DeferredBlock<MachineBlock> PERFECT_HYBRID_SOLAR_GENERATOR = BLOCKS.registerBlock("perfect_hybrid_solar_generator",
        p -> new MachineBlock(p, PerfectHybridSolarGeneratorBlockEntity::new, ModBlockEntities.PERFECT_HYBRID_SOLAR_GENERATOR), machineProperties());
    public static final DeferredBlock<MachineBlock> QUANTUM_SOLAR_GENERATOR = BLOCKS.registerBlock("quantum_solar_generator",
        p -> new MachineBlock(p, QuantumSolarGeneratorBlockEntity::new, ModBlockEntities.QUANTUM_SOLAR_GENERATOR), machineProperties());
    public static final DeferredBlock<MachineBlock> SINGULARY_SOLAR_GENERATOR = BLOCKS.registerBlock("singulary_solar_generator",
        p -> new MachineBlock(p, SingularySolarGeneratorBlockEntity::new, ModBlockEntities.SINGULARY_SOLAR_GENERATOR), machineProperties());

    // 铜导线 (Copper Cable) - LV等级, 32 EU/t, 细线缆
    public static final DeferredBlock<CableBlock> COPPER_CABLE = BLOCKS.registerBlock("copper_cable",
        p -> new CableBlock(p, EUVoltage.LV, 0.25F, ModBlockEntities.COPPER_CABLE), cableProperties());

    // 锡导线 (Tin Cable) - ULV等级, 8 EU/t, 细线缆
    public static final DeferredBlock<CableBlock> TIN_CABLE = BLOCKS.registerBlock("tin_cable",
        p -> new CableBlock(p, EUVoltage.ULV, 0.25F, ModBlockEntities.TIN_CABLE), cableProperties());

    // 金导线 (Gold Cable) - MV等级, 128 EU/t, 细线缆
    public static final DeferredBlock<CableBlock> GOLD_CABLE = BLOCKS.registerBlock("gold_cable",
        p -> new CableBlock(p, EUVoltage.MV, 0.25F, ModBlockEntities.GOLD_CABLE), cableProperties());

    // 铁导线 (Iron Cable) - HV等级, 512 EU/t, 粗线缆
    public static final DeferredBlock<CableBlock> IRON_CABLE = BLOCKS.registerBlock("iron_cable",
        p -> new CableBlock(p, EUVoltage.HV, 0.25F, ModBlockEntities.IRON_CABLE), cableProperties());

    // 玻璃导线 (Glass Cable) - EV等级, 2048 EU/t, 细线缆
    public static final DeferredBlock<CableBlock> GLASS_CABLE = BLOCKS.registerBlock("glass_cable",
        p -> new CableBlock(p, EUVoltage.EV, 0.25F, ModBlockEntities.GLASS_CABLE), cableProperties());

    // 奇异导线 (Singular Cable) - LuV等级, 32768 EU/t, 细线缆
    public static final DeferredBlock<CableBlock> SINGULAR_CABLE = BLOCKS.registerBlock("singular_cable",
        p -> new CableBlock(p, EUVoltage.LuV, 0.25F, ModBlockEntities.SINGULAR_CABLE), cableProperties());

    // 绝缘导线 (Insulated Cables) - 可放置, 复用导线放置状态
    // 绝缘铜导线 - LV等级, 32 EU/t
    public static final DeferredBlock<CableBlock> INSULATED_COPPER_CABLE = BLOCKS.registerBlock("insulated_copper_cable",
        p -> new CableBlock(p, EUVoltage.LV, 0.25F, ModBlockEntities.INSULATED_COPPER_CABLE), cableProperties());
    // 绝缘锡导线 - ULV等级, 8 EU/t
    public static final DeferredBlock<CableBlock> INSULATED_TIN_CABLE = BLOCKS.registerBlock("insulated_tin_cable",
        p -> new CableBlock(p, EUVoltage.ULV, 0.25F, ModBlockEntities.INSULATED_TIN_CABLE), cableProperties());
    // 绝缘金导线 - MV等级, 128 EU/t
    public static final DeferredBlock<CableBlock> INSULATED_GOLD_CABLE = BLOCKS.registerBlock("insulated_gold_cable",
        p -> new CableBlock(p, EUVoltage.MV, 0.25F, ModBlockEntities.INSULATED_GOLD_CABLE), cableProperties());
    // 绝缘高压导线 - HV等级, 512 EU/t
    public static final DeferredBlock<CableBlock> INSULATED_HV_CABLE = BLOCKS.registerBlock("insulated_hv_cable",
        p -> new CableBlock(p, EUVoltage.HV, 0.25F, ModBlockEntities.INSULATED_HV_CABLE), cableProperties());
    public static final DeferredBlock<CableBlock> INSULATED_EV_CABLE = BLOCKS.registerBlock("insulated_ev_cable",
        p -> new CableBlock(p, EUVoltage.EV, 0.25F, ModBlockEntities.INSULATED_EV_CABLE), cableProperties());
    public static final DeferredBlock<CableBlock> INSULATED_IV_CABLE = BLOCKS.registerBlock("insulated_iv_cable",
        p -> new CableBlock(p, EUVoltage.IV, 0.25F, ModBlockEntities.INSULATED_IV_CABLE), cableProperties());
    public static final DeferredBlock<CableBlock> STATION_BUSBAR = BLOCKS.registerBlock("station_busbar",
        p -> new CableBlock(p, EUVoltage.UEV, 0.375F, ModBlockEntities.STATION_BUSBAR), cableProperties());

    // 橡胶树 (Rubber Tree)
    public static final DeferredBlock<RubberWood> RUBBER_WOOD = BLOCKS.registerBlock("rubber_wood",
        RubberWood::new, () -> RubberWood.defaultProps());
    public static final DeferredBlock<RubberLeaves> RUBBER_LEAVES = BLOCKS.registerBlock("rubber_leaves",
        RubberLeaves::new, () -> RubberLeaves.defaultProps());
    public static final DeferredBlock<RubberSapling> RUBBER_SAPLING = BLOCKS.registerBlock("rubber_sapling",
        RubberSapling::new, () -> RubberSapling.defaultProps());

    // 裂变反应堆 (Fission Reactor)
    public static final DeferredBlock<FissionControllerBlock> FISSION_CONTROLLER = BLOCKS.registerBlock("fission_controller",
        FissionControllerBlock::new, machineProperties());
    public static final DeferredBlock<ReactorCasingBlock> REACTOR_CASING = BLOCKS.registerBlock("reactor_casing",
        ReactorCasingBlock::new, metalBlockProperties());
    public static final DeferredBlock<ReactorControllerBlock> FISSION_CONTROLLER_FRONT = BLOCKS.registerBlock("fission_controller_front",
        ReactorControllerBlock::new, metalBlockProperties());
    public static final DeferredBlock<Block> REACTOR_CASING_BACK = BLOCKS.registerSimpleBlock("reactor_casing_back", metalBlockProperties());
    public static final DeferredBlock<Block> REACTOR_CASING_SIDE = BLOCKS.registerSimpleBlock("reactor_casing_side", metalBlockProperties());

}
