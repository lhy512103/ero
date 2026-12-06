"""Stage 4 surface finishing, packaging and assembly."""
from polymer_recipes import batch


def recipes(assembly):
    for name, fixture, base in (
        ("paint_mixer", "agitator_drive", "pet_slurry_tank"),
        ("surface_pretreater", "burner_block", "fired_heater"),
        ("paint_booth", "louver_vent", "surface_pretreater"),
        ("curing_oven", "convection_bank", "fired_heater"),
        ("plating_tank", "tank_wall", "coagulation_tank"),
        ("gravure_printer", "nip_roll", "film_slitter"),
        ("laminator", "tie_bar", "calender"),
        ("bag_maker", "platen", "gravure_printer"),
        ("laser_marker", "advanced_circuit", "cnc_machining_center"),
        ("ultrasonic_welder", "tie_bar", "compression_press"),
        ("hot_plate_welder", "barrel_heater", "compression_press"),
    ):
        yield assembly(name, ("steel_plate", fixture, "steel_plate"), ("electric_motor", base, "process_pipe"),
                       ("advanced_circuit", "insulated_ev_cable", "advanced_circuit"))
    yield assembly("coating_line", ("surface_pretreater", "plant_casing", "paint_booth"),
                   ("curing_oven", "energy_hatch_iv", "louver_vent"))

    yield assembly("pigment", ("minecraft:bone_meal", "carbon_black"))
    yield assembly("coating_resin", ("solid_epoxy", "minecraft:slime_ball"))
    yield batch("paint_mixer", "industrial_paint", 100, 352,
                inputs=(("coating_resin", 4), ("pigment", 1)), feed=(("acetone", 400),),
                products=(("industrial_paint", 500),))
    yield batch("injection_molder", "abs_housing_half", 120, 112, inputs=(("abs_general_pellet", 4),),
                outputs=(("abs_housing_half", 2),), catalyst="housing_mold", utilities=("cooling_water",))
    yield batch("injection_molder", "platable_abs", 120, 112, inputs=(("abs_plating_pellet", 4),),
                outputs=(("platable_abs", 2),), catalyst="housing_mold", utilities=("cooling_water",))
    yield batch("ultrasonic_welder", "welded_housing", 120, 448,
                inputs=(("abs_housing_half", 2),), outputs=(("welded_housing", 1),))
    yield batch("surface_pretreater", "pretreated_housing", 100, 384, inputs=(("welded_housing", 1),),
                feed=(("oxygen", 100),), outputs=(("pretreated_housing", 1),))
    for level, (feed, output) in enumerate((
        ("pretreated_housing", "primed_housing"), ("primed_housing", "wet_painted_housing")
    ), start=1):
        yield batch("paint_booth", output, 110, 512, inputs=((feed, 1),),
                    feed=(("industrial_paint", 200),), outputs=((output, 1),),
                    products=(("paint_overspray", 60),), card=("paint_coat", {"coat": level}))
    yield batch("solvent_recovery_tower", "paint_recovery", 80, 24, feed=(("paint_overspray", 600),),
                products=(("acetone", 300),))
    yield batch("curing_oven", "painted_housing", 160, 512, inputs=(("wet_painted_housing", 1),),
                outputs=(("painted_housing", 1),), utilities=("steam",))
    for level, (feed, solution, output) in enumerate((
        ("platable_abs", "sulfuric_acid", "etched_abs"), ("etched_abs", "hydrogen_chloride", "activated_abs"),
        ("activated_abs", "nickel_plating_bath", "nickel_coated_abs"),
        ("nickel_coated_abs", "copper_nickel_bath", "metalized_abs"),
        ("metalized_abs", "chrome_finish_bath", "chrome_trim"),
    ), start=1):
        yield batch("plating_tank", output, 120, 496, inputs=((feed, 1),), feed=((solution, 160),),
                    outputs=((output, 1),), products=(("spent_plating_bath", 100),),
                    card=("plating_stage", {"plating_pass": level}),
                    rejects=dict.fromkeys(("abs_general_pellet", "abs_high_impact_pellet", "abs_housing_half"),
                                         "needs_plating_grade"))
    for suffix, metals in (
        ("nickel_plating_bath", ("nickel_ingot",)), ("copper_nickel_bath", ("nickel_ingot", "minecraft:copper_ingot")),
        ("chrome_finish_bath", ("nickel_ingot", "minecraft:redstone")),
    ):
        yield batch("paint_mixer", suffix, 100, 352,
                    inputs=tuple((metal, 1) for metal in metals), feed=(("deionized_water", 640),),
                    products=((suffix, 640),))
    yield batch("scrubber", "plating_recovery", 120, 24, feed=(("spent_plating_bath", 640),),
                outputs=(("nickel_ingot", 1),), products=(("waste_water", 360),))
    for resin in ("bopp", "bopet"):
        yield batch("gravure_printer", resin, 90, 384,
                    inputs=(("finished_" + resin + "_film_roll", 4), ("pigment", 1)), outputs=(("printed_film", 4),))
    yield batch("laminator", "packaging", 120, 448, inputs=(("printed_film", 4), ("aluminium_foil", 4)),
                outputs=(("laminated_film", 4),))
    yield batch("bag_maker", "packaging_bag", 90, 352, inputs=(("laminated_film", 4),),
                outputs=(("packaging_bag", 8),))
    yield batch("laser_marker", "marked_housing", 90, 432, inputs=(("painted_housing", 1),),
                outputs=(("marked_housing", 1),))
    yield batch("hot_plate_welder", "industrial_tank", 140, 512,
                inputs=(("rotomolded_tank", 1), ("silicone_seal", 2)), outputs=(("sealed_storage_tank", 1),))
    for name, rows in (
        ("electric_fan", (("painted_housing", "electric_motor", "insulated_copper_cable"),)),
        ("rc_car", (("marked_housing", "electric_motor", "advanced_circuit"), ("rubber_tire", "re_battery", "rubber_tire"))),
    ):
        id_, recipe = assembly(name, *rows)
        recipe["type"] = "iuce:crafting"
        yield id_, recipe
