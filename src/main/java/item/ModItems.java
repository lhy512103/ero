package item;

import ero.Ero;
import energy.EUVoltage;

import net.minecraft.resources.Identifier;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.Rarity;
import net.neoforged.neoforge.registries.DeferredItem;
import net.neoforged.neoforge.registries.DeferredRegister;

import java.util.function.Function;

public class ModItems {

    public static final DeferredRegister.Items ITEMS = DeferredRegister.createItems(Ero.MOD_ID);

    static {
        ITEMS.addAlias(Identifier.fromNamespaceAndPath(Ero.MOD_ID, "bio_pe_pellet"),
            Identifier.fromNamespaceAndPath(Ero.MOD_ID, "hdpe_injection_pellet"));
    }

    // 锭 (Ingots)
    public static final DeferredItem<Item> TIN_INGOT = registerSimpleItem("tin_ingot");
    public static final DeferredItem<Item> ZINC_INGOT = registerSimpleItem("zinc_ingot");
    public static final DeferredItem<Item> ALUMINIUM_INGOT = registerSimpleItem("aluminium_ingot");
    public static final DeferredItem<Item> IV_CONDUCTOR = registerSimpleItem("iv_conductor");
    public static final DeferredItem<Item> COBALT_INGOT = registerSimpleItem("cobalt_ingot");
    public static final DeferredItem<Item> LEAD_INGOT = registerSimpleItem("lead_ingot");
    public static final DeferredItem<Item> NICKEL_INGOT = registerSimpleItem("nickel_ingot");
    public static final DeferredItem<Item> SILVER_INGOT = registerSimpleItem("silver_ingot");
    public static final DeferredItem<Item> URANIUM_INGOT = registerSimpleItem("uranium_ingot");
    public static final DeferredItem<Item> FUEL_PELLET = registerSimpleItem("fuel_pellet");
    public static final DeferredItem<Item> FUEL_ROD = registerSimpleItem("fuel_rod");
    public static final DeferredItem<Item> SPENT_FUEL_ROD = registerSimpleItem("spent_fuel_rod");
    public static final DeferredItem<Item> RECOVERED_URANIUM = registerSimpleItem("recovered_uranium");
    public static final DeferredItem<Item> PORCELAIN_INSULATOR = registerSimpleItem("porcelain_insulator");
    public static final DeferredItem<Item> STEEL_INGOT = registerSimpleItem("steel_ingot");
    public static final DeferredItem<Item> REFINED_STEEL_INGOT = registerSimpleItem("refined_steel_ingot");
    public static final DeferredItem<Item> ALLOY_INGOT = registerSimpleItem("alloy_ingot");
    public static final DeferredItem<Item> BRONZE_INGOT = registerSimpleItem("bronze_ingot");

    // 粗粉 (Crushed Dusts) - 打粉机产物
    public static final DeferredItem<Item> CRUSHED_TIN_DUST = registerSimpleItem("crushed_tin_dust");
    public static final DeferredItem<Item> COPPER_DUST = registerSimpleItem("copper_dust");
    public static final DeferredItem<Item> CRUSHED_ZINC_DUST = registerSimpleItem("crushed_zinc_dust");
    public static final DeferredItem<Item> CRUSHED_ALUMINIUM_DUST = registerSimpleItem("crushed_aluminium_dust");
    public static final DeferredItem<Item> CRUSHED_COBALT_DUST = registerSimpleItem("crushed_cobalt_dust");
    public static final DeferredItem<Item> CRUSHED_LEAD_DUST = registerSimpleItem("crushed_lead_dust");
    public static final DeferredItem<Item> CRUSHED_NICKEL_DUST = registerSimpleItem("crushed_nickel_dust");
    public static final DeferredItem<Item> CRUSHED_SILVER_DUST = registerSimpleItem("crushed_silver_dust");
    public static final DeferredItem<Item> CRUSHED_URANIUM_DUST = registerSimpleItem("crushed_uranium_dust");
    public static final DeferredItem<Item> BRONZE_DUST = registerSimpleItem("bronze_dust");
    public static final DeferredItem<Item> DIAMOND_DUST = registerSimpleItem("diamond_dust");
    public static final DeferredItem<Item> ENERGIUM_DUST = registerSimpleItem("energium_dust");

    // 煤制品 (Coal Products)
    public static final DeferredItem<Item> COAL_DUST = registerSimpleItem("coal_dust");
    public static final DeferredItem<Item> COAL_FUEL = registerSimpleItem("coal_fuel");
    public static final DeferredItem<Item> COAL_BALL = registerSimpleItem("coal_ball");
    public static final DeferredItem<Item> COAL_BLOCK_ITEM = registerSimpleItem("coal_block_item");

    // 纯净粉 (Purified Dusts) - 洗矿机产物
    public static final DeferredItem<Item> PURIFIED_TIN_DUST = registerSimpleItem("purified_tin_dust");
    public static final DeferredItem<Item> PURIFIED_ZINC_DUST = registerSimpleItem("purified_zinc_dust");
    public static final DeferredItem<Item> PURIFIED_ALUMINIUM_DUST = registerSimpleItem("purified_aluminium_dust");
    public static final DeferredItem<Item> PURIFIED_COBALT_DUST = registerSimpleItem("purified_cobalt_dust");
    public static final DeferredItem<Item> PURIFIED_LEAD_DUST = registerSimpleItem("purified_lead_dust");
    public static final DeferredItem<Item> PURIFIED_NICKEL_DUST = registerSimpleItem("purified_nickel_dust");
    public static final DeferredItem<Item> PURIFIED_SILVER_DUST = registerSimpleItem("purified_silver_dust");
    public static final DeferredItem<Item> PURIFIED_URANIUM_DUST = registerSimpleItem("purified_uranium_dust");

    // 板 (Plates)
    public static final DeferredItem<Item> TIN_PLATE = registerSimpleItem("tin_plate");
    public static final DeferredItem<Item> IRON_PLATE = registerSimpleItem("iron_plate");
    public static final DeferredItem<Item> ZINC_PLATE = registerSimpleItem("zinc_plate");
    public static final DeferredItem<Item> ALUMINIUM_PLATE = registerSimpleItem("aluminium_plate");
    public static final DeferredItem<Item> COBALT_PLATE = registerSimpleItem("cobalt_plate");
    public static final DeferredItem<Item> LEAD_PLATE = registerSimpleItem("lead_plate");
    public static final DeferredItem<Item> NICKEL_PLATE = registerSimpleItem("nickel_plate");
    public static final DeferredItem<Item> SILVER_PLATE = registerSimpleItem("silver_plate");
    public static final DeferredItem<Item> GOLD_PLATE = registerSimpleItem("gold_plate");
    public static final DeferredItem<Item> COPPER_PLATE = registerSimpleItem("copper_plate");
    public static final DeferredItem<Item> BRONZE_PLATE = registerSimpleItem("bronze_plate");
    public static final DeferredItem<Item> STEEL_PLATE = registerSimpleItem("steel_plate");

