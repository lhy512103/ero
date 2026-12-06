"""Stage 4 process and assembly recipes."""
from polymer_recipes import batch, item
from stage4_engineering import recipes as engineering_recipes
from stage4_forming import recipes as forming_recipes
from stage4_finishing import recipes as finishing_recipes
from stage4_recycling import recipes as recycling_recipes


STRUCTURE_PARTS = (
    ("esterifier_shell", "Esterifier Shell", "酯化釜外壳", "reactor_jacket"),
    ("vacuum_header", "Vacuum Header", "真空集管", "insulated_pipe"),
    ("ssp_hopper", "SSP Hopper", "固相增粘料斗", "hopper_dryer"),
    ("stretch_roll", "Stretch Roll", "拉伸辊", "nip_roll"),
    ("tenter_rail", "Tenter Rail", "拉幅导轨", "steel_column"),
    ("tenter_hood", "Tenter Hood", "拉幅机罩", "louver_vent"),
    ("spin_beam", "Spin Beam", "纺丝箱体", "tie_bar"),
    ("quench_cabinet", "Quench Cabinet", "冷却风柜", "exchanger_shell"),
    ("paint_booth_wall", "Paint Booth Wall", "喷漆室壁板", "column_shell"),
    ("overhead_conveyor", "Overhead Conveyor", "悬挂输送轨", "pipe_rack"),
    ("sorting_belt", "Sorting Belt", "分选输送带", "haul_off"),
    ("optical_scanner", "Optical Scanner", "光学扫描器", "pc_optical_pellet"),
    ("shredder_housing", "Shredder Housing", "破碎机外壳", "compressor_casing"),
)


# Fission station building materials: (id, English, Chinese, recipe row); all are connected blocks.
STATION_PARTS = (
    ("containment_concrete", "Containment Concrete", "安全壳混凝土", ("minecraft:white_concrete", "refined_steel_ingot", "minecraft:white_concrete")),
    ("station_concrete", "Station Concrete", "厂房混凝土", ("minecraft:light_gray_concrete", "steel_plate", "minecraft:light_gray_concrete")),
    ("turbine_cladding", "Turbine Hall Cladding", "汽机厂房压型板", ("steel_plate", "minecraft:white_dye", "steel_plate")),
    ("fascia_panel", "Fascia Panel", "檐口饰板", ("steel_plate", "minecraft:blue_dye", "steel_plate")),
    ("curtain_glazing", "Curtain Wall Glazing", "幕墙玻璃", ("minecraft:glass", "steel_plate", "minecraft:glass")),
    ("seam_roof", "Standing Seam Roof", "直立锁边屋面", ("steel_plate", "minecraft:gray_dye", "steel_plate")),
    ("station_road", "Station Road", "厂区道路", ("minecraft:black_concrete_powder", "minecraft:gravel", "minecraft:black_concrete_powder")),
    ("station_paving", "Station Paving", "厂区铺装", ("minecraft:smooth_stone", "minecraft:gravel", "minecraft:smooth_stone")),
    ("landscape_turf", "Landscape Turf", "绿化草坪", ("minecraft:moss_block", "minecraft:dirt", "minecraft:moss_block")),
    ("hedge", "Ornamental Hedge", "绿化灌木", ("minecraft:oak_leaves", "minecraft:stick", "minecraft:oak_leaves")),
    ("vent_stack_segment", "Vent Stack Segment", "排风烟囱段", ("steel_plate", "minecraft:red_dye", "steel_plate")),
    ("power_transformer", "Main Transformer", "主变压器", ("steel_plate", "copper_coil", "steel_plate")),
)


def assembly(name, *rows):
    return "assembly/" + name, {
        "type": "iuce:standard_crafting",
        "input": [[item(value) if value else "" for value in row] for row in rows],
        "result": {"id": item(name), "count": 1},
    }


