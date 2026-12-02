"""Second-stage polymer forming recipes."""
from polymer_recipes import batch

COOLING = ("cooling_water",)
AIR = ("air",)
STEAM = ("steam",)


def recipes():
    yield batch("cast_film_line", "film", 110, 256, inputs=(("pp_random_pellet", 4),),
                outputs=(("cast_film_roll", 4),), catalyst="film_die", utilities=COOLING)
    yield batch("cast_film_line", "sheet", 110, 256, inputs=(("gpps_pellet", 4),),
                outputs=(("thermoforming_sheet", 4),), catalyst="sheet_die", utilities=COOLING)
    yield batch("extrusion_blow_molder", "pail", 120, 288, inputs=(("hdpe_blow_molding_pellet", 4),),
                outputs=(("pail_body", 2),), catalyst="pail_mold", utilities=("air", "cooling_water"))
    yield batch("extrusion_blow_molder", "tank", 150, 352, inputs=(("hdpe_blow_molding_pellet", 8),),
                outputs=(("plastic_fuel_tank", 1),), catalyst="tank_mold", utilities=("air", "cooling_water"))
    yield batch("bead_foamer", "board", 120, 256, inputs=(("eps_beads", 4),),
                outputs=(("foam_insulation_board", 4),), catalyst="sheet_die", utilities=STEAM)
    yield batch("bead_foamer", "padding", 100, 224, inputs=(("eps_beads", 2),),
                outputs=(("foam_padding", 4),), catalyst="package_mold", utilities=STEAM)
    yield batch("calender", "pvc_flooring", 120, 288, inputs=(("rigid_pvc_dry_blend", 4),),
                outputs=(("pvc_flooring", 8),), catalyst="sheet_die", utilities=COOLING)
    yield batch("calender", "pvc_film", 100, 256, inputs=(("soft_pvc_dry_blend", 4),),
                outputs=(("pvc_soft_film", 4),), catalyst="film_die", utilities=COOLING)
    yield batch("calender", "faux_leather", 120, 288, inputs=(("soft_pvc_dry_blend", 4), ("minecraft:white_wool", 2)),
                outputs=(("faux_leather", 4),), catalyst="sheet_die", utilities=COOLING)
    yield batch("calender", "rubber_sheet", 105, 256, inputs=(("milled_rubber", 4),),
                outputs=(("uncured_rubber_sheet", 4),), catalyst="sheet_die", utilities=COOLING)
    yield batch("thermoformer", "tray", 100, 224, inputs=(("thermoforming_sheet", 4),),
                outputs=(("plastic_tray", 4),), catalyst="tray_mold", utilities=AIR)
    yield batch("thermoformer", "box", 90, 192, inputs=(("thermoforming_sheet", 2),),
                outputs=(("thermoformed_box", 4),), catalyst="package_mold", utilities=AIR)
    yield batch("internal_mixer", "sbr", 100, 288,
                inputs=(("sbr_bale", 1), ("sulfur", 1), ("carbon_black", 1)),
                outputs=(("rubber_compound", 12),))
    yield batch("internal_mixer", "natural", 100, 288,
                inputs=(("rubber", 8), ("sulfur", 1), ("carbon_black", 1)),
                outputs=(("rubber_compound", 12),))
    yield batch("open_mill", "rubber", 90, 256, inputs=(("rubber_compound", 4),),
                outputs=(("milled_rubber", 4),), utilities=COOLING)
    yield batch("vulcanizer", "conveyor_belt", 160, 112,
                inputs=(("reinforced_rubber_sheet", 4),), outputs=(("reinforced_rubber_belt", 2),),
                catalyst="belt_mold", utilities=STEAM)
    yield batch("vulcanizer", "stage3_seals", 80, 96,
                inputs=(("uncured_rubber_sheet", 1),), outputs=(("rubber_seal", 8),),
                catalyst="seal_mold", utilities=STEAM)
    yield batch("vulcanizer", "tire", 170, 112,
                inputs=(("uncured_rubber_sheet", 6),), outputs=(("rubber_tire", 1),),
                catalyst="tire_mold", utilities=STEAM)
    yield batch("asphalt_mixer", "road", 100, 224,
                feed=(("asphalt", 250),), inputs=(("minecraft:gravel", 4), ("minecraft:sand", 2)),
                outputs=(("asphalt_road", 8),))
    yield batch("xlpe_crosslinker", "xlpe", 125, 288, inputs=(("ldpe_cable_pellet", 8), ("pe_cable_initiator", 1)),
                outputs=(("xlpe_insulation", 16),), utilities=("steam", "cooling_water"))
    yield batch("calender", "reinforced_rubber", 120, 288,
                inputs=(("milled_rubber", 4), ("minecraft:string", 2)),
                outputs=(("reinforced_rubber_sheet", 4),), catalyst="sheet_die", utilities=COOLING)
    yield batch("xlpe_crosslinker", "hv_cable", 100, 384,
                inputs=(("gold_cable", 4), ("xlpe_insulation", 4)),
                outputs=(("insulated_hv_cable", 4),), utilities=COOLING)
    yield batch("xlpe_crosslinker", "ev_cable", 120, 480,
                inputs=(("insulated_gold_cable", 4), ("xlpe_insulation", 8)),
                outputs=(("insulated_ev_cable", 4),), utilities=COOLING)
    yield batch("injection_molder", "hard_hat", 130, 96,
                inputs=(("pp_impact_pellet", 4),), outputs=(("hard_hat", 1), ("sprue", 1)),
                catalyst="helmet_mold", utilities=("air", "cooling_water"))