    // 致密板 (Dense Plates)
    public static final DeferredItem<Item> DENSE_TIN_PLATE = registerSimpleItem("dense_tin_plate");
    public static final DeferredItem<Item> DENSE_IRON_PLATE = registerSimpleItem("dense_iron_plate");
    public static final DeferredItem<Item> DENSE_GOLD_PLATE = registerSimpleItem("dense_gold_plate");
    public static final DeferredItem<Item> DENSE_COPPER_PLATE = registerSimpleItem("dense_copper_plate");
    public static final DeferredItem<Item> DENSE_BRONZE_PLATE = registerSimpleItem("dense_bronze_plate");
    public static final DeferredItem<Item> DENSE_STEEL_PLATE = registerSimpleItem("dense_steel_plate");
    public static final DeferredItem<Item> DENSE_LEAD_PLATE = registerSimpleItem("dense_lead_plate");
    public static final DeferredItem<Item> DENSE_LAPIS_PLATE = registerSimpleItem("dense_lapis_plate");
    public static final DeferredItem<Item> DENSE_OBSIDIAN_PLATE = registerSimpleItem("dense_obsidian_plate");

    // 粒 (Nuggets)
    public static final DeferredItem<Item> TIN_NUGGET = registerSimpleItem("tin_nugget");
    public static final DeferredItem<Item> ZINC_NUGGET = registerSimpleItem("zinc_nugget");
    public static final DeferredItem<Item> ALUMINIUM_NUGGET = registerSimpleItem("aluminium_nugget");
    public static final DeferredItem<Item> COBALT_NUGGET = registerSimpleItem("cobalt_nugget");
    public static final DeferredItem<Item> LEAD_NUGGET = registerSimpleItem("lead_nugget");
    public static final DeferredItem<Item> NICKEL_NUGGET = registerSimpleItem("nickel_nugget");
    public static final DeferredItem<Item> SILVER_NUGGET = registerSimpleItem("silver_nugget");
    public static final DeferredItem<Item> URANIUM_NUGGET = registerSimpleItem("uranium_nugget");
    public static final DeferredItem<Item> STEEL_NUGGET = registerSimpleItem("steel_nugget");
    public static final DeferredItem<Item> REFINED_STEEL_NUGGET = registerSimpleItem("refined_steel_nugget");

    // 电路 (Circuits)
    public static final DeferredItem<Item> CIRCUIT = registerSimpleItem("circuit");
    public static final DeferredItem<Item> ADVANCED_CIRCUIT = registerSimpleItem("advanced_circuit");

    // 升级 (Upgrades)
    public static final DeferredItem<EjectorUpgradeItem> EJECTOR_UPGRADE = registerItem("ejector_upgrade", EjectorUpgradeItem::new);
    public static final DeferredItem<Item> ENERGY_STORAGE_UPGRADE = registerSimpleItem("energy_storage_upgrade");
    public static final DeferredItem<FluidEjectorUpgradeItem> FLUID_EJECTOR_UPGRADE = registerItem("fluid_ejector_upgrade", FluidEjectorUpgradeItem::new);
    public static final DeferredItem<FluidPullingUpgradeItem> FLUID_PULLING_UPGRADE = registerItem("fluid_pulling_upgrade", FluidPullingUpgradeItem::new);
    public static final DeferredItem<OverclockerUpgradeItem> OVERCLOCKER_UPGRADE = registerItem("overclocker_upgrade", OverclockerUpgradeItem::new);
    public static final DeferredItem<OverclockerUpgrade1Item> OVERCLOCKER_UPGRADE_1 = registerItem("overclocker_upgrade1", OverclockerUpgrade1Item::new);
    public static final DeferredItem<OverclockerUpgrade2Item> OVERCLOCKER_UPGRADE_2 = registerItem("overclocker_upgrade2", OverclockerUpgrade2Item::new);
    public static final DeferredItem<PullingUpgradeItem> PULLING_UPGRADE = registerItem("pulling_upgrade", PullingUpgradeItem::new);

    // 棍 (Sticks)
    public static final DeferredItem<Item> ALUMINIUM_STICK = registerSimpleItem("aluminium_stick");
    public static final DeferredItem<Item> COBALT_STICK = registerSimpleItem("cobalt_stick");
    public static final DeferredItem<Item> NICKEL_STICK = registerSimpleItem("nickel_stick");
    public static final DeferredItem<Item> SILVER_STICK = registerSimpleItem("silver_stick");
    public static final DeferredItem<Item> ZINC_STICK = registerSimpleItem("zinc_stick");
    public static final DeferredItem<Item> IRON_STICK = registerSimpleItem("iron_stick");

    // 机械零件 (Components) - 机器配方共用的中间件
    public static final DeferredItem<Item> COPPER_COIL = registerSimpleItem("copper_coil");
    public static final DeferredItem<Item> HEATING_COIL = registerSimpleItem("heating_coil");
    public static final DeferredItem<Item> ELECTRIC_MOTOR = registerSimpleItem("electric_motor");
    public static final DeferredItem<Item> ADVANCED_MOTOR = registerSimpleItem("advanced_motor");
    public static final DeferredItem<Item> IRON_GEAR = registerSimpleItem("iron_gear");
    public static final DeferredItem<Item> BRONZE_GEAR = registerSimpleItem("bronze_gear");
    public static final DeferredItem<Item> BRONZE_ROTOR = registerSimpleItem("bronze_rotor");
    public static final DeferredItem<Item> MAGNET = registerSimpleItem("magnet");
    public static final DeferredItem<Item> ELECTRODE = registerSimpleItem("electrode");
    // 金属成型机的模具：不消耗，放进机器决定加工方式
    public static final DeferredItem<MoldItem> PLATE_MOLD = registerItem("plate_mold", p -> new MoldItem(p.stacksTo(1), 0));
    public static final DeferredItem<MoldItem> WIRE_MOLD = registerItem("wire_mold", p -> new MoldItem(p.stacksTo(1), 1));
    public static final DeferredItem<MoldItem> ROD_MOLD = registerItem("rod_mold", p -> new MoldItem(p.stacksTo(1), 2));
    public static final DeferredItem<ConfiguratorItem> CONFIGURATOR = registerItem("configurator", ConfiguratorItem::new);

