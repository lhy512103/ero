#!/usr/bin/env python3
"""Wires up the structure-block library whose textures were painted in Blockbench
(textures/block/structure/*.png): blockstates, 3D models, item definitions, loot tables,
assembly recipes, zh/en names, pickaxe tag and Java registration. Idempotent.

Usage: python -I tools/gen_structure_library.py
"""
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
RES = ROOT / "src/main/resources"
A = RES / "assets/iuce"
D = RES / "data/iuce"
J = ROOT / "src/main/java"
TEX = A / "textures/block/structure"


def s(t):
    return t if ":" in t else "iuce:block/structure/" + t


def column(side, end):
    return {"parent": "minecraft:block/cube_column", "textures": {"side": s(side), "end": s(end), "particle": s(side)}}


def bottom_top(side, top, bottom):
    return {"parent": "minecraft:block/cube_bottom_top",
            "textures": {"side": s(side), "top": s(top), "bottom": s(bottom), "particle": s(side)}}


def cube(tex):
    return {"parent": "minecraft:block/cube_all", "textures": {"all": s(tex), "particle": s(tex)}}


def box(f, t, tex):
    uv = {
        "north": [16 - t[0], 16 - t[1], 16 - f[0], 16 - f[1]], "south": [f[0], 16 - t[1], t[0], 16 - f[1]],
        "west": [f[2], 16 - t[1], t[2], 16 - f[1]], "east": [16 - t[2], 16 - t[1], 16 - f[2], 16 - f[1]],
        "up": [f[0], f[2], t[0], t[2]], "down": [f[0], 16 - t[2], t[0], 16 - f[2]],
    }
    return {"from": f, "to": t, "faces": {k: {"uv": v, "texture": tex} for k, v in uv.items()}}


def elements(textures, els, particle):
    tx = {k: s(v) for k, v in textures.items()}
    tx["particle"] = s(particle)
    return {"parent": "minecraft:block/block", "textures": tx, "elements": els}


SPIRAL = elements({"step": "iuce:block/structure/checker_plate", "post": "steel_column", "rail": "steel_column_top"}, [
    box([7, 0, 7], [9, 16, 9], "#post"),
    box([8, 0, 0], [16, 2, 8], "#step"), box([8, 4, 8], [16, 6, 16], "#step"),
    box([0, 8, 8], [8, 10, 16], "#step"), box([0, 12, 0], [8, 14, 8], "#step"),
    box([15, 2, 0], [16, 12, 1], "#rail"), box([15, 6, 15], [16, 16, 16], "#rail"),
    box([0, 10, 15], [1, 16, 16], "#rail"),
], "checker_plate" if False else "steel_column")

AVIATION = elements({"base": "steel_column_top", "lamp": "aviation_light_on"}, [
    box([4, 0, 4], [12, 3, 12], "#base"), box([7, 3, 7], [9, 6, 9], "#base"), box([5, 6, 5], [11, 11, 11], "#lamp"),
], "aviation_light_on")

