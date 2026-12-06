"""Stage 4 recovery routes. Every sorting split is deterministic."""
from polymer_recipes import batch


RESINS = ("pe", "pp", "pet", "ps")


def recipes(assembly):
    for name, part, base in (
        ("bag_opener", "cutter", "macerator"),
        ("trommel_screen", "steel_grating", "centrifuge"),
        ("magnetic_separator", "copper_coil", "trommel_screen"),
        ("eddy_current_separator", "advanced_circuit", "trommel_screen"),
        ("air_classifier", "louver_vent", "air_compressor"),
        ("nir_sorter", "glass_fiber", "air_classifier"),
        ("color_sorter", "minecraft:glass", "nir_sorter"),
        ("float_sink_tank", "cooling_trough", "coagulation_tank"),
        ("friction_washer", "valve_station", "centrifuge"),
        ("hot_wash_tank", "tank_wall", "friction_washer"),
        ("pyrolysis_furnace", "furnace_wall", "fired_heater"),
        ("pyrolysis_oil_hydrotreater", "reactor_jacket", "cyclohexane_reactor"),
        ("pet_glycolysis_reactor", "agitator_drive", "pet_esterifier"),
    ):
        yield assembly(name, ("steel_plate", part, "steel_plate"), ("electric_motor", base, "process_pipe"),
                       ("advanced_circuit", "insulated_ev_cable", "advanced_circuit"))
    yield assembly("recycling_center", ("nir_sorter", "plant_casing", "bag_opener"),
                   ("friction_washer", "energy_hatch_iv", "filter_segment"))
    yield assembly("sorting_station", ("logistics_port_iii", "advanced_circuit", "logistics_port_iii"),
                   ("nir_sorter", "machine_casing", "conveyor_iii"))
    for name, qty in (("waste_packaging", 20), ("waste_film", 20)):
        result = "mixed_plastic_flakes" if name == "waste_packaging" else "dirty_pe_flakes"
        yield batch("bag_opener", name, 90, 352, inputs=((name, qty),), outputs=((result, qty),))
    for ruined, resin in (
        ("pet_bottle", "pet"), ("plastic_tray", "ps"), ("pp_random_pellet", "pp")
    ):
        yield batch("bag_opener", resin, 90, 352, inputs=((ruined, 10),), outputs=(("dirty_" + resin + "_flakes", 8),))
    for machine, source, output, byproduct in (
        ("trommel_screen", "mixed_plastic_flakes", "screened_plastic", "minecraft:sand"),
        ("magnetic_separator", "screened_plastic", "demagnetized_plastic", "minecraft:iron_nugget"),
        ("eddy_current_separator", "demagnetized_plastic", "metal_free_plastic", "aluminium_foil"),
        ("air_classifier", "metal_free_plastic", "rigid_plastic_flakes", "dirty_pe_flakes"),
    ):
        yield batch(machine, "sorting", 90, 384, inputs=((source, 20),), outputs=((output, 19), (byproduct, 1)))
    yield batch("nir_sorter", "rigid", 100, 448, inputs=(("rigid_plastic_flakes", 20),),
                outputs=(("dirty_pp_flakes", 10), ("dirty_pet_flakes", 9), ("mixed_plastic", 1)))
    yield batch("float_sink_tank", "mixed", 110, 384, inputs=(("rigid_plastic_flakes", 20),),
                feed=(("process_water", 300),), products=(("waste_water", 250),),
                outputs=(("dirty_pe_flakes", 14), ("mixed_plastic", 6)))
    for resin in RESINS:
        yield batch("friction_washer", resin, 110, 448, inputs=(("dirty_" + resin + "_flakes", 8),),
                    feed=(("process_water", 250),), products=(("waste_water", 220),),
                    outputs=(("wet_" + resin + "_flakes", 8),))
        yield batch("hot_wash_tank", resin, 130, 512, inputs=(("wet_" + resin + "_flakes", 8),),
                    feed=(("process_water", 200), ("caustic_solution", 50)), products=(("waste_water", 210),),
                    outputs=(("pet_flakes" if resin == "pet" else "clean_" + resin + "_flakes", 8),),
                    utilities=("steam",))
        yield batch("bag_opener", "end_of_life_" + resin, 80, 320,
                    inputs=(("recycled_" + resin + "_2", 8),), outputs=(("mixed_plastic", 8),))
    yield batch("color_sorter", "clear_pet", 90, 352, inputs=(("pet_flakes", 16),),
                outputs=(("clear_pet_flakes", 10), ("colored_pet_flakes", 5), ("mixed_plastic", 1)))
    yield batch("ssp_reactor", "bottle_to_bottle", 800, 768, inputs=(("clear_pet_flakes", 6),),
                feed=(("nitrogen", 1000),), products=(("aldehyde_nitrogen", 1000),), outputs=(("pet_bottle_chip", 6),))
    yield batch("pyrolysis_furnace", "oil", 160, 768, inputs=(("mixed_plastic", 10),),
                products=(("plastic_pyrolysis_oil", 700), ("plastic_offgas", 150)), outputs=(("carbon_black", 1),))
    yield batch("pyrolysis_oil_hydrotreater", "cracking_feed", 130, 672,
                feed=(("plastic_pyrolysis_oil", 700), ("hydrogen", 150)), products=(("naphtha", 720),),
                catalyst="reforming_catalyst")
    yield batch("pet_glycolysis_reactor", "recovered_monomer", 170, 608,
                inputs=(("pet_flakes", 6),), feed=(("ethylene_glycol", 400),), outputs=(("pet_recovered_monomer", 6),))
    yield batch("pet_slurry_tank", "pet_slurry_recovered", 100, 320, inputs=(("pet_recovered_monomer", 6),),
                feed=(("ethylene_glycol", 660),), products=(("pet_slurry", 1800),))
    for resin, monomer in (("pmma_pellet", "methyl_methacrylate"), ("gpps_pellet", "styrene")):
        yield batch("depolymerization_reactor", resin, 160, 112, inputs=((resin, 8),), products=((monomer, 600),))

    for name, feed in (
        ("wpc_floor", "recycled_pe_2"), ("wpc_railing", "recycled_pp_2"),
        ("trash_bin", "mixed_plastic"), ("traffic_barrier", "recycled_ps_2"),
    ):
        yield assembly(name, (feed, "minecraft:oak_planks", feed), (feed, "iron_stick", feed))
        yield batch("bag_opener", "scrap_" + name, 90, 352, inputs=((name, 3),), outputs=(("mixed_plastic", 3),))
