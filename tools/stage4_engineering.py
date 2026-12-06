"""Engineering resin routes built on the stage 4 monomer lines."""
from polymer_recipes import batch


def recipes(assembly):
    for name, hardware, body in (
        ("graft_reactor", "agitator_drive", "emulsion_reactor"),
        ("san_reactor", "vacuum_segment", "styrene_stirred_reactor"),
        ("nylon_salt_tank", "tank_wall", "polymerization_reactor"),
        ("nylon_polycondenser", "insulated_pipe", "nylon_salt_tank"),
        ("pc_transesterifier", "valve_station", "dpc_reactor"),
        ("pc_finisher", "vacuum_pump", "pc_transesterifier"),
        ("pmma_prepolymerizer", "agitator_drive", "styrene_stirred_reactor"),
        ("pmma_casting_cell", "platen", "pmma_prepolymerizer"),
        ("epoxy_reactor", "column_manway", "polymerization_reactor"),
    ):
        yield assembly(name, ("steel_plate", hardware, "steel_plate"), ("electric_motor", body, "process_pipe"),
                       ("advanced_circuit", "insulated_ev_cable", "advanced_circuit"))
    yield batch("emulsion_reactor", "polybutadiene_latex", 120, 288, feed=(("butadiene", 500), ("process_water", 400)),
                products=(("polybutadiene_latex", 800),), utilities=("cooling_water",))
    yield batch("graft_reactor", "graft_latex", 160, 640,
                feed=(("polybutadiene_latex", 800), ("styrene", 250), ("acrylonitrile", 240)),
                products=(("graft_latex", 1200),), utilities=("cooling_water",))
    yield batch("coagulation_tank", "graft_crumb", 100, 24, inputs=(("calcium_carbonate", 1),),
                feed=(("graft_latex", 1200),), outputs=(("graft_crumb", 12),), products=(("waste_water", 450),))
    yield batch("dewatering_extruder", "drained_graft_crumb", 100, 224, inputs=(("graft_crumb", 12),),
                outputs=(("drained_graft_crumb", 10),), products=(("waste_water", 380),))
    yield batch("dryer", "abs_graft_powder", 140, 24,
                inputs=(("drained_graft_crumb", 10),), outputs=(("abs_graft_powder", 8),))
    yield batch("san_reactor", "san_prepolymer", 140, 512, feed=(("styrene", 560), ("acrylonitrile", 400)),
                products=(("san_prepolymer", 900),), utilities=("cooling_water",))
    yield batch("vacuum_devolatilizer", "san_resin", 110, 320, feed=(("san_prepolymer", 900),),
                outputs=(("san_resin", 12),), products=(("styrene", 50), ("acrylonitrile", 40)))
    yield batch("nylon_salt_tank", "nylon_salt", 150, 496, inputs=(("adipic_acid", 6),),
                feed=(("hexamethylenediamine", 700), ("deionized_water", 100)), outputs=(("nylon_salt", 12),))
    yield batch("nylon_polycondenser", "nylon_melt", 170, 624, inputs=(("nylon_salt", 12),),
                products=(("nylon_melt", 1000), ("waste_water", 180)), utilities=("vacuum",))
    yield batch("strand_pelletizer", "pa66_chip", 120, 24, feed=(("nylon_melt", 1000),),
                outputs=(("pa66_chip", 10),), utilities=("cooling_water",))
    yield batch("pc_transesterifier", "pc_oligomer", 160, 640, inputs=(("bisphenol_a", 6),),
                feed=(("diphenyl_carbonate", 660),), products=(("pc_oligomer", 900), ("phenol", 400)),
                catalyst="reforming_catalyst")
    yield batch("pc_finisher", "pc_melt", 180, 704, feed=(("pc_oligomer", 900),),
                products=(("pc_melt", 800), ("phenol", 194)), utilities=("vacuum",))
    yield batch("strand_pelletizer", "pc_general_pellet", 120, 24, feed=(("pc_melt", 800),),
                outputs=(("pc_general_pellet", 10),), utilities=("cooling_water",))
    yield batch("dryer", "pc_optical_pellet", 320, 24, inputs=(("pc_general_pellet", 10),),
                outputs=(("pc_optical_pellet", 8),))
    yield batch("pmma_prepolymerizer", "pmma_prepolymer", 140, 512, feed=(("methyl_methacrylate", 600),),
                products=(("pmma_prepolymer", 550),), catalyst="reforming_catalyst")
    yield batch("pmma_casting_cell", "pmma_sheet", 180, 576, feed=(("pmma_prepolymer", 550),),
                outputs=(("pmma_sheet", 4),), utilities=("cooling_water",))
    yield batch("polymerization_reactor", "pmma_pellet", 180, 96,
                feed=(("methyl_methacrylate", 600), ("process_water", 300)),
                products=(("waste_water", 280),), outputs=(("pmma_pellet", 6),), catalyst="reforming_catalyst")
    yield batch("polymerization_reactor", "silicone_gum", 180, 96, feed=(("siloxane", 470),),
                outputs=(("silicone_gum", 6),), card=("silicone", {"silicone_grade": 1}))
    yield batch("polymerization_reactor", "silicone_oil", 160, 96, feed=(("siloxane", 470),),
                products=(("silicone_oil", 440),), card=("silicone", {"silicone_grade": 2}))
    yield batch("internal_mixer", "silicone_rubber", 150, 352,
                inputs=(("silicone_gum", 6), ("carbon_black", 2)), outputs=(("silicone_rubber", 8),))
    yield batch("xlpe_crosslinker", "silicone_iv_cable", 140, 480,
                inputs=(("iv_conductor", 4), ("silicone_rubber", 4)),
                outputs=(("insulated_iv_cable", 4),), utilities=("cooling_water",))
    yield batch("vulcanizer", "silicone_seal", 120, 96,
                inputs=(("silicone_rubber", 4),), outputs=(("silicone_seal", 8),),
                catalyst="seal_mold", utilities=("steam",))
    yield batch("epoxy_reactor", "liquid_epoxy", 160, 640, inputs=(("bisphenol_a", 6),),
                feed=(("epichlorohydrin", 550), ("caustic_solution", 300)),
                products=(("liquid_epoxy", 600), ("raw_brine", 230)))
    yield batch("vent_stack", "methanol_purge", 20, 0, feed=(("methanol_purge_gas", 10),))