# name: (zh, en, model, cutout, light, shape, recipe key, count)
BLOCKS = {
    "column_shell": ("塔节", "Column Shell", column("column_shell", "column_shell_top"), 0, 0, None, "iuce:process_pipe", 8),
    "column_manway": ("塔节人孔", "Column Manway", column("column_manway", "column_shell_top"), 0, 0, None, "iuce:column_shell", 4),
    "column_head": ("塔顶封头", "Column Head", bottom_top("column_head", "column_head_top", "column_shell_top"), 0, 0, None, "iuce:dense_steel_plate", 4),
    "column_skirt": ("塔底裙座", "Column Skirt", column("column_skirt", "column_shell_top"), 0, 0, None, "iuce:plant_frame", 4),
    "reactor_jacket": ("反应器夹套", "Reactor Jacket", column("reactor_jacket", "column_shell_top"), 0, 0, None, "iuce:copper_plate", 8),
    "agitator_drive": ("搅拌驱动", "Agitator Drive", bottom_top("agitator_drive", "agitator_drive_top", "column_shell_top"), 0, 0, None, "minecraft:piston", 2),
    "exchanger_shell": ("换热器壳体", "Exchanger Shell", column("exchanger_shell", "exchanger_head"), 0, 0, None, "minecraft:copper_block", 4),
    "compressor_casing": ("压缩机机壳", "Compressor Casing", cube("compressor_casing"), 0, 0, None, "iuce:plant_casing", 4),
    "coupling_guard": ("联轴器护罩", "Coupling Guard", cube("coupling_guard"), 0, 0, None, "minecraft:yellow_dye", 8),
    "furnace_wall": ("炉膛壁板", "Furnace Wall", column("furnace_wall", "furnace_wall_top"), 0, 0, None, "iuce:furnace_shell", 8),
    "radiant_coil": ("辐射炉管", "Radiant Coil", cube("radiant_coil"), 0, 0, None, "minecraft:magma_block", 4),
    "burner_block": ("燃烧器", "Burner", bottom_top("burner_block", "furnace_wall_top", "furnace_wall_top"), 0, 0, None, "minecraft:blast_furnace", 4),
    "furnace_peephole": ("炉膛观察窗", "Furnace Peephole", column("furnace_peephole", "furnace_wall_top"), 0, 0, None, "minecraft:glass", 4),
    "convection_bank": ("对流段", "Convection Bank", column("convection_bank", "convection_bank_top"), 0, 0, None, "minecraft:iron_bars", 8),
    "stack_segment": ("烟囱节", "Stack Segment", column("stack_segment", "stack_segment_top"), 0, 0, None, "minecraft:bricks", 8),
    "tank_wall": ("储罐壁板", "Tank Wall", column("tank_wall", "tank_wall_top"), 0, 0, None, "iuce:tank_shell", 8),
    "tank_roof": ("罐顶", "Tank Roof", bottom_top("tank_roof_side", "tank_roof", "tank_wall_top"), 0, 0, None, "iuce:tank_wall", 4),
    "spiral_stair": ("盘梯", "Spiral Stair", SPIRAL, 1, 0, "stair", "iuce:checker_plate", 4),
    "silo_hopper": ("筒仓锥斗", "Silo Hopper", bottom_top("silo_hopper", "tank_wall_top", "tank_wall_top"), 1, 0, None, "minecraft:hopper", 4),
    "bucket_elevator": ("斗式提升机", "Bucket Elevator", column("bucket_elevator", "bucket_elevator_top"), 0, 0, None, "minecraft:bucket", 4),
    "bund_wall": ("防火堤", "Bund Wall", column("bund_wall", "bund_wall_top"), 0, 0, None, "minecraft:stone_bricks", 8),
    "steel_column": ("钢柱", "Steel Column", column("steel_column", "steel_column_top"), 0, 0, None, "iuce:steel_ingot", 8),
    "cross_bracing": ("斜撑", "Cross Bracing", cube("cross_bracing"), 1, 0, None, "minecraft:lightning_rod", 8),
    "pipe_rack": ("管廊支架", "Pipe Rack", cube("pipe_rack"), 1, 0, None, "minecraft:iron_ingot", 4),
    "insulated_pipe": ("保温管", "Insulated Pipe", column("insulated_pipe", "insulated_pipe_end"), 0, 0, None, "minecraft:white_wool", 8),
    "valve_station": ("阀组", "Valve Station", cube("valve_station"), 0, 0, None, "minecraft:lever", 4),
    "hazard_plate": ("警示板", "Hazard Plate", cube("hazard_plate"), 0, 0, None, "minecraft:black_dye", 8),
    "louver_vent": ("百叶通风板", "Louver Vent", cube("louver_vent"), 0, 0, None, "minecraft:iron_trapdoor", 4),
    "film_die_block": ("吹膜模头", "Film Die Block", column("film_die_block", "film_die_block_top"), 0, 0, None, "minecraft:cut_copper", 2),
    "bubble_cage": ("稳泡笼", "Bubble Cage", cube("bubble_cage"), 1, 0, None, "minecraft:scaffolding", 8),
    "nip_roll": ("牵引辊", "Nip Roll", cube("nip_roll"), 0, 0, None, "iuce:plant_drum", 2),
    "collapsing_frame": ("人字板", "Collapsing Frame", cube("collapsing_frame"), 1, 0, None, "minecraft:rail", 4),
    "barrel_heater": ("机筒加热圈", "Barrel Heater", column("barrel_heater", "column_shell_top"), 0, 0, None, "minecraft:redstone", 4),
    "cooling_trough": ("冷却水槽", "Cooling Trough", bottom_top("cooling_trough", "cooling_trough_top", "furnace_wall_top"), 0, 0, None, "minecraft:water_bucket", 4),
    "haul_off": ("牵引机", "Haul-off Unit", cube("haul_off"), 0, 0, None, "minecraft:sticky_piston", 2),
    "platen": ("合模板", "Mold Platen", cube("platen"), 0, 0, None, "minecraft:anvil", 2),
    "tie_bar": ("拉杆", "Tie Bar", column("tie_bar", "tie_bar_end"), 0, 0, None, "minecraft:iron_block", 4),
    "hopper_dryer": ("料斗干燥机", "Hopper Dryer", column("hopper_dryer", "hopper_dryer_top"), 0, 0, None, "minecraft:furnace", 2),
    "arched_window": ("拱窗", "Arched Window", cube("arched_window"), 0, 0, None, "minecraft:glass_pane", 4),
    "cornice": ("檐口", "Cornice", column("cornice", "iuce:block/clock_masonry"), 0, 0, None, "iuce:clock_masonry", 4),
    "copper_roof": ("铜屋面", "Copper Roof", cube("copper_roof"), 0, 0, None, "minecraft:copper_ingot", 8),
    "clock_face": ("钟盘", "Clock Face", cube("clock_face"), 0, 0, None, "minecraft:clock", 4),
    "floodlight": ("工业泛光灯", "Industrial Floodlight", cube("floodlight_on"), 0, 15, None, "minecraft:redstone_lamp", 2),
    "aviation_light": ("航空障碍灯", "Aviation Light", AVIATION, 1, 12, "lamp", "minecraft:red_stained_glass", 2),
}


