package init;

import ero.Ero;
import block.ModBlockItems;
import item.ModItems;
import net.minecraft.core.registries.Registries;
import net.minecraft.network.chat.Component;
import net.minecraft.world.item.CreativeModeTab;
import net.minecraft.world.item.Item;
import net.neoforged.neoforge.registries.DeferredHolder;
import net.neoforged.neoforge.registries.DeferredItem;
import net.neoforged.neoforge.registries.DeferredRegister;

import java.util.List;

public class ModCreativeModeTabs {

    public static final DeferredRegister<CreativeModeTab> TABS = DeferredRegister.create(Registries.CREATIVE_MODE_TAB, Ero.MOD_ID);

    private static final List<DeferredItem<? extends Item>> MACHINES = List.of(
        ModBlockItems.GENERATOR,
        ModBlockItems.MACERATOR,
        ModBlockItems.ELECTRIC_FURNACE,
        ModBlockItems.COMPRESSOR,
        ModBlockItems.METAL_FORMER,
        ModBlockItems.GEOTHERMAL_GENERATOR,
        ModBlockItems.GAS_POWER_PLANT,
        ModBlockItems.INDUCTION_FURNACE,
        ModBlockItems.TRANSFORMER,
        ModBlockItems.EV_TRANSFORMER,
        ModBlockItems.IV_TRANSFORMER,
        ModBlockItems.CHUTE,
        ModBlockItems.CONVEYOR,
        ModBlockItems.FACTORY_HUB,
        ModBlockItems.PNEUMATIC_PIPE,
        ModBlockItems.LOGISTICS_PORT,
        ModBlockItems.SILO,
        ModBlockItems.FLUID_TANK,
        ModBlockItems.PLANT_CASING,
        ModBlockItems.PLANT_FRAME,
        ModBlockItems.PLANT_DRUM,
        ModBlockItems.CHECKER_PLATE,
        ModBlockItems.STEEL_GRATING,
        ModBlockItems.STEEL_STAIRS,
        ModBlockItems.STEEL_HANDRAIL,
        ModBlockItems.STEEL_LADDER,
        ModBlockItems.PROCESS_PIPE,
        ModBlockItems.FURNACE_SHELL,
        ModBlockItems.REFRACTORY_BRICKS,
        ModBlockItems.GRAPHITE_ELECTRODE,
        ModBlockItems.TANK_SHELL,
        ModBlockItems.COLUMN_SHELL,
        ModBlockItems.COLUMN_MANWAY,
        ModBlockItems.COLUMN_HEAD,
        ModBlockItems.COLUMN_SKIRT,
        ModBlockItems.REACTOR_JACKET,
        ModBlockItems.AGITATOR_DRIVE,
        ModBlockItems.EXCHANGER_SHELL,
        ModBlockItems.COMPRESSOR_CASING,
        ModBlockItems.COUPLING_GUARD,
        ModBlockItems.FURNACE_WALL,
        ModBlockItems.RADIANT_COIL,
        ModBlockItems.BURNER_BLOCK,
        ModBlockItems.FURNACE_PEEPHOLE,
        ModBlockItems.CONVECTION_BANK,
        ModBlockItems.STACK_SEGMENT,
        ModBlockItems.TANK_WALL,
        ModBlockItems.TANK_ROOF,
        ModBlockItems.SPIRAL_STAIR,
        ModBlockItems.SILO_HOPPER,
        ModBlockItems.BUCKET_ELEVATOR,
        ModBlockItems.BUND_WALL,
        ModBlockItems.STEEL_COLUMN,
        ModBlockItems.CROSS_BRACING,
        ModBlockItems.PIPE_RACK,
        ModBlockItems.INSULATED_PIPE,
        ModBlockItems.VALVE_STATION,
        ModBlockItems.HAZARD_PLATE,
        ModBlockItems.LOUVER_VENT,
        ModBlockItems.FILM_DIE_BLOCK,
        ModBlockItems.BUBBLE_CAGE,
        ModBlockItems.NIP_ROLL,
        ModBlockItems.COLLAPSING_FRAME,
        ModBlockItems.BARREL_HEATER,
        ModBlockItems.COOLING_TROUGH,
        ModBlockItems.HAUL_OFF,
        ModBlockItems.PLATEN,
        ModBlockItems.TIE_BAR,
        ModBlockItems.HOPPER_DRYER,
        ModBlockItems.ARCHED_WINDOW,
        ModBlockItems.CORNICE,
        ModBlockItems.COPPER_ROOF,
        ModBlockItems.CLOCK_FACE,
        ModBlockItems.FLOODLIGHT,
        ModBlockItems.AVIATION_LIGHT,
        ModBlockItems.PLANT_CONTROLLER,
        ModBlockItems.ITEM_INPUT_HATCH,
        ModBlockItems.ITEM_OUTPUT_HATCH,
        ModBlockItems.ENERGY_HATCH,
        ModBlockItems.ENERGY_HATCH_HV,
        ModBlockItems.ENERGY_HATCH_EV,
        ModBlockItems.ENERGY_HATCH_IV,
        ModBlockItems.MILL_CONTROLLER,
        ModBlockItems.REPAIR_BENCH, ModBlockItems.PROCESS_DESIGN_TABLE,
        ModBlockItems.LAMP,
        ModBlockItems.CONVERTER,
        ModBlockItems.BUILDER,
        ModBlockItems.BUILDER_II,
        ModBlockItems.BATBOX,
        ModBlockItems.CESU,
        ModBlockItems.MFE,
        ModBlockItems.MFSU,
        ModBlockItems.PUMP,
        ModBlockItems.ORE_WASHER,
        ModBlockItems.ELECTROLYZER,
        ModBlockItems.EXTRACTOR,
        ModBlockItems.PLANTER,
        // 公用工程
        ModBlockItems.BOILER,
        ModBlockItems.ROCK_SALT_ORE,
        ModBlockItems.LIMESTONE,
        ModBlockItems.OIL_SHALE,
        ModBlockItems.AIR_COMPRESSOR,
        ModBlockItems.CONVEYOR_II,
        ModBlockItems.CONVEYOR_III,
        ModBlockItems.LOGISTICS_PORT_II,
        ModBlockItems.LOGISTICS_PORT_III,
        ModBlockItems.LOGISTICS_PORT_IV,
        ModBlockItems.BULK_SILO,
        ModBlockItems.GAS_TANK,
        ModBlockItems.FLUID_PIPE,
        ModBlockItems.BRONZE_FLUID_PIPE,
        ModBlockItems.DRIP_PIPE,
        ModBlockItems.TWIN_SCREW_EXTRUDER,
        ModBlockItems.BIO_ETHYLENE_PLANT,
        ModBlockItems.CARBIDE_FURNACE_PLANT,
        ModBlockItems.COKE_OVEN_BATTERY,
        ModBlockItems.WASTE_HEAT_POWER_PLANT,
        ModBlockItems.PUMPJACK,
        ModBlockItems.ATMOSPHERIC_DISTILLATION_TOWER,
        ModBlockItems.ETHYLENE_CRACKER,
        ModBlockItems.POLYOLEFIN_COMPLEX,
        ModBlockItems.BLOWN_FILM_TOWER,
        ModBlockItems.EXTRUSION_LINE,
        ModBlockItems.INJECTION_ISLAND,
        ModBlockItems.POLYESTER_COMPLEX,
        ModBlockItems.SSP_TOWER,
        ModBlockItems.BIAXIAL_ORIENTATION_LINE,
        ModBlockItems.SPINNING_TOWER,
        ModBlockItems.COATING_LINE,
        ModBlockItems.RECYCLING_CENTER,
        ModBlockItems.ESTERIFIER_SHELL, ModBlockItems.VACUUM_HEADER, ModBlockItems.SSP_HOPPER,
        ModBlockItems.STRETCH_ROLL, ModBlockItems.TENTER_RAIL, ModBlockItems.TENTER_HOOD,
        ModBlockItems.SPIN_BEAM, ModBlockItems.QUENCH_CABINET, ModBlockItems.PAINT_BOOTH_WALL,
        ModBlockItems.OVERHEAD_CONVEYOR, ModBlockItems.SORTING_BELT, ModBlockItems.OPTICAL_SCANNER,
        ModBlockItems.SHREDDER_HOUSING,
        ModBlockItems.FISSION_POWER_PLANT, ModBlockItems.VITRIFIED_WASTE,
        ModBlockItems.AURORA_TOWER, ModBlockItems.PRESSURE_VESSEL_WALL, ModBlockItems.CONTROL_ROD_DRIVE,
        ModBlockItems.CONTAINER_DOCK, ModBlockItems.GANTRY_RAIL, ModBlockItems.CONTAINER_WALL,
        ModBlockItems.COOLING_TOWER_SHELL, ModBlockItems.CONTAINMENT_CONCRETE, ModBlockItems.STATION_CONCRETE, ModBlockItems.TURBINE_CLADDING, ModBlockItems.FASCIA_PANEL, ModBlockItems.CURTAIN_GLAZING, ModBlockItems.SEAM_ROOF, ModBlockItems.STATION_ROAD, ModBlockItems.STATION_PAVING, ModBlockItems.LANDSCAPE_TURF, ModBlockItems.HEDGE, ModBlockItems.VENT_STACK_SEGMENT, ModBlockItems.POWER_TRANSFORMER,
        ModBlockItems.IONIZATION_COIL, ModBlockItems.PORCELAIN_INSULATOR_STACK,
        ModBlockItems.GENERATION_HATCH_IV, ModBlockItems.GENERATION_HATCH_ZPM, ModBlockItems.GENERATION_HATCH_UV,
        ModBlockItems.SORTING_STATION,
        ModBlockItems.WPC_FLOOR, ModBlockItems.WPC_RAILING, ModBlockItems.TRASH_BIN, ModBlockItems.TRAFFIC_BARRIER,
        ModBlockItems.SEALED_STORAGE_TANK,
        ModBlockItems.FRP_GRATING,
        ModBlockItems.PLASTIC_FLOAT,
        ModBlockItems.ROTOMOLDED_TANK,
        ModBlockItems.PMMA_SHEET,
        ModBlockItems.PC_BLAST_PANEL, ModBlockItems.NYLON_ROPE, ModBlockItems.LIGHT_PIPE,
        ModBlockItems.SILO_TOWER,
        ModBlockItems.TANK_FARM,
        ModBlockItems.ASTRONOMICAL_CLOCK_TOWER,
        ModBlockItems.ME_COUPLER,
        ModBlockItems.CLOCK_MASONRY, ModBlockItems.CLOCK_BRASS, ModBlockItems.CLOCK_GLASS,
        ModItems.MUSIC_ROLL,
        ModBlockItems.ORDER_BOARD,
        ModBlockItems.PACKING_CRATE,
        ModBlockItems.CHLOR_ALKALI_VCM_COMPLEX,
        ModBlockItems.MAIN_FEED_SEGMENT,
        ModBlockItems.MELTING_SEGMENT,
        ModBlockItems.SIDE_FEED_SEGMENT,
        ModBlockItems.MIXING_SEGMENT,
        ModBlockItems.VENTING_SEGMENT,
        ModBlockItems.VACUUM_SEGMENT,
        ModBlockItems.FILTER_SEGMENT,
        ModBlockItems.DIE_SEGMENT,
        ModBlockItems.FLUID_INPUT_HATCH,
        ModBlockItems.FLUID_OUTPUT_HATCH,
        ModBlockItems.GAS_OUTPUT_HATCH,
        ModBlockItems.GENERATION_HATCH,
        ModBlockItems.MAINTENANCE_HATCH,
        ModBlockItems.COOLING_TOWER,
        ModBlockItems.STEAM_PIPE,
        ModBlockItems.COOLING_WATER_PIPE,
        ModBlockItems.AIR_PIPE,
        ModBlockItems.CREATIVE_UTILITY_SOURCE,
        ModBlockItems.INDUSTRIAL_WORKBENCH,
        // 太阳能发电机 - 保留到奇异
        ModBlockItems.SOLAR_GENERATOR,
        ModBlockItems.ADVANCED_SOLAR_GENERATOR,
        ModBlockItems.HYBRID_SOLAR_GENERATOR,
        ModBlockItems.PERFECT_HYBRID_SOLAR_GENERATOR,
        ModBlockItems.QUANTUM_SOLAR_GENERATOR,
        ModBlockItems.SINGULARY_SOLAR_GENERATOR,
        // 线缆
        ModBlockItems.COPPER_CABLE,
        ModBlockItems.TIN_CABLE,
        ModBlockItems.GOLD_CABLE,
        ModBlockItems.IRON_CABLE,
        ModBlockItems.GLASS_CABLE,
        ModBlockItems.SINGULAR_CABLE,
        // 绝缘导线
        ModBlockItems.INSULATED_COPPER_CABLE,
        ModBlockItems.INSULATED_TIN_CABLE,
        ModBlockItems.INSULATED_GOLD_CABLE,
        ModBlockItems.INSULATED_HV_CABLE,
        ModBlockItems.INSULATED_EV_CABLE,
        ModBlockItems.INSULATED_IV_CABLE,
        ModBlockItems.STATION_BUSBAR,
        // 橡胶树
        ModBlockItems.RUBBER_WOOD,
        ModBlockItems.RUBBER_LEAVES,
        ModBlockItems.RUBBER_SAPLING,
        // 工具
        ModItems.GUIDE,
        ModItems.SEISMIC_SCANNER,
        ModItems.CUTTER,
        ModItems.FORGE_HAMMER,
        ModItems.TREETAP,
        ModItems.ELECTRIC_TREETAP,
        ModItems.WRENCH,
        ModItems.ELECTRIC_WRENCH,
        ModItems.ELECTRIC_HOE
    );

