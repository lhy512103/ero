"""Stage 3 polymer routes and grade-specific finishing recipes."""

from cracker_recipes import process


def item(name):
    return name if ":" in name else "iuce:" + name


def stack_input(name, count):
    return {"item": item(name), "count": count}


def stack_output(name, count):
    return {"id": item(name), "count": count}


def batch(machine, suffix, ticks, eut, *, feed=(), products=(), inputs=(), outputs=(),
          utilities=(), card=None, catalyst=None):
    recipe = process(machine, ticks, eut, feed, products, utilities)
    if inputs:
        recipe["items"] = [stack_input(*entry) for entry in inputs]
    if outputs:
        recipe["results"] = [stack_output(*entry) for entry in outputs]
    if card:
        family, options = card
        recipe["card"] = {"family": family, "options": options}
    if catalyst:
        recipe["catalyst"] = {"item": item(catalyst)}
    return machine + "/" + suffix, recipe


SLURRY_GRADES = (
    ("pipe", "blow_molding", "injection"),
    ("pipe", "blow_molding", "injection"),
    ("film", "film", "injection"),
)


def high_pressure():
    yield batch("pe_primary_compressor", "ethylene", 60, 384,
                feed=(("ethylene", 1000),), products=(("compressed_ethylene", 1000),))
    yield batch("pe_primary_compressor", "recovered_ethylene", 30, 288,
                feed=(("ethylene_recycle", 500),), products=(("compressed_ethylene", 500),))
    yield batch("pe_high_pressure_compressor", "ethylene", 80, 1800,
                feed=(("compressed_ethylene", 1000),), products=(("high_pressure_ethylene", 1000),),
                utilities=("cooling_water",))
    yield batch("pe_recycle_cooler", "ethylene", 60, 224,
                feed=(("waxy_ethylene", 250),), products=(("ethylene_recycle", 250),),
                outputs=(("pe_wax", 1),), utilities=("cooling_water",))
    for grade, initiator in (("film", "initiator"), ("cable", "pe_cable_initiator")):
        resin = "ldpe_" + grade
        yield batch("pe_tubular_reactor", resin, 160, 1536,
                    feed=(("high_pressure_ethylene", 1000),), products=((resin + "_effluent", 1000),),
                    inputs=((initiator, 1),), utilities=("cooling_water",))
        yield batch("pe_high_pressure_separator", resin, 70, 512,
                    feed=((resin + "_effluent", 1000),),
                    products=((resin + "_melt", 800), ("waxy_ethylene", 200)))
        yield batch("pe_low_pressure_separator", resin, 70, 384,
                    feed=((resin + "_melt", 800),), products=(("waxy_ethylene", 50),),
                    outputs=((resin + "_strand", 8),))
        yield batch("strand_pelletizer", resin, 80, 16, inputs=((resin + "_strand", 8),),
                    outputs=((resin + "_pellet", 8),), utilities=("cooling_water",))


def slurry():
    # All nine cards flow through four composition-specific streams. Wax and the solvent
    # are shared so the grade can be changed without draining the return manifold.
    for index, (monomer, grades) in enumerate(zip((None, "butene", "hexene"), SLURRY_GRADES), 1):
        for weight, grade in enumerate(grades, 1):
            resin = "hdpe_" + grade
            extra = ((monomer, 50),) if monomer else ()
            yield batch("pe_slurry_reactor", f"{monomer or 'homopolymer'}_{weight}", 160, 400,
                        feed=(("ethylene", 950 if monomer else 1000), ("hexane", 1000),
                              ("hydrogen", weight * 10), *extra),
                        products=((resin + "_slurry", 2000),),
                        card=("pe_slurry", {"comonomer": index, "molecular_weight": weight}),
                        catalyst="polyolefin_catalyst", utilities=("cooling_water",))
    yield batch("solvent_recovery_tower", "hexane", 100, 96,
                feed=(("hexane_mother_liquor", 1000),), products=(("hexane", 980),),
                outputs=(("pe_wax", 1),), utilities=("steam",))
    for grade in dict.fromkeys(grade for row in SLURRY_GRADES for grade in row):
        resin = "hdpe_" + grade
        yield batch("pe_flash_drum", resin, 70, 256,
                    feed=((resin + "_slurry", 2000),), products=((resin + "_flashed_slurry", 2000),))
        yield batch("centrifuge", resin, 100, 96,
                    feed=((resin + "_flashed_slurry", 2000),), products=(("hexane_mother_liquor", 1000),),
                    outputs=((resin + "_wet_powder", 8),))
        yield batch("dryer", resin, 100, 24, inputs=((resin + "_wet_powder", 8),),
                    outputs=((resin + "_powder", 8),))
        yield from solid_finishing(resin)