def recipes():
    yield assembly("iv_transformer", ("insulated_iv_cable", "advanced_circuit", "insulated_iv_cable"),
                   ("copper_coil", "ev_transformer", "copper_coil"),
                   ("insulated_iv_cable", "advanced_circuit", "insulated_iv_cable"))
    yield assembly("energy_hatch_iv", ("iv_conductor", "advanced_circuit", "iv_conductor"),
                   ("insulated_iv_cable", "energy_hatch_ev", "insulated_iv_cable"))
    yield assembly("vacuum_segment", ("steel_plate", "electric_motor", "steel_plate"),
                   ("process_pipe", "venting_segment", "process_pipe"))
    yield assembly("filter_segment", ("steel_plate", "steel_grating", "steel_plate"),
                   ("advanced_circuit", "venting_segment", "electric_motor"))
    yield assembly("reforming_catalyst", ("nickel_ingot", "activated_alumina", "nickel_ingot"))
    yield assembly("silver_catalyst", ("silver_ingot", "activated_alumina", "silver_ingot"))
    yield assembly("fcc_catalyst", ("activated_alumina", "minecraft:quartz", "activated_alumina"))
    yield "metal_former/iv_conductor", {
        "type": "iuce:machine", "machine_type": "metal_former_extruding", "input": "iuce:aluminium_stick",
        "result": {"id": "iuce:iv_conductor", "count": 2}, "energy": 3200, "time": 100,
    }
    yield batch("xlpe_crosslinker", "iv_cable", 150, 512,
                inputs=(("iv_conductor", 4), ("xlpe_insulation", 8)),
                outputs=(("insulated_iv_cable", 4),), utilities=("cooling_water",))

    for machine, component, body in (
        ("steam_reformer", "reforming_catalyst", "fired_heater"),
        ("methanol_reactor", "reforming_catalyst", "distillation_column"),
        ("ammonia_converter", "reforming_catalyst", "gas_processing_unit"),
        ("nitric_acid_plant", "silver_catalyst", "air_rectifier"),
        ("sulfuric_acid_plant", "reforming_catalyst", "scrubber"),
        ("fcc_unit", "fcc_catalyst", "vacuum_column"),
    ):
        yield assembly(machine, ("steel_plate", component, "steel_plate"),
                       ("electric_motor", body, "process_pipe"),
                       ("advanced_circuit", "insulated_ev_cable", "advanced_circuit"))

    yield batch("steam_reformer", "syngas", 160, 640,
                feed=(("methane", 400), ("high_pressure_steam", 200)),
                products=(("syngas", 500),), catalyst="reforming_catalyst")
    yield batch("methanol_reactor", "methanol", 120, 560,
                feed=(("syngas", 500),), products=(("methanol", 400), ("methanol_purge_gas", 80)),
                catalyst="reforming_catalyst", utilities=("cooling_water",))
    yield batch("ammonia_converter", "ammonia", 140, 720,
                feed=(("hydrogen", 300), ("nitrogen", 300)), products=(("ammonia", 540),),
                catalyst="reforming_catalyst")
    yield batch("nitric_acid_plant", "nitric_acid", 130, 576,
                feed=(("ammonia", 300), ("oxygen", 180), ("process_water", 180)),
                products=(("nitric_acid", 600),), catalyst="silver_catalyst")
    yield batch("sulfuric_acid_plant", "sulfuric_acid", 120, 352,
                inputs=(("sulfur", 1),), feed=(("oxygen", 300), ("process_water", 500)),
                products=(("sulfuric_acid", 600), ("high_pressure_steam", 150)),
                catalyst="reforming_catalyst")
    yield batch("fcc_unit", "vacuum_gas_oil", 170, 608,
                feed=(("vacuum_gas_oil", 1000),), catalyst="fcc_catalyst", utilities=("steam",),
                products=(("gasoline", 480), ("propylene", 220), ("lpg", 180), ("high_pressure_steam", 100)))
    yield batch("fermenter", "acetic_acid", 200, 24, feed=(("ethanol", 500),),
                products=(("acetic_acid", 440),), utilities=("air", "cooling_water"))
    yield from monomers()
    yield from pet()
    yield from engineering_recipes(assembly)
    yield from forming_recipes(assembly)
    yield from finishing_recipes(assembly)
    yield from recycling_recipes(assembly)
    yield from products()
    yield assembly("plastic_chest_boat", ("nylon_rope", "minecraft:chest", "silicone_seal"), ("", "plastic_boat_hull", ""))
    yield from power()
    yield from logistics()
    for name, _, _, component in STRUCTURE_PARTS:
        id_, recipe = assembly(name, ("steel_plate", component, "steel_plate"))
        recipe["result"]["count"] = 8
        yield id_, recipe
    for name, _, _, row in STATION_PARTS:
        id_, recipe = assembly(name, row)
        recipe["result"]["count"] = 8
        yield id_, recipe