    private static final List<DeferredItem<? extends Item>> INGOTS = List.of(
        ModItems.TIN_INGOT, ModItems.ZINC_INGOT, ModItems.ALUMINIUM_INGOT,
        ModItems.COBALT_INGOT, ModItems.LEAD_INGOT, ModItems.NICKEL_INGOT,
        ModItems.SILVER_INGOT, ModItems.URANIUM_INGOT, ModItems.STEEL_INGOT, ModItems.REFINED_STEEL_INGOT, ModItems.ALLOY_INGOT, ModItems.BRONZE_INGOT,
        ModItems.IRRADIANT_URANIUM_INGOT
    );

    private static final List<DeferredItem<? extends Item>> DUSTS = List.of(
        ModItems.PURIFIED_TIN_DUST, ModItems.PURIFIED_ZINC_DUST, ModItems.PURIFIED_ALUMINIUM_DUST,
        ModItems.PURIFIED_COBALT_DUST, ModItems.PURIFIED_LEAD_DUST, ModItems.PURIFIED_NICKEL_DUST,
        ModItems.PURIFIED_SILVER_DUST, ModItems.PURIFIED_URANIUM_DUST, ModItems.BRONZE_DUST, ModItems.DIAMOND_DUST, ModItems.ENERGIUM_DUST
    );

