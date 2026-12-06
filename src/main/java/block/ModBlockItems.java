package block;
import ero.Ero;
import net.minecraft.ChatFormatting;
import net.minecraft.network.chat.Component;
import net.minecraft.world.item.BlockItem;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.Rarity;
import net.minecraft.world.item.TooltipFlag;
import net.minecraft.world.item.component.TooltipDisplay;
import net.minecraft.world.level.block.Block;
import net.neoforged.neoforge.registries.DeferredBlock;
import net.neoforged.neoforge.registries.DeferredItem;
import net.neoforged.neoforge.registries.DeferredRegister;
import java.util.function.Consumer;
import java.util.function.Supplier;
import java.util.function.UnaryOperator;
public class ModBlockItems {
    public static final DeferredRegister.Items BLOCK_ITEMS = DeferredRegister.createItems(Ero.MOD_ID);
    public static final DeferredItem<BlockItem> TIN_ORE = registerBlockItem(ModBlocks.TIN_ORE);
    public static final DeferredItem<BlockItem> ZINC_ORE = registerBlockItem(ModBlocks.ZINC_ORE);
    public static final DeferredItem<BlockItem> ALUMINIUM_ORE = registerBlockItem(ModBlocks.ALUMINIUM_ORE);
    public static final DeferredItem<BlockItem> COBALT_ORE = registerBlockItem(ModBlocks.COBALT_ORE);
    public static final DeferredItem<BlockItem> LEAD_ORE = registerBlockItem(ModBlocks.LEAD_ORE);
    public static final DeferredItem<BlockItem> NICKEL_ORE = registerBlockItem(ModBlocks.NICKEL_ORE);
    public static final DeferredItem<BlockItem> SILVER_ORE = registerBlockItem(ModBlocks.SILVER_ORE);
    public static final DeferredItem<BlockItem> URANIUM_ORE = registerBlockItem(ModBlocks.URANIUM_ORE);
    public static final DeferredItem<BlockItem> DEEP_TIN_ORE = registerBlockItem(ModBlocks.DEEP_TIN_ORE);
    public static final DeferredItem<BlockItem> DEEP_ZINC_ORE = registerBlockItem(ModBlocks.DEEP_ZINC_ORE);
    public static final DeferredItem<BlockItem> DEEP_ALUMINIUM_ORE = registerBlockItem(ModBlocks.DEEP_ALUMINIUM_ORE);
    public static final DeferredItem<BlockItem> DEEP_COBALT_ORE = registerBlockItem(ModBlocks.DEEP_COBALT_ORE);
    public static final DeferredItem<BlockItem> DEEP_NICKEL_ORE = registerBlockItem(ModBlocks.DEEP_NICKEL_ORE);
    public static final DeferredItem<BlockItem> DEEP_SILVER_ORE = registerBlockItem(ModBlocks.DEEP_SILVER_ORE);
    public static final DeferredItem<BlockItem> DEEP_URANIUM_ORE = registerBlockItem(ModBlocks.DEEP_URANIUM_ORE);
    public static final DeferredItem<BlockItem> TIN_BLOCK = registerBlockItem(ModBlocks.TIN_BLOCK);
    public static final DeferredItem<BlockItem> ZINC_BLOCK = registerBlockItem(ModBlocks.ZINC_BLOCK);
    public static final DeferredItem<BlockItem> ALUMINIUM_BLOCK = registerBlockItem(ModBlocks.ALUMINIUM_BLOCK);
    public static final DeferredItem<BlockItem> COBALT_BLOCK = registerBlockItem(ModBlocks.COBALT_BLOCK);
    public static final DeferredItem<BlockItem> LEAD_BLOCK = registerBlockItem(ModBlocks.LEAD_BLOCK);
    public static final DeferredItem<BlockItem> NICKEL_BLOCK = registerBlockItem(ModBlocks.NICKEL_BLOCK);
    public static final DeferredItem<BlockItem> SILVER_BLOCK = registerBlockItem(ModBlocks.SILVER_BLOCK);
    public static final DeferredItem<BlockItem> URANIUM_BLOCK = registerBlockItem(ModBlocks.URANIUM_BLOCK);
    public static final DeferredItem<BlockItem> BRONZE_BLOCK = registerBlockItem(ModBlocks.BRONZE_BLOCK);
    // 外壳 (Casings)
    public static final DeferredItem<BlockItem> MACHINE_CASING = registerBlockItem(ModBlocks.MACHINE_CASING);
    public static final DeferredItem<BlockItem> MACHINE_CASING_2 = registerBlockItem(ModBlocks.MACHINE_CASING_2);
    // 机器 (Machines)
    public static final DeferredItem<BlockItem> GENERATOR = registerBlockItem(ModBlocks.GENERATOR);
    public static final DeferredItem<BlockItem> MACERATOR = registerBlockItem(ModBlocks.MACERATOR);
    public static final DeferredItem<BlockItem> ELECTRIC_FURNACE = registerBlockItem(ModBlocks.ELECTRIC_FURNACE);
    public static final DeferredItem<BlockItem> COMPRESSOR = registerBlockItem(ModBlocks.COMPRESSOR);
    public static final DeferredItem<BlockItem> METAL_FORMER = registerBlockItem(ModBlocks.METAL_FORMER);
    public static final DeferredItem<BlockItem> GEOTHERMAL_GENERATOR = registerBlockItem(ModBlocks.GEOTHERMAL_GENERATOR);
    public static final DeferredItem<BlockItem> GAS_POWER_PLANT = registerBlockItem(ModBlocks.GAS_POWER_PLANT);
    public static final DeferredItem<BlockItem> INDUCTION_FURNACE = registerBlockItem(ModBlocks.INDUCTION_FURNACE);
    public static final DeferredItem<BlockItem> TRANSFORMER = registerBlockItem(ModBlocks.TRANSFORMER);
    public static final DeferredItem<BlockItem> EV_TRANSFORMER = registerBlockItem(ModBlocks.EV_TRANSFORMER);
    public static final DeferredItem<BlockItem> IV_TRANSFORMER = registerBlockItem(ModBlocks.IV_TRANSFORMER);
    public static final DeferredItem<BlockItem> CHUTE = registerBlockItem(ModBlocks.CHUTE);
    public static final DeferredItem<BlockItem> CONVEYOR = registerBlockItem(ModBlocks.CONVEYOR);
    public static final DeferredItem<BlockItem> FACTORY_HUB = registerBlockItem(ModBlocks.FACTORY_HUB);
    public static final DeferredItem<BlockItem> PNEUMATIC_PIPE = registerBlockItem(ModBlocks.PNEUMATIC_PIPE);
    public static final DeferredItem<BlockItem> LOGISTICS_PORT = registerBlockItem(ModBlocks.LOGISTICS_PORT);
    public static final DeferredItem<BlockItem> SILO = registerBlockItem(ModBlocks.SILO);
    public static final DeferredItem<BlockItem> FLUID_TANK = registerBlockItem(ModBlocks.FLUID_TANK);
    public static final DeferredItem<BlockItem> PLANT_CASING = registerBlockItem(ModBlocks.PLANT_CASING);
    public static final DeferredItem<BlockItem> PLANT_FRAME = registerBlockItem(ModBlocks.PLANT_FRAME);
    public static final DeferredItem<BlockItem> PLANT_DRUM = registerBlockItem(ModBlocks.PLANT_DRUM);
    public static final DeferredItem<BlockItem> CHECKER_PLATE = registerBlockItem(ModBlocks.CHECKER_PLATE);
    public static final DeferredItem<BlockItem> STEEL_GRATING = registerBlockItem(ModBlocks.STEEL_GRATING);
    public static final DeferredItem<BlockItem> STEEL_STAIRS = registerBlockItem(ModBlocks.STEEL_STAIRS);
    public static final DeferredItem<BlockItem> STEEL_HANDRAIL = registerBlockItem(ModBlocks.STEEL_HANDRAIL);
    public static final DeferredItem<BlockItem> STEEL_LADDER = registerBlockItem(ModBlocks.STEEL_LADDER);
    public static final DeferredItem<BlockItem> PROCESS_PIPE = registerBlockItem(ModBlocks.PROCESS_PIPE);
    public static final DeferredItem<BlockItem> FURNACE_SHELL = registerBlockItem(ModBlocks.FURNACE_SHELL);
    public static final DeferredItem<BlockItem> REFRACTORY_BRICKS = registerBlockItem(ModBlocks.REFRACTORY_BRICKS);
    public static final DeferredItem<BlockItem> GRAPHITE_ELECTRODE = registerBlockItem(ModBlocks.GRAPHITE_ELECTRODE);
    public static final DeferredItem<BlockItem> TANK_SHELL = registerBlockItem(ModBlocks.TANK_SHELL);
    public static final DeferredItem<BlockItem> COLUMN_SHELL = registerBlockItem(ModBlocks.COLUMN_SHELL);
    public static final DeferredItem<BlockItem> COLUMN_MANWAY = registerBlockItem(ModBlocks.COLUMN_MANWAY);
    public static final DeferredItem<BlockItem> COLUMN_HEAD = registerBlockItem(ModBlocks.COLUMN_HEAD);
    public static final DeferredItem<BlockItem> COLUMN_SKIRT = registerBlockItem(ModBlocks.COLUMN_SKIRT);
    public static final DeferredItem<BlockItem> REACTOR_JACKET = registerBlockItem(ModBlocks.REACTOR_JACKET);
    public static final DeferredItem<BlockItem> AGITATOR_DRIVE = registerBlockItem(ModBlocks.AGITATOR_DRIVE);
    public static final DeferredItem<BlockItem> EXCHANGER_SHELL = registerBlockItem(ModBlocks.EXCHANGER_SHELL);
    public static final DeferredItem<BlockItem> COMPRESSOR_CASING = registerBlockItem(ModBlocks.COMPRESSOR_CASING);
    public static final DeferredItem<BlockItem> COUPLING_GUARD = registerBlockItem(ModBlocks.COUPLING_GUARD);
    public static final DeferredItem<BlockItem> FURNACE_WALL = registerBlockItem(ModBlocks.FURNACE_WALL);
    public static final DeferredItem<BlockItem> RADIANT_COIL = registerBlockItem(ModBlocks.RADIANT_COIL);
    public static final DeferredItem<BlockItem> BURNER_BLOCK = registerBlockItem(ModBlocks.BURNER_BLOCK);
    public static final DeferredItem<BlockItem> FURNACE_PEEPHOLE = registerBlockItem(ModBlocks.FURNACE_PEEPHOLE);
    public static final DeferredItem<BlockItem> CONVECTION_BANK = registerBlockItem(ModBlocks.CONVECTION_BANK);
    public static final DeferredItem<BlockItem> STACK_SEGMENT = registerBlockItem(ModBlocks.STACK_SEGMENT);
    public static final DeferredItem<BlockItem> TANK_WALL = registerBlockItem(ModBlocks.TANK_WALL);
    public static final DeferredItem<BlockItem> TANK_ROOF = registerBlockItem(ModBlocks.TANK_ROOF);
    public static final DeferredItem<BlockItem> SPIRAL_STAIR = registerBlockItem(ModBlocks.SPIRAL_STAIR);
    public static final DeferredItem<BlockItem> SILO_HOPPER = registerBlockItem(ModBlocks.SILO_HOPPER);
    public static final DeferredItem<BlockItem> BUCKET_ELEVATOR = registerBlockItem(ModBlocks.BUCKET_ELEVATOR);
    public static final DeferredItem<BlockItem> BUND_WALL = registerBlockItem(ModBlocks.BUND_WALL);
    public static final DeferredItem<BlockItem> STEEL_COLUMN = registerBlockItem(ModBlocks.STEEL_COLUMN);
    public static final DeferredItem<BlockItem> CROSS_BRACING = registerBlockItem(ModBlocks.CROSS_BRACING);
    public static final DeferredItem<BlockItem> PIPE_RACK = registerBlockItem(ModBlocks.PIPE_RACK);
    public static final DeferredItem<BlockItem> INSULATED_PIPE = registerBlockItem(ModBlocks.INSULATED_PIPE);
    public static final DeferredItem<BlockItem> VALVE_STATION = registerBlockItem(ModBlocks.VALVE_STATION);
    public static final DeferredItem<BlockItem> HAZARD_PLATE = registerBlockItem(ModBlocks.HAZARD_PLATE);
    public static final DeferredItem<BlockItem> LOUVER_VENT = registerBlockItem(ModBlocks.LOUVER_VENT);
    public static final DeferredItem<BlockItem> FILM_DIE_BLOCK = registerBlockItem(ModBlocks.FILM_DIE_BLOCK);
    public static final DeferredItem<BlockItem> BUBBLE_CAGE = registerBlockItem(ModBlocks.BUBBLE_CAGE);
    public static final DeferredItem<BlockItem> NIP_ROLL = registerBlockItem(ModBlocks.NIP_ROLL);
    public static final DeferredItem<BlockItem> COLLAPSING_FRAME = registerBlockItem(ModBlocks.COLLAPSING_FRAME);
    public static final DeferredItem<BlockItem> BARREL_HEATER = registerBlockItem(ModBlocks.BARREL_HEATER);
    public static final DeferredItem<BlockItem> COOLING_TROUGH = registerBlockItem(ModBlocks.COOLING_TROUGH);
    public static final DeferredItem<BlockItem> HAUL_OFF = registerBlockItem(ModBlocks.HAUL_OFF);
    public static final DeferredItem<BlockItem> PLATEN = registerBlockItem(ModBlocks.PLATEN);
    public static final DeferredItem<BlockItem> TIE_BAR = registerBlockItem(ModBlocks.TIE_BAR);
    public static final DeferredItem<BlockItem> HOPPER_DRYER = registerBlockItem(ModBlocks.HOPPER_DRYER);
    public static final DeferredItem<BlockItem> ARCHED_WINDOW = registerBlockItem(ModBlocks.ARCHED_WINDOW);
    public static final DeferredItem<BlockItem> CORNICE = registerBlockItem(ModBlocks.CORNICE);
    public static final DeferredItem<BlockItem> COPPER_ROOF = registerBlockItem(ModBlocks.COPPER_ROOF);
    public static final DeferredItem<BlockItem> CLOCK_FACE = registerBlockItem(ModBlocks.CLOCK_FACE);
    public static final DeferredItem<BlockItem> FLOODLIGHT = registerBlockItem(ModBlocks.FLOODLIGHT);
    public static final DeferredItem<BlockItem> AVIATION_LIGHT = registerBlockItem(ModBlocks.AVIATION_LIGHT);
    public static final DeferredItem<BlockItem> PLANT_CONTROLLER = registerControllerItem("plant_controller", ModBlocks.PLANT_CONTROLLER);
    public static final DeferredItem<BlockItem> ITEM_INPUT_HATCH = registerBlockItem(ModBlocks.ITEM_INPUT_HATCH);
    public static final DeferredItem<BlockItem> ITEM_OUTPUT_HATCH = registerBlockItem(ModBlocks.ITEM_OUTPUT_HATCH);
    public static final DeferredItem<BlockItem> ENERGY_HATCH = registerBlockItem(ModBlocks.ENERGY_HATCH);
    public static final DeferredItem<BlockItem> ENERGY_HATCH_HV = registerBlockItem(ModBlocks.ENERGY_HATCH_HV);
    public static final DeferredItem<BlockItem> ENERGY_HATCH_EV = registerBlockItem(ModBlocks.ENERGY_HATCH_EV);
    public static final DeferredItem<BlockItem> ENERGY_HATCH_IV = registerBlockItem(ModBlocks.ENERGY_HATCH_IV);
    public static final DeferredItem<BlockItem> GENERATION_HATCH_IV = registerBlockItem(ModBlocks.GENERATION_HATCH_IV);
    public static final DeferredItem<BlockItem> GENERATION_HATCH_ZPM = registerBlockItem(ModBlocks.GENERATION_HATCH_ZPM);
    public static final DeferredItem<BlockItem> GENERATION_HATCH_UV = registerBlockItem(ModBlocks.GENERATION_HATCH_UV);
    public static final DeferredItem<BlockItem> MILL_CONTROLLER = registerControllerItem("mill_controller", ModBlocks.MILL_CONTROLLER);
    public static final DeferredItem<BlockItem> REPAIR_BENCH = registerBlockItem(ModBlocks.REPAIR_BENCH);
    public static final DeferredItem<BlockItem> PROCESS_DESIGN_TABLE = registerBlockItem(ModBlocks.PROCESS_DESIGN_TABLE);
    public static final DeferredItem<BlockItem> LAMP = registerBlockItem(ModBlocks.LAMP);
    public static final DeferredItem<BlockItem> CONVERTER = registerBlockItem(ModBlocks.CONVERTER);
    public static final DeferredItem<BlockItem> BUILDER = registerBlockItem(ModBlocks.BUILDER);
    public static final DeferredItem<BlockItem> BUILDER_II = registerBlockItem(ModBlocks.BUILDER_II);
    public static final DeferredItem<BlockItem> BATBOX = registerBlockItem(ModBlocks.BATBOX);
    public static final DeferredItem<BlockItem> CESU = registerBlockItem("cesu", ModBlocks.CESU, p -> p.rarity(Rarity.UNCOMMON));
    public static final DeferredItem<BlockItem> MFE = registerBlockItem("mfe", ModBlocks.MFE, p -> p.rarity(Rarity.UNCOMMON));
    public static final DeferredItem<BlockItem> MFSU = registerBlockItem("mfsu", ModBlocks.MFSU, p -> p.rarity(Rarity.RARE));
    public static final DeferredItem<BlockItem> PUMP = registerBlockItem(ModBlocks.PUMP);
    // 洗矿机 (Ore Washers)
    public static final DeferredItem<BlockItem> ORE_WASHER = registerBlockItem(ModBlocks.ORE_WASHER);
    // 电解机 (Electrolyzers)
    public static final DeferredItem<BlockItem> ELECTROLYZER = registerBlockItem(ModBlocks.ELECTROLYZER);
    // 提取机 (Extractors)
    public static final DeferredItem<BlockItem> EXTRACTOR = registerBlockItem(ModBlocks.EXTRACTOR);
    // 种植机 (Planters)
    public static final DeferredItem<BlockItem> PLANTER = registerBlockItem(ModBlocks.PLANTER);
    // 公用工程 (Utility plants)
    public static final DeferredItem<BlockItem> BOILER = registerBlockItem(ModBlocks.BOILER);
    public static final DeferredItem<BlockItem> TOY_BRICK = registerBlockItem(ModBlocks.TOY_BRICK);
    public static final DeferredItem<BlockItem> CRATE = registerBlockItem(ModBlocks.CRATE);
    public static final DeferredItem<item.PackingCrateItem> PACKING_CRATE = BLOCK_ITEMS.registerItem("packing_crate",
        props -> new item.PackingCrateItem(ModBlocks.PACKING_CRATE.get(), props.stacksTo(1).useBlockDescriptionPrefix()));
    public static final DeferredItem<BlockItem> ORDER_BOARD = registerBlockItem(ModBlocks.ORDER_BOARD);
    public static final DeferredItem<BlockItem> ROCK_SALT_ORE = registerBlockItem(ModBlocks.ROCK_SALT_ORE);
    public static final DeferredItem<BlockItem> LIMESTONE = registerBlockItem(ModBlocks.LIMESTONE);
    public static final DeferredItem<BlockItem> OIL_SHALE = registerBlockItem(ModBlocks.OIL_SHALE);
    public static final DeferredItem<BlockItem> AIR_COMPRESSOR = registerBlockItem(ModBlocks.AIR_COMPRESSOR);
    public static final DeferredItem<BlockItem> ASPHALT_ROAD = registerBlockItem(ModBlocks.ASPHALT_ROAD);
    public static final DeferredItem<BlockItem> PVC_FLOORING = registerBlockItem(ModBlocks.PVC_FLOORING);
    public static final DeferredItem<BlockItem> FOAM_INSULATION_BOARD = registerBlockItem(ModBlocks.FOAM_INSULATION_BOARD);
    public static final DeferredItem<BlockItem> CONVEYOR_II = registerBlockItem(ModBlocks.CONVEYOR_II);
    public static final DeferredItem<BlockItem> CONVEYOR_III = registerBlockItem(ModBlocks.CONVEYOR_III);
    public static final DeferredItem<BlockItem> LOGISTICS_PORT_II = registerBlockItem(ModBlocks.LOGISTICS_PORT_II);
    public static final DeferredItem<BlockItem> LOGISTICS_PORT_III = registerBlockItem(ModBlocks.LOGISTICS_PORT_III);
    public static final DeferredItem<BlockItem> LOGISTICS_PORT_IV = registerBlockItem(ModBlocks.LOGISTICS_PORT_IV);
    public static final DeferredItem<BlockItem> BULK_SILO = registerBlockItem(ModBlocks.BULK_SILO);
    public static final DeferredItem<BlockItem> GAS_TANK = registerBlockItem(ModBlocks.GAS_TANK);
    public static final DeferredItem<BlockItem> FLUID_PIPE = registerBlockItem(ModBlocks.FLUID_PIPE);
    public static final DeferredItem<BlockItem> BRONZE_FLUID_PIPE = registerBlockItem(ModBlocks.BRONZE_FLUID_PIPE);
    public static final DeferredItem<BlockItem> DRIP_PIPE = registerBlockItem(ModBlocks.DRIP_PIPE);
    public static final DeferredItem<BlockItem> MULCHED_FARMLAND = registerBlockItem(ModBlocks.MULCHED_FARMLAND);
    public static final DeferredItem<BlockItem> TWIN_SCREW_EXTRUDER = registerBlockItem(ModBlocks.TWIN_SCREW_EXTRUDER);
    public static final DeferredItem<BlockItem> BIO_ETHYLENE_PLANT = registerBlockItem(ModBlocks.BIO_ETHYLENE_PLANT);
    public static final DeferredItem<BlockItem> CARBIDE_FURNACE_PLANT = registerBlockItem(ModBlocks.CARBIDE_FURNACE_PLANT);
    public static final DeferredItem<BlockItem> COKE_OVEN_BATTERY = registerBlockItem(ModBlocks.COKE_OVEN_BATTERY);
    public static final DeferredItem<BlockItem> WASTE_HEAT_POWER_PLANT = registerBlockItem(ModBlocks.WASTE_HEAT_POWER_PLANT);
    public static final DeferredItem<BlockItem> PUMPJACK = registerBlockItem(ModBlocks.PUMPJACK);
    public static final DeferredItem<BlockItem> ATMOSPHERIC_DISTILLATION_TOWER = registerBlockItem(ModBlocks.ATMOSPHERIC_DISTILLATION_TOWER);
    public static final DeferredItem<BlockItem> ETHYLENE_CRACKER = registerBlockItem(ModBlocks.ETHYLENE_CRACKER);
    public static final DeferredItem<BlockItem> BLOWN_FILM_TOWER = registerBlockItem(ModBlocks.BLOWN_FILM_TOWER);
    public static final DeferredItem<BlockItem> EXTRUSION_LINE = registerBlockItem(ModBlocks.EXTRUSION_LINE);
    public static final DeferredItem<BlockItem> INJECTION_ISLAND = registerBlockItem(ModBlocks.INJECTION_ISLAND);
    public static final DeferredItem<BlockItem> POLYESTER_COMPLEX = registerBlockItem(ModBlocks.POLYESTER_COMPLEX);
    public static final DeferredItem<BlockItem> SSP_TOWER = registerBlockItem(ModBlocks.SSP_TOWER);
    public static final DeferredItem<BlockItem> BIAXIAL_ORIENTATION_LINE = registerBlockItem(ModBlocks.BIAXIAL_ORIENTATION_LINE);
    public static final DeferredItem<BlockItem> SPINNING_TOWER = registerBlockItem(ModBlocks.SPINNING_TOWER);
    public static final DeferredItem<BlockItem> COATING_LINE = registerBlockItem(ModBlocks.COATING_LINE);
    public static final DeferredItem<BlockItem> RECYCLING_CENTER = registerBlockItem(ModBlocks.RECYCLING_CENTER);
    public static final DeferredItem<BlockItem> FISSION_POWER_PLANT = registerBlockItem(ModBlocks.FISSION_POWER_PLANT);
    public static final DeferredItem<BlockItem> AURORA_TOWER = registerBlockItem(ModBlocks.AURORA_TOWER);
    public static final DeferredItem<BlockItem> CONTAINER_DOCK = registerBlockItem(ModBlocks.CONTAINER_DOCK);
    public static final DeferredItem<BlockItem> GANTRY_RAIL = registerBlockItem(ModBlocks.GANTRY_RAIL);
    public static final DeferredItem<BlockItem> ESTERIFIER_SHELL = registerBlockItem(ModBlocks.ESTERIFIER_SHELL);
    public static final DeferredItem<BlockItem> VACUUM_HEADER = registerBlockItem(ModBlocks.VACUUM_HEADER);
    public static final DeferredItem<BlockItem> SSP_HOPPER = registerBlockItem(ModBlocks.SSP_HOPPER);
    public static final DeferredItem<BlockItem> STRETCH_ROLL = registerBlockItem(ModBlocks.STRETCH_ROLL);
    public static final DeferredItem<BlockItem> TENTER_RAIL = registerBlockItem(ModBlocks.TENTER_RAIL);
    public static final DeferredItem<BlockItem> TENTER_HOOD = registerBlockItem(ModBlocks.TENTER_HOOD);
    public static final DeferredItem<BlockItem> SPIN_BEAM = registerBlockItem(ModBlocks.SPIN_BEAM);
    public static final DeferredItem<BlockItem> QUENCH_CABINET = registerBlockItem(ModBlocks.QUENCH_CABINET);
    public static final DeferredItem<BlockItem> PAINT_BOOTH_WALL = registerBlockItem(ModBlocks.PAINT_BOOTH_WALL);
    public static final DeferredItem<BlockItem> OVERHEAD_CONVEYOR = registerBlockItem(ModBlocks.OVERHEAD_CONVEYOR);
    public static final DeferredItem<BlockItem> SORTING_BELT = registerBlockItem(ModBlocks.SORTING_BELT);
    public static final DeferredItem<BlockItem> OPTICAL_SCANNER = registerBlockItem(ModBlocks.OPTICAL_SCANNER);
    public static final DeferredItem<BlockItem> SHREDDER_HOUSING = registerBlockItem(ModBlocks.SHREDDER_HOUSING);
    public static final DeferredItem<BlockItem> CONTAINER_WALL = registerBlockItem(ModBlocks.CONTAINER_WALL);
    public static final DeferredItem<BlockItem> PRESSURE_VESSEL_WALL = registerBlockItem(ModBlocks.PRESSURE_VESSEL_WALL);
    public static final DeferredItem<BlockItem> CONTROL_ROD_DRIVE = registerBlockItem(ModBlocks.CONTROL_ROD_DRIVE);
    public static final DeferredItem<BlockItem> COOLING_TOWER_SHELL = registerBlockItem(ModBlocks.COOLING_TOWER_SHELL);
    public static final DeferredItem<BlockItem> CONTAINMENT_CONCRETE = registerBlockItem(ModBlocks.CONTAINMENT_CONCRETE);
    public static final DeferredItem<BlockItem> STATION_CONCRETE = registerBlockItem(ModBlocks.STATION_CONCRETE);
    public static final DeferredItem<BlockItem> TURBINE_CLADDING = registerBlockItem(ModBlocks.TURBINE_CLADDING);
    public static final DeferredItem<BlockItem> FASCIA_PANEL = registerBlockItem(ModBlocks.FASCIA_PANEL);
    public static final DeferredItem<BlockItem> CURTAIN_GLAZING = registerBlockItem(ModBlocks.CURTAIN_GLAZING);
    public static final DeferredItem<BlockItem> SEAM_ROOF = registerBlockItem(ModBlocks.SEAM_ROOF);
    public static final DeferredItem<BlockItem> STATION_ROAD = registerBlockItem(ModBlocks.STATION_ROAD);
    public static final DeferredItem<BlockItem> STATION_PAVING = registerBlockItem(ModBlocks.STATION_PAVING);
    public static final DeferredItem<BlockItem> LANDSCAPE_TURF = registerBlockItem(ModBlocks.LANDSCAPE_TURF);
    public static final DeferredItem<BlockItem> HEDGE = registerBlockItem(ModBlocks.HEDGE);
    public static final DeferredItem<BlockItem> VENT_STACK_SEGMENT = registerBlockItem(ModBlocks.VENT_STACK_SEGMENT);
    public static final DeferredItem<BlockItem> POWER_TRANSFORMER = registerBlockItem(ModBlocks.POWER_TRANSFORMER);
    public static final DeferredItem<BlockItem> IONIZATION_COIL = registerBlockItem(ModBlocks.IONIZATION_COIL);
    public static final DeferredItem<BlockItem> PORCELAIN_INSULATOR_STACK = registerBlockItem(ModBlocks.PORCELAIN_INSULATOR_STACK);
    public static final DeferredItem<BlockItem> VITRIFIED_WASTE = registerBlockItem(ModBlocks.VITRIFIED_WASTE);
    public static final DeferredItem<BlockItem> SORTING_STATION = registerBlockItem(ModBlocks.SORTING_STATION);
    public static final DeferredItem<BlockItem> WPC_FLOOR = registerBlockItem(ModBlocks.WPC_FLOOR);
    public static final DeferredItem<BlockItem> WPC_RAILING = registerBlockItem(ModBlocks.WPC_RAILING);
    public static final DeferredItem<BlockItem> TRASH_BIN = registerBlockItem(ModBlocks.TRASH_BIN);
    public static final DeferredItem<BlockItem> TRAFFIC_BARRIER = registerBlockItem(ModBlocks.TRAFFIC_BARRIER);
    public static final DeferredItem<BlockItem> SEALED_STORAGE_TANK = registerBlockItem(ModBlocks.SEALED_STORAGE_TANK);
    public static final DeferredItem<BlockItem> FRP_GRATING = registerBlockItem(ModBlocks.FRP_GRATING);
    public static final DeferredItem<BlockItem> PLASTIC_FLOAT = BLOCK_ITEMS.registerItem("plastic_float",
        p -> new net.minecraft.world.item.PlaceOnWaterBlockItem(ModBlocks.PLASTIC_FLOAT.get(), p.useBlockDescriptionPrefix()));
    public static final DeferredItem<BlockItem> ROTOMOLDED_TANK = registerBlockItem(ModBlocks.ROTOMOLDED_TANK);
    public static final DeferredItem<BlockItem> PMMA_SHEET = registerBlockItem(ModBlocks.PMMA_SHEET);
    public static final DeferredItem<BlockItem> PC_BLAST_PANEL = registerBlockItem(ModBlocks.PC_BLAST_PANEL);
    public static final DeferredItem<BlockItem> NYLON_ROPE = registerBlockItem(ModBlocks.NYLON_ROPE);
    public static final DeferredItem<BlockItem> LIGHT_PIPE = registerBlockItem(ModBlocks.LIGHT_PIPE);
    public static final DeferredItem<BlockItem> SILO_TOWER = registerBlockItem(ModBlocks.SILO_TOWER);
    public static final DeferredItem<BlockItem> TANK_FARM = registerBlockItem(ModBlocks.TANK_FARM);
    public static final DeferredItem<BlockItem> ASTRONOMICAL_CLOCK_TOWER = registerBlockItem(ModBlocks.ASTRONOMICAL_CLOCK_TOWER);
    public static final DeferredItem<BlockItem> ME_COUPLER = registerBlockItem(ModBlocks.ME_COUPLER);
    public static final DeferredItem<BlockItem> CLOCK_MASONRY = registerBlockItem(ModBlocks.CLOCK_MASONRY);
    public static final DeferredItem<BlockItem> CLOCK_BRASS = registerBlockItem(ModBlocks.CLOCK_BRASS);
    public static final DeferredItem<BlockItem> CLOCK_GLASS = registerBlockItem(ModBlocks.CLOCK_GLASS);
    public static final DeferredItem<BlockItem> GREENHOUSE_FILM = registerBlockItem(ModBlocks.GREENHOUSE_FILM);
    public static final DeferredItem<BlockItem> POLYOLEFIN_COMPLEX = registerBlockItem(ModBlocks.POLYOLEFIN_COMPLEX);
    public static final DeferredItem<BlockItem> CHLOR_ALKALI_VCM_COMPLEX = registerBlockItem(ModBlocks.CHLOR_ALKALI_VCM_COMPLEX);
    public static final DeferredItem<BlockItem> MAIN_FEED_SEGMENT = registerBlockItem(ModBlocks.MAIN_FEED_SEGMENT);
    public static final DeferredItem<BlockItem> MELTING_SEGMENT = registerBlockItem(ModBlocks.MELTING_SEGMENT);
    public static final DeferredItem<BlockItem> SIDE_FEED_SEGMENT = registerBlockItem(ModBlocks.SIDE_FEED_SEGMENT);
    public static final DeferredItem<BlockItem> MIXING_SEGMENT = registerBlockItem(ModBlocks.MIXING_SEGMENT);
    public static final DeferredItem<BlockItem> VENTING_SEGMENT = registerBlockItem(ModBlocks.VENTING_SEGMENT);
    public static final DeferredItem<BlockItem> VACUUM_SEGMENT = registerBlockItem(ModBlocks.VACUUM_SEGMENT);
    public static final DeferredItem<BlockItem> FILTER_SEGMENT = registerBlockItem(ModBlocks.FILTER_SEGMENT);
    public static final DeferredItem<BlockItem> DIE_SEGMENT = registerBlockItem(ModBlocks.DIE_SEGMENT);
    public static final DeferredItem<BlockItem> FLUID_INPUT_HATCH = registerBlockItem(ModBlocks.FLUID_INPUT_HATCH);
    public static final DeferredItem<BlockItem> FLUID_OUTPUT_HATCH = registerBlockItem(ModBlocks.FLUID_OUTPUT_HATCH);
    public static final DeferredItem<BlockItem> GAS_OUTPUT_HATCH = registerBlockItem(ModBlocks.GAS_OUTPUT_HATCH);
    public static final DeferredItem<BlockItem> GENERATION_HATCH = registerBlockItem(ModBlocks.GENERATION_HATCH);
    public static final DeferredItem<BlockItem> MAINTENANCE_HATCH = registerBlockItem(ModBlocks.MAINTENANCE_HATCH);
    public static final DeferredItem<BlockItem> COOLING_TOWER = registerBlockItem(ModBlocks.COOLING_TOWER);
    public static final DeferredItem<BlockItem> CREATIVE_UTILITY_SOURCE = registerBlockItem(ModBlocks.CREATIVE_UTILITY_SOURCE);
    public static final DeferredItem<BlockItem> STEAM_PIPE = registerBlockItem(ModBlocks.STEAM_PIPE);
    public static final DeferredItem<BlockItem> COOLING_WATER_PIPE = registerBlockItem(ModBlocks.COOLING_WATER_PIPE);
    public static final DeferredItem<BlockItem> AIR_PIPE = registerBlockItem(ModBlocks.AIR_PIPE);
    // 工业工作台 (Industrial Workbench)
    public static final DeferredItem<BlockItem> INDUSTRIAL_WORKBENCH = registerBlockItem(ModBlocks.INDUSTRIAL_WORKBENCH);
    // 太阳能发电机 (Solar Generators) - 保留到奇异
    public static final DeferredItem<BlockItem> SOLAR_GENERATOR = registerBlockItem(ModBlocks.SOLAR_GENERATOR);
    public static final DeferredItem<BlockItem> ADVANCED_SOLAR_GENERATOR = registerBlockItem(ModBlocks.ADVANCED_SOLAR_GENERATOR);
    public static final DeferredItem<BlockItem> HYBRID_SOLAR_GENERATOR = registerBlockItem(ModBlocks.HYBRID_SOLAR_GENERATOR);
    public static final DeferredItem<BlockItem> PERFECT_HYBRID_SOLAR_GENERATOR = registerBlockItem("perfect_hybrid_solar_generator", ModBlocks.PERFECT_HYBRID_SOLAR_GENERATOR, p -> p.rarity(Rarity.UNCOMMON));
    public static final DeferredItem<BlockItem> QUANTUM_SOLAR_GENERATOR = registerBlockItem("quantum_solar_generator", ModBlocks.QUANTUM_SOLAR_GENERATOR, p -> p.rarity(Rarity.UNCOMMON));
    public static final DeferredItem<BlockItem> SINGULARY_SOLAR_GENERATOR = registerBlockItem("singulary_solar_generator", ModBlocks.SINGULARY_SOLAR_GENERATOR, p -> p.rarity(Rarity.UNCOMMON));

