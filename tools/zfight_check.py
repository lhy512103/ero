"""Lists near-coplanar overlapping opaque faces (z-fighting) in exported plant models.

    python -I tools/zfight_check.py [model ...]

Faces facing the same way whose planes lie within EPS blocks of each other and whose outlines overlap by
more than MIN_AREA square blocks flicker in game; exact duplicates are already cut by plant_faces.py, so
anything reported here is a modelling error to fix in the Blockbench source.
"""
import json
import sys
from collections import defaultdict
from math import sqrt
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
MODELS = ROOT / "src/main/resources/assets/iuce/models/multiblock"
EPS = 0.02
MIN_AREA = 0.004


def poly2d(points, axes):
    return [(p[axes[0]], p[axes[1]]) for p in points]


def signed(poly):
    return sum(poly[i][0] * poly[(i + 1) % len(poly)][1] - poly[(i + 1) % len(poly)][0] * poly[i][1] for i in range(len(poly))) / 2


def intersect(subject, clipper):
    if signed(clipper) < 0:
        clipper = clipper[::-1]
    out = subject
    for i in range(len(clipper)):
        a, b = clipper[i], clipper[(i + 1) % len(clipper)]
        inp, out = out, []
        if not inp:
            break
        side = lambda p: (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0])
        prev = inp[-1]
        for cur in inp:
            sc, sp = side(cur), side(prev)
            if sc >= 0:
                if sp < 0:
                    t = sp / (sp - sc)
                    out.append((prev[0] + t * (cur[0] - prev[0]), prev[1] + t * (cur[1] - prev[1])))
                out.append(cur)
            elif sp >= 0:
                t = sp / (sp - sc)
                out.append((prev[0] + t * (cur[0] - prev[0]), prev[1] + t * (cur[1] - prev[1])))
            prev = cur
    return abs(signed(out)) if len(out) >= 3 else 0.0


def faces(model):
    for q in model.get("quads", []):
        if q["part"] == "translucent":
            continue
        v = q["v"]
        pts = [v[i:i + 3] for i in range(0, len(v), 8)]
        if pts[2] == pts[3]:
            pts.pop()
        yield q, pts
    for b in model.get("boxes", []):
        if b["part"] == "translucent" or b.get("rot"):
            continue
        lo, hi = b["from"], b["to"]
        for name in b["faces"]:
            axis = {"west": 0, "east": 0, "down": 1, "up": 1, "north": 2, "south": 2}[name]
            pos = (hi if name in ("east", "up", "south") else lo)[axis]
            o = [i for i in range(3) if i != axis]
            pts = []
            for a, c in ((lo[o[0]], lo[o[1]]), (hi[o[0]], lo[o[1]]), (hi[o[0]], hi[o[1]]), (lo[o[0]], hi[o[1]])):
                p = [0, 0, 0]
                p[axis], p[o[0]], p[o[1]] = pos, a, c
                pts.append(p)
            if name in ("west", "down", "north"):
                pts.reverse()
            yield b, pts


def check(name):
    model = json.loads((MODELS / f"{name}.json").read_text(encoding="utf8"))
    buckets = defaultdict(list)
    hits = []
    for owner, pts in faces(model):
        a, b, c = pts[0], pts[1], pts[2]
        u = [b[i] - a[i] for i in range(3)]
        w = [c[i] - a[i] for i in range(3)]
        n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]
        ln = sqrt(sum(x * x for x in n))
        if ln < 1e-9:
            continue
        n = [x / ln for x in n]
        axis = max(range(3), key=lambda i: abs(n[i]))
        if abs(n[axis]) < 0.999 or max(p[axis] for p in pts) - min(p[axis] for p in pts) > 1e-6:
            continue  # only flat axis-aligned faces; curved shells are checked by eye
        sign = 1 if n[axis] > 0 else -1
        d = sum(n[i] * pts[0][i] for i in range(3))
        axes = [i for i in range(3) if i != axis]
        p2 = poly2d(pts, axes)
        xs, ys = [p[0] for p in p2], [p[1] for p in p2]
        section = owner.get("section", "head")
        key = (axis, sign, section)
        for other_d, other_p2, other_part in buckets[key]:
            if abs(other_d - d) < 1e-6 or abs(other_d - d) > EPS:
                continue
            if max(xs) <= min(p[0] for p in other_p2) or min(xs) >= max(p[0] for p in other_p2):
                continue
            if max(ys) <= min(p[1] for p in other_p2) or min(ys) >= max(p[1] for p in other_p2):
                continue
            overlap = intersect(p2, other_p2)
            if overlap > MIN_AREA:
                hits.append((overlap, axis, sign, round(d, 4), round(other_d, 4), [round(x, 2) for x in pts[0]], owner["part"], other_part))
        buckets[key].append((d, p2, owner["part"]))
    hits.sort(reverse=True)
    print(f"{name}: {len(hits)} near-coplanar overlaps")
    for h in hits[:12]:
        print("   area %.3f axis %d%+d planes %s/%s at %s parts %s/%s" % h)
    return len(hits)


if __name__ == "__main__":
    names = sys.argv[1:] or sorted(p.stem for p in MODELS.glob("*.json"))
    total = sum(check(n) for n in names)
    sys.exit(1 if total else 0)