    private static final List<DeferredItem<? extends Item>> CRUSHED_ORES = List.of(
        ModItems.COPPER_DUST, ModItems.CRUSHED_TIN_DUST, ModItems.CRUSHED_ZINC_DUST, ModItems.CRUSHED_ALUMINIUM_DUST, ModItems.CRUSHED_COBALT_DUST,
        ModItems.CRUSHED_LEAD_DUST, ModItems.CRUSHED_NICKEL_DUST, ModItems.CRUSHED_SILVER_DUST, ModItems.CRUSHED_URANIUM_DUST
    );

    private static final List<DeferredItem<? extends Item>> PLATES = List.of(
        ModItems.TIN_PLATE, ModItems.IRON_PLATE, ModItems.ZINC_PLATE, ModItems.ALUMINIUM_PLATE,
        ModItems.COBALT_PLATE, ModItems.LEAD_PLATE, ModItems.NICKEL_PLATE, ModItems.SILVER_PLATE,
        ModItems.GOLD_PLATE, ModItems.COPPER_PLATE, ModItems.BRONZE_PLATE, ModItems.STEEL_PLATE
    );

    private static final List<DeferredItem<? extends Item>> DENSE_PLATES = List.of(
        ModItems.DENSE_TIN_PLATE, ModItems.DENSE_IRON_PLATE, ModItems.DENSE_GOLD_PLATE,
        ModItems.DENSE_COPPER_PLATE, ModItems.DENSE_BRONZE_PLATE, ModItems.DENSE_STEEL_PLATE,
        ModItems.DENSE_LEAD_PLATE, ModItems.DENSE_LAPIS_PLATE, ModItems.DENSE_OBSIDIAN_PLATE
    );

