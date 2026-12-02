#!/usr/bin/env python3
"""Checks that a formed plant model and its block layout occupy the same cells.

    python -I tools/check_plant_fit.py [model ...]

For each tools/models/<model>.bbmodel the boxes of its meshes and cubes are mapped onto the layout grid
(cell i spans x (i - w//2)*16 .. +16, depth d spans z d*16 .. +16, layer y spans y*16 .. +16).
Reports cells the model reaches that the layout leaves empty (clipping into the player's blocks) and
layout cells the model never touches (blocks left floating once the model replaces them).
Stretching plants default to their minimum length. Pass a name as model:length for a specific layout.
"""
import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from export_plant_model import SETTINGS, collect_groups  # noqa: E402

ROOT = Path(__file__).resolve().parents[1]
TOL = 1.5  # px a face may stand proud of its cell (flanges, nameplates) without counting as a clip
PLANTS = ROOT / "src/main/resources/iuce/plants"
MODELS = ROOT / "tools/models"


ALIAS = {"rolling_mill": "mill", "ore_processing_plant": "ore"}


def layout_for(model, length=None):
    model = ALIAS.get(model, model)
    base, _, tail = model.rpartition("_")
    if tail.isdigit() and (PLANTS / f"{base}.json").exists():
        d = json.loads((PLANTS / f"{base}.json").read_text(encoding="utf-8"))
        return d["layouts"][tail]
    d = json.loads((PLANTS / f"{model}.json").read_text(encoding="utf-8"))
    if d.get("layers"):
        layers = d["layers"]
        if length is None or length == d["minimum"]:
            return layers
        if not d["minimum"] <= length <= d["maximum"]:
            raise ValueError(f"{model}: unsupported length {length}")
        extra, start, size = length - d["minimum"], d["repeat_start"], d["repeat_size"]
        indices = [i if i < start else start + (i - start) % size if i < start + extra else i - extra
                   for i in range(length)]
        return [layers[i] for i in indices] if d.get("axis") == "y" else [[rows[i] for i in indices] for rows in layers]
    key = str(length if length is not None else d.get("minimum") or 0)
    if length is not None:
        return d["layouts"][key]
    return d["layouts"].get(key) or next(iter(d["layouts"].values()))


def surfaces(model):
    """Yields (element name, sample points, centroid): points spread over every face at most 2 px apart."""
    m = json.loads((MODELS / f"{model}.bbmodel").read_text(encoding="utf-8"))
    groups = {g["uuid"]: g for g in m.get("groups", []) if isinstance(g, dict)}
    paths, _ = collect_groups(m.get("outliner", []), groups)
    for e in m["elements"]:
        if e.get("export", True) is False:
            continue
        polys = []
        if "vertices" in e:
            o = e.get("origin", [0, 0, 0])
            pts = {k: [v[i] + o[i] for i in range(3)] for k, v in e["vertices"].items()}
            for f in e.get("faces", {}).values():
                if f.get("texture") is None or len(f["vertices"]) < 3:
                    continue
                polys.append([pts[k] for k in f["vertices"]])
            allp = list(pts.values())
        elif "from" in e:
            a, b = e["from"], e["to"]
            c = [[x, y, z] for x in (a[0], b[0]) for y in (a[1], b[1]) for z in (a[2], b[2])]
            for axis in range(3):
                for v in (a[axis], b[axis]):
                    q = [p for p in c if p[axis] == v]
                    polys.append([q[0], q[1], q[3], q[2]])
            allp = c
        else:
            continue
        if not allp:
            continue
        cen = [sum(p[i] for p in allp) / len(allp) for i in range(3)]
        samples = []
        for poly in polys:
            for k in range(1, len(poly) - 1):
                A, B, C = poly[0], poly[k], poly[k + 1]
                L = max(sum((B[i] - A[i]) ** 2 for i in range(3)), sum((C[i] - A[i]) ** 2 for i in range(3)),
                        sum((C[i] - B[i]) ** 2 for i in range(3))) ** 0.5
                n = max(1, int(L / 2) + 1)
                for s in range(n + 1):
                    for t in range(n + 1 - s):
                        u, v = s / n, t / n
                        samples.append([A[i] + (B[i] - A[i]) * u + (C[i] - A[i]) * v for i in range(3)])
        section = next((g for g in ("tail", "bay", "stand") if g in paths.get(e["uuid"], [])), "head")
        yield e.get("name", "?"), samples, cen, section


