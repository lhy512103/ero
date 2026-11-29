"""Generate the storage facilities from their vessel and support profiles."""
import json
from pathlib import Path

PLANTS = Path(__file__).resolve().parents[1] / "src/main/resources/iuce/plants"


def blank(width, height, depth):
    return [[["."] * width for _ in range(depth)] for _ in range(height)]


def rows(grid):
    return [["".join(row) for row in layer] for layer in grid]


def silo(width, height):
    grid = blank(width, height, width)
    center = width // 2
    for y in range(height):
        radius = min(center - 1, (y + 2) // 2, (height - y + 3) // 2)
        for z in range(width):
            for x in range(width):
                a, b = abs(x - center), abs(z - center)
                octagon = max(a, b) <= radius and a + b <= radius + radius // 2
                rim = max(a, b) == radius or a + b == radius + radius // 2
                if y == 0:
                    if a + b <= center + 1 or x == center or z == center:
                        grid[y][z][x] = "c"
                elif y < 6 and a == center - 2 and b == center - 2:
                    grid[y][z][x] = "A"
                elif octagon and (rim or y in (1, height - 1)):
                    grid[y][z][x] = "C" if y % 8 in (0, 1) else "t"
                elif y > 4 and y % 8 == 2 and (a == center or b == center) and a + b <= center + 1:
                    grid[y][z][x] = "g"
    for y in range(1, height - 2):
        grid[y][0][center - 2] = "A"
        grid[y][0][center - 1] = "X"
    grid[0][0][center] = "@"
    grid[1][0][center] = "X"
    return rows(grid)


def farm():
    width, height, depth = 21, 11, 19
    grid = blank(width, height, depth)
    for z in range(depth):
        for x in range(width):
            if x in (0, 10, 20) or z in (0, 9, 18) or (1 <= x < 20 and 1 <= z < 18):
                grid[0][z][x] = "c"
    for cx, sphere in ((5, True), (15, False)):
        for cz in (5, 13):
            def volume(dx, y, dz):
                if sphere:
                    return dx * dx + (y - 6) ** 2 + dz * dz <= 16
                radius = 3 if y in (2, 10) else 4
                return 2 <= y <= 10 and max(abs(dx), abs(dz)) <= radius and abs(dx) + abs(dz) <= radius + 2

            for y in range(1, height):
                for dz in range(-4, 5):
                    for dx in range(-4, 5):
                        p = grid[y][cz + dz]
                        if volume(dx, y, dz) and any(not volume(dx + a, y + b, dz + c)
                                for a, b, c in ((1, 0, 0), (-1, 0, 0), (0, 1, 0), (0, -1, 0), (0, 0, 1), (0, 0, -1))):
                            p[cx + dx] = "C" if y in (3, 6) else "t"
                        elif y <= 3 and abs(dx) == 2 and abs(dz) == 2:
                            p[cx + dx] = "A"
            for x in range(min(cx, 10), max(cx, 10) + 1):
                grid[1][cz][x] = "r"
    for z in range(1, depth):
        grid[1][z][10] = "q"
        if z not in (5, 13):
            grid[1][z][9] = "g"
            grid[1][z][11] = "g"
    grid[0][0][10] = "@"
    return rows(grid)


def write(name, definition):
    path = PLANTS / f"{name}.json"
    path.write_text(json.dumps(definition, indent=2) + "\n", encoding="utf8")


if __name__ == "__main__":
    tiers = ((9, 17), (11, 33), (13, 49), (17, 65))
    write("silo_tower", {
        "base_y": 0, "axis": "y", "minimum": 17, "maximum": 65,
        "tiers": [{"height": height, "cuts": 0, "parallel": 0} for _, height in tiers],
        "layouts": {str(height): silo(width, height) for width, height in tiers},
    })
    write("tank_farm", {"base_y": 0, "minimum": 19, "maximum": 19, "layers": farm()})
