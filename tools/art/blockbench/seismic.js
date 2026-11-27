// Seismic scanner screen textures, painted inside Blockbench after core.js and gui.js:
//   IUCESeismic.all()
// map.png    109x109 display: dark phosphor screen, rock strata, range rings, the 9x9 chunk grid
//            (cells 11 px at 1 + 12 * i, grid lines on multiples of 12).
// cells.png  88x44 atlas of 11 px tiles: rows 0-2 light / heavy / gassy crude in four reserve tiers
//            (cols 0-3); row 0 cols 4-6 the richest-chunk brackets, hover frame and scan front;
//            row 3 the player arrow in eight directions, clockwise from north.
// trace.png  128x16 seismograph strip that tiles horizontally; the screen scrolls it.
(function () {
    const A = window.IUCEArt, Gui = window.IUCEGui;
    const { rng, mix, light, dark } = A;
    const G = Gui.G, save = Gui.parts.save;
    const DIR = 'gui/seismic/';
    const BG = [14, 24, 20], STRATA = [26, 46, 36], GRID = [44, 92, 62], PHOSPHOR = [120, 255, 150];
    const TYPES = [
        { lo: [74, 46, 8], hi: [255, 204, 70], top: [255, 248, 200] },
        { lo: [44, 12, 10], hi: [194, 52, 34], top: [240, 126, 92] },
        { lo: [8, 40, 52], hi: [70, 206, 228], top: [210, 252, 255] },
    ];

    function map() {
        const S = 109, g = new G(S, S), r = rng(9101);
        for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
            const bend = Math.sin(x * 0.07 + y * 0.015) * 3 + Math.sin(x * 0.19) * 0.8;
            const layer = Math.sin((y + bend) * 0.62);
            const band = layer > 0.72 ? 0.55 : layer > 0.2 ? 0.22 : 0.08;
            g.px(x, y, mix(BG, STRATA, band + (r() - 0.5) * 0.22));
        }
        for (let y = 0; y < S; y += 2) for (let x = 0; x < S; x++) g.over(x, y, [0, 0, 0], 0.12);
        for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
            const d = Math.hypot(x - 54, y - 54);
            for (const R of [18, 36, 54]) if (Math.abs(d - R) < 0.55) g.over(x, y, [64, 150, 96], R === 54 ? 0.22 : 0.34);
        }
        for (let i = 0; i < S; i += 12) for (let t = 0; t < S; t++) {
            const edge = i === 0 || i === 108;
            g.over(i, t, GRID, edge ? 0.95 : 0.55);
            g.over(t, i, GRID, edge ? 0.95 : 0.55);
        }
        for (let i = 0; i < S; i += 12) for (let t = 0; t < S; t += 12) g.px(i, t, [96, 180, 120]);
        for (let i = 12; i < 108; i += 12) {
            g.px(i, 1, [96, 180, 120]); g.px(i, 107, [96, 180, 120]);
            g.px(1, i, [96, 180, 120]); g.px(107, i, [96, 180, 120]);
        }
        return g;
    }

    function tile(g, ox, oy, type, tier) {
        const T = TYPES[type], r = rng(300 + type * 17 + tier * 5);
        const base = [0.16, 0.4, 0.63, 0.86][tier];
        for (let y = 0; y < 11; y++) for (let x = 0; x < 11; x++) {
            const d = Math.hypot(x - 5, y - 5) / 7;
            const v = base + 0.2 * (1 - d) - 0.1 + (r() - 0.5) * 0.12;
            let c = mix(T.lo, T.hi, v);
            if (tier === 0 && (x + y) % 2 === 1) c = mix(BG, T.lo, 0.55);
            if (x === 0 || y === 0) c = light(c, 0.22);
            if (x === 10 || y === 10) c = dark(c, 0.42);
            g.px(ox + x, oy + y, c);
        }
        if (type === 0 && tier >= 1) {
            g.px(ox + 3, oy + 3, T.top); g.px(ox + 3, oy + 4, light(T.hi, 0.3));
            if (tier >= 2) g.px(ox + 4, oy + 3, light(T.hi, 0.45));
            if (tier >= 3) g.px(ox + 7, oy + 7, dark(T.hi, 0.2));
        }
        if (type === 1) {
            [[6, 6], [7, 5], [4, 7], [7, 7], [5, 8]].slice(0, tier + 2).forEach(([x, y]) => g.px(ox + x, oy + y, dark(T.hi, 0.55)));
            if (tier >= 1) g.px(ox + 3, oy + 3, T.top);
        }
        if (type === 2) {
            [[3, 7], [6, 3], [7, 7], [4, 4]].slice(0, tier + 1).forEach(([x, y]) => {
                g.px(ox + x, oy + y, T.top); g.px(ox + x + 1, oy + y, light(T.hi, 0.2)); g.px(ox + x, oy + y + 1, dark(T.hi, 0.15));
            });
        }
    }

    function inPoly(px, py, pts) {
        let inside = false;
        for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) {
            const [xi, yi] = pts[i], [xj, yj] = pts[j];
            if ((yi > py) !== (yj > py) && px < (xj - xi) * (py - yi) / (yj - yi) + xi) inside = !inside;
        }
        return inside;
    }
    function arrow(g, ox, oy, k) {
        const a = k * Math.PI / 4, cs = Math.cos(a), sn = Math.sin(a);
        const rot = p => [5.5 + p[0] * cs - p[1] * sn, 5.5 + p[0] * sn + p[1] * cs];
        const pts = [[0, -4.9], [3.9, 2.9], [2.7, 4.2], [0, 2.1], [-2.7, 4.2], [-3.9, 2.9]].map(rot);
        const tip = pts[0];
        const fill = new Set();
        for (let y = 0; y < 11; y++) for (let x = 0; x < 11; x++) {
            let hits = 0;
            for (const [sx, sy] of [[0.25, 0.25], [0.75, 0.25], [0.25, 0.75], [0.75, 0.75], [0.5, 0.5]]) if (inPoly(x + sx, y + sy, pts)) hits++;
            if (hits < 3) continue;
            fill.add(x + ',' + y);
            g.px(ox + x, oy + y, [250, 252, 250]);
        }
        for (let y = 0; y < 11; y++) for (let x = 0; x < 11; x++) {
            if (fill.has(x + ',' + y)) continue;
            if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([dx, dy]) => fill.has((x + dx) + ',' + (y + dy)))) g.px(ox + x, oy + y, [8, 14, 10]);
        }
        const tx = Math.max(0, Math.min(10, Math.floor(tip[0]))), ty = Math.max(0, Math.min(10, Math.floor(tip[1])));
        if (fill.has(tx + ',' + ty)) g.px(ox + tx, oy + ty, [170, 255, 190]);
    }

    function best(g, ox, oy) {
        const C = [255, 214, 84], D = [120, 78, 10];
        for (const [cx, cy, sx, sy] of [[0, 0, 1, 1], [10, 0, -1, 1], [0, 10, 1, -1], [10, 10, -1, -1]]) {
            for (let i = 0; i < 4; i++) { g.px(ox + cx + sx * i, oy + cy, C); g.px(ox + cx, oy + cy + sy * i, C); }
            g.px(ox + cx + sx, oy + cy + sy, D);
        }
    }
    function hover(g, ox, oy) {
        for (let i = 0; i < 11; i++) {
            g.px(ox + i, oy, [255, 255, 255], 230); g.px(ox + i, oy + 10, [255, 255, 255], 230);
            g.px(ox, oy + i, [255, 255, 255], 230); g.px(ox + 10, oy + i, [255, 255, 255], 230);
        }
    }
    function scan(g, ox, oy) {
        for (let y = 0; y < 11; y++) for (let x = 0; x < 11; x++) {
            const edge = x === 0 || y === 0 || x === 10 || y === 10;
            g.px(ox + x, oy + y, edge ? PHOSPHOR : light(PHOSPHOR, 0.3), edge ? 190 : 70);
        }
    }

    function trace() {
        const W = 128, H = 16, g = new G(W, H), r = rng(77);
        for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) g.px(x, y, mix(BG, STRATA, 0.2 + (r() - 0.5) * 0.25));
        for (let x = 0; x < W; x += 8) for (let y = 0; y < H; y++) g.over(x, y, GRID, 0.45);
        for (let y = 4; y < H; y += 4) for (let x = 0; x < W; x += 2) g.over(x, y, GRID, 0.35);
        const amp = x => {
            let v = Math.sin(2 * Math.PI * x * 3 / W) * 1.1 + Math.sin(2 * Math.PI * x * 11 / W) * 0.7;
            for (const [c, s] of [[30, 5.8], [86, 4.2]]) {
                const t = x - c;
                if (t >= 0 && t < 26) v += s * Math.exp(-t / 6.5) * Math.sin(t * 1.55);
            }
            return 7.5 + v;
        };
        for (let x = 0; x < W; x++) {
            const a = Math.round(amp(x - 1)), b = Math.round(amp(x));
            const lo = Math.max(1, Math.min(a, b)), hi = Math.min(H - 2, Math.max(a, b));
            for (let y = lo; y <= hi; y++) g.px(x, y, PHOSPHOR);
            g.over(x, lo - 1, PHOSPHOR, 0.3); g.over(x, hi + 1, PHOSPHOR, 0.3);
        }
        return g;
    }

    function all() {
        const out = [save(map(), DIR + 'map.png')];
        const cells = new G(88, 44);
        for (let t = 0; t < 3; t++) for (let k = 0; k < 4; k++) tile(cells, k * 11, t * 11, t, k);
        best(cells, 44, 0); hover(cells, 55, 0); scan(cells, 66, 0);
        for (let k = 0; k < 8; k++) arrow(cells, k * 11, 33, k);
        out.push(save(cells, DIR + 'cells.png'));
        out.push(save(trace(), DIR + 'trace.png'));
        return out.join('\n');
    }

    window.IUCESeismic = { all };
    return 'seismic loaded';
})();
