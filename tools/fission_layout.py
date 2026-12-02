"""Voxelize the three architectural meshes, leaving open courtyards and hollow buildings."""
import json
from collections import Counter, defaultdict
from math import floor

SITES = [(43, 41, 25, 3, "ι"), (75, 73, 44, 5, "κ"), (115, 113, 67, 11, "λ")]


def clip(vertices, axis, boundary, sign):
    result = []
    previous = vertices[-1]
    for point in vertices:
        d0 = sign * (previous[axis] - boundary)
        d1 = sign * (point[axis] - boundary)
        if (d0 >= 0) != (d1 >= 0):
            f = d0 / (d0 - d1)
            result.append([a + f * (b - a) for a, b in zip(previous, point)])
        if d1 >= 0:
            result.append(point)
        previous = point
    return result


def columns(poly, axis):
    for i in range(floor(min(p[axis] for p in poly)), floor(max(p[axis] for p in poly)) + 1):
        part = clip(poly, axis, i, 1)
        if part:
            part = clip(part, axis, i + 1, -1)
        if part:
            yield i, part


def surfaces(mesh):
    """Clip polygons to voxel columns, then enumerate only their intersected height spans."""
    for element in mesh["elements"]:
        points = element["vertices"]
        center = [sum(p[i] for p in points.values()) / len(points) for i in range(3)]
        # Resolve faces exactly on a cell boundary towards the material inside their mesh.
        vertices = {k: [(p[i] + (center[i] - p[i]) * 1e-7 + element["origin"][i]) / 16
                        for i in range(3)] for k, p in points.items()}
        if center[1] > 0 and all(p[1] == center[1] for p in points.values()):
            for v in vertices.values():
                v[1] -= 1e-8
        for face in element["faces"].values():
            for x, slab in columns([vertices[k] for k in face["vertices"]], 0):
                for z, strip in columns(slab, 2):
                    for y in range(floor(min(p[1] for p in strip)), floor(max(p[1] for p in strip)) + 1):
                        yield (x, y, z), element["name"]


def build(models, symbol):
    data = {"base_y": 0, "minimum": SITES[0][1], "maximum": SITES[-1][1], "repeat_start": 0,
            "repeat_size": 1, "tiers": [], "layouts": {}}
    for width, depth, height, outputs, generator in SITES:
        mesh = json.loads((models / f"fission_power_plant_{depth}.bbmodel").read_text(encoding="utf8"))
        counts = defaultdict(Counter)
        for (x, y, z), name in surfaces(mesh):
            i = x + width // 2
            if not (0 <= i < width and 0 <= z < depth and 0 <= y < height):
                raise ValueError(f"{depth}: {name} outside foundation at {i},{y},{z}")
            counts[y, z, i][symbol("fission_power_plant", name) or "C"] += 1
        layers = [[["."] * width for _ in range(depth)] for _ in range(height)]
        for (y, z, i), materials in counts.items():
            layers[y][z][i] = materials.most_common(1)[0][0]
        ports = dict(enumerate("LIM@OQR", width // 2 - 3))
        ports.update({2 + i * 2: generator for i in range(outputs)})
        for i, port in ports.items():
            assert layers[0][0][i] != "."
            layers[0][0][i] = port
        data["layouts"][str(depth)] = [["".join(row) for row in level] for level in layers]
        data["tiers"].append({"height": depth, "cuts": 0, "parallel": 1})
        print(f"{width} x {depth} x {height}: {len(counts)} occupied cells")
    return data
