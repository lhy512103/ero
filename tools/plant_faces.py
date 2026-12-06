"""Cut overlapping opaque mesh faces in their shared plane, retaining UVs and vertex normals."""
from collections import defaultdict
from math import floor, sqrt


def cross(a, b, c, axes):
    x, y = axes
    return (b[x]-a[x])*(c[y]-a[y]) - (b[y]-a[y])*(c[x]-a[x])


def area(points, axes):
    return sum(cross(points[0], points[i], points[i+1], axes) for i in range(1, len(points)-1))


def split(points, a, b, axes, sign):
    inside, outside = [], []
    prev = points[-1]
    last = sign * cross(a, b, prev, axes)
    for point in points:
        dist = sign * cross(a, b, point, axes)
        if dist * last < -1e-18:
            fraction = last / (last - dist)
            vertex = [p + fraction*(q-p) for p, q in zip(prev, point)]
            inside.append(vertex)
            outside.append(vertex)
        if dist >= -1e-10:
            inside.append(point)
        if dist <= 1e-10:
            outside.append(point)
        prev, last = point, dist
    return inside, outside


def subtract(points, mask, axes):
    sign = 1 if area(mask, axes) > 0 else -1
    rest, kept = points, []
    for index, a in enumerate(mask):
        rest, outside = split(rest, a, mask[(index+1) % len(mask)], axes, sign)
        if len(rest) < 3 or abs(area(rest, axes)) < 1e-10:
            return [points]
        if len(outside) >= 3 and abs(area(outside, axes)) > 1e-10:
            kept.append(outside)
    return kept


# Opaque faces closer than this (in blocks) along their shared normal flicker at a distance, so they are cut
# like exactly coplanar ones: the face further out along the normal wins, exact ties go to the later face.
NEAR = 0.025


def trim_coplanar(quads):
    groups = defaultdict(list)
    result = []
    order = []
    for index, face in enumerate(quads):
        values = face["v"]
        points = [values[i:i+8] for i in range(0,32,8)]
        if points[2][:3] == points[3][:3]:
            points.pop()
        normal = [cross(*points[:3], pair) for pair in ((1,2),(2,0),(0,1))]
        length = sqrt(sum(n*n for n in normal))
        if length < 1e-10:
            continue
        normal = [n/length for n in normal]
        distance = sum(n*v for n,v in zip(normal,points[0]))
        if face['part'] == 'translucent' or any(abs(sum(n*v for n,v in zip(normal,p))-distance)>1e-6 for p in points):
            order.append((index, face, None))
            continue
        key = (face.get('section','head'), face['part'] if face['part'] != 'emissive' else 'static',
               *(round(n,4) for n in normal))
        axis = max(range(3), key=lambda i: abs(normal[i]))
        axes = ((axis+1)%3,(axis+2)%3)
        x,y = axes
        rect = (min(p[x] for p in points), max(p[x] for p in points), min(p[y] for p in points), max(p[y] for p in points))
        entry = {"index": index, "face": face, "points": points, "d": distance, "rect": rect, "axes": axes}
        groups[key].append(entry)
        order.append((index, face, entry))
    for entries in groups.values():
        tiles = defaultdict(list)
        for e in entries:
            x0,x1,y0,y1 = e["rect"]
            e["tiles"] = [(i,j) for i in range(floor(x0),floor(x1-1e-8)+1) for j in range(floor(y0),floor(y1-1e-8)+1)]
            for t in e["tiles"]:
                tiles[t].append(e)
        for e in entries:
            x0,x1,y0,y1 = e["rect"]
            seen, pieces = set(), [e["points"]]
            for t in e["tiles"]:
                for o in tiles[t]:
                    if o is e or id(o) in seen:
                        continue
                    ahead = o["d"] - e["d"]
                    if ahead < -1e-6 or ahead > NEAR or (abs(ahead) <= 1e-6 and o["index"] < e["index"]):
                        continue
                    r = o["rect"]
                    if r[0]>=x1 or r[1]<=x0 or r[2]>=y1 or r[3]<=y0:
                        continue
                    seen.add(id(o))
                    pieces = [piece for polygon in pieces for piece in subtract(polygon, o["points"], e["axes"])]
                    if not pieces:
                        break
                if not pieces:
                    break
            e["pieces"] = pieces
    for index, face, e in order:
        if e is None:
            result.append(face)
            continue
        pieces = e["pieces"]
        if len(pieces)==1 and pieces[0] is e["points"]:
            result.append(face)
            continue
        for poly in pieces:
            for i in range(1,len(poly)-1):
                tri = [poly[0],poly[i],poly[i+1],poly[i+1]]
                if abs(area(tri,e["axes"])) > 1e-10:
                    result.append(dict(face,v=[round(v,6) for p in tri for v in p]))
    return result