    private static final List<DeferredItem<? extends Item>> NUGGETS = List.of(
        ModItems.TIN_NUGGET, ModItems.ZINC_NUGGET, ModItems.ALUMINIUM_NUGGET,
        ModItems.COBALT_NUGGET, ModItems.LEAD_NUGGET, ModItems.NICKEL_NUGGET,
        ModItems.SILVER_NUGGET, ModItems.URANIUM_NUGGET, ModItems.STEEL_NUGGET, ModItems.REFINED_STEEL_NUGGET
    );

    private static final List<DeferredItem<? extends Item>> CIRCUITS = List.of(
        ModItems.CIRCUIT, ModItems.ADVANCED_CIRCUIT
    );

    private static final List<DeferredItem<? extends Item>> PLATED_SHELLS = List.of(
        ModItems.PLATED_SHELL, ModItems.BASIC_PLATED_SHELL, ModItems.ADVANCED_PLATED_SHELL,
        ModItems.PERFECT_PLATED_SHELL, ModItems.PHOTON_PLATED_SHELL
    );

    private static final List<DeferredItem<? extends Item>> RUBBER_PRODUCTS = List.of(
        ModItems.RUBBER, ModItems.RAW_LATEX
    );

    private static final List<DeferredItem<? extends Item>> BIOLOGICAL = List.of(
        ModItems.BAGASSE, ModItems.DISTILLERS_GRAINS, ModItems.ENZYME_PREPARATION,
        ModItems.YEAST_CULTURE, ModItems.LACTIC_CULTURE, ModItems.ASPERGILLUS_CULTURE,
        ModItems.MOLD_BLANK,
        ModItems.SPRUE,
        ModItems.TOOL_STEEL_INGOT,
        ModItems.PLASTIC_PAIL,
        ModItems.CRATE_MOLD,
        ModItems.PAIL_MOLD,
        ModItems.PAIL_LID_MOLD,
        ModItems.BRICK_MOLD,
        ModItems.FITTING_MOLD,
        ModItems.HOUSING_MOLD,
        ModItems.EMITTER_MOLD,
        ModItems.LAMP_SHADE_MOLD,
        ModItems.PAIL_BODY,
        ModItems.PAIL_LID,
        ModItems.PIPE_FITTING,
        ModItems.MACHINE_HOUSING,
        ModItems.DRIP_EMITTER,
        ModItems.LAMP_SHADE,
        ModItems.ROCK_SALT,
        ModItems.COKE,
        ModItems.SPENT_SHALE,
        ModItems.PETROLEUM_COKE,
        ModItems.CARBON_BLACK,
        ModItems.COKE_DUST,
        ModItems.NAPHTHALENE,
        ModItems.PITCH,
        ModItems.SULFUR,
        ModItems.CALCIUM_CARBONATE,
        ModItems.QUICKLIME,
        ModItems.CARBIDE_LUMP,
        ModItems.CALCIUM_CARBIDE,
        ModItems.CARBIDE_SLAG,
        ModItems.CARBON_ELECTRODE,
        ModItems.CAUSTIC_SODA,
        ModItems.ACTIVATED_CARBON,
        ModItems.MERCURY_FREE_CATALYST,
        ModItems.HEAVY_RESIDUE,
        ModItems.HEAT_STABILIZER,
        ModItems.PLASTICIZER,
        ModItems.INITIATOR,
        ModItems.DISPERSANT,
        ModItems.PE_WAX,
        ModItems.WET_PVC,
        ModItems.PVC_RESIN,
        ModItems.RIGID_PVC_DRY_BLEND,
        ModItems.SOFT_PVC_DRY_BLEND,
        ModItems.POLYOLEFIN_CATALYST,
        ModItems.WET_PE_POWDER,
        ModItems.PE_POWDER,
        ModItems.HDPE_INJECTION_PELLET,
        ModItems.PE_CABLE_INITIATOR,
        ModItems.HDPE_INJECTION_POWDER,
        ModItems.HDPE_INJECTION_WET_POWDER,
        ModItems.HDPE_PIPE_PELLET,
        ModItems.HDPE_PIPE_POWDER,
        ModItems.HDPE_PIPE_WET_POWDER,
        ModItems.HDPE_BLOW_MOLDING_PELLET,
        ModItems.HDPE_BLOW_MOLDING_POWDER,
        ModItems.HDPE_BLOW_MOLDING_WET_POWDER,
        ModItems.HDPE_FILM_PELLET,
        ModItems.HDPE_FILM_POWDER,
        ModItems.HDPE_FILM_WET_POWDER,
        ModItems.HDPE_FILM_RAW_POWDER,
        ModItems.LDPE_FILM_PELLET,
        ModItems.LDPE_FILM_STRAND,
        ModItems.LDPE_CABLE_PELLET,
        ModItems.LDPE_CABLE_STRAND,
        ModItems.LLDPE_FILM_PELLET,
        ModItems.LLDPE_FILM_POWDER,
        ModItems.LLDPE_FILM_RAW_POWDER,
        ModItems.GPPS_STRAND,
        ModItems.GPPS_PELLET,
        ModItems.EPS_WET_BEADS,
        ModItems.EPS_BEADS,
        ModItems.SBR_COAGULUM,
        ModItems.SBR_DEWATERED_CRUMB,
        ModItems.SBR_DRY_CRUMB,
        ModItems.SBR_BALE,
        ModItems.PP_HOMOPOLYMER_RAW_POWDER,
        ModItems.PP_HOMOPOLYMER_POWDER,
        ModItems.PP_HOMOPOLYMER_PELLET,
        ModItems.PP_RANDOM_RAW_POWDER,
        ModItems.PP_RANDOM_POWDER,
        ModItems.PP_RANDOM_PELLET,
        ModItems.PP_IMPACT_RAW_POWDER,
        ModItems.PP_IMPACT_POWDER,
        ModItems.PP_IMPACT_PELLET,
        ModItems.STRAND,
        ModItems.FILLED_PE_PELLET,
        ModItems.RIGID_PVC_PELLET,
        ModItems.SOFT_PVC_PELLET,
        ModItems.COLOR_MASTERBATCH,
        ModItems.PIPE_DIE,
        ModItems.FILM_DIE,
        ModItems.COATING_DIE,
        ModItems.HOT_PVC_PIPE,
        ModItems.HOT_PE_PIPE,
        ModItems.PVC_PIPE_BLANK,
        ModItems.PE_PIPE_BLANK,
        ModItems.HOT_DRIP_TAPE,
        ModItems.DRIP_TAPE,
        ModItems.PLA_FILM_BUBBLE,
        ModItems.PE_FILM_BUBBLE,
        ModItems.HOT_COATED_WIRE,
        ModItems.PVC_PIPE,
        ModItems.PE_PIPE,
        ModItems.PLA_FILM_ROLL,
        ModItems.PE_FILM_ROLL,
        ModItems.MULCH_FILM_PLA,
        ModItems.MULCH_FILM_PE,
        ModItems.WASTE_FILM,
        ModItems.COAGULUM,
        ModItems.RUBBER_SHEET,
        ModItems.RUBBER_COMPOUND,
        ModItems.RUBBER_BELT,
        ModItems.RUBBER_SEAL,
        ModItems.BELT_MOLD,
        ModItems.SEAL_MOLD,
        ModItems.CAST_FILM_ROLL,
        ModItems.THERMOFORMING_SHEET,
        ModItems.PLASTIC_FUEL_TANK,
        ModBlockItems.FOAM_INSULATION_BOARD,
        ModItems.FOAM_PADDING,
        ModBlockItems.PVC_FLOORING,
        ModBlockItems.GREENHOUSE_FILM,
        ModItems.PACKAGING_FILM,
        ModItems.BULK_BAG,
        ModItems.STRETCH_WRAP,
        ModItems.PVC_PROFILE,
        ModItems.PVC_SOFT_FILM,
        ModItems.FAUX_LEATHER,
        ModItems.PLASTIC_TRAY,
        ModItems.THERMOFORMED_BOX,
        ModItems.MILLED_RUBBER,
        ModItems.UNCURED_RUBBER_SHEET,
        ModItems.REINFORCED_RUBBER_BELT,
        ModItems.RUBBER_TIRE,
        ModBlockItems.ASPHALT_ROAD,
        ModItems.XLPE_INSULATION,
        ModItems.REINFORCED_RUBBER_SHEET,
        ModItems.SHEET_DIE,
        ModItems.TANK_MOLD,
        ModItems.PACKAGE_MOLD,
        ModItems.TRAY_MOLD,
        ModItems.TIRE_MOLD,
        ModItems.HELMET_MOLD,
        ModItems.HARD_HAT,
        ModItems.RAINCOAT,
        ModItems.PACKED_CASE,
        ModItems.PACKED_PALLET, ModItems.IV_CONDUCTOR, ModItems.REFORMING_CATALYST,
        ModItems.CONTAINER,
        ModItems.NYLON_PARACHUTE, ModItems.ENGINEERING_GEAR, ModItems.DIVING_HELMET,
        ModItems.FUEL_PELLET, ModItems.FUEL_ROD, ModItems.SPENT_FUEL_ROD, ModItems.RECOVERED_URANIUM,
        ModItems.PORCELAIN_INSULATOR,
        ModItems.DIVING_SUIT, ModItems.DIVING_LEGGINGS, ModItems.DIVING_FINS,
        ModItems.SILVER_CATALYST, ModItems.FCC_CATALYST,
        ModItems.MIXED_PLASTIC_FLAKES,
        ModItems.SCREENED_PLASTIC,
        ModItems.DEMAGNETIZED_PLASTIC,
        ModItems.METAL_FREE_PLASTIC,
        ModItems.RIGID_PLASTIC_FLAKES,
        ModItems.MIXED_PLASTIC,
        ModItems.PET_FLAKES,
        ModItems.CLEAR_PET_FLAKES,
        ModItems.COLORED_PET_FLAKES,
        ModItems.PET_RECOVERED_MONOMER,
        ModItems.RECYCLED_PE_1,
        ModItems.RECYCLED_PE_2,
        ModItems.DIRTY_PE_FLAKES,
        ModItems.WET_PE_FLAKES,
        ModItems.CLEAN_PE_FLAKES,
        ModItems.RECYCLED_PP_1,
        ModItems.RECYCLED_PP_2,
        ModItems.DIRTY_PP_FLAKES,
        ModItems.WET_PP_FLAKES,
        ModItems.CLEAN_PP_FLAKES,
        ModItems.RECYCLED_PET_1,
        ModItems.RECYCLED_PET_2,
        ModItems.DIRTY_PET_FLAKES,
        ModItems.WET_PET_FLAKES,
        ModItems.RECYCLED_PS_1,
        ModItems.RECYCLED_PS_2,
        ModItems.DIRTY_PS_FLAKES,
        ModItems.WET_PS_FLAKES,
        ModItems.CLEAN_PS_FLAKES,
        ModItems.PIGMENT,
        ModItems.COATING_RESIN,
        ModItems.ABS_HOUSING_HALF,
        ModItems.PLATABLE_ABS,
        ModItems.WELDED_HOUSING,
        ModItems.PRETREATED_HOUSING,
        ModItems.PRIMED_HOUSING,
        ModItems.WET_PAINTED_HOUSING,
        ModItems.PAINTED_HOUSING,
        ModItems.ETCHED_ABS,
        ModItems.ACTIVATED_ABS,
        ModItems.NICKEL_COATED_ABS,
        ModItems.METALIZED_ABS,
        ModItems.CHROME_TRIM,
        ModItems.PRINTED_FILM,
        ModItems.LAMINATED_FILM,
        ModItems.PACKAGING_BAG,
        ModItems.MARKED_HOUSING,
        ModItems.ELECTRIC_FAN,
        ModItems.RC_CAR,
        ModItems.CAST_SHEET,
        ModItems.MDO_FILM,
        ModItems.PP_CAST_SHEET,
        ModItems.PP_MDO_FILM,
        ModItems.BOPET_FILM_ROLL,
        ModItems.BOPP_FILM_ROLL,
        ModItems.FINISHED_BOPET_FILM_ROLL,
        ModItems.FINISHED_BOPP_FILM_ROLL,
        ModItems.POLYESTER_POY,
        ModItems.INDUSTRIAL_POY,
        ModItems.NYLON_POY,
        ModItems.PP_POY,
        ModItems.POLYESTER_YARN,
        ModItems.INDUSTRIAL_YARN,
        ModItems.NYLON_YARN,
        ModItems.PP_YARN,
        ModItems.FILTER_CLOTH,
        ModItems.CANVAS,
        ModItems.PARACHUTE_CLOTH,
        ModItems.FABRIC_BACKING,
        ModItems.GLASS_FIBER,
        ModItems.GLASS_FIBER_CLOTH,
        ModItems.FRP_PROFILE,
        ModItems.COPPER_CLAD_LAMINATE,
        ModItems.ALUMINIUM_FOIL,
        ModItems.SOLID_EPOXY,
        ModItems.FLOAT_MOLD,
        ModItems.LARGE_TANK_MOLD,
        ModItems.BOAT_HULL_MOLD,
        ModItems.GEAR_MOLD,
        ModItems.PLASTIC_BOAT_HULL,
        ModItems.PLASTIC_CHEST_BOAT,
        ModItems.GRAFT_CRUMB,
        ModItems.DRAINED_GRAFT_CRUMB,
        ModItems.ABS_GRAFT_POWDER,
        ModItems.SAN_RESIN,
        ModItems.ABS_GENERAL_PELLET,
        ModItems.ABS_HIGH_IMPACT_PELLET,
        ModItems.ABS_PLATING_PELLET,
        ModItems.NYLON_SALT,
        ModItems.PA66_CHIP,
        ModItems.PC_GENERAL_PELLET,
        ModItems.PC_OPTICAL_PELLET,
        ModItems.PMMA_PELLET,
        ModItems.SILICONE_GUM,
        ModItems.SILICONE_RUBBER,
        ModItems.SILICONE_SEAL,
        ModItems.PET_FIBER_CHIP,
        ModItems.PET_FILM_CHIP,
        ModItems.PET_CRYSTALLIZED_CHIP,
        ModItems.PET_BOTTLE_CHIP,
        ModItems.PET_INDUSTRIAL_CHIP,
        ModItems.PREFORM_MOLD,
        ModItems.PET_PREFORM,
        ModItems.PET_BOTTLE,
        ModItems.BOTTLED_WATER,
        ModItems.CRUDE_PTA,
        ModItems.PTA_POWDER,
        ModItems.BISPHENOL_A,
        ModItems.ADIPIC_ACID,
        ModItems.AMMONIUM_SULFATE,
        ModItems.INDUSTRIAL_SILICON,
        ModItems.AMMOXIDATION_CATALYST,
        ModItems.WASTE_PACKAGING,
        ModItems.ACTIVATED_ALUMINA, ModItems.SPENT_CATALYST, ModItems.LACTIDE, ModItems.TIN_CATALYST,
        ModItems.PLA_INJECTION_PELLET, ModItems.PLA_FILM_PELLET, ModItems.PROCESS_CARD
    );