def solid_finishing(resin):
    name, recipe = batch("compounding_extruder", resin, 100, 64, inputs=((resin + "_powder", 8),),
                         outputs=(("strand", 8),))
    recipe["results"][0]["components"] = {"iuce:strand_product": item(resin + "_pellet")}
    yield name, recipe
    # The existing pelletizer batch accepts four strands with this same grade component.
    if resin != "hdpe_injection":
        name, recipe = batch("strand_pelletizer", resin, 80, 16,
                             outputs=((resin + "_pellet", 8),), utilities=("cooling_water",))
        recipe["items"] = [{
            "item": {"neoforge:ingredient_type": "neoforge:components", "items": "iuce:strand",
                     "components": {"iuce:strand_product": item(resin + "_pellet")}},
            "count": 8,
        }]
        yield name, recipe


def gas_phase():
    yield batch("air_rectifier", "nitrogen", 100, 96, products=(("nitrogen", 1000),),
                utilities=("air",))
    yield batch("butadiene_extractor", "butene", 60, 128,
                feed=(("raffinate_c4", 55),), products=(("butene", 40), ("refinery_gas", 15)))
    yield batch("aromatics_unit", "hexane", 70, 144,
                feed=(("naphtha", 100),), products=(("hexane", 60), ("refinery_gas", 40)))
    yield batch("aromatics_unit", "hexene", 80, 160,
                feed=(("ethylene", 100),), products=(("hexene", 100),))
    yield batch("pe_cycle_cooler", "recycle", 45, 160,
                feed=(("warm_polymer_cycle_gas", 500),), products=(("cool_polymer_cycle_gas", 500),),
                utilities=("cooling_water",))
    yield batch("pe_cycle_compressor", "recycle", 45, 288,
                feed=(("cool_polymer_cycle_gas", 500),), products=(("polymer_cycle_gas", 500),))
    yield batch("pe_cycle_compressor", "startup", 45, 288,
                feed=(("nitrogen", 500),), products=(("polymer_cycle_gas", 500),))
    for index, (monomer, resin, monomer_amount) in enumerate((
            ("butene", "hdpe_film", 40), ("hexene", "lldpe_film", 100)), 1):
        yield batch("fluidized_bed_reactor", resin, 130, 448,
                    feed=(("ethylene", 1000 - monomer_amount), (monomer, monomer_amount),
                          ("hydrogen", 10), ("polymer_cycle_gas", 500)),
                    products=(("warm_polymer_cycle_gas", 500),), outputs=((resin + "_raw_powder", 8),),
                    card=("pe_gas", {"comonomer": index + 1}), catalyst="polyolefin_catalyst")
        yield batch("polymer_degasser", resin, 75, 160,
                    feed=(("nitrogen", 100),), inputs=((resin + "_raw_powder", 8),),
                    outputs=((resin + "_powder", 8),))
        if resin == "lldpe_film":
            yield from solid_finishing(resin)


def recipes():
    yield from high_pressure()
    yield from slurry()
    yield from gas_phase()
