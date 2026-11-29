// Controller panels and clear greenhouse film drawn on Blockbench's canvas.
(function () {
    const A = window.IUCEArt;
    const {G, save} = window.IUCEGui;
    const metal = [116, 139, 146], edge = [186, 205, 207], bezel = [39, 56, 62];
    const line = [32, 49, 58];

    function panel(kind, tint, frame) {
        const g = new G(120, 42);
        const idle = frame < 0;
        if (idle) {
            g.grain(0, 0, 119, 41, [25, 39, 47], 612, 0.14);
            g.bevel(1, 1, 118, 40, metal, bezel);
            g.rect(9, 34, 110, 36, bezel);
            g.rect(9, 33, 110, 33, metal);
            g.rect(12, 9, 107, 31, line);
        }
        if (kind === 'film') {
            for (const x of [34, 84]) {
                if (idle) {
                    g.rect(x, 5, x + 2, 32, metal);
                    g.rect(x - 4, 7, x + 6, 8, bezel);
                    g.rect(x - 4, 27, x + 6, 28, bezel);
                }
            }
            if (idle) {
                g.rect(37, 8, 83, 9, metal);
                g.rect(43, 29, 77, 32, bezel);
            }
            for (let y = 11; y < 30; y++) {
                const r = Math.round(3 + 13 * Math.sin((y - 11) * Math.PI / 18));
                if (idle) g.rect(60 - r, y, 60 + r, y, A.dark(tint, 0.54));
                g.px(60 - r, y, tint);
                if ((y + frame * 2) % 6 === 0) g.rect(61 - r, y, 59 + r, y, A.light(tint, 0.28));
            }
        } else if (kind === 'extrusion') {
            if (idle) {
                for (const x of [20, 46, 72, 98]) {
                    g.rect(x - 4, 12, x + 4, 32, bezel);
                    g.rect(x - 3, 12, x - 2, 32, metal);
                }
                g.rect(15, 21, 105, 25, A.dark(tint, 0.4));
                g.rect(15, 20, 105, 21, tint);
            }
            if (!idle) for (let x = 18 + frame * 2; x < 104; x += 12) g.rect(x, 22, x + 3, 23, A.light(tint, 0.34));
        } else {
            if (idle) {
                for (const x of [23, 50, 77]) {
                    g.rect(x, 20, x + 18, 31, bezel);
                    g.bevel(x, 20, x + 18, 31, metal, [16, 30, 36]);
                    g.rect(x + 3, 23, x + 15, 24, tint);
                }
                g.rect(16, 9, 103, 11, metal);
            }
            if (!idle) g.rect(20, 12, 98, 19, line);
            const x = idle ? 59 : 32 + (frame <= 3 ? frame : 6 - frame) * 18;
            g.rect(x - 3, 10, x + 3, 13, tint);
            g.rect(x, 14, x + 1, 18, metal);
            g.rect(x - 2, 18, x + 3, 19, metal);
        }
        return g;
    }

    function paint() {
        for (const [id, kind, color, seed] of [
            ['blown_film_tower', 'film', '9FCDBF', 631],
            ['extrusion_line', 'extrusion', 'DCAF78', 632],
            ['injection_island', 'island', 'B5B1DF', 633],
        ]) {
            const tint = A.hex(color);
            A.save(A.paint(g => {
                A.casing(g, seed);
                A.recess(g, 2, 3, 13, 12, line);
                for (let y = 5; y < 11; y++) {
                    if (kind === 'film') g.rect(7 - (y % 4), y, 8 + (y % 4), y, tint);
                    else if (y % 2 === 0) g.rect(4, y, 11, y, tint);
                }
                A.lamp(g, 10, 13, false);
            }), 'block/' + id + '.png');
            const path = 'gui/machine/schematic/' + id;
            save(panel(kind, tint, -1), path + '.png');
            const frames = new G(120, 42 * 6);
            for (let f = 0; f < 6; f++) frames.draw(panel(kind, tint, f), 0, f * 42);
            save(frames, path + '_progress.png');
        }
        A.save(A.paint(g => {
            g.rect(0, 0, 15, 15, [160, 213, 178, 33]);
            for (let i = 0; i < 16; i++) {
                g.px(i, 0, [173, 226, 192, 110]);
                g.px(0, i, [158, 206, 175, 99]);
                g.px(i, (14 - i + 16) % 16, [207, 246, 222, 53]);
            }
            g.rect(11, 2, 13, 2, [218, 247, 231, 106]);
        }), 'block/greenhouse_film.png');
    }

    window.IUCEFormingPlants = {paint};
})();