    private static final List<DeferredItem<? extends Item>> CASINGS = List.of(
        ModBlockItems.MACHINE_CASING, ModBlockItems.MACHINE_CASING_2,
        ModBlockItems.FISSION_CONTROLLER_FRONT, ModBlockItems.REACTOR_CASING_BACK, ModBlockItems.REACTOR_CASING_SIDE
    );

    private static final List<DeferredItem<? extends Item>> UPGRADES = List.of(
        ModItems.EJECTOR_UPGRADE, ModItems.ENERGY_STORAGE_UPGRADE,
        ModItems.FLUID_EJECTOR_UPGRADE, ModItems.FLUID_PULLING_UPGRADE,
        ModItems.OVERCLOCKER_UPGRADE, ModItems.OVERCLOCKER_UPGRADE_1,
        ModItems.OVERCLOCKER_UPGRADE_2, ModItems.PULLING_UPGRADE,
        ModItems.MACHINE_UPGRADE_0, ModItems.MACHINE_UPGRADE_1,
        ModItems.MACHINE_UPGRADE_2, ModItems.MACHINE_UPGRADE_3
    );

    private static final List<DeferredItem<? extends Item>> ORES = List.of(
        ModBlockItems.TIN_ORE, ModBlockItems.ZINC_ORE, ModBlockItems.ALUMINIUM_ORE,
        ModBlockItems.COBALT_ORE, ModBlockItems.LEAD_ORE, ModBlockItems.NICKEL_ORE,
        ModBlockItems.SILVER_ORE, ModBlockItems.URANIUM_ORE
    );

