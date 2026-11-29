// Blockbench controller fronts and animated process diagrams for the two complexes.
(function () {
    const A = window.IUCEArt;
    const {G, save} = window.IUCEGui;
    const steel = [119, 139, 144], edge = [174, 192, 193], shadow = [43, 59, 62];
    const polymer = [[217, 170, 105], [159, 205, 172], [153, 160, 209]];
    const chlor = [[171, 203, 129], [198, 136, 104], [146, 191, 198]];

    function front(g, colors, seed) {
        A.casing(g, seed);
        A.recess(g, 2, 3, 13, 12, [25, 42, 47]);
        for (let n = 0; n < 3; n++) {
            const x = 4 + 3 * n, y = 5 + n % 2;
            g.rect(x, y, x + 1, 10, A.dark(colors[n], 0.32));
            g.rect(x, y, x, 10, colors[n]);
            g.rect(x, 11, x + 1, 11, shadow);
        }
        g.rect(4, 8, 11, 8, edge);
        A.lamp(g, 10, 13, false);
    }

    function panel(colors, chlorine, frame) {
        const g = new G(120, 42);
        const idle = frame < 0;
        if (idle) {
            g.rect(0, 0, 119, 41, [24, 39, 46]);
            g.grain(1, 1, 118, 40, [27, 44, 51], 212, 0.1);
            g.bevel(1, 1, 118, 40, steel, shadow);
            g.rect(5, 33, 114, 35, shadow);
            g.rect(5, 32, 114, 32, steel);
            g.rect(8, 21, 111, 23, shadow);
            g.rect(8, 21, 111, 21, edge);
        }
        for (let n = 0; n < 3; n++) {
            const x = 12 + 35 * n, color = colors[n];
            if (idle) {
                g.rect(x, 10, x + 25, 28, shadow);
                g.bevel(x, 10, x + 25, 28, edge, [18, 28, 34]);
                g.rect(x + 4, 13, x + 21, 25, [25, 42, 46]);
                g.rect(x + 2, 30, x + 4, 31, steel);
                g.rect(x + 20, 30, x + 22, 31, steel);
                g.rect(x + 2, 11, x + 22, 11, A.dark(color, 0.12));
                if (chlorine && n === 0) {
                    for (let bar = 0; bar < 5; bar++) g.rect(x + 5 + 3 * bar, 14, x + 6 + 3 * bar, 24, A.dark(color, 0.45));
                } else if (n === 2) {
                    for (let col = 0; col < 3; col++) {
                        const ax = x + 5 + 6 * col;
                        g.rect(ax, 14 + col % 2 * 3, ax + 4, 24, A.dark(color, 0.35));
                        g.rect(ax, 14 + col % 2 * 3, ax, 24, color);
                    }
                } else {
                    g.rect(x + 5, 22, x + 20, 24, A.dark(color, 0.35));
                    g.rect(x + 12, 14, x + 13, 23, steel);
                }
            } else {
                for (let dot = 0; dot < 4; dot++) {
                    const dx = x + 5 + (dot * 4 + frame) % 16;
                    const dy = 22 - (frame * 2 + dot * 3) % 8;
                    g.px(dx, dy, color);
                    if (dot % 2 === 0) g.px(dx + 1, dy, A.light(color, 0.5));
                }
                if (n < 2) g.px(x + 27 + frame % 6, 21, A.light(color, 0.35));
            }
        }
        return g;
    }

    function paint() {
        for (const [id, colors, chlorine, seed] of [
            ['polyolefin_complex', polymer, false, 314],
            ['chlor_alkali_vcm_complex', chlor, true, 315],
        ]) {
            A.save(A.paint(g => front(g, colors, seed)), 'block/' + id + '.png');
            const path = 'gui/machine/schematic/' + id;
            save(panel(colors, chlorine, -1), path + '.png');
            const frames = new G(120, 42 * 6);
            for (let f = 0; f < 6; f++) frames.draw(panel(colors, chlorine, f), 0, f * 42);
            save(frames, path + '_progress.png');
        }
    }
    window.IUCEPolymerComplexes = {paint};
})();
