"""Build the clock tower from its plinth, shaft, four dials and lantern."""
from gen_storage_layouts import blank, rows, write


def clock_tower():
    grid = blank(13, 49, 13)
    for y, layer in enumerate(grid):
        for z, row in enumerate(layer):
            for x in range(13):
                a, b = abs(x - 6), abs(z - 6)
                radius = max(a, b)
                if y <= 4:
                    outer = 6 if y <= 1 else 5
                    if radius <= outer and a + b <= outer + 4:
                        if y <= 1 or radius == outer or a + b == outer + 4:
                            row[x] = "2" if y == 1 or (a == b and y == 4) else "1"
                elif y <= 29:
                    if radius == 4 and min(a, b) <= 3:
                        band = y in (5, 11, 12, 19, 20, 27, 28, 29)
                        if band or min(a, b) >= 2:
                            row[x] = "2" if y in (11, 19, 28) else "1"
                        elif min(a, b) == 1:
                            row[x] = "A"
                        elif y % 8 in (7, 0, 1, 2):
                            row[x] = "3"
                    elif a == b == 3:
                        row[x] = "2" if y in (11, 19, 28) else "1"
                    elif a == b == 0:
                        row[x] = "V"
                elif y <= 38:
                    if radius == 5 and min(a, b) <= 4:
                        dy, across = y - 34, min(a, b)
                        border = across + abs(dy)
                        index = (across == 0 and abs(dy) == 3) or (across == 3 and dy == 0)
                        hand = across == 0 and 0 <= dy <= 2
                        if index or hand or border == 4 or (y == 34 and across == 1):
                            row[x] = "2"
                        else:
                            row[x] = "3" if border < 4 else "1"
                    elif a == b == 4:
                        row[x] = "2"
                else:
                    outer = 5 if y == 39 else 4 if y <= 41 else 3 if y <= 43 else 2 if y <= 45 else 1 if y <= 47 else 0
                    if radius <= outer and a + b <= outer + max(0, outer - 1):
                        rim = radius == outer or y in (39, 41, 43, 45, 47, 48)
                        if rim:
                            row[x] = "2" if y in (39, 43, 47, 48) else "1"
                        if y in (44, 46) and radius == outer and min(a, b) == 0:
                            row[x] = "3"
    grid[0][0][6] = "@"
    grid[0][0][5] = "D"
    return rows(grid)


if __name__ == "__main__":
    write("astronomical_clock_tower", {
        "base_y": 0, "axis": "y", "minimum": 49, "maximum": 49,
        "layers": clock_tower(),
    })