    // 特殊锭 (Special Ingots)
    public static final DeferredItem<Item> IRRADIANT_URANIUM_INGOT = registerSimpleItem("irradiant_uranium_ingot");
    public static final DeferredItem<Item> LOGO = registerSimpleItem("logo");

    // 橡胶制品 (Rubber Products)
    public static final DeferredItem<Item> RUBBER = registerSimpleItem("rubber");
    public static final DeferredItem<Item> RAW_LATEX = registerSimpleItem("raw_latex");

    // 电镀外壳 (Plated Shells)
    public static final DeferredItem<Item> PLATED_SHELL = registerSimpleItem("plated_shell");
    public static final DeferredItem<Item> BASIC_PLATED_SHELL = registerSimpleItem("basic_plated_shell");
    public static final DeferredItem<Item> ADVANCED_PLATED_SHELL = registerSimpleItem("advanced_plated_shell");
    public static final DeferredItem<Item> PERFECT_PLATED_SHELL = registerSimpleItem("perfect_plated_shell");
    public static final DeferredItem<Item> PHOTON_PLATED_SHELL = registerSimpleItem("photon_plated_shell");

    // 机器升级组件 (Machine Upgrade Components)
    public static final DeferredItem<Item> MACHINE_UPGRADE_0 = registerSimpleItem("machine_upgrade_0");
    public static final DeferredItem<Item> MACHINE_UPGRADE_1 = registerSimpleItem("machine_upgrade_1");
    public static final DeferredItem<Item> MACHINE_UPGRADE_2 = registerSimpleItem("machine_upgrade_2");
    public static final DeferredItem<Item> MACHINE_UPGRADE_3 = registerSimpleItem("machine_upgrade_3");

