"""Stage 4 process and assembly recipes."""
from polymer_recipes import batch, item


def assembly(name, *rows):
    return "assembly/" + name, {
        "type": "iuce:standard_crafting",
        "input": [[item(value) if value else "minecraft:air" for value in row] for row in rows],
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
