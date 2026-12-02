#!/usr/bin/env python3
"""Derives a plant's block layout from its formed Blockbench model, so the unformed structure occupies
exactly the cells the formed model does (no clipping into the player's blocks, nothing left floating).

    python -I tools/layout_from_model.py ethylene_cracker [--write]

Every cell a model face passes through, or that the faces seal in, becomes a block. The block type comes
from the model part that covers most of the cell, through PARTS below (first matching name prefix wins;
parts listed earlier win ties). Ports, the controller and ladders keep the symbols of the current layout.
Stretching plants are derived for every length: head stays, tail moves back, bay/stand repeat.
Models are read from tools/models/<name>[_<tier>].bbmodel; tiers are derived one by one.
"""
import json
import sys
from collections import Counter, defaultdict
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from check_plant_fit import surfaces, cell, PLANTS, MODELS  # noqa: E402
from export_plant_model import SETTINGS  # noqa: E402

KEEP = set("SIOELRMJHQD@_(ικλ") | set("lmno")  # ports, controller, ladders (orientation matters)

# name prefix -> layout symbol (see PlantStructure.Part.SYMBOLS); per plant, then shared defaults.
SHARED = [
    ("glow", "P"), ("burner", "P"), ("port", None), ("flush_port", None), ("desk", None),
    ("ladder", "m"), ("handrail", "f"), ("walkway_rail", "f"), ("rail", "f"), ("cage", "f"),
    ("service_walkway", "g"), ("grating", "g"), ("deck", "c"), ("rack_deck", "c"), ("base", "c"),
    ("frame", "9"), ("brace", "#"), ("strut", "#"), ("pipe_rack", "$"),
    ("stack", "W"), ("flue", "W"), ("flare", "W"),
    ("transfer", "%"), ("cross_header", "%"), ("header", "%"), ("offgas_manifold", "%"), ("manifold", "%"), ("duct", "%"),
    ("riser", "p"), ("draw", "p"), ("product", "q"), ("line", "q"), ("pipe", "p"),
    ("compressor", "z"), ("drive", "F"), ("exchanger", "v"), ("cold_box", "v"),
    ("firebox", "K"), ("convection", "U"),
    ("fractionator", "a"), ("tray", "a"), ("column", "a"), ("vessel", "a"), ("wash", "a"),
    ("quench", "v"), ("tank", "0"), ("roof", "4"), ("hopper", "6"),
]
PARTS = {
    "polyester_complex": [("esterifier", "α"), ("vacuum_header", "β"), ("header_drop", "β"),
                          ("glow_beacon", ":"), ("beacon_cap", ":"), ("grating", "g")],
    "biaxial_orientation_line": [("mdo_frame", "9"), ("mdo_hood", "ζ"), ("mdo_", "δ"), ("chill_roll", "δ"),
                                 ("cooling_roll", "δ"), ("tenter_rail", "ε"), ("tenter_clip", "ε"),
                                 ("oven_exhaust", "%"), ("oven_post", "9"), ("oven", "ζ"),
                                 ("glow_beacon", ":"), ("beacon_cap", ":")],
    "recycling_center": [("sorting_belt", "Ψ"), ("incline_belt", "Ψ"), ("belt_", "Ψ"), ("scanner", "Ω"),
                         ("glow_scan", "Ω"), ("shredder_motor", "F"), ("shredder", "Φ"), ("bag_opener", "Φ"),
                         ("glow_beacon", ":"), ("beacon_cap", ":"), ("grating", "g")],
    "fission_power_plant": [("yard_frame", "9"), ("yard_brace", "#"), ("service_yard", "c"), ("road", "c"), ("control_house", "+"), ("drive_enclosure", "ν"),
                            ("pump_house", "+"), ("service_building", "+"), ("cooling_water", "p"),
                            ("containment", "μ"), ("cooling_tower", "ξ"), ("glow_core", "ν"),
                            ("basin", "ξ"), ("intake", "ξ"), ("turbine_hall", "+"), ("hall_rib", "9"),
                            ("equipment_hatch", "b"), ("transformer", "e"), ("insulator", "π"),
                            ("steam_generator", "v"), ("steam_line", "%"), ("hot_leg", "p"), ("crane_ring", "*")],
    "ssp_tower": [("ssp_hopper", "γ"), ("column_flange", "d"), ("nitrogen", "%"), ("feed_chute", "6")],
    "spinning_tower": [("spin_beam", "η"), ("spinneret", "η"), ("quench", "θ"), ("filament", "η"),
                       ("takeup_roll", "δ"), ("winder", "9")],
    "coating_line": [("paint_booth", "Λ"), ("overhead", "Ξ"), ("carrier", "Ξ"), ("hanging", "Λ"),
                     ("wash_tank", "v"), ("curing_oven", "K"), ("exhaust", "W"), ("runout", "Ψ")],
    "aurora_tower": [("ionization", "ο"), ("insulator", "π"), ("emitter", "π"), ("core", "ο"),
                     ("glow_tip", ":"), ("foundation", "1"), ("buttress", "9")],
    "container_dock": [("gantry_rail", "ρ"), ("gantry_leg", "9"), ("bogie", "F"), ("bridge_brace", "#"),
                       ("bridge", "ρ"), ("container", "σ"), ("spreader", "*"), ("hoist", "["),
                       ("trolley", "F"), ("crane_cab", "C")],
    "blown_film_tower": [("glow", ";"), ("film_bubble", "="), ("bubble_cage", "="), ("collapsing", "^"),
                         ("winder", "?"), ("roller", "?"), ("key", "?"), ("nip", "?"), ("air_ring", "-"),
                         ("die", "-"), ("barrel", "~"), ("hopper", "]"), ("drive", "F"), ("cabinet", "C"),
                         ("column", "9")],
    "extrusion_line": [("glow", ";"), ("barrel_heater", "~"), ("barrel", "~"), ("die", "-"), ("hopper", "]"),
                       ("cooling_trough", "!"), ("trough", "!"), ("product_profile", "!"), ("haul_off", "<"),
                       ("cutter", "C"), ("runout", "9"), ("cabinet", "C"), ("vacuum", "v"), ("feed_throat", "]"),
                       ("drive", "F"), ("frame_post", "9"), ("output_chute", "C")],
    "injection_island": [("platen", ">"), ("mold", ">"), ("tie_bar", "["), ("clamp_ram", "j"), ("barrel", "~"),
                         ("carriage", "C"), ("hopper", "]"), ("robot", "9"), ("belt", "<"), ("cabinet", "C"),
                         ("bed", "C"), ("glow_beacon", ":")],
    "polyolefin_complex": [("glow_beacon", ":"), ("beacon_cap", ":"), ("flash_line", "p"), ("loop_pump", "z"),
                           ("loop", "a"), ("gas_phase", "a"), ("gpr", "a"), ("flash", "a"), ("purge_column", "a"),
                           ("purge_vent", "p"), ("purge_nitrogen", "p"), ("purge", "0"), ("cycle_gas", "p"),
                           ("cycle_cooler", "v"), ("cw_return", "p"), ("cw", "v"), ("knockout", "v"),
                           ("extruder_barrel", "~"), ("barrel_heater", "~"), ("die_plate", "~"),
                           ("extruder_motor", "F"), ("extruder_gearbox", "F"), ("extruder", "C"),
                           ("feed_hopper", "]"), ("pelletiser", "C"), ("pellet_dryer", "0"), ("pellet", "p"),
                           ("control_house", "C"), ("rotary_valve", "6"), ("rack", "#")],
    "chlor_alkali_vcm_complex": [("glow_beacon", ":"), ("beacon_cap", ":"), ("electrolyser", "e"), ("busbar", "e"),
                                 ("rectifier", "C"), ("crane", "9"), ("chlorinator", "i"), ("edc_wash", "a"),
                                 ("chlorine_line", "p"), ("oxy_offgas", "p"), ("oxy", "a"), ("edc_overhead", "p"),
                                 ("edc", "a"), ("vcm_overhead", "p"), ("vcm_product", "p"), ("vcm_bullet", "0"),
                                 ("vcm", "a"), ("hcl_line", "p"), ("bullet_saddle", "0"), ("cracker", "K"),
                                 ("control_house", "C"), ("rack", "#")],
    "silo_tower": [("glow_beacon", ":"), ("beacon_cap", ":"), ("silo_cone", "0"), ("silo", "0"),
                   ("rotary_valve", "6"), ("elevator", "7"), ("chute", "p"), ("screw_conveyor", "p"),
                   ("dust_collector", "0"), ("leg_brace", "#"), ("cabinet", "C")],
    "tank_farm": [("glow_beacon", ":"), ("beacon_cap", ":"), ("tank_roof", "4"), ("tank", "0"),
                  ("stair", "5"), ("bund", "8"), ("sleeper", "c"), ("branch_valve", "p"), ("branch", "p"),
                  ("pump_motor", "F"), ("pump_canopy", "4"), ("pump", "z"), ("cabinet", "C")],
    "astronomical_clock_tower": [("glow_beacon", ":"), ("beacon_cap", ":"), ("glow_flood", ";"), ("flood", ";"),
                                 ("glow_marker", "/"), ("clock_face", "/"), ("clock_hand", "/"), ("clock_bezel", "2"),
                                 ("clock", "2"), ("pendulum", "2"), ("bell", "2"), ("finial", "2"), ("brass", "2"),
                                 ("arched_window", "{"), ("cornice", "}"), ("copper_roof", "|"), ("glass", "3"),
                                 ("masonry", "1"), ("pier", "1"), ("pilaster", "1"), ("door", "1")],
    "ethylene_cracker": [("glow_flare", ":"), ("glow_beacon", ":"), ("beacon_cap", ":"), ("glow_peephole", "T"),
                         ("furnace_peephole", "T"), ("coil_header", "U"), ("steam_drum", "v"), ("reflux", "v"),
                         ("house_roof", "C"), ("house_wall", "+"), ("crane", "9"), ("burner_head", "W"), ("compressor_rib", "z"),
                         ("compressor_bed", "z"), ("quench_drum", "v"), ("caustic_wash", "a"),
                         ("exchanger_fins", "v")],
}
DEFAULT = "C"