    // 生物路线 (Biological Route) - 阶段 2 M1
    public static final DeferredItem<Item> BAGASSE = registerSimpleItem("bagasse");
    public static final DeferredItem<Item> DISTILLERS_GRAINS = registerSimpleItem("distillers_grains");
    public static final DeferredItem<Item> ENZYME_PREPARATION = registerSimpleItem("enzyme_preparation");
    public static final DeferredItem<Item> YEAST_CULTURE = registerSimpleItem("yeast_culture");
    public static final DeferredItem<Item> LACTIC_CULTURE = registerSimpleItem("lactic_culture");
    public static final DeferredItem<Item> ASPERGILLUS_CULTURE = registerSimpleItem("aspergillus_culture");
    /** Dehydration catalyst: one point of wear per run, and it leaves the reactor as spent catalyst when worn out. */
    public static final DeferredItem<Item> ACTIVATED_ALUMINA = ITEMS.registerSimpleItem("activated_alumina",
        properties -> properties.durability(256));
    public static final DeferredItem<Item> SPENT_CATALYST = registerSimpleItem("spent_catalyst");
    public static final DeferredItem<Item> MOLD_BLANK = registerSimpleItem("mold_blank");
    public static final DeferredItem<Item> SPRUE = registerSimpleItem("sprue");
    public static final DeferredItem<Item> TOOL_STEEL_INGOT = registerSimpleItem("tool_steel_ingot");
    public static final DeferredItem<PlasticPailItem> PLASTIC_PAIL = registerItem("plastic_pail", PlasticPailItem::new);
    public static final DeferredItem<Item> CRATE_MOLD = registerSimpleItem("crate_mold");
    public static final DeferredItem<Item> PAIL_MOLD = registerSimpleItem("pail_mold");
    public static final DeferredItem<Item> PAIL_LID_MOLD = registerSimpleItem("pail_lid_mold");
    public static final DeferredItem<Item> BRICK_MOLD = registerSimpleItem("brick_mold");
    public static final DeferredItem<Item> FITTING_MOLD = registerSimpleItem("fitting_mold");
    public static final DeferredItem<Item> HOUSING_MOLD = registerSimpleItem("housing_mold");
    public static final DeferredItem<Item> EMITTER_MOLD = registerSimpleItem("emitter_mold");
    public static final DeferredItem<Item> LAMP_SHADE_MOLD = registerSimpleItem("lamp_shade_mold");
    public static final DeferredItem<Item> PAIL_BODY = registerSimpleItem("pail_body");
    public static final DeferredItem<Item> PAIL_LID = registerSimpleItem("pail_lid");
    public static final DeferredItem<Item> PIPE_FITTING = registerSimpleItem("pipe_fitting");
    public static final DeferredItem<Item> MACHINE_HOUSING = registerSimpleItem("machine_housing");
    public static final DeferredItem<Item> DRIP_EMITTER = registerSimpleItem("drip_emitter");
    public static final DeferredItem<Item> LAMP_SHADE = registerSimpleItem("lamp_shade");
    public static final DeferredItem<Item> ROCK_SALT = registerSimpleItem("rock_salt");
    public static final DeferredItem<Item> COKE = registerSimpleItem("coke");
    public static final DeferredItem<Item> SPENT_SHALE = registerSimpleItem("spent_shale");
    public static final DeferredItem<Item> PETROLEUM_COKE = registerSimpleItem("petroleum_coke");
    public static final DeferredItem<Item> CARBON_BLACK = registerSimpleItem("carbon_black");
    public static final DeferredItem<Item> COKE_DUST = registerSimpleItem("coke_dust");
    public static final DeferredItem<Item> NAPHTHALENE = registerSimpleItem("naphthalene");
    public static final DeferredItem<Item> PITCH = registerSimpleItem("pitch");
    public static final DeferredItem<Item> SULFUR = registerSimpleItem("sulfur");
    public static final DeferredItem<Item> CALCIUM_CARBONATE = registerSimpleItem("calcium_carbonate");
    public static final DeferredItem<Item> QUICKLIME = registerSimpleItem("quicklime");
    public static final DeferredItem<Item> CARBIDE_LUMP = registerSimpleItem("carbide_lump");
    public static final DeferredItem<Item> CALCIUM_CARBIDE = registerSimpleItem("calcium_carbide");
    public static final DeferredItem<Item> CARBIDE_SLAG = registerSimpleItem("carbide_slag");
    public static final DeferredItem<Item> CARBON_ELECTRODE = ITEMS.registerSimpleItem("carbon_electrode", p -> p.durability(64));
    public static final DeferredItem<Item> CRUDE_PTA = registerSimpleItem("crude_pta");
    public static final DeferredItem<Item> PTA_POWDER = registerSimpleItem("pta_powder");
    public static final DeferredItem<Item> BISPHENOL_A = registerSimpleItem("bisphenol_a");
    public static final DeferredItem<Item> ADIPIC_ACID = registerSimpleItem("adipic_acid");
    public static final DeferredItem<Item> AMMONIUM_SULFATE = registerSimpleItem("ammonium_sulfate");
    public static final DeferredItem<Item> INDUSTRIAL_SILICON = registerSimpleItem("industrial_silicon");
    public static final DeferredItem<Item> AMMOXIDATION_CATALYST = registerSimpleItem("ammoxidation_catalyst");
    public static final DeferredItem<Item> PET_FIBER_CHIP = registerSimpleItem("pet_fiber_chip");
    public static final DeferredItem<Item> PET_FILM_CHIP = registerSimpleItem("pet_film_chip");
    public static final DeferredItem<Item> PET_CRYSTALLIZED_CHIP = registerSimpleItem("pet_crystallized_chip");
    public static final DeferredItem<Item> PET_BOTTLE_CHIP = registerSimpleItem("pet_bottle_chip");
    public static final DeferredItem<Item> PET_INDUSTRIAL_CHIP = registerSimpleItem("pet_industrial_chip");
    public static final DeferredItem<Item> PREFORM_MOLD = registerSimpleItem("preform_mold");
    public static final DeferredItem<Item> PET_PREFORM = registerSimpleItem("pet_preform");
    public static final DeferredItem<Item> PET_BOTTLE = registerSimpleItem("pet_bottle");
    public static final DeferredItem<Item> BOTTLED_WATER = registerSimpleItem("bottled_water");
    public static final DeferredItem<Item> GRAFT_CRUMB = registerSimpleItem("graft_crumb");
    public static final DeferredItem<Item> DRAINED_GRAFT_CRUMB = registerSimpleItem("drained_graft_crumb");
    public static final DeferredItem<Item> ABS_GRAFT_POWDER = registerSimpleItem("abs_graft_powder");
    public static final DeferredItem<Item> SAN_RESIN = registerSimpleItem("san_resin");
    public static final DeferredItem<Item> ABS_GENERAL_PELLET = registerSimpleItem("abs_general_pellet");
    public static final DeferredItem<Item> ABS_HIGH_IMPACT_PELLET = registerSimpleItem("abs_high_impact_pellet");
    public static final DeferredItem<Item> ABS_PLATING_PELLET = registerSimpleItem("abs_plating_pellet");
    public static final DeferredItem<Item> NYLON_SALT = registerSimpleItem("nylon_salt");
    public static final DeferredItem<Item> PA66_CHIP = registerSimpleItem("pa66_chip");
    public static final DeferredItem<Item> PC_GENERAL_PELLET = registerSimpleItem("pc_general_pellet");
    public static final DeferredItem<Item> PC_OPTICAL_PELLET = registerSimpleItem("pc_optical_pellet");
    public static final DeferredItem<Item> PMMA_PELLET = registerSimpleItem("pmma_pellet");
    public static final DeferredItem<Item> SILICONE_GUM = registerSimpleItem("silicone_gum");
    public static final DeferredItem<Item> SILICONE_RUBBER = registerSimpleItem("silicone_rubber");
    public static final DeferredItem<Item> SILICONE_SEAL = registerSimpleItem("silicone_seal");
    public static final DeferredItem<Item> CAST_SHEET = registerSimpleItem("cast_sheet");
    public static final DeferredItem<Item> MDO_FILM = registerSimpleItem("mdo_film");
    public static final DeferredItem<Item> PP_CAST_SHEET = registerSimpleItem("pp_cast_sheet");
    public static final DeferredItem<Item> PP_MDO_FILM = registerSimpleItem("pp_mdo_film");
    public static final DeferredItem<Item> BOPET_FILM_ROLL = registerSimpleItem("bopet_film_roll");
    public static final DeferredItem<Item> BOPP_FILM_ROLL = registerSimpleItem("bopp_film_roll");
    public static final DeferredItem<Item> FINISHED_BOPET_FILM_ROLL = registerSimpleItem("finished_bopet_film_roll");
    public static final DeferredItem<Item> FINISHED_BOPP_FILM_ROLL = registerSimpleItem("finished_bopp_film_roll");
    public static final DeferredItem<Item> POLYESTER_POY = registerSimpleItem("polyester_poy");
    public static final DeferredItem<Item> INDUSTRIAL_POY = registerSimpleItem("industrial_poy");
    public static final DeferredItem<Item> NYLON_POY = registerSimpleItem("nylon_poy");
    public static final DeferredItem<Item> PP_POY = registerSimpleItem("pp_poy");
    public static final DeferredItem<Item> POLYESTER_YARN = registerSimpleItem("polyester_yarn");
    public static final DeferredItem<Item> INDUSTRIAL_YARN = registerSimpleItem("industrial_yarn");
    public static final DeferredItem<Item> NYLON_YARN = registerSimpleItem("nylon_yarn");
    public static final DeferredItem<Item> PP_YARN = registerSimpleItem("pp_yarn");
    public static final DeferredItem<Item> FILTER_CLOTH = registerSimpleItem("filter_cloth");
    public static final DeferredItem<Item> CANVAS = registerSimpleItem("canvas");
    public static final DeferredItem<Item> PARACHUTE_CLOTH = registerSimpleItem("parachute_cloth");
    public static final DeferredItem<Item> FABRIC_BACKING = registerSimpleItem("fabric_backing");
    public static final DeferredItem<Item> GLASS_FIBER = registerSimpleItem("glass_fiber");
    public static final DeferredItem<Item> GLASS_FIBER_CLOTH = registerSimpleItem("glass_fiber_cloth");
    public static final DeferredItem<Item> FRP_PROFILE = registerSimpleItem("frp_profile");
    public static final DeferredItem<Item> COPPER_CLAD_LAMINATE = registerSimpleItem("copper_clad_laminate");
    public static final DeferredItem<Item> ALUMINIUM_FOIL = registerSimpleItem("aluminium_foil");
    public static final DeferredItem<Item> SOLID_EPOXY = registerSimpleItem("solid_epoxy");
    public static final DeferredItem<Item> FLOAT_MOLD = registerSimpleItem("float_mold");
    public static final DeferredItem<Item> LARGE_TANK_MOLD = registerSimpleItem("large_tank_mold");
    public static final DeferredItem<Item> BOAT_HULL_MOLD = registerSimpleItem("boat_hull_mold");
    public static final DeferredItem<Item> GEAR_MOLD = registerSimpleItem("gear_mold");
    public static final DeferredItem<Item> PLASTIC_BOAT_HULL = registerSimpleItem("plastic_boat_hull");
    public static final DeferredItem<net.minecraft.world.item.BoatItem> PLASTIC_CHEST_BOAT = registerItem("plastic_chest_boat",
        p -> new net.minecraft.world.item.BoatItem(entity.PlasticChestBoat.TYPE.get(), p.stacksTo(1)));
    public static final DeferredItem<Item> PIGMENT = registerSimpleItem("pigment");
    public static final DeferredItem<Item> COATING_RESIN = registerSimpleItem("coating_resin");
    public static final DeferredItem<Item> ABS_HOUSING_HALF = registerSimpleItem("abs_housing_half");
    public static final DeferredItem<Item> PLATABLE_ABS = registerSimpleItem("platable_abs");
    public static final DeferredItem<Item> WELDED_HOUSING = registerSimpleItem("welded_housing");
    public static final DeferredItem<Item> PRETREATED_HOUSING = registerSimpleItem("pretreated_housing");
    public static final DeferredItem<Item> PRIMED_HOUSING = registerSimpleItem("primed_housing");
    public static final DeferredItem<Item> WET_PAINTED_HOUSING = registerSimpleItem("wet_painted_housing");
    public static final DeferredItem<Item> PAINTED_HOUSING = registerSimpleItem("painted_housing");
    public static final DeferredItem<Item> ETCHED_ABS = registerSimpleItem("etched_abs");
    public static final DeferredItem<Item> ACTIVATED_ABS = registerSimpleItem("activated_abs");
    public static final DeferredItem<Item> NICKEL_COATED_ABS = registerSimpleItem("nickel_coated_abs");
    public static final DeferredItem<Item> METALIZED_ABS = registerSimpleItem("metalized_abs");
    public static final DeferredItem<Item> CHROME_TRIM = registerSimpleItem("chrome_trim");
    public static final DeferredItem<Item> PRINTED_FILM = registerSimpleItem("printed_film");
    public static final DeferredItem<Item> LAMINATED_FILM = registerSimpleItem("laminated_film");
    public static final DeferredItem<Item> PACKAGING_BAG = registerSimpleItem("packaging_bag");
    public static final DeferredItem<Item> MARKED_HOUSING = registerSimpleItem("marked_housing");
    public static final DeferredItem<Item> ELECTRIC_FAN = registerSimpleItem("electric_fan");
    public static final DeferredItem<Item> RC_CAR = registerSimpleItem("rc_car");
    public static final DeferredItem<Item> MIXED_PLASTIC_FLAKES = registerSimpleItem("mixed_plastic_flakes");
    public static final DeferredItem<Item> SCREENED_PLASTIC = registerSimpleItem("screened_plastic");
    public static final DeferredItem<Item> DEMAGNETIZED_PLASTIC = registerSimpleItem("demagnetized_plastic");
    public static final DeferredItem<Item> METAL_FREE_PLASTIC = registerSimpleItem("metal_free_plastic");
    public static final DeferredItem<Item> RIGID_PLASTIC_FLAKES = registerSimpleItem("rigid_plastic_flakes");
    public static final DeferredItem<Item> MIXED_PLASTIC = registerSimpleItem("mixed_plastic");
    public static final DeferredItem<Item> PET_FLAKES = registerSimpleItem("pet_flakes");
    public static final DeferredItem<Item> CLEAR_PET_FLAKES = registerSimpleItem("clear_pet_flakes");
    public static final DeferredItem<Item> COLORED_PET_FLAKES = registerSimpleItem("colored_pet_flakes");
    public static final DeferredItem<Item> PET_RECOVERED_MONOMER = registerSimpleItem("pet_recovered_monomer");
    public static final DeferredItem<Item> RECYCLED_PE_1 = registerSimpleItem("recycled_pe_1");
    public static final DeferredItem<Item> RECYCLED_PE_2 = registerSimpleItem("recycled_pe_2");
    public static final DeferredItem<Item> DIRTY_PE_FLAKES = registerSimpleItem("dirty_pe_flakes");
    public static final DeferredItem<Item> WET_PE_FLAKES = registerSimpleItem("wet_pe_flakes");
    public static final DeferredItem<Item> CLEAN_PE_FLAKES = registerSimpleItem("clean_pe_flakes");
    public static final DeferredItem<Item> RECYCLED_PP_1 = registerSimpleItem("recycled_pp_1");
    public static final DeferredItem<Item> RECYCLED_PP_2 = registerSimpleItem("recycled_pp_2");
    public static final DeferredItem<Item> DIRTY_PP_FLAKES = registerSimpleItem("dirty_pp_flakes");
    public static final DeferredItem<Item> WET_PP_FLAKES = registerSimpleItem("wet_pp_flakes");
    public static final DeferredItem<Item> CLEAN_PP_FLAKES = registerSimpleItem("clean_pp_flakes");
    public static final DeferredItem<Item> RECYCLED_PET_1 = registerSimpleItem("recycled_pet_1");
    public static final DeferredItem<Item> RECYCLED_PET_2 = registerSimpleItem("recycled_pet_2");
    public static final DeferredItem<Item> DIRTY_PET_FLAKES = registerSimpleItem("dirty_pet_flakes");
    public static final DeferredItem<Item> WET_PET_FLAKES = registerSimpleItem("wet_pet_flakes");
    public static final DeferredItem<Item> RECYCLED_PS_1 = registerSimpleItem("recycled_ps_1");
    public static final DeferredItem<Item> RECYCLED_PS_2 = registerSimpleItem("recycled_ps_2");
    public static final DeferredItem<Item> DIRTY_PS_FLAKES = registerSimpleItem("dirty_ps_flakes");
    public static final DeferredItem<Item> WET_PS_FLAKES = registerSimpleItem("wet_ps_flakes");
    public static final DeferredItem<Item> CLEAN_PS_FLAKES = registerSimpleItem("clean_ps_flakes");
    public static final DeferredItem<Item> REFORMING_CATALYST = registerSimpleItem("reforming_catalyst");
    public static final DeferredItem<Item> SILVER_CATALYST = registerSimpleItem("silver_catalyst");
    public static final DeferredItem<Item> FCC_CATALYST = registerSimpleItem("fcc_catalyst");
    public static final DeferredItem<Item> CAUSTIC_SODA = registerSimpleItem("caustic_soda");
    public static final DeferredItem<Item> ACTIVATED_CARBON = registerSimpleItem("activated_carbon");
    public static final DeferredItem<Item> MERCURY_FREE_CATALYST = ITEMS.registerSimpleItem("mercury_free_catalyst", p -> p.durability(256));
    public static final DeferredItem<Item> HEAVY_RESIDUE = registerSimpleItem("heavy_residue");
    public static final DeferredItem<Item> HEAT_STABILIZER = registerSimpleItem("heat_stabilizer");
    public static final DeferredItem<Item> PLASTICIZER = registerSimpleItem("plasticizer");
    public static final DeferredItem<Item> INITIATOR = registerSimpleItem("initiator");
    public static final DeferredItem<Item> DISPERSANT = registerSimpleItem("dispersant");
    public static final DeferredItem<Item> PE_WAX = registerSimpleItem("pe_wax");
    public static final DeferredItem<Item> WET_PVC = registerSimpleItem("wet_pvc");
    public static final DeferredItem<Item> PVC_RESIN = registerSimpleItem("pvc_resin");
    public static final DeferredItem<Item> RIGID_PVC_DRY_BLEND = registerSimpleItem("rigid_pvc_dry_blend");
    public static final DeferredItem<Item> SOFT_PVC_DRY_BLEND = registerSimpleItem("soft_pvc_dry_blend");
    public static final DeferredItem<Item> STEAMED_COKE_DUST = registerSimpleItem("steamed_coke_dust");
    public static final DeferredItem<Item> ELECTRODE_MIX = registerSimpleItem("electrode_mix");
    public static final DeferredItem<Item> POLYOLEFIN_CATALYST = registerSimpleItem("polyolefin_catalyst");
    public static final DeferredItem<Item> WET_PE_POWDER = registerSimpleItem("wet_pe_powder");
    public static final DeferredItem<Item> PE_POWDER = registerSimpleItem("pe_powder");
    public static final DeferredItem<Item> HDPE_INJECTION_PELLET = registerSimpleItem("hdpe_injection_pellet");
    public static final DeferredItem<Item> PE_CABLE_INITIATOR = registerSimpleItem("pe_cable_initiator");
    public static final DeferredItem<Item> HDPE_INJECTION_POWDER = registerSimpleItem("hdpe_injection_powder");
    public static final DeferredItem<Item> HDPE_INJECTION_WET_POWDER = registerSimpleItem("hdpe_injection_wet_powder");
    public static final DeferredItem<Item> HDPE_PIPE_PELLET = registerSimpleItem("hdpe_pipe_pellet");
    public static final DeferredItem<Item> HDPE_PIPE_POWDER = registerSimpleItem("hdpe_pipe_powder");
    public static final DeferredItem<Item> HDPE_PIPE_WET_POWDER = registerSimpleItem("hdpe_pipe_wet_powder");
    public static final DeferredItem<Item> HDPE_BLOW_MOLDING_PELLET = registerSimpleItem("hdpe_blow_molding_pellet");
    public static final DeferredItem<Item> HDPE_BLOW_MOLDING_POWDER = registerSimpleItem("hdpe_blow_molding_powder");
    public static final DeferredItem<Item> HDPE_BLOW_MOLDING_WET_POWDER = registerSimpleItem("hdpe_blow_molding_wet_powder");
    public static final DeferredItem<Item> HDPE_FILM_PELLET = registerSimpleItem("hdpe_film_pellet");
    public static final DeferredItem<Item> HDPE_FILM_POWDER = registerSimpleItem("hdpe_film_powder");
    public static final DeferredItem<Item> HDPE_FILM_WET_POWDER = registerSimpleItem("hdpe_film_wet_powder");
    public static final DeferredItem<Item> HDPE_FILM_RAW_POWDER = registerSimpleItem("hdpe_film_raw_powder");
    public static final DeferredItem<Item> LDPE_FILM_PELLET = registerSimpleItem("ldpe_film_pellet");
    public static final DeferredItem<Item> LDPE_FILM_STRAND = registerSimpleItem("ldpe_film_strand");
    public static final DeferredItem<Item> LDPE_CABLE_PELLET = registerSimpleItem("ldpe_cable_pellet");
    public static final DeferredItem<Item> LDPE_CABLE_STRAND = registerSimpleItem("ldpe_cable_strand");
    public static final DeferredItem<Item> LLDPE_FILM_PELLET = registerSimpleItem("lldpe_film_pellet");
    public static final DeferredItem<Item> LLDPE_FILM_POWDER = registerSimpleItem("lldpe_film_powder");
    public static final DeferredItem<Item> LLDPE_FILM_RAW_POWDER = registerSimpleItem("lldpe_film_raw_powder");
    public static final DeferredItem<Item> GPPS_STRAND = registerSimpleItem("gpps_strand");
    public static final DeferredItem<Item> GPPS_PELLET = registerSimpleItem("gpps_pellet");
    public static final DeferredItem<Item> EPS_WET_BEADS = registerSimpleItem("eps_wet_beads");
    public static final DeferredItem<Item> EPS_BEADS = registerSimpleItem("eps_beads");
    public static final DeferredItem<Item> SBR_COAGULUM = registerSimpleItem("sbr_coagulum");
    public static final DeferredItem<Item> SBR_DEWATERED_CRUMB = registerSimpleItem("sbr_dewatered_crumb");
    public static final DeferredItem<Item> SBR_DRY_CRUMB = registerSimpleItem("sbr_dry_crumb");
    public static final DeferredItem<Item> SBR_BALE = registerSimpleItem("sbr_bale");
    public static final DeferredItem<Item> PP_HOMOPOLYMER_RAW_POWDER = registerSimpleItem("pp_homopolymer_raw_powder");
    public static final DeferredItem<Item> PP_HOMOPOLYMER_POWDER = registerSimpleItem("pp_homopolymer_powder");
    public static final DeferredItem<Item> PP_HOMOPOLYMER_PELLET = registerSimpleItem("pp_homopolymer_pellet");
    public static final DeferredItem<Item> PP_RANDOM_RAW_POWDER = registerSimpleItem("pp_random_raw_powder");
    public static final DeferredItem<Item> PP_RANDOM_POWDER = registerSimpleItem("pp_random_powder");
    public static final DeferredItem<Item> PP_RANDOM_PELLET = registerSimpleItem("pp_random_pellet");
    public static final DeferredItem<Item> PP_IMPACT_RAW_POWDER = registerSimpleItem("pp_impact_raw_powder");
    public static final DeferredItem<Item> PP_IMPACT_POWDER = registerSimpleItem("pp_impact_powder");
    public static final DeferredItem<Item> PP_IMPACT_PELLET = registerSimpleItem("pp_impact_pellet");
    public static final DeferredItem<Item> STRAND = registerSimpleItem("strand");
    public static final DeferredItem<Item> FILLED_PE_PELLET = registerSimpleItem("filled_pe_pellet");
    public static final DeferredItem<Item> RIGID_PVC_PELLET = registerSimpleItem("rigid_pvc_pellet");
    public static final DeferredItem<Item> SOFT_PVC_PELLET = registerSimpleItem("soft_pvc_pellet");
    public static final DeferredItem<Item> COLOR_MASTERBATCH = registerSimpleItem("color_masterbatch");
    public static final DeferredItem<Item> PIPE_DIE = registerSimpleItem("pipe_die");
    public static final DeferredItem<Item> FILM_DIE = registerSimpleItem("film_die");
    public static final DeferredItem<Item> COATING_DIE = registerSimpleItem("coating_die");
    public static final DeferredItem<Item> HOT_PVC_PIPE = registerSimpleItem("hot_pvc_pipe");
    public static final DeferredItem<Item> HOT_PE_PIPE = registerSimpleItem("hot_pe_pipe");
    public static final DeferredItem<Item> PVC_PIPE_BLANK = registerSimpleItem("pvc_pipe_blank");
    public static final DeferredItem<Item> PE_PIPE_BLANK = registerSimpleItem("pe_pipe_blank");
    public static final DeferredItem<Item> HOT_DRIP_TAPE = registerSimpleItem("hot_drip_tape");
    public static final DeferredItem<Item> DRIP_TAPE = registerSimpleItem("drip_tape");
    public static final DeferredItem<Item> PLA_FILM_BUBBLE = registerSimpleItem("pla_film_bubble");
    public static final DeferredItem<Item> PE_FILM_BUBBLE = registerSimpleItem("pe_film_bubble");
    public static final DeferredItem<Item> HOT_COATED_WIRE = registerSimpleItem("hot_coated_wire");
    public static final DeferredItem<Item> PVC_PIPE = registerSimpleItem("pvc_pipe");
    public static final DeferredItem<Item> PE_PIPE = registerSimpleItem("pe_pipe");
    public static final DeferredItem<Item> PLA_FILM_ROLL = registerSimpleItem("pla_film_roll");
    public static final DeferredItem<Item> PE_FILM_ROLL = registerSimpleItem("pe_film_roll");
    public static final DeferredItem<MulchFilmItem> MULCH_FILM_PLA = registerItem("mulch_film_pla", MulchFilmItem::new);
    public static final DeferredItem<MulchFilmItem> MULCH_FILM_PE = registerItem("mulch_film_pe", MulchFilmItem::new);
    public static final DeferredItem<Item> WASTE_FILM = registerSimpleItem("waste_film");
    public static final DeferredItem<Item> COAGULUM = registerSimpleItem("coagulum");
    public static final DeferredItem<Item> RUBBER_SHEET = registerSimpleItem("rubber_sheet");
    public static final DeferredItem<Item> RUBBER_COMPOUND = registerSimpleItem("rubber_compound");
    public static final DeferredItem<Item> RUBBER_BELT = registerSimpleItem("rubber_belt");
    public static final DeferredItem<Item> RUBBER_SEAL = registerSimpleItem("rubber_seal");
    public static final DeferredItem<Item> BELT_MOLD = registerSimpleItem("belt_mold");
    public static final DeferredItem<Item> SEAL_MOLD = registerSimpleItem("seal_mold");
    public static final DeferredItem<Item> PACKAGING_FILM = registerSimpleItem("packaging_film");
    public static final DeferredItem<Item> BULK_BAG = registerSimpleItem("bulk_bag");
    public static final DeferredItem<Item> STRETCH_WRAP = registerSimpleItem("stretch_wrap");
    public static final DeferredItem<Item> PVC_PROFILE = registerSimpleItem("pvc_profile");
    public static final DeferredItem<PackedGoodsItem> PACKED_CASE = registerItem("packed_case",
        properties -> new PackedGoodsItem(properties, 64));
    public static final DeferredItem<PackedGoodsItem> PACKED_PALLET = registerItem("packed_pallet",
        properties -> new PackedGoodsItem(properties, 4096));
    public static final DeferredItem<PackedGoodsItem> CONTAINER = registerItem("container",
        properties -> new PackedGoodsItem(properties, multiblock.ContainerDockCycle.CONTAINER_UNITS));
    public static final DeferredItem<Item> WASTE_PACKAGING = registerSimpleItem("waste_packaging");
    public static final DeferredItem<Item> HARD_HAT = registerItem("hard_hat",
        properties -> new WorkwearItem(properties, net.minecraft.world.entity.EquipmentSlot.HEAD, "hard_hat", 96));
    public static final DeferredItem<Item> RAINCOAT = registerItem("raincoat",
        properties -> new WorkwearItem(properties, net.minecraft.world.entity.EquipmentSlot.CHEST, "raincoat", 0));
    public static final DeferredItem<Item> DIVING_HELMET = registerItem("diving_helmet",
        properties -> new WorkwearItem(properties, net.minecraft.world.entity.EquipmentSlot.HEAD, "diving_suit", 0));
    public static final DeferredItem<Item> DIVING_SUIT = registerItem("diving_suit",
        properties -> new WorkwearItem(properties, net.minecraft.world.entity.EquipmentSlot.CHEST, "diving_suit", 0));
    public static final DeferredItem<Item> DIVING_LEGGINGS = registerItem("diving_leggings",
        properties -> new WorkwearItem(properties, net.minecraft.world.entity.EquipmentSlot.LEGS, "diving_suit", 0));
    public static final DeferredItem<Item> DIVING_FINS = registerItem("diving_fins",
        properties -> new WorkwearItem(properties, net.minecraft.world.entity.EquipmentSlot.FEET, "diving_suit", 0));
    public static final DeferredItem<NylonParachuteItem> NYLON_PARACHUTE = registerItem("nylon_parachute", NylonParachuteItem::new);
    public static final DeferredItem<UpgradeItem> ENGINEERING_GEAR = registerItem("engineering_gear",
        properties -> new UpgradeItem(properties) {
            @Override protected boolean needsBinding() { return false; }
        });
    public static final DeferredItem<Item> HELMET_MOLD = registerSimpleItem("helmet_mold");
    public static final DeferredItem<Item> CAST_FILM_ROLL = registerSimpleItem("cast_film_roll");
    public static final DeferredItem<Item> THERMOFORMING_SHEET = registerSimpleItem("thermoforming_sheet");
    public static final DeferredItem<Item> PLASTIC_FUEL_TANK = registerSimpleItem("plastic_fuel_tank");
    public static final DeferredItem<Item> FOAM_PADDING = registerSimpleItem("foam_padding");
    public static final DeferredItem<Item> PVC_SOFT_FILM = registerSimpleItem("pvc_soft_film");
    public static final DeferredItem<Item> FAUX_LEATHER = registerSimpleItem("faux_leather");
    public static final DeferredItem<Item> PLASTIC_TRAY = registerSimpleItem("plastic_tray");
    public static final DeferredItem<Item> THERMOFORMED_BOX = registerSimpleItem("thermoformed_box");
    public static final DeferredItem<Item> MILLED_RUBBER = registerSimpleItem("milled_rubber");
    public static final DeferredItem<Item> UNCURED_RUBBER_SHEET = registerSimpleItem("uncured_rubber_sheet");
    public static final DeferredItem<Item> REINFORCED_RUBBER_BELT = registerSimpleItem("reinforced_rubber_belt");
    public static final DeferredItem<Item> RUBBER_TIRE = registerSimpleItem("rubber_tire");
    public static final DeferredItem<Item> XLPE_INSULATION = registerSimpleItem("xlpe_insulation");
    public static final DeferredItem<Item> REINFORCED_RUBBER_SHEET = registerSimpleItem("reinforced_rubber_sheet");
    public static final DeferredItem<Item> SHEET_DIE = registerSimpleItem("sheet_die");
    public static final DeferredItem<Item> TANK_MOLD = registerSimpleItem("tank_mold");
    public static final DeferredItem<Item> PACKAGE_MOLD = registerSimpleItem("package_mold");
    public static final DeferredItem<Item> TRAY_MOLD = registerSimpleItem("tray_mold");
    public static final DeferredItem<Item> TIRE_MOLD = registerSimpleItem("tire_mold");
    public static final DeferredItem<Item> LACTIDE = registerSimpleItem("lactide");
    public static final DeferredItem<Item> PLA_INJECTION_PELLET = registerSimpleItem("pla_injection_pellet");
    public static final DeferredItem<Item> PLA_FILM_PELLET = registerSimpleItem("pla_film_pellet");
    public static final DeferredItem<Item> PROCESS_CARD = registerSimpleItem("process_card");
    public static final DeferredItem<Item> TIN_CATALYST = ITEMS.registerSimpleItem("tin_catalyst", p -> p.durability(128));