    // 铜导线 (Copper Cable)
    public static final DeferredItem<BlockItem> COPPER_CABLE = registerBlockItem(ModBlocks.COPPER_CABLE);
    // 锡导线 (Tin Cable)
    public static final DeferredItem<BlockItem> TIN_CABLE = registerBlockItem(ModBlocks.TIN_CABLE);
    // 金导线 (Gold Cable)
    public static final DeferredItem<BlockItem> GOLD_CABLE = registerBlockItem(ModBlocks.GOLD_CABLE);
    // 铁导线 (Iron Cable)
    public static final DeferredItem<BlockItem> IRON_CABLE = registerBlockItem(ModBlocks.IRON_CABLE);
    // 玻璃导线 (Glass Cable)
    public static final DeferredItem<BlockItem> GLASS_CABLE = registerBlockItem(ModBlocks.GLASS_CABLE);
    // 奇异导线 (Singular Cable)
    public static final DeferredItem<BlockItem> SINGULAR_CABLE = registerBlockItem(ModBlocks.SINGULAR_CABLE);

    // 绝缘导线 (Insulated Cables)
    public static final DeferredItem<BlockItem> INSULATED_COPPER_CABLE = registerBlockItem(ModBlocks.INSULATED_COPPER_CABLE);
    public static final DeferredItem<BlockItem> INSULATED_TIN_CABLE = registerBlockItem(ModBlocks.INSULATED_TIN_CABLE);
    public static final DeferredItem<BlockItem> INSULATED_GOLD_CABLE = registerBlockItem(ModBlocks.INSULATED_GOLD_CABLE);
    public static final DeferredItem<BlockItem> INSULATED_HV_CABLE = registerBlockItem(ModBlocks.INSULATED_HV_CABLE);
    public static final DeferredItem<BlockItem> INSULATED_EV_CABLE = registerBlockItem(ModBlocks.INSULATED_EV_CABLE);
    public static final DeferredItem<BlockItem> INSULATED_IV_CABLE = registerBlockItem(ModBlocks.INSULATED_IV_CABLE);
    public static final DeferredItem<BlockItem> STATION_BUSBAR = registerBlockItem(ModBlocks.STATION_BUSBAR);