def symbol(plant, name):
    for prefix, sym in PARTS.get(plant, []) + SHARED:
        if name == prefix or name.startswith(prefix + "_") or name.startswith(prefix):
            return sym
    return DEFAULT


def stand_at(d, length, st):
    last = length - 1 - st["stand_last"]
    first, every = st["stand_first"], st["stand_every"]
    return d == first or d == last or (first < d < last and (d - first) % every == 0)


def derive(plant, model, old, length=None):
    """old: current layers for this length (keeps ports). Returns (layers, report)."""
    h, dep, w = len(old), len(old[0]), len(old[0][0])
    half = w // 2
    st = SETTINGS.get(model, {}).get("stretch")
    votes = defaultdict(Counter)
    outside = Counter()

    def shifts(section):
        if not st or section == "head":
            return [0]
        if section == "tail":
            return [(dep - st["base_length"]) * 16]
        first, last = st["bay_first"], dep - st["bay_last"]
        return [(d - first) * 16 for d in range(first, last) if stand_at(d, dep, st) == (section == "stand")]

    order = {n: k for k, (n, _) in enumerate(PARTS.get(plant, []) + SHARED)}
    for name, samples, cen, section in surfaces(model):
        sym = symbol(plant, name)
        for dz in shifts(section):
            for p in samples:
                i, y, d = cell(p[0], cen[0]) + half, cell(p[1], cen[1]), cell(p[2] + dz, cen[2] + dz)
                if 0 <= y < h and 0 <= d < dep and 0 <= i < w:
                    votes[(i, d, y)][(sym, name)] += 1
                else:
                    outside[name] += 1
    # Cells sealed inside the surfaces take the part of the nearest wall below or beside them.
    walls = set(votes)
    reach, todo = set(), [(i, d, y) for y in range(-1, h + 1) for d in range(-1, dep + 1) for i in range(-1, w + 1)
                          if y in (-1, h) or d in (-1, dep) or i in (-1, w)]
    while todo:
        c = todo.pop()
        if c in reach or c in walls:
            continue
        i, d, y = c
        if not (-1 <= i <= w and -1 <= d <= dep and -1 <= y <= h):
            continue
        reach.add(c)
        todo += [(i + 1, d, y), (i - 1, d, y), (i, d + 1, y), (i, d - 1, y), (i, d, y + 1), (i, d, y - 1)]
    sealed = [(i, d, y) for y in range(h) for d in range(dep) for i in range(w)
              if (i, d, y) not in reach and (i, d, y) not in walls]
    new = [[["."] * w for _ in range(dep)] for _ in range(h)]
    for (i, d, y), c in votes.items():
        best = max(c.items(), key=lambda kv: (kv[1], -order.get(kv[0][1], 999)))[0][0]
        new[y][d][i] = best or DEFAULT
    for i, d, y in sealed:
        for yy in range(y - 1, -1, -1):
            if new[yy][d][i] != ".":
                new[y][d][i] = new[yy][d][i] if new[yy][d][i] not in KEEP | set("cg") else DEFAULT
                break
        else:
            new[y][d][i] = DEFAULT
    kept = 0
    for y in range(h):
        for d in range(dep):
            for i in range(min(w, len(old[y][d]))):
                if old[y][d][i] in KEEP and (old[y][d][i] not in 'lmno' or (i, d, y) in votes):
                    new[y][d][i] = old[y][d][i]
                    kept += 1
    rows = [["".join(r) for r in layer] for layer in new]
    return rows, {"cells": sum(1 for l in rows for r in l for ch in r if ch != "."), "kept": kept,
                  "sealed": len(sealed), "outside": dict(outside.most_common(8)),
                  "parts": Counter(ch for l in rows for r in l for ch in r if ch != ".").most_common(12)}


