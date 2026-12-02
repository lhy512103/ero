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


def trim_coplanar(quads):
    buckets = defaultdict(list)
    result = []
    for face in reversed(quads):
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
            result.append(face)
            continue
        key = (face.get('section','head'), face['part'] if face['part'] != 'emissive' else 'static',
               *(round(n,5) for n in normal),round(distance,5))
        axis = max(range(3), key=lambda i: abs(normal[i]))
        axes = ((axis+1)%3,(axis+2)%3)
        x,y = axes
        x0,x1 = min(p[x] for p in points), max(p[x] for p in points)
        y0,y1 = min(p[y] for p in points), max(p[y] for p in points)
        tiles = [(key,i,j) for i in range(floor(x0),floor(x1-1e-8)+1)
                 for j in range(floor(y0),floor(y1-1e-8)+1)]
        seen, pieces = set(), [points]
        for tile in tiles:
            for mask, rect in buckets[tile]:
                if id(mask) in seen or rect[0]>=x1 or rect[1]<=x0 or rect[2]>=y1 or rect[3]<=y0:
                    continue
                seen.add(id(mask))
                pieces = [piece for polygon in pieces for piece in subtract(polygon, mask, axes)]
            buckets[tile].append((points,(x0,x1,y0,y1)))
        if len(pieces)==1 and pieces[0] is points:
            result.append(face)
            continue
        for poly in pieces:
            for i in range(1,len(poly)-1):
                tri = [poly[0],poly[i],poly[i+1],poly[i+1]]
                if abs(area(tri,axes)) > 1e-10:
                    result.append(dict(face,v=[round(v,6) for p in tri for v in p]))
    return list(reversed(result))