    private static final List<DeferredItem<? extends Item>> DEEP_ORES = List.of(
        ModBlockItems.DEEP_TIN_ORE, ModBlockItems.DEEP_ZINC_ORE, ModBlockItems.DEEP_ALUMINIUM_ORE,
        ModBlockItems.DEEP_COBALT_ORE, ModBlockItems.DEEP_NICKEL_ORE,
        ModBlockItems.DEEP_SILVER_ORE, ModBlockItems.DEEP_URANIUM_ORE
    );

    private static final List<DeferredItem<? extends Item>> METAL_BLOCKS = List.of(
        ModBlockItems.TIN_BLOCK, ModBlockItems.ZINC_BLOCK, ModBlockItems.ALUMINIUM_BLOCK,
        ModBlockItems.COBALT_BLOCK, ModBlockItems.LEAD_BLOCK, ModBlockItems.NICKEL_BLOCK,
        ModBlockItems.SILVER_BLOCK, ModBlockItems.URANIUM_BLOCK, ModBlockItems.BRONZE_BLOCK
    );

    private static final List<DeferredItem<? extends Item>> STICKS = List.of(
        ModItems.ALUMINIUM_STICK, ModItems.COBALT_STICK, ModItems.NICKEL_STICK,
        ModItems.SILVER_STICK, ModItems.ZINC_STICK, ModItems.IRON_STICK
    );