def main(plant, write):
    path = PLANTS / f"{plant}.json"
    data = json.loads(path.read_text(encoding="utf-8"))
    if plant == "fission_power_plant":
        from fission_layout import build
        data = build(MODELS, symbol)
        if write:
            path.write_text(json.dumps(data, indent=1) + "\n", encoding="utf-8", newline="\n")
        return data
    tiers = [t["height"] for t in data.get("tiers", [])]
    if data.get("layouts"):
        for key, old in list(data["layouts"].items()):
            variant = f"{plant}_{key}"
            model = variant if tiers or (MODELS / f"{variant}.bbmodel").exists() else plant
            if not (MODELS / f"{model}.bbmodel").exists():
                print(f"{plant} {key}: no model {model}.bbmodel")
                continue
            data["layouts"][key], rep = derive(plant, model, old)
            if key in (str(data.get("minimum")), str(max(tiers) if tiers else "")) or tiers:
                print(plant, key, rep)
    else:
        data["layers"], rep = derive(plant, plant, data["layers"])
        print(plant, rep)
    if write:
        path.write_text(json.dumps(data, indent=1) + "\n", encoding="utf-8", newline="\n")
        print("wrote", path.relative_to(PLANTS.parents[3]))
    return data


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    for plant in args:
        main(plant, "--write" in sys.argv)