def dump(path, data):
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


def textures_of(model):
    return {v for v in model["textures"].values() if v.startswith("iuce:block/structure/")}


def main():
    missing = []
    for name, (zh, en, model, cutout, light, shape, key, count) in BLOCKS.items():
        for t in textures_of(model):
            if not (TEX / (t.split("/")[-1] + ".png")).exists():
                missing.append(t)
        m = dict(model)
        if cutout:
            m["render_type"] = "minecraft:cutout"
        dump(A / f"models/block/{name}.json", m)
        dump(A / f"blockstates/{name}.json", {"variants": {
            "formed=false": {"model": f"iuce:block/{name}"}, "formed=true": {"model": "iuce:block/plant_empty"}}})
        dump(A / f"items/{name}.json", {"model": {"type": "minecraft:model", "model": f"iuce:block/{name}"}})
        dump(D / f"loot_table/blocks/{name}.json", {"type": "minecraft:block", "pools": [{"rolls": 1,
            "conditions": [{"condition": "minecraft:survives_explosion"}], "entries": [{"type": "minecraft:item", "name": f"iuce:{name}"}]}]})
        p = "iuce:steel_plate"
        dump(D / f"recipe/assembly/{name}.json", {"type": "iuce:standard_crafting",
            "input": [[p, p, p], [p, key, p], [p, p, p]], "result": {"id": f"iuce:{name}", "count": count}})
    if missing:
        raise SystemExit("missing textures: " + ", ".join(sorted(set(missing))))

    for lang, idx in (("zh_cn", 0), ("en_us", 1)):
        f = A / f"lang/{lang}.json"
        data = json.loads(f.read_text(encoding="utf-8"))
        for name, row in BLOCKS.items():
            data[f"block.iuce.{name}"] = row[idx]
        f.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    tag = RES / "data/minecraft/tags/block/mineable/pickaxe.json"
    t = json.loads(tag.read_text(encoding="utf-8"))
    for name in BLOCKS:
        if f"iuce:{name}" not in t["values"]:
            t["values"].append(f"iuce:{name}")
    tag.write_text(json.dumps(t, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    mb = J / "block/ModBlocks.java"
    src = mb.read_text(encoding="utf-8")
    lines = []
    for name, (zh, en, model, cutout, light, shape, key, count) in BLOCKS.items():
        const = name.upper()
        if re.search(rf"\b{const}\s*=", src):
            continue
        if re.search(rf'registerBlock\("{name}"', src):
            raise SystemExit("registry name already used: " + name)
        props = "metalBlockProperties().get()"
        if cutout:
            props += ".noOcclusion()"
        if light:
            props += f".lightLevel(state -> {light})"
        ctor = {None: "StructureBlock::new", "stair": "p -> new StructureBlock(p, Block.box(0, 0, 0, 16, 14, 16))",
                "lamp": "p -> new StructureBlock(p, Block.box(4, 0, 4, 12, 11, 12))"}[shape]
        lines.append(f'    public static final DeferredBlock<StructureBlock> {const} = BLOCKS.registerBlock("{name}", {ctor}, () -> {props});')
    if lines:
        anchor = "    public static final DeferredBlock<PlantControllerBlock> PLANT_CONTROLLER"
        src = src.replace(anchor, "    // Structure-block library for the large plants.\n" + "\n".join(lines) + "\n" + anchor, 1)
        mb.write_text(src, encoding="utf-8")

    mi = J / "block/ModBlockItems.java"
    src = mi.read_text(encoding="utf-8")
    add = [f"    public static final DeferredItem<BlockItem> {n.upper()} = registerBlockItem(ModBlocks.{n.upper()});"
           for n in BLOCKS if not re.search(rf"\b{n.upper()}\s*=", src)]
    if add:
        anchor = "    public static final DeferredItem<BlockItem> TANK_SHELL = registerBlockItem(ModBlocks.TANK_SHELL);"
        src = src.replace(anchor, anchor + "\n" + "\n".join(add), 1)
        mi.write_text(src, encoding="utf-8")

    tab = J / "init/ModCreativeModeTabs.java"
    src = tab.read_text(encoding="utf-8")
    add = [f"        ModBlockItems.{n.upper()}," for n in BLOCKS if f"ModBlockItems.{n.upper()}," not in src]
    if add:
        anchor = "        ModBlockItems.TANK_SHELL,"
        src = src.replace(anchor, anchor + "\n" + "\n".join(add), 1)
        tab.write_text(src, encoding="utf-8")
    print(f"{len(BLOCKS)} structure blocks wired up")


if __name__ == "__main__":
    main()