def logistics():
    yield assembly("logistics_port_iv", ("iv_conductor", "advanced_circuit", "iv_conductor"),
                   ("insulated_iv_cable", "logistics_port_iii", "insulated_iv_cable"))
    yield assembly("container_dock", ("gantry_rail", "builder_ii", "gantry_rail"),
                   ("logistics_port_iv", "energy_hatch_iv", "container_wall"),
                   ("refined_steel_ingot", "plant_casing", "refined_steel_ingot"))
    for name, material in (("gantry_rail", "hazard_plate"), ("container_wall", "checker_plate")):
        id_, recipe = assembly(name, ("steel_plate", material, "steel_plate"))
        recipe["result"]["count"] = 8
        yield id_, recipe


def power():
    name, busbars = assembly("station_busbar", ("porcelain_insulator", "refined_steel_ingot", "porcelain_insulator"),
                             ("iv_conductor", "iv_conductor", "iv_conductor"),
                             ("copper_plate", "copper_plate", "copper_plate"))
    busbars["result"]["count"] = 4
    yield name, busbars
    yield assembly("fission_power_plant", ("reactor_casing", "energy_hatch_iv", "reactor_casing"),
                   ("advanced_circuit", "fission_controller", "advanced_circuit"),
                   ("steel_plate", "bronze_rotor", "steel_plate"))
    for tier, core in (("iv", "energy_hatch_iv"), ("zpm", "generation_hatch_iv"), ("uv", "generation_hatch_zpm")):
        yield assembly("generation_hatch_" + tier, ("refined_steel_ingot", "copper_coil", "refined_steel_ingot"),
                       ("advanced_circuit", core, "insulated_iv_cable"))
    yield assembly("fuel_pellet", ("uranium_ingot", "steel_plate"))
    yield assembly("fuel_rod", ("iron_stick", "fuel_pellet", "iron_stick"))
    for ancient, suffix in (("irradiant_uranium_ingot", "legacy_fuel"), ("recovered_uranium", "reprocessed_fuel")):
        name, recipe = assembly("fuel_pellet", (ancient, "steel_plate"))
        yield name + "_" + suffix, recipe
    yield assembly("fuel_reprocessor", ("reactor_casing", "advanced_circuit", "reactor_casing"),
                   ("vacuum_segment", "centrifuge", "insulated_iv_cable"))
    yield batch("fuel_reprocessor", "spent_fuel", 350, 1536, inputs=(("spent_fuel_rod", 2),),
                feed=(("process_water", 350),), products=(("waste_water", 250),),
                outputs=(("recovered_uranium", 1), ("vitrified_waste", 1)))
    yield assembly("ceramic_kiln", ("refractory_bricks", "electric_furnace", "refractory_bricks"),
                   ("steel_plate", "circuit", "steel_plate"))
    yield batch("ceramic_kiln", "porcelain", 160, 96, inputs=(("minecraft:clay_ball", 4), ("minecraft:quartz", 2)),
                outputs=(("porcelain_insulator", 4),))
    yield assembly("aurora_tower", ("porcelain_insulator", "ionization_coil", "porcelain_insulator"),
                   ("pc_optical_pellet", "energy_hatch_iv", "pc_optical_pellet"),
                   ("advanced_circuit", "plant_casing", "advanced_circuit"))
    for part, feed, hardware in (
        ("pressure_vessel_wall", "reactor_casing", "refined_steel_ingot"),
        ("control_rod_drive", "reactor_casing", "electric_motor"),
        ("cooling_tower_shell", "tank_shell", "minecraft:white_concrete"),
        ("ionization_coil", "steel_column", "copper_coil"),
        ("porcelain_insulator_stack", "porcelain_insulator", "copper_coil"),
    ):
        name, recipe = assembly(part, (feed, hardware, feed))
        recipe["result"]["count"] = 8
        yield name, recipe