    // 橡胶树 (Rubber Tree)
    public static final DeferredItem<BlockItem> RUBBER_WOOD = registerBlockItem(ModBlocks.RUBBER_WOOD);
    public static final DeferredItem<BlockItem> RUBBER_LEAVES = registerBlockItem(ModBlocks.RUBBER_LEAVES);
    public static final DeferredItem<BlockItem> RUBBER_SAPLING = registerBlockItem(ModBlocks.RUBBER_SAPLING);

    // 裂变反应堆 (Fission Reactor)
    public static final DeferredItem<BlockItem> FISSION_CONTROLLER = registerBlockItem(ModBlocks.FISSION_CONTROLLER);
    public static final DeferredItem<BlockItem> REACTOR_CASING = registerBlockItem(ModBlocks.REACTOR_CASING);
    public static final DeferredItem<BlockItem> FISSION_CONTROLLER_FRONT = registerBlockItem(ModBlocks.FISSION_CONTROLLER_FRONT);
    public static final DeferredItem<BlockItem> REACTOR_CASING_BACK = registerBlockItem(ModBlocks.REACTOR_CASING_BACK);
    public static final DeferredItem<BlockItem> REACTOR_CASING_SIDE = registerBlockItem(ModBlocks.REACTOR_CASING_SIDE);