    private static final List<DeferredItem<? extends Item>> COMPONENTS = List.of(
        ModItems.COPPER_COIL, ModItems.HEATING_COIL, ModItems.ELECTRIC_MOTOR, ModItems.ADVANCED_MOTOR,
        ModItems.IRON_GEAR, ModItems.BRONZE_GEAR, ModItems.BRONZE_ROTOR, ModItems.MAGNET, ModItems.ELECTRODE,
        ModItems.PLATE_MOLD, ModItems.WIRE_MOLD, ModItems.ROD_MOLD, ModItems.CONFIGURATOR
    );

    private static final List<DeferredItem<? extends Item>> CELLS = List.of(
        ModItems.EMPTY_CELL, ModItems.COOLANT_CELL, ModItems.COOLANT_BUCKET
    );

    private static final List<DeferredItem<? extends Item>> SOLAR_GLASSES = List.of(
        ModItems.BASIC_SOLAR_GLASS, ModItems.ADVANCED_SOLAR_GLASS,
        ModItems.HYBRID_SOLAR_GLASS, ModItems.PERFECT_HYBRID_SOLAR_GLASS,
        ModItems.QUANTUM_SOLAR_GLASS, ModItems.SINGULARY_SOLAR_GLASS
    );

    private static final List<DeferredItem<? extends Item>> COAL_PRODUCTS = List.of(
        ModItems.COAL_DUST, ModItems.COAL_FUEL, ModItems.COAL_BALL, ModItems.COAL_BLOCK_ITEM
    );

