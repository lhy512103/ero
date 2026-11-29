"""Integrated polymer and VCM routes, compiled from their small-machine steps."""

from polymer_recipes import SLURRY_GRADES


def route(family, options, steps, utilities):
    return {"card": {"family": family, "options": options}, "steps": steps, "utilities": utilities}


def finish(resin):
    cutter = "bio_pe_pellet" if resin == "hdpe_injection" else resin
    return [("compounding_extruder/" + resin, 1), ("strand_pelletizer/" + cutter, 2 if resin == "hdpe_injection" else 1)]


def polyolefins():
    for index, grade in enumerate(("film", "cable"), 1):
        resin = "ldpe_" + grade
        yield resin, route("pe_tubular", {"ldpe_grade": index}, [
            ("pe_primary_compressor/ethylene", 3), ("pe_primary_compressor/recovered_ethylene", 2),
            ("pe_high_pressure_compressor/ethylene", 4), ("pe_tubular_reactor/" + resin, 4),
            ("pe_high_pressure_separator/" + resin, 4), ("pe_low_pressure_separator/" + resin, 4),
            ("pe_recycle_cooler/ethylene", 4), ("strand_pelletizer/" + resin, 4),
        ], ["cooling_water"])
    for index, (monomer, grades) in enumerate(zip(("homopolymer", "butene", "hexene"), SLURRY_GRADES), 1):
        for weight, grade in enumerate(grades, 1):
            resin = "hdpe_" + grade
            card_id = f"{monomer}_{weight}"
            yield "slurry_" + card_id, route("pe_slurry", {"comonomer": index, "molecular_weight": weight}, [
                ("pe_slurry_reactor/" + card_id, 1), ("pe_flash_drum/" + resin, 1), ("centrifuge/" + resin, 1),
                ("dryer/" + resin, 1), ("solvent_recovery_tower/hexane", 1), *finish(resin),
            ], ["steam", "cooling_water"])
    recycle = [("pe_cycle_cooler/recycle", 1), ("pe_cycle_compressor/recycle", 1)]
    for index, resin in enumerate(("hdpe_film", "lldpe_film"), 2):
        yield "gas_" + resin, route("pe_gas", {"comonomer": index}, [
            ("fluidized_bed_reactor/" + resin, 1), *recycle,
            ("polymer_degasser/" + resin, 1), *finish(resin),
        ], ["cooling_water"])
    for index, grade in enumerate(("homopolymer", "random"), 1):
        resin = "pp_" + grade
        finishing = [("polymer_degasser/" + resin, 1), *finish(resin)]
        yield "bulk_" + resin, route("pp_bulk", {"pp_grade": index}, [
            ("pp_loop_reactor/" + grade, 1), ("pp_flash_drum/" + resin, 1),
            ("pp_recovery_compressor/propylene", 1), *finishing,
        ], ["cooling_water"])
        yield "gas_" + resin, route("pp_gas", {"pp_grade": index}, [
            ("fluidized_bed_reactor/" + resin, 1), *recycle, *finishing,
        ], ["cooling_water"])
    yield "combined_pp_impact", route("pp_combined", {"pp_grade": 3}, [
        ("pp_loop_reactor/impact_precursor", 1), ("pp_flash_drum/combined_feed", 1),
        ("pp_recovery_compressor/propylene", 1), ("fluidized_bed_reactor/pp_impact", 1), *recycle,
        ("polymer_degasser/pp_impact", 1), *finish("pp_impact"),
    ], ["cooling_water"])


def chloralkali():
    yield "carbide", route("vcm_route", {"vcm_feed": 1}, [
        ("membrane_cell/electrolysis", 10), ("hcl_furnace/synthesis", 10), ("vcm_converter/crude_vcm", 20),
        ("scrubber/vcm_gas", 20), ("gas_compressor/liquefied_vcm", 10),
        ("distillation_column/topped_vcm", 10), ("distillation_column/vinyl_chloride", 9),
    ], ["steam", "cooling_water"])
    yield "ethylene", route("vcm_route", {"vcm_feed": 2}, [
        ("membrane_cell/electrolysis", 1), ("ethylene_chlorinator/direct", 1),
        ("oxychlorination_reactor/oxychlorination", 1), ("edc_distillation_column/edc", 2),
        ("edc_cracking_furnace/cracking", 2), ("edc_quench_boiler/edc_cracking", 2),
        ("vcm_rectifier/ethylene", 1),
    ], ["air", "steam", "cooling_water"])