def products():
    yield batch("injection_molder", "engineering_gear", 120, 120, inputs=(("pa66_chip", 6),),
                outputs=(("engineering_gear", 2), ("sprue", 1)), catalyst="gear_mold", utilities=("cooling_water",))
    yield assembly("pc_blast_panel", ("pc_optical_pellet", "glass_fiber_cloth", "pc_optical_pellet"),
                   ("pc_optical_pellet", "minecraft:glass", "pc_optical_pellet"))
    yield assembly("light_pipe", ("pc_optical_pellet", "minecraft:glass", "pc_optical_pellet"),
                   ("aluminium_foil", "minecraft:glass", "aluminium_foil"))
    yield assembly("nylon_rope", ("nylon_yarn",), ("nylon_yarn",), ("nylon_yarn",))
    yield assembly("nylon_parachute", ("parachute_cloth", "parachute_cloth", "parachute_cloth"),
                   ("nylon_rope", "minecraft:leather", "nylon_rope"))
    yield assembly("diving_helmet", ("silicone_rubber", "pc_optical_pellet", "silicone_rubber"),
                   ("silicone_seal", "minecraft:glass", "silicone_seal"))
    yield assembly("diving_suit", ("silicone_rubber", "fabric_backing", "silicone_rubber"),
                   ("silicone_rubber", "silicone_seal", "silicone_rubber"))
    yield assembly("diving_leggings", ("silicone_rubber", "silicone_seal", "silicone_rubber"),
                   ("silicone_rubber", "", "silicone_rubber"))
    yield assembly("diving_fins", ("nylon_yarn", "", "nylon_yarn"), ("silicone_rubber", "", "silicone_rubber"))
    name, alternative = assembly("advanced_circuit", ("minecraft:redstone", "copper_clad_laminate", "minecraft:redstone"),
                                 ("silver_plate", "circuit", "silver_plate"),
                                 ("minecraft:lapis_lazuli", "minecraft:glowstone_dust", "minecraft:lapis_lazuli"))
    alternative["type"] = "iuce:crafting"
    yield name + "_laminate", alternative