    // 工具 (Tools)
    public static final DeferredItem<GuideItem> GUIDE = registerItem("guide", GuideItem::new);
    public static final DeferredItem<StructureManualItem> STRUCTURE_MANUAL = registerItem("structure_manual", StructureManualItem::new);
    public static final DeferredItem<SeismicScannerItem> SEISMIC_SCANNER = registerItem("seismic_scanner", SeismicScannerItem::new);
    public static final DeferredItem<CutterItem> CUTTER = registerItem("cutter", CutterItem::new);
    public static final DeferredItem<ForgeHammerItem> FORGE_HAMMER = registerItem("forge_hammer", ForgeHammerItem::new);
    public static final DeferredItem<TreetapItem> TREETAP = registerItem("treetap", TreetapItem::new);
    public static final DeferredItem<ElectricTreetapItem> ELECTRIC_TREETAP = registerItem("electric_treetap", ElectricTreetapItem::new);
    public static final DeferredItem<WrenchItem> WRENCH = registerItem("wrench", WrenchItem::new);
    public static final DeferredItem<ElectricWrenchItem> ELECTRIC_WRENCH = registerItem("electric_wrench", ElectricWrenchItem::new);
    public static final DeferredItem<ElectricHoeItem> ELECTRIC_HOE = registerItem("electric_hoe", ElectricHoeItem::new);