def cell(c, centre):
    """Cell index of a coordinate; points on a grid line go to the side the element body lies on."""
    if abs(c / 16 - round(c / 16)) < 1e-3:
        c += 0.01 if centre > c else -0.01
    return int(c // 16)


def missed_by_sampling(model, gaps, half):
    """Check thin shell crossings against the exported triangles using the separating axis test."""
    missing = {(i-half, y, z) for i, z, y in gaps}
    runtime = ROOT / "src/main/resources/assets/iuce/models/multiblock" / (model + ".json")
    if not missing or not runtime.exists():
        return gaps

    def cross(a, b):
        return (a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0])

    for quad in json.loads(runtime.read_text(encoding="utf8")).get("quads", []):
        corners = [quad["v"][i:i+3] for i in range(0, 32, 8)]
        for tri in (corners[:3], [corners[0], corners[2], corners[3]]):
            low = [min(p[i] for p in tri) for i in range(3)]
            high = [max(p[i] for p in tri) for i in range(3)]
            candidates = [p for p in missing if all(p[i]-1e-6 <= high[i] and p[i]+1.000001 >= low[i] for i in range(3))]
            if not candidates:
                continue
            edges = [tuple(b-a for a, b in zip(tri[j-1], tri[j])) for j in range(3)]
            normal = cross(edges[0], edges[1])
            if sum(x*x for x in normal) < 1e-16:
                continue
            axes = [normal] + [cross(e, a) for e in edges for a in ((1,0,0),(0,1,0),(0,0,1))]
            for axis in axes:
                projection = [sum(a*b for a, b in zip(p, axis)) for p in tri]
                radius = .500001 * sum(abs(a) for a in axis)
                lo, hi = min(projection)-radius, max(projection)+radius
                candidates = [p for p in candidates if lo <= sum((v+.5)*a for v, a in zip(p, axis)) <= hi]
                if not candidates:
                    break
            missing.difference_update(candidates)
    return [(i, z, y) for i, z, y in gaps if (i-half, y, z) in missing]


def check(model, length=None):
    layers = layout_for(model, length)
    h, dep, w = len(layers), len(layers[0]), len(layers[0][0])
    half = w // 2
    touched, clip = set(), {}
    st = SETTINGS.get(model, {}).get("stretch")

    def filled(i, d, y):
        return 0 <= y < h and 0 <= d < dep and 0 <= i < w and layers[y][d][i] != "."

    def shifts(section):
        if section == "head" or not st:
            return [0]
        if section == "tail":
            return [(dep - st["base_length"]) * 16]
        first, last = st["bay_first"], dep - st["bay_last"]
        def stand(d):
            lo, every = st["stand_first"], st["stand_every"]
            hi = dep - 1 - st["stand_last"]
            return d == lo or d == hi or (lo < d < hi and (d - lo) % every == 0)
        return [(d - first) * 16 for d in range(first, last) if stand(d) == (section == "stand")]

    for name, samples, cen, section in surfaces(model):
        for dz in shifts(section):
            for p in samples:
                q = [p[0], p[1], p[2] + dz]
                i, y, d = cell(q[0], cen[0]) + half, cell(q[1], cen[1]), cell(q[2], cen[2] + dz)
                if filled(i, d, y):
                    touched.add((i, d, y))
                    continue
                near = any(filled(cell(q[0] + s * TOL * (a == 0), cen[0]) + half, cell(q[1] + s * TOL * (a == 1), cen[1]),
                                  cell(q[2] + s * TOL * (a == 2), cen[2] + dz)) for a in range(3) for s in (-1, 1))
                if not near:
                    clip.setdefault((i, d, y), name)
    walls = touched | set(clip)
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
    touched |= {(i, d, y) for y in range(h) for d in range(dep) for i in range(w)
                if layers[y][d][i] != "." and (i, d, y) not in reach}
    gaps = [(i, d, y) for y in range(h) for d in range(dep) for i in range(w)
            if layers[y][d][i] != "." and (i, d, y) not in touched]
    if model.startswith("fission_power_plant_"):
        gaps = missed_by_sampling(model, gaps, half)
    print(f"{model}: {w}x{dep}x{h}, clipping {len(clip)} cells, floating {len(gaps)} cells")
    for (i, d, y), name in sorted(clip.items(), key=lambda kv: (kv[0][2], kv[0][1], kv[0][0]))[:12]:
        print(f"  clip  x{i} d{d} y{y} by {name}")
    for i, d, y in gaps[:12]:
        print(f"  float x{i} d{d} y{y} '{layers[y][d][i]}'")
    return not clip and not gaps


if __name__ == "__main__":
    names = sys.argv[1:] or sorted(p.stem for p in MODELS.glob("*.bbmodel"))
    ok = True
    for n in names:
        try:
            model, _, length = n.partition(":")
            ok &= check(model, int(length) if length else None)
        except (KeyError, FileNotFoundError) as ex:
            print(f"{n}: skipped ({ex})")
    sys.exit(0 if ok else 1)