    public static DeferredItem<BlockItem> registerBlockItem(DeferredBlock<? extends Block> block) {
        return BLOCK_ITEMS.registerSimpleBlockItem(block);
    }
    public static DeferredItem<BlockItem> registerBlockItem(String name, DeferredBlock<? extends Block> block) {
        return BLOCK_ITEMS.registerSimpleBlockItem(name, block);
    }
    public static DeferredItem<BlockItem> registerBlockItem(String name, DeferredBlock<? extends Block> block, UnaryOperator<Item.Properties> properties) {
        return BLOCK_ITEMS.registerSimpleBlockItem(name, block, properties);
    }
    public static <T extends BlockItem> DeferredItem<T> registerBlockItem(String name, Supplier<T> blockItemSupplier) {
        return BLOCK_ITEMS.register(name, blockItemSupplier);
    }
    private static DeferredItem<BlockItem> registerControllerItem(String name, DeferredBlock<? extends Block> block) {
        return BLOCK_ITEMS.registerItem(name, props -> new BlockItem(block.get(), props.useBlockDescriptionPrefix()) {
            @Override
            public void appendHoverText(ItemStack stack, TooltipContext context, TooltipDisplay display, Consumer<Component> builder, TooltipFlag flag) {
                builder.accept(Component.translatable("tooltip.iuce.plant_controller.1").withStyle(ChatFormatting.GRAY));
                builder.accept(Component.translatable("tooltip.iuce.plant_controller.2").withStyle(ChatFormatting.GRAY));
            }
        });
    }
}
