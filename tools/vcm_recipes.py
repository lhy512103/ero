"""Ethylene-to-VCM route and its hydrogen chloride balance."""

from polymer_recipes import batch


def recipes():
    yield batch("ethylene_chlorinator", "direct", 120, 320,
                feed=(("ethylene", 500), ("chlorine", 500)), products=(("crude_edc", 1000),),
                utilities=("cooling_water",))
    yield batch("oxychlorination_reactor", "oxychlorination", 140, 352,
                feed=(("ethylene", 500), ("hydrogen_chloride", 500)),
                products=(("crude_edc", 1000), ("process_water", 100)), utilities=("air", "cooling_water"))
    yield batch("edc_distillation_column", "edc", 100, 288,
                feed=(("crude_edc", 1000),), products=(("purified_edc", 1000),), utilities=("steam",))
    yield batch("edc_cracking_furnace", "cracking", 150, 480,
                feed=(("purified_edc", 1000),), products=(("hot_vcm", 1000),))
    yield batch("edc_quench_boiler", "edc_cracking", 60, 128,
                feed=(("hot_vcm", 1000), ("process_water", 200)),
                products=(("crude_ethylene_vcm", 500), ("hydrogen_chloride", 250), ("high_pressure_steam", 200)))
    yield batch("vcm_rectifier", "ethylene", 130, 320,
                feed=(("crude_ethylene_vcm", 1000),), products=(("vinyl_chloride", 950),),
                outputs=(("heavy_residue", 1),), utilities=("steam",))