def monomers():
    """Each row describes one machine's default process and the assembly it upgrades from."""
    columns = (
        ("px_separator", "para_xylene", "distillation_column", None,
         (("xylene", 500),), (("para_xylene", 320), ("xylene_raffinate", 160)), (), ()),
        ("pta_oxidizer", "crude_pta", "polymerization_reactor", "reforming_catalyst",
         (("para_xylene", 400), ("oxygen", 250), ("acetic_acid", 1000)), (("acetic_acid_vapor", 970),),
         (), (("crude_pta", 6),)),
        ("pta_hydrorefiner", "pta_powder", "pta_oxidizer", "reforming_catalyst",
         (("hydrogen", 200), ("process_water", 350)), (("waste_water", 250),),
         (("crude_pta", 6),), (("pta_powder", 6),)),
        ("eo_reactor", "ethylene_oxide", "ethylene_chlorinator", "silver_catalyst",
         (("ethylene", 350), ("oxygen", 200)), (("ethylene_oxide", 420), ("carbon_dioxide", 100)), (), ()),
        ("eo_hydrator", "ethylene_glycol", "distillation_column", None,
         (("ethylene_oxide", 420), ("process_water", 220)), (("ethylene_glycol", 600), ("diethylene_glycol", 20)), (), ()),
        ("carbonate_reactor", "ethylene_carbonate", "polymerization_reactor", "reforming_catalyst",
         (("ethylene_oxide", 400), ("carbon_dioxide", 200)), (("ethylene_carbonate", 550),), (), ()),
        ("dmc_column", "dimethyl_carbonate", "distillation_column", None,
         (("ethylene_carbonate", 550), ("methanol", 500)), (("dimethyl_carbonate", 600), ("ethylene_glycol", 420)), (), ()),
        ("dpc_reactor", "diphenyl_carbonate", "polymerization_reactor", "reforming_catalyst",
         (("dimethyl_carbonate", 600), ("phenol", 600)),
         (("diphenyl_carbonate", 660), ("methanol", 490), ("methanol_purge_gas", 10)), (), ()),
        ("cumene_reactor", "cumene", "aromatics_unit", "reforming_catalyst",
         (("benzene", 400), ("propylene", 200)), (("cumene", 570),), (), ()),
        ("phenol_unit", "phenol", "polymerization_reactor", None,
         (("cumene", 570), ("oxygen", 230)), (("phenol", 500), ("acetone", 280)), (), ()),
        ("bpa_reactor", "bisphenol_a", "crystallizer", "reforming_catalyst",
         (("phenol", 500), ("acetone", 280)), (("waste_water", 160),), (), (("bisphenol_a", 6),)),
        ("ammoxidation_reactor", "acrylonitrile", "ammonia_converter", "ammoxidation_catalyst",
         (("propylene", 400), ("ammonia", 300), ("oxygen", 200)), (("acrylonitrile", 500), ("acetonitrile", 150)),
         (), (("ammonium_sulfate", 2),)),
        ("cyclohexane_reactor", "cyclohexane", "polymerization_reactor", "reforming_catalyst",
         (("benzene", 400), ("hydrogen", 220)), (("cyclohexane", 600),), (), ()),
        ("ka_oil_oxidizer", "ka_oil", "distillation_column", None,
         (("cyclohexane", 600), ("oxygen", 200)), (("ka_oil", 740),), (), ()),
        ("adipic_acid_reactor", "adipic_acid", "polymerization_reactor", None,
         (("ka_oil", 740), ("nitric_acid", 300)), (), (), (("adipic_acid", 6),)),
        ("adiponitrile_reactor", "adiponitrile", "polymerization_reactor", "reforming_catalyst",
         (("ammonia", 300),), (("adiponitrile", 480), ("waste_water", 180)), (("adipic_acid", 6),), ()),
        ("hmda_reactor", "hexamethylenediamine", "cyclohexane_reactor", "reforming_catalyst",
         (("adiponitrile", 480), ("hydrogen", 250)), (("hexamethylenediamine", 700),), (), ()),
        ("mma_oxidizer", "methacrylic_acid", "polymerization_reactor", "reforming_catalyst",
         (("raffinate_c4", 400), ("oxygen", 230)), (("methacrylic_acid", 500),), (), ()),
        ("mma_esterifier", "methyl_methacrylate", "distillation_column", None,
         (("methacrylic_acid", 500), ("methanol", 250)), (("methyl_methacrylate", 600), ("waste_water", 100)), (), ()),
        ("silicon_furnace", "industrial_silicon", "electric_furnace", None,
         (), (("carbon_dioxide", 350),), (("minecraft:quartz", 5), ("carbon_electrode", 1)), (("industrial_silicon", 4),)),
        ("methyl_chloride_reactor", "methyl_chloride", "ethylene_chlorinator", "reforming_catalyst",
         (("methanol", 450), ("hydrogen_chloride", 500)), (("methyl_chloride", 700), ("waste_water", 220)), (), ()),
        ("direct_process_reactor", "crude_silane", "fluidized_bed_reactor", "reforming_catalyst",
         (("methyl_chloride", 700),), (("crude_silane", 750),), (("industrial_silicon", 4),), ()),
        ("silane_hydrolyzer", "siloxane", "polymerization_reactor", None,
         (("dimethyldichlorosilane", 700), ("process_water", 300)), (("siloxane", 470), ("hydrogen_chloride", 480)), (), ()),
        ("ech_unit", "epichlorohydrin", "ethylene_chlorinator", None,
         (("propylene", 400), ("chlorine", 300), ("caustic_solution", 400)), (("epichlorohydrin", 550), ("raw_brine", 500)),
         (), ()),
    )
    fittings = {
        "px_separator": "filter_segment", "pta_oxidizer": "agitator_drive", "eo_hydrator": "cooling_trough",
        "carbonate_reactor": "copper_coil", "dmc_column": "spiral_stair", "dpc_reactor": "valve_station",
        "phenol_unit": "exchanger_shell", "cyclohexane_reactor": "compressor_casing",
        "ka_oil_oxidizer": "reactor_jacket", "adipic_acid_reactor": "column_manway",
        "adiponitrile_reactor": "column_shell", "mma_oxidizer": "radiant_coil",
        "mma_esterifier": "column_head", "silane_hydrolyzer": "insulated_pipe",
    }
    for machine, result, body, catalyst, feeds, products, inputs, outputs in columns:
        yield assembly(machine, ("steel_plate", catalyst or "machine_casing", "steel_plate"),
                       ("electric_motor", body, fittings.get(machine, "process_pipe")),
                       ("advanced_circuit", "insulated_ev_cable", "advanced_circuit"))
        yield batch(machine, result, 160, 640, feed=feeds, products=products,
                    inputs=inputs, outputs=outputs, catalyst=catalyst)

    yield assembly("ammoxidation_catalyst", ("activated_alumina", "minecraft:iron_ingot", "activated_alumina"))
    yield batch("scrubber", "acetic_acid", 100, 24, feed=(("acetic_acid_vapor", 970),),
                products=(("acetic_acid", 970),), utilities=("cooling_water",))
    yield batch("distillation_column", "dimethyldichlorosilane", 120, 24, feed=(("crude_silane", 750),),
                products=(("dimethyldichlorosilane", 700),), outputs=(("heavy_residue", 1),))
    yield batch("dryer", "fertilizer", 60, 24, inputs=(("ammonium_sulfate", 2),),
                outputs=(("minecraft:bone_meal", 6),))


