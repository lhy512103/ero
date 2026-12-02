"""The three feed balances for the steam cracker and its separation train."""

# Ethylene, propylene, mixed C4, pyrolysis gasoline, hydrogen, methane, fuel oil.
YIELDS = {
    "naphtha": (300, 150, 100, 200, 20, 150, 80),
    "ethane": (780, 20, 20, 20, 60, 100, 0),
    "propane": (400, 180, 30, 50, 20, 300, 20),
}


def process(machine, ticks, eut, inputs, outputs, utilities=()):
    def fluids(entries):
        return [{"fluid": "iuce:" + fluid, "amount": amount} for fluid, amount in entries if amount]

    recipe = {
        "type": "iuce:process",
        "machine": machine,
        "time": ticks,
        "energy": ticks * eut,
        "fluids": fluids(inputs),
        "fluid_results": fluids(outputs),
    }
    if utilities:
        recipe["utilities"] = list(utilities)
    return recipe


def separation(feed, yields):
    ethylene, propylene, c4, gasoline, hydrogen, methane, oil = yields
    stream, remaining = feed + "_cracked_gas", 1000
    # Every intermediate carries its feed identity. The heavy cut is finished in
    # a second pass through the debutanizer so the bottoms can also be buffered.
    stages = [
        ("quench_boiler", "quenched_cracked_gas", 50, 128,
         (("process_water", 250),), (("high_pressure_steam", 250),), 0, ()),
        ("cracked_gas_compressor", "compressed_cracked_gas", 80, 256, (), (), 0, ()),
        ("caustic_drying_tower", "washed_cracked_gas", 60, 96,
         (("caustic_solution", 50),), (("spent_lye", 50),), 0, ()),
        ("cracker_cold_box", "chilled_cracked_gas", 80, 192, (), (), 0, ("cooling_water",)),
        ("demethanizer", "demethanizer_bottoms", 80, 192, (),
         (("methane", methane), ("hydrogen", hydrogen)), methane + hydrogen, ()),
        ("deethanizer", "deethanizer_bottoms", 100, 192, (), (("ethylene", ethylene),), ethylene, ()),
        ("depropanizer", "depropanizer_bottoms", 100, 192, (), (("propylene", propylene),), propylene, ()),
        ("debutanizer", "debutanizer_bottoms", 80, 128, (), (("mixed_c4", c4),), c4, ()),
    ]
    for machine, suffix, ticks, eut, inputs, outputs, removed, utilities in stages:
        next_stream = feed + "_" + suffix
        next_amount = remaining - removed
        yield machine + "/" + feed, process(machine, ticks, eut, ((stream, remaining), *inputs),
                                             ((next_stream, next_amount), *outputs), utilities)
        stream, remaining = next_stream, next_amount
    assert remaining == gasoline + oil
    yield "debutanizer/" + feed + "_heavy_cut", process(
        "debutanizer", 40, 96, ((stream, remaining),), (("pyrolysis_gasoline", gasoline), ("pyrolysis_fuel_oil", oil)))


def recipes():
    for feed, yields in YIELDS.items():
        yield from separation(feed, yields)
    yield "butadiene_extractor/mixed_c4", process(
        "butadiene_extractor", 100, 128, (("mixed_c4", 100),), (("butadiene", 45), ("raffinate_c4", 55)))
    yield "aromatics_unit/pyrolysis_gasoline", process(
        "aromatics_unit", 120, 192, (("pyrolysis_gasoline", 100), ("hydrogen", 10)),
        (("benzene", 45), ("toluene", 35), ("xylene", 20)))
    yield "styrene_unit/styrene", process(
        "styrene_unit", 120, 192, (("benzene", 45), ("ethylene", 55)), (("styrene", 100),))


def integrated_routes():
    for feed, yields in YIELDS.items():
        for fuel in ("refinery_gas", "methane", "associated_gas"):
            yield feed + "_" + fuel, {
                "steps": [
                    ("cracking_furnace/" + feed + "_" + fuel, 1),
                    *((step, 1) for step, _ in separation(feed, yields)),
                ],
                # The inlet and outlet manifolds are separate. In particular, methane can
                # be fed to the burners while also being collected from the overheads.
                "keep_flows": ["iuce:methane"] if fuel == "methane" else [],
                "utilities": ["steam", "cooling_water"],
            }