    // 单元 (Cells)
    public static final DeferredItem<Item> EMPTY_CELL = registerSimpleItem("empty_cell");
    public static final DeferredItem<Item> COOLANT_CELL = registerSimpleItem("coolant_cell");

    // 冷却液桶（冷却液为真正的流体，见 init.ModFluids）
    public static final DeferredItem<net.minecraft.world.item.BucketItem> COOLANT_BUCKET =
        ITEMS.registerItem("coolant_bucket",
            props -> new net.minecraft.world.item.BucketItem(init.ModFluids.COOLANT.get(), props),
            () -> new Item.Properties().craftRemainder(net.minecraft.world.item.Items.BUCKET).stacksTo(1));

    // 太阳能玻璃板 (Solar Glass Panels) - 保留到奇异
    public static final DeferredItem<Item> BASIC_SOLAR_GLASS = registerSimpleItem("basic_solar_glass");
    public static final DeferredItem<Item> ADVANCED_SOLAR_GLASS = registerSimpleItem("advanced_solar_glass");
    public static final DeferredItem<Item> HYBRID_SOLAR_GLASS = registerSimpleItem("hybrid_solar_glass");
    public static final DeferredItem<Item> PERFECT_HYBRID_SOLAR_GLASS = registerSimpleItem("perfect_hybrid_solar_glass");
    public static final DeferredItem<Item> QUANTUM_SOLAR_GLASS = registerSimpleItem("quantum_solar_glass");
    public static final DeferredItem<Item> SINGULARY_SOLAR_GLASS = registerSimpleItem("singulary_solar_glass");