def pet():
    for name, component, base in (
        ("vacuum_pump", "vacuum_segment", "air_compressor"),
        ("pet_slurry_tank", "agitator_drive", "polymerization_reactor"),
        ("pet_esterifier", "reactor_jacket", "polymerization_reactor"),
        ("pet_prepolymerizer", "insulated_pipe", "pet_esterifier"),
        ("pet_finisher", "vacuum_pump", "pet_prepolymerizer"),
        ("eg_recovery_column", "exchanger_shell", "distillation_column"),
        ("ssp_reactor", "hopper_dryer", "dehumidifying_dryer"),
        ("nitrogen_purifier", "filter_segment", "air_rectifier"),
        ("stretch_blow_molder", "preform_mold", "extrusion_blow_molder"),
    ):
        yield assembly(name, ("steel_plate", component, "steel_plate"),
                       ("electric_motor", base, "process_pipe"),
                       ("advanced_circuit", "insulated_ev_cable", "advanced_circuit"))
    yield assembly("preform_mold", ("steel_plate", "iron_stick", "steel_plate"),
                   ("steel_plate", "steel_plate", "steel_plate"))
    yield assembly("polyester_complex", ("pet_esterifier", "plant_casing", "pet_slurry_tank"),
                   ("pet_finisher", "energy_hatch_iv", "eg_recovery_column"))
    yield assembly("ssp_tower", ("crystallizer", "plant_casing", "column_shell"),
                   ("ssp_reactor", "energy_hatch_iv", "nitrogen_purifier"))
    yield batch("pet_slurry_tank", "pet_slurry", 100, 320,
                inputs=(("pta_powder", 8),), feed=(("ethylene_glycol", 1000),), products=(("pet_slurry", 1800),))
    yield batch("pet_esterifier", "first", 120, 512, feed=(("pet_slurry", 1800),),
                products=(("pet_first_ester", 1450), ("waste_water", 300)),
                card=("pet_esterification", {"esterification_pass": 1}))
    yield batch("pet_esterifier", "second", 120, 512, feed=(("pet_first_ester", 1450),),
                products=(("pet_second_ester", 1300), ("waste_water", 100)),
                card=("pet_esterification", {"esterification_pass": 2}))
    yield batch("pet_prepolymerizer", "pet_oligomer", 160, 576, feed=(("pet_second_ester", 1300),),
                products=(("pet_oligomer", 1150), ("ethylene_glycol_vapor", 100)))
    yield batch("pet_finisher", "pet_melt", 200, 640, feed=(("pet_oligomer", 1150),),
                products=(("pet_melt", 1000), ("ethylene_glycol_vapor", 100)), utilities=("vacuum",))
    yield batch("eg_recovery_column", "ethylene_glycol", 140, 448, feed=(("ethylene_glycol_vapor", 100),),
                products=(("ethylene_glycol", 98), ("diethylene_glycol", 2)), utilities=("cooling_water",))
    yield batch("strand_pelletizer", "pet_fiber_chip", 100, 24, feed=(("pet_melt", 1000),),
                outputs=(("pet_fiber_chip", 10),), utilities=("cooling_water",))
    yield batch("dryer", "pet_film_chip", 150, 24, inputs=(("pet_fiber_chip", 10),),
                outputs=(("pet_film_chip", 10),))
    yield batch("crystallizer", "pet_crystallized_chip", 160, 24, feed=(("pet_melt", 600),),
                outputs=(("pet_crystallized_chip", 6),), utilities=("cooling_water",))
    yield batch("dehumidifying_dryer", "pet_crystallized_chip", 200, 24, inputs=(("pet_fiber_chip", 6),),
                outputs=(("pet_crystallized_chip", 6),))
    yield batch("ssp_reactor", "pet_bottle_chip", 800, 768,
                inputs=(("pet_crystallized_chip", 6),), feed=(("nitrogen", 1000),),
                outputs=(("pet_bottle_chip", 6),), products=(("aldehyde_nitrogen", 1000),),
                rejects={"pet_fiber_chip": "needs_crystallization"})
    yield batch("nitrogen_purifier", "nitrogen", 90, 352, feed=(("aldehyde_nitrogen", 1000),),
                products=(("nitrogen", 990), ("aldehyde_offgas", 10)), catalyst="activated_carbon")
    yield batch("dryer", "pet_industrial_chip", 320, 24,
                inputs=(("pet_bottle_chip", 12),), outputs=(("pet_industrial_chip", 10),))
    yield batch("injection_molder", "pet_preform", 140, 96,
                inputs=(("pet_bottle_chip", 6),), outputs=(("pet_preform", 5), ("sprue", 1)),
                catalyst="preform_mold", utilities=("cooling_water",))
    yield batch("stretch_blow_molder", "pet_bottle", 130, 512, inputs=(("pet_preform", 5),),
                outputs=(("pet_bottle", 5),), catalyst="preform_mold", utilities=("air", "cooling_water"))
    yield batch("stretch_blow_molder", "bottled_water", 80, 192, inputs=(("pet_bottle", 5),),
                feed=(("process_water", 1000),), outputs=(("bottled_water", 5),))
    yield batch("vent_stack", "aldehyde_offgas", 20, 0, feed=(("aldehyde_offgas", 10),))
    yield batch("vent_stack", "oxygen", 20, 0, feed=(("oxygen", 250),))
    yield batch("vent_stack", "glycol_residue", 20, 0, feed=(("diethylene_glycol", 20),))
    yield batch("scrubber", "process_effluent", 80, 24, feed=(("waste_water", 250),),
                products=(("process_water", 200),))
    yield batch("vent_stack", "process_effluent", 20, 0, feed=(("waste_water", 100),))
