#!/usr/bin/env python3
"""Writes the block layouts of the modelled plants so the unformed structure follows the formed model.

    python tools/gen_plant_layouts.py [name ...]

Each plant is described in model pixels, the same units as tools/art/blockbench/plants.js: the
controller block spans x 0..16, the machine runs towards +z and every layer is 16 px high. Cell
(i, d, layer) covers x (i - half) * 16 .. +16, z d * 16 .. +16, y layer * 16 .. +16. Later calls win,
so draw the bulk first and the ports last. Symbols are PlantStructure.Part.SYMBOLS.
"""
import json
import math
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PLANTS = ROOT / "src/main/resources/iuce/plants"


class Grid:
    def __init__(self, width, depth, layers):
        self.w, self.d, self.h = width, depth, layers
        self.cells = [[["." for _ in range(width)] for _ in range(depth)] for _ in range(layers)]

    def x(self, i):
        return (i - self.w // 2) * 16 + 8

    def z(self, d):
        return d * 16 + 8

    def set(self, i, d, y, ch):
        if 0 <= i < self.w and 0 <= d < self.d and 0 <= y < self.h:
            self.cells[y][d][i] = ch

    def fill(self, i0, i1, d0, d1, y0, y1, ch):
        for y in range(y0, y1 + 1):
            for d in range(d0, d1 + 1):
                for i in range(i0, i1 + 1):
                    self.set(i, d, y, ch)

    def ring(self, cx, cz, r0, r1, y0, y1, ch):
        """Cells whose centre lies between radius r0 and r1 of the point (cx, cz)."""
        for d in range(self.d):
            for i in range(self.w):
                if r0 <= math.hypot(self.x(i) - cx, self.z(d) - cz) < r1:
                    for y in range(y0, y1 + 1):
                        self.set(i, d, y, ch)

    def annulus(self, cx, cz, r0, r1, y, ch):
        """The cells that a thin circular walkway or guardrail intersects."""
        for d in range(self.d):
            for i in range(self.w):
                dx, dz = abs(self.x(i) - cx), abs(self.z(d) - cz)
                near = math.hypot(max(0, dx - 8), max(0, dz - 8))
                far = math.hypot(dx + 8, dz + 8)
                if near < r1 and far > r0:
                    self.set(i, d, y, ch)

    def perimeter(self, y, ch, inset=0):
        for d in range(inset, self.d - inset):
            for i in range(inset, self.w - inset):
                if i in (inset, self.w - 1 - inset) or d in (inset, self.d - 1 - inset):
                    self.set(i, d, y, ch)

    def row(self, y, d, text):
        for i, ch in enumerate(text):
            if ch != " ":
                self.set(i, d, y, ch)

    def layers(self):
        return [["".join(r) for r in layer] for layer in self.cells]


def carbide_furnace_plant():
    g = Grid(11, 11, 18)
    cx, cz = 8, 88
    # Skid: checker plate deck, ports on the front and back rows.
    g.fill(0, 10, 0, 10, 0, 0, "c")
    g.row(0, 0, "    I@O    ")
    g.row(0, 10, "  SSSH     ")
    # Corner columns, ring beams under both decks and the top ring with the crane girder.
    for i, d in ((0, 0), (10, 0), (0, 10), (10, 10)):
        g.fill(i, i, d, d, 1, 17, "V")
    for y in (7, 11, 17):
        g.fill(1, 9, 0, 0, y, y, "B"); g.fill(1, 9, 10, 10, y, y, "B")
        g.fill(0, 0, 1, 9, y, y, "A"); g.fill(10, 10, 1, 9, y, y, "A")
    g.fill(1, 9, 5, 5, 17, 17, "B")
    # Furnace: brick foot, shell, conical hood and the roof the electrodes pass through.
    g.ring(cx, cz, 38, 62, 1, 1, "k")
    g.ring(cx, cz, 38, 62, 2, 6, "u")
    g.ring(cx, cz, 28, 50, 7, 7, "u")
    g.ring(cx, cz, 0, 34, 7, 7, "u")
    g.set(9, 5, 1, "k"); g.set(9, 5, 2, "k")
    # Main deck beams framing the roof opening, grating and handrail.
    g.fill(2, 2, 1, 9, 7, 7, "A"); g.fill(8, 8, 1, 9, 7, 7, "A")
    g.fill(3, 7, 2, 2, 7, 7, "B"); g.fill(3, 7, 8, 8, 7, 7, "B")
    for y in (8, 12):
        g.fill(1, 9, 1, 9, y, y, "g")
        g.perimeter(y, "f")
        for i, d in ((0, 0), (10, 0), (0, 10), (10, 10)):
            g.set(i, d, y, "V")
        g.set(1, 0, y, ".")
    g.fill(3, 7, 3, 7, 8, 8, ".")
    # Electrode deck beams, carried by the ring beams, and the opening round the electrodes.
    g.fill(3, 3, 1, 9, 11, 11, "A"); g.fill(7, 7, 1, 9, 11, 11, "A")
    g.fill(4, 6, 2, 2, 11, 11, "B"); g.fill(4, 6, 8, 8, 11, 11, "B")
    g.fill(4, 6, 3, 7, 12, 12, ".")
    # Transformer and radiators at the back, conservator on top; charging bins on the electrode deck.
    g.fill(3, 7, 9, 10, 1, 3, "t")
    g.fill(3, 7, 10, 10, 4, 4, "t")
    for i in (2, 8):
        g.fill(i, i, 3, 3, 13, 15, "t")
    # Off-gas flue up the back-left corner, CO line and cooling water up the front.
    g.fill(1, 1, 9, 9, 7, 17, "p")
    g.fill(6, 6, 0, 0, 2, 5, "p"); g.fill(6, 6, 0, 1, 6, 6, "q")
    g.fill(4, 4, 0, 0, 2, 3, "p")
    # Electrodes in a triangle round the furnace centre.
    for i, d in ((5, 4), (6, 6), (4, 6)):
        g.fill(i, i, d, d, 8, 16, "e")
    # Front ports: cooling water in, maintenance, furnace gas out, plus ladder up to both decks.
    g.row(1, 0, "    LMQ    ")
    g.fill(1, 1, 0, 0, 1, 12, "m")
    return {"base_y": 0, "minimum": 11, "maximum": 11, "repeat_start": 3, "repeat_size": 4, "layers": g.layers()}


def stand_at(depth, length, st):
    """Same rule as client/PlantModel.Stretch.standAt."""
    last = length - 1 - st["stand_last"]
    first, every = st["stand_first"], st["stand_every"]
    return depth == first or depth == last or (first < depth < last and (depth - first) % every == 0)


def stretched(width, height, minimum, maximum, st, head, bay, stand, tail, base_y=0):
    """One layout per length for a machine that grows the way its model does: head keeps its depths,
    tail(g, shift) moves back with the extra length, and every depth between them is a bay or a stand."""
    layouts = {}
    for length in range(minimum, maximum + 1):
        g = Grid(width, length, height)
        head(g)
        for d in range(st["bay_first"], length - st["bay_last"]):
            (stand if stand_at(d, length, st) else bay)(g, d)
        tail(g, length - st["base_length"])
        layouts[str(length)] = g.layers()
    return {"base_y": base_y, "minimum": minimum, "maximum": maximum, "repeat_start": 0, "repeat_size": 1,
            "layouts": layouts}


def ore():
    g = Grid(5, 7, 6)
    for d, row in enumerate(("SI@OS", "ccccc", "ScccS", "ccccc", "ScccS", "ccccc", "ScEcS")):
        g.row(0, d, row)
    # Frame over the crusher and the trommel: columns, cross beams on top and side beams between them.
    for d in (0, 2, 4):
        g.fill(0, 0, d, d, 1, 2, "V"); g.fill(4, 4, d, d, 1, 2, "V")
        g.row(3, d, "BBBBB")
    for d in (1, 3):
        g.set(0, d, 3, "A"); g.set(4, d, 3, "A")
    # Roll crusher in its housing, the feed hopper above it resting on the front cross beam.
    g.fill(1, 3, 0, 1, 1, 1, "C"); g.fill(1, 3, 0, 0, 2, 2, "C")
    g.fill(1, 3, 1, 1, 2, 2, "Z")
    g.fill(1, 3, 1, 1, 3, 3, "t"); g.fill(1, 3, 0, 1, 4, 4, "t")
    # Washing trommel on its trunnion stand, spray header along the middle cross beam.
    g.fill(1, 3, 2, 2, 1, 1, "C")
    g.fill(1, 3, 3, 4, 1, 2, "Y")
    g.fill(2, 2, 2, 4, 4, 4, "q")
    # Rotary roasting kiln on trunnion cradle + brick firing hood with exhaust stack.
    g.fill(1, 3, 5, 5, 1, 1, "C")
    g.fill(1, 3, 5, 5, 2, 2, "Y")
    g.fill(1, 3, 6, 6, 1, 3, "k")
    g.fill(2, 2, 6, 6, 4, 5, "p")
    return {"base_y": 0, "layouts": {"7": g.layers()}}


MILL_STRETCH = {"base_length": 9, "bay_first": 2, "bay_last": 2, "stand_first": 2, "stand_every": 4, "stand_last": 2}


def mill():
    # Layer 0 is the scale-flume foundation below the floor, layer 1 is pass-line floor level.
    def bay(g, d):
        g.row(0, d, ".ccCCCcc.")
        g.row(1, d, ".fAZZZAr.")

    def stand(g, d):
        # Twin closed-top mill housings (V) with work & backup rolls (Z), top tie-bridge (BgggB),
        # twin hydraulic AGC cylinders (p), and pinion gearbox + drive motor (CC) on the +x bedplate.
        g.row(0, d, ".ccCCCcc.")
        g.row(1, d, ".fVZZZVCC")
        g.row(2, d, "..VZZZV..")
        g.row(3, d, "..BgggB..")
        g.row(4, d, "..p...p..")

    def head(g):
        g.row(0, 0, "ccccccccc"); g.row(1, 0, "S.CI@OC.S")
        g.row(0, 1, "ccCCCCCcc"); g.row(1, 1, "S.AZZZA.S")

    def tail(g, shift):
        d = 7 + shift
        g.row(0, d, "ccccccccc"); g.row(1, d, "S.AZZZA.S"); g.row(2, d, "..B...B..")
        # Down-coiler: mandrel and coil between twin cast housing frames.
        d = 8 + shift
        g.row(0, d, "ccccccccc"); g.row(1, d, "SECZZZC.S"); g.row(2, d, "..CZZZC..")

    return stretched(9, 5, 9, 17, MILL_STRETCH, head, bay, stand, tail, base_y=-1)


TWIN_STRETCH = {"base_length": 13, "bay_first": 3, "bay_last": 3, "stand_first": 3, "stand_every": 4, "stand_last": 3}


def twin_screw_extruder():
    def bay(g, d):
        g.fill(0, 4, d, d, 0, 0, "c")
        g.row(1, d, ".AGA.")

    def stand(g, d):
        bay(g, d)
        g.set(2, d, 2, "p")

    def head(g):
        g.row(0, 0, "cI@Oc"); g.row(1, 0, ".LMR.")
        # Drive motor and gearbox, then the feed segment with its hopper.
        g.fill(0, 4, 1, 1, 0, 0, "c"); g.row(1, 1, ".CCC.")
        bay(g, 2); g.set(2, 2, 2, "t")

    def tail(g, shift):
        bay(g, 10 + shift)
        d = 11 + shift
        g.fill(0, 4, d, d, 0, 0, "c"); g.set(2, d, 1, "C")
        # Cooling water bath and pelletiser.
        d = 12 + shift
        g.row(0, d, "ccHcc"); g.row(1, d, ".ttt.")

    return stretched(5, 3, 13, 33, TWIN_STRETCH, head, bay, stand, tail)


COKE_STRETCH = {"base_length": 17, "bay_first": 2, "bay_last": 2, "stand_first": 3, "stand_every": 2, "stand_last": 3}


def coke_oven_battery():
    def oven(g, d):
        # One oven chamber running across the battery on its regenerator, side bench rails, the charging deck on top,
        # charging car rails, the ascension pipe and the gas collecting main.
        g.fill(1, 7, d, d, 0, 4, "k")
        g.set(0, d, 0, "c"); g.set(8, d, 0, "c")
        g.set(0, d, 1, "f"); g.set(8, d, 1, "f")
        g.fill(1, 7, d, d, 5, 5, "c")
        g.set(2, d, 6, "A"); g.set(4, d, 6, "A")
        g.set(6, d, 6, "p")
        g.set(6, d, 7, "q")

    def stand(g, d):
        oven(g, d)
        # Buckstays either side of the oven wall, tied together over the top.
        g.fill(0, 0, d, d, 1, 7, "V"); g.fill(8, 8, d, d, 1, 7, "V")
        g.fill(1, 5, d, d, 8, 8, "B"); g.fill(7, 7, d, d, 8, 8, "B")
        g.set(0, d, 8, "B"); g.set(8, d, 8, "B"); g.set(6, d, 8, "B")

    def head(g):
        g.row(0, 0, "cccI@Occc")
        g.row(1, 0, "...LMRQ..")
        # Gas offtake from the collecting main down to the gas hatch, ladder to the charging deck, and the end buckstay frame.
        g.fill(6, 6, 0, 0, 2, 7, "p")
        g.fill(0, 0, 0, 0, 1, 5, "m")
        stand(g, 1)

    def tail(g, shift):
        stand(g, 15 + shift)
        d = 16 + shift
        g.row(0, d, "cccSHSccc")
        # End wall: brick buttress and the waste-gas stack.
        g.fill(1, 7, d, d, 1, 3, "k")
        g.fill(1, 1, d, d, 4, 8, "k")

    return stretched(9, 9, 17, 33, COKE_STRETCH, head, oven, stand, tail)


def bio_ethylene_plant():
    g = Grid(9, 17, 9)
    g.fill(0, 8, 0, 16, 0, 0, "c")
    g.row(0, 0, "cccI@Occc")
    g.row(1, 0, "...LMRQ..")
    g.row(0, 16, "cccSHSccc")
    # Four fermenters: each a ring of shell plates with the manway on its dome.
    for ci, cd in ((1, 3), (7, 3), (1, 7), (7, 7)):
        for i in range(ci - 1, ci + 2):
            for d in range(cd - 1, cd + 2):
                if (i, d) != (ci, cd):
                    g.fill(i, i, d, d, 1, 5, "t")
        g.set(ci, cd, 6, "t")
    # Pipe rack down the middle: a bent every four blocks, three lines on top.
    for d in (2, 6, 10, 14):
        g.fill(3, 3, d, d, 1, 4, "V"); g.fill(5, 5, d, d, 1, 4, "V")
        g.fill(3, 5, d, d, 5, 5, "B")
    for d in range(3, 14):
        if d not in (6, 10):
            g.set(3, d, 5, "A"); g.set(5, d, 5, "A")
    g.fill(3, 5, 2, 14, 6, 6, "q")
    # Gas line from the rack down to the gas hatch.
    g.fill(6, 6, 1, 1, 1, 6, "p")
    # Ethanol column with a grating ring platform half way, handrail, ladder up to it, and its reflux drum.
    g.fill(1, 1, 12, 12, 1, 8, "t")
    for i in range(0, 3):
        for d in range(11, 14):
            if (i, d) != (1, 12):
                g.set(i, d, 4, "c")
                g.set(i, d, 5, "f")
    g.set(0, 11, 5, ".")
    g.fill(0, 0, 10, 10, 1, 4, "m")
    g.fill(0, 0, 14, 15, 1, 1, "t")
    # Dehydration reactor, its fired heater and the heater stack.
    g.fill(7, 7, 12, 12, 1, 5, "t")
    g.fill(6, 8, 14, 15, 1, 3, "u")
    g.fill(7, 7, 15, 15, 4, 8, "p")
    return {"base_y": 0, "minimum": 17, "maximum": 17, "repeat_start": 0, "repeat_size": 1, "layers": g.layers()}


def waste_heat_power_plant():
    g = Grid(9, 17, 9)
    g.fill(0, 8, 0, 16, 0, 0, "c")
    g.row(0, 0, "cccI@Occc")
    g.row(1, 0, "...LMR...")
    g.row(0, 16, "ccccJcccc")
    # Boiler: shell walls and roof, the steam drum along the roof.
    for y in range(1, 6):
        for d in range(2, 8):
            for i in range(2, 7):
                if i in (2, 6) or d in (2, 7):
                    g.set(i, d, y, "u")
    g.fill(2, 6, 2, 7, 6, 6, "u")
    g.fill(2, 6, 5, 5, 7, 7, "t")
    # Stair up the +x side to a landing on two columns behind the boiler, level with its roof.
    for k in range(6):
        g.set(8, 2 + k, 1 + k, "s")
    g.fill(7, 8, 8, 8, 1, 6, "V")
    g.fill(7, 8, 8, 8, 7, 7, "g")
    g.fill(7, 8, 8, 8, 8, 8, "f")
    # Flue duct from the back of the boiler into the brick stack.
    g.set(4, 8, 5, "q")
    g.fill(4, 4, 9, 9, 1, 8, "k")
    # Steam line from the drum along the roof, over a pipe support and down into the turbine.
    g.fill(6, 6, 6, 10, 7, 7, "q")
    g.fill(6, 6, 9, 9, 1, 6, "V")
    g.fill(6, 6, 11, 11, 4, 7, "p")
    # Turbine table: columns, deck and the condenser underneath; turbine and generator on the deck.
    for d in (11, 13, 15):
        g.set(3, d, 1, "V"); g.set(7, d, 1, "V")
    g.fill(3, 7, 11, 15, 2, 2, "c")
    g.fill(5, 5, 12, 13, 1, 1, "t")
    g.fill(4, 6, 11, 12, 3, 3, "C")
    g.fill(4, 6, 14, 15, 3, 3, "C")
    return {"base_y": 0, "minimum": 17, "maximum": 17, "repeat_start": 0, "repeat_size": 1, "layers": g.layers()}


def pumpjack():
    g = Grid(5, 9, 9)
    # Skid: produced water in and well fluid out beside the controller, power and maintenance at the motor end.
    g.fill(0, 4, 0, 8, 0, 0, "c")
    g.row(0, 0, "cL@Rc")
    g.row(0, 8, "cMEcc")
    # Wellhead under the horse head, flowline across to the well fluid hatch.
    g.set(2, 1, 1, "p")
    g.set(3, 1, 1, "r")
    # Samson post: two legs tied by the saddle beam that carries the walking beam bearing.
    g.fill(1, 1, 4, 4, 1, 5, "V"); g.fill(3, 3, 4, 4, 1, 5, "V")
    g.fill(1, 3, 4, 4, 6, 6, "B")
    # Walking beam on the saddle, horse head over the well.
    g.fill(2, 2, 2, 7, 7, 7, "A")
    g.fill(2, 2, 1, 1, 6, 8, "u")
    # Gearbox on its base, cranks with counterweights either side, pitman arms up to the equaliser.
    g.fill(2, 2, 7, 7, 1, 3, "C")
    g.fill(1, 1, 7, 7, 2, 3, "Z"); g.fill(3, 3, 7, 7, 2, 3, "Z")
    g.fill(1, 1, 7, 7, 4, 6, "V"); g.fill(3, 3, 7, 7, 4, 6, "V")
    # Prime mover behind the gearbox with its belt guard.
    g.set(2, 8, 1, "C"); g.set(2, 8, 2, "C")
    return {"base_y": 0, "minimum": 9, "maximum": 9, "repeat_start": 0, "repeat_size": 1, "layers": g.layers()}


# Per tower tier: height, footprint width, shell radius in blocks, cuts it draws, most batches at once.
TOWER_TIERS = ((17, 9, 2, 3, 32), (25, 11, 3, 4, 64), (33, 11, 3, 5, 128), (49, 13, 4, 6, 256))


def atmospheric_distillation_tower():
    """One layout per tier height; the structure grows upwards (axis y), so each layout is a list of layers."""
    layouts = {}
    for height, w, r, _, _ in TOWER_TIERS:
        g = Grid(w, w, height)
        c = w // 2
        cx, cz = g.x(c), g.z(c)
        shell = r * 16 + 8
        # Deck: checker plate; crude and process water in, controller and power on the front row.
        g.fill(0, w - 1, 0, w - 1, 0, 0, "c")
        g.row(0, 0, " " * (c - 1) + "L@E")
        # Column: hollow shell up to the head, the head, and the overhead gas hatch on top.
        g.ring(cx, cz, shell - 16, shell, 1, height - 3, "u")
        g.ring(cx, cz, 0, shell, height - 2, height - 2, "u")
        g.ring(cx, cz, 0, shell - 16, height - 1, height - 1, "u")
        g.set(c, c, height - 1, "Q")
        # Ring platforms every eight blocks: a grating walkway two wide, handrail on its outer half.
        platforms = list(range(5, height - 3, 8))
        for y in platforms:
            g.ring(cx, cz, shell, shell + 32, y, y, "g")
            g.ring(cx, cz, shell + 16, shell + 32, y + 1, y + 1, "f")
        # Ladder up the front of the shell to the top platform.
        g.fill(c, c, c - r - 1, c - r - 1, 1, platforms[-1], "m")
        # Reflux drum on two supports at the back left, fired heater with its stack at the back right.
        g.set(1, w - 4, 1, "V"); g.set(1, w - 2, 1, "V")
        g.fill(1, 1, w - 4, w - 2, 2, 2, "Y")
        g.fill(w - 3, w - 2, w - 3, w - 2, 1, 3, "k")
        g.fill(w - 2, w - 2, w - 2, w - 2, 4, 7, "p")
        # Side draws: the liquid cuts leave through two fluid output hatches low on either side of the shell.
        g.set(c - r, c, 1, "R"); g.set(c + r, c, 1, "R")
        layouts[str(height)] = g.layers()
    return {"base_y": 0, "minimum": 17, "maximum": 49, "repeat_start": 0, "repeat_size": 1, "axis": "y",
            "tiers": [{"height": h, "cuts": n, "parallel": p} for h, _, _, n, p in TOWER_TIERS], "layouts": layouts}


CRACKER_STRETCH = dict(base_length=33, bay_first=17, bay_last=10, stand_first=17,
                       stand_every=4, stand_last=11)
CRACKER_COLUMNS = ((3, 25, 13), (8, 25, 16), (13, 25, 15), (5, 29, 12), (11, 29, 10))
CRACKER_OUTLETS = (3, 7, 11, 5, 9)


def ethylene_cracker():
    def head(g):
        g.fill(0, 16, 0, 16, 0, 0, "c")
        g.row(0, 0, "     LLE@E       ")
        for x in (3, 8, 13):
            g.fill(x - 1, x + 1, 2, 6, 1, 3, "k")
            g.fill(x - 1, x + 1, 2, 6, 4, 4, "u")
            g.fill(x, x, 5, 5, 5, 8, "p")
            g.fill(x, x, 6, 8, 2, 2, "q")
        g.fill(2, 4, 9, 11, 1, 1, "V")
        g.fill(2, 4, 9, 11, 2, 2, "Y")
        g.fill(7, 9, 9, 12, 1, 2, "u")
        g.fill(12, 14, 9, 11, 1, 1, "V")
        g.ring(g.x(13), g.z(10), 0, 23, 2, 6, "t")
        g.fill(12, 14, 13, 15, 1, 3, "t")
        for x in (3, 8):
            g.fill(x, x, 11, 11, 3, 4, "p")
        g.fill(3, 13, 12, 12, 4, 4, "r")
        for x in (7, 8, 9):
            g.fill(x, x, 13, 16, 4, 4, "q")
        for x in (6, 10):
            g.fill(x, x, 15, 15, 1, 4, "V")
        g.fill(7, 9, 15, 15, 3, 3, "B")

    def bay(g, d):
        g.fill(6, 10, d, d, 0, 0, "c")
        g.fill(7, 9, d, d, 4, 4, "q")

    def stand(g, d):
        bay(g, d)
        for x in (6, 10):
            g.fill(x, x, d, d, 1, 4, "V")
        g.fill(7, 9, d, d, 3, 3, "B")

    def tail(g, shift):
        g.fill(0, 16, 23 + shift, 32 + shift, 0, 0, "c")
        g.row(0, 32 + shift, "   R R Q Q Q     ")
        for x in (7, 8, 9):
            g.fill(x, x, 23 + shift, 24 + shift, 4, 4, "q")
        for (x, d, h), outlet in zip(CRACKER_COLUMNS, CRACKER_OUTLETS):
            d += shift
            g.ring(g.x(x), g.z(d), 8, 23, 1, h - 2, "u")
            g.ring(g.x(x), g.z(d), 0, 23, h - 1, h - 1, "u")
            for y in range(4, h - 2, 5):
                g.annulus(g.x(x), g.z(d), 22, 32, y, "g")
                g.annulus(g.x(x), g.z(d), 29, 32, y + 1, "f")
            g.fill(x, x, d - 2, d - 2, 1, h - 2, "m")
            for outlet_depth in range(d + 2, 32 + shift):
                if g.cells[1][outlet_depth][x] == ".":
                    g.set(x, outlet_depth, 1, "q")
            for arm in range(min(x, outlet), max(x, outlet) + 1):
                if g.cells[1][31 + shift][arm] == ".":
                    g.set(arm, 31 + shift, 1, "r")
            g.set(outlet, 32 + shift, 1, "p")
        g.fill(15, 15, 31 + shift, 31 + shift, 1, 16, "p")
        for x in (14, 16):
            g.fill(x, x, 31 + shift, 31 + shift, 1, 5, "V")
        g.fill(11, 14, 31 + shift, 31 + shift, 2, 2, "r")

    return stretched(17, 17, 33, 65, CRACKER_STRETCH, head, bay, stand, tail)


BUILD = {"carbide_furnace_plant": carbide_furnace_plant, "ore": ore, "mill": mill, "twin_screw_extruder": twin_screw_extruder,
         "coke_oven_battery": coke_oven_battery, "bio_ethylene_plant": bio_ethylene_plant,
         "waste_heat_power_plant": waste_heat_power_plant, "pumpjack": pumpjack,
         "atmospheric_distillation_tower": atmospheric_distillation_tower, "ethylene_cracker": ethylene_cracker}


def count(data):
    layers = data.get("layers") or next(iter(data["layouts"].values()))
    return sum(1 for layer in layers for row in layer for c in row if c not in ".@")


def main(names):
    for name in names or BUILD:
        data = BUILD[name]()
        path = PLANTS / f"{name}.json"
        path.write_text(json.dumps(data, indent=1) + "\n", encoding="utf-8", newline="\n")
        print(name, count(data), "blocks")


if __name__ == "__main__":
    main(sys.argv[1:])