    // 充电电池 (Rechargeable Batteries) - 注册名复用自 industrialupgrade
    public static final DeferredItem<RechargeableBatteryItem> RE_BATTERY = registerItem("re_battery",
        props -> new RechargeableBatteryItem(props, 10_000, EUVoltage.LV));
    public static final DeferredItem<RechargeableBatteryItem> ADVANCED_RE_BATTERY = registerItem("advanced_re_battery",
        props -> new RechargeableBatteryItem(props, 100_000, EUVoltage.MV));
    public static final DeferredItem<RechargeableBatteryItem> ENERGY_CRYSTAL = registerItem("energy_crystal",
        props -> new RechargeableBatteryItem(props, 1_000_000, EUVoltage.HV));
    public static final DeferredItem<RechargeableBatteryItem> LAPOTRON_CRYSTAL = registerItem("lapotron_crystal",
        props -> new RechargeableBatteryItem(props, 10_000_000, EUVoltage.EV));

    // 一次性电池 (Single-Use Battery) - 注册名复用自 industrialupgrade
    public static final DeferredItem<Item> SINGLE_USE_BATTERY = registerSimpleItem("single_use_battery");
    public static final DeferredItem<Item> MUSIC_ROLL = registerItem("music_roll", props -> new Item(props.stacksTo(1)));

    public static <T extends Item> DeferredItem<T> registerItem(String name, Function<Item.Properties, T> factory) {
        return ITEMS.registerItem(name, factory);
    }

    public static DeferredItem<Item> registerSimpleItem(String name) {
        return ITEMS.registerSimpleItem(name);
    }
}
