"""Stage 4 film, fiber and plastic forming."""
from polymer_recipes import batch


def recipes(assembly):
    for name, part, base in (
        ("mdo_stretcher", "nip_roll", "cast_film_line"),
        ("tenter_frame", "cross_bracing", "mdo_stretcher"),
        ("film_slitter", "cutter", "cast_film_line"),
        ("melt_spinner", "film_die_block", "strand_pelletizer"),
        ("draw_texturing_machine", "haul_off", "melt_spinner"),
        ("rotomolder", "tie_bar", "extrusion_blow_molder"),
        ("glass_fiber_furnace", "refractory_bricks", "silicon_furnace"),
        ("pultruder", "cooling_trough", "single_screw_extruder"),
        ("compression_press", "platen", "thermoformer"),
        ("loom", "haul_off", "cast_film_line"),
    ):
        yield assembly(name, ("steel_plate", part, "steel_plate"), ("electric_motor", base, "process_pipe"),
                       ("advanced_circuit", "insulated_ev_cable", "advanced_circuit"))
    for name, middle in (("float_mold", "plate"), ("large_tank_mold", "tank_shell"),
                         ("boat_hull_mold", "hull_plate"), ("gear_mold", "iron_gear")):
        center = {"plate": "dense_iron_plate", "hull_plate": "steel_grating"}.get(middle, middle)
        yield assembly(name, ("steel_plate", center, "steel_plate"), ("steel_plate", "platen", "steel_plate"))
    yield assembly("biaxial_orientation_line", ("mdo_stretcher", "plant_casing", "tenter_frame"),
                   ("film_slitter", "energy_hatch_iv", "haul_off"))
    yield assembly("spinning_tower", ("melt_spinner", "plant_casing", "process_pipe"),
                   ("draw_texturing_machine", "energy_hatch_iv", "column_shell"))
    for resin, feed, cast, drawn in (
        ("pet", "pet_film_chip", "cast_sheet", "mdo_film"),
        ("pp", "pp_homopolymer_pellet", "pp_cast_sheet", "pp_mdo_film"),
    ):
        film = "bo" + resin + "_film_roll"
        yield batch("cast_film_line", "sheet_" + resin, 120, 272, inputs=((feed, 6),),
                    outputs=((cast, 6),), catalyst="sheet_die", utilities=("cooling_water",),
                    rejects={"pet_bottle_chip": "needs_film_grade", "pet_fiber_chip": "needs_film_grade"}
                    if resin == "pet" else None)
        yield batch("mdo_stretcher", resin, 140, 1280, inputs=((cast, 6),), outputs=((drawn, 6),))
        yield batch("tenter_frame", resin, 160, 1536, inputs=((drawn, 6),),
                    feed=(("high_pressure_steam", 100), ("process_water", 200)),
                    outputs=((film, 6),), utilities=("cooling_water",))
        yield batch("film_slitter", resin, 90, 384,
                    inputs=((film, 6),), outputs=(("finished_" + film, 5), ("waste_film", 1)))
    for name, feed, poy, yarn in (
        ("pet", "pet_fiber_chip", "polyester_poy", "polyester_yarn"),
        ("industrial", "pet_industrial_chip", "industrial_poy", "industrial_yarn"),
        ("nylon", "pa66_chip", "nylon_poy", "nylon_yarn"),
        ("pp", "pp_random_pellet", "pp_poy", "pp_yarn"),
    ):
        yield batch("melt_spinner", name, 130, 512, inputs=((feed, 6),),
                    outputs=((poy, 6),), utilities=("cooling_water",))
        yield batch("draw_texturing_machine", name, 120, 384,
                    inputs=((poy, 6),), outputs=((yarn, 6),))
    for suffix, yarn, fabric in (
        ("filter", "pp_yarn", "filter_cloth"), ("canvas", "polyester_yarn", "canvas"),
        ("parachute", "nylon_yarn", "parachute_cloth"), ("backing", "industrial_yarn", "fabric_backing"),
        ("glass_fiber", "glass_fiber", "glass_fiber_cloth"),
    ):
        yield batch("loom", suffix, 140, 96, inputs=((yarn, 6),), outputs=((fabric, 3),))
    for name, mold, result in (
        ("float", "float_mold", "plastic_float"), ("tank", "large_tank_mold", "rotomolded_tank"),
        ("hull", "boat_hull_mold", "plastic_boat_hull"),
    ):
        yield batch("rotomolder", name, 200, 640, inputs=(("hdpe_blow_molding_powder", 16),),
                    outputs=((result, 1),), catalyst=mold, utilities=("steam", "cooling_water"))
    yield batch("glass_fiber_furnace", "glass_fiber", 160, 576, inputs=(("minecraft:glass", 6),),
                outputs=(("glass_fiber", 6),))
    for suffix, product in (("profiles", "frp_profile"), ("grating", "frp_grating")):
        yield batch("pultruder", suffix, 140 if suffix == "profiles" else 210, 480,
                    inputs=(("glass_fiber" if suffix == "profiles" else "glass_fiber_cloth", 6),),
                    feed=(("liquid_epoxy", 500),), outputs=((product, 6),))
    yield "metal_former/rolling_aluminium_foil", {
        "type": "iuce:machine", "machine_type": "metal_former_rolling", "input": "iuce:aluminium_plate",
        "result": {"id": "iuce:aluminium_foil", "count": 4}, "energy": 3200, "time": 100,
    }
    yield batch("crystallizer", "epoxy_prepreg", 100, 24, feed=(("liquid_epoxy", 500),),
                outputs=(("solid_epoxy", 4),))
    yield batch("compression_press", "copper_clad_laminate", 160, 640,
                inputs=(("glass_fiber_cloth", 2), ("copper_plate", 2), ("solid_epoxy", 2)),
                outputs=(("copper_clad_laminate", 4),))
    yield batch("calender", "backed_faux_leather", 120, 272,
                inputs=(("soft_pvc_dry_blend", 4), ("fabric_backing", 2)),
                outputs=(("faux_leather", 6),), catalyst="sheet_die", utilities=("cooling_water",))