    private static final List<DeferredItem<? extends Item>> BATTERIES = List.of(
        ModItems.RE_BATTERY, ModItems.ADVANCED_RE_BATTERY,
        ModItems.ENERGY_CRYSTAL, ModItems.LAPOTRON_CRYSTAL,
        ModItems.SINGLE_USE_BATTERY
    );

    private static final List<List<DeferredItem<? extends Item>>> ALL_GROUPS = List.of(
        INGOTS, DUSTS, CRUSHED_ORES, PLATES, DENSE_PLATES, NUGGETS, STICKS, COMPONENTS, CIRCUITS, PLATED_SHELLS, CASINGS, UPGRADES, CELLS, SOLAR_GLASSES, BATTERIES,
        ORES, DEEP_ORES, METAL_BLOCKS, COAL_PRODUCTS, RUBBER_PRODUCTS, BIOLOGICAL
    );

    public static final DeferredHolder<CreativeModeTab, CreativeModeTab> ERO_TAB = TABS.register("iuce_tab",
        () -> CreativeModeTab.builder()
            .title(Component.translatable("itemGroup." + Ero.MOD_ID))
            .icon(() -> ModItems.CIRCUIT.get().getDefaultInstance())
            .displayItems((parameters, output) -> ALL_GROUPS.forEach(group -> group.forEach(output::accept)))
            .build()
    );

    public static final DeferredHolder<CreativeModeTab, CreativeModeTab> MACHINE_TAB = TABS.register("machine_tab",
        () -> CreativeModeTab.builder()
            .title(Component.translatable("itemGroup." + Ero.MOD_ID + ".machine"))
            .icon(() -> ModBlockItems.GENERATOR.get().getDefaultInstance())
            .displayItems((parameters, output) -> {
                MACHINES.forEach(output::accept);
                // one stack per dye colour so every colour shows in the tab and in JEI
                for (var coloured : List.of(ModBlockItems.TOY_BRICK, ModBlockItems.CRATE)) {
                    for (net.minecraft.world.item.DyeColor dye : net.minecraft.world.item.DyeColor.values()) {
                        net.minecraft.world.item.ItemStack stack = new net.minecraft.world.item.ItemStack(coloured.get());
                        stack.set(net.minecraft.core.component.DataComponents.BLOCK_STATE,
                            net.minecraft.world.item.component.BlockItemStateProperties.EMPTY.with(block.ColoredPlasticBlock.COLOR, dye));
                        output.accept(stack);
                    }
                }
                machine.process.ProcessMachines.all().forEach(entry -> output.accept(entry.item()));
            })
            .build()
    );
}
