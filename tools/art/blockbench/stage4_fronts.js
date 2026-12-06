// Stage 4 machine fronts: the 84 small machines of docs/STAGE4_ART_PLAN.md section 2, painted inside Blockbench.
// Same rules as process_fronts.js: the equipment fills the 16x16 face, the lamp sits at 12,13 and the tier
// stripe along row 14, and the active strip shows the machine working over 8 frames. Machines are drawn from
// about 40 templates chosen by what they do; each takes the machine's colour from its process schematic, so two
// machines on the same template still read apart. HV is a yellow stripe, EV a violet one and IV a blue one.
// Load core.js, gui.js, process_schematics.js and stage4_schematics.js first; run IUCEStage4Fronts.all().
(function () {
    const A = window.IUCEArt, S4 = window.IUCEStage4Schematics;
    const {mix, light, dark, STEEL, FRAME, HOT, COPPER} = A;
    const WHITE = [236, 238, 232], STEAM = [222, 228, 232], VOID = [34, 40, 46];
    const STRIPE = {MV: [214, 124, 40], HV: [222, 196, 60], EV: [170, 104, 210], IV: [72, 156, 226]};

    // ---- small parts
    function tier(g, v) {
        const c = STRIPE[v];
        if (!c) return;
        for (let x = 2; x <= 10; x++) g.px(x, 14, (x >> 1) % 2 === 0 ? c : FRAME[0]);
    }
    function bubbles(g, f, on, x0, x1, y0, y1, n, c, seed) {
        if (!on) return;
        const r = A.rng(seed), h = y1 - y0 + 1;
        for (let i = 0; i < n; i++) g.px(x0 + Math.floor(r() * (x1 - x0 + 1)), y1 - (Math.floor(r() * h) + f) % h, c);
    }
    function flame(g, f, x0, x1, ytop, ybase) {
        for (let x = x0; x <= x1; x++) {
            const h = (ybase - ytop) * (0.55 + 0.45 * Math.sin(x * 1.7 + f * 1.3));
            for (let y = ybase; y >= ybase - h; y--) {
                const t = (ybase - y) / Math.max(1, h);
                g.px(x, y, t < 0.3 ? HOT[1] : t < 0.7 ? HOT[2] : HOT[3]);
            }
        }
    }
    function roll(g, cx, cy, r, f, on, base) {
        A.roundWindow(g, cx, cy, r, (x, y, d, a) => {
            if (d < 0.8) return STEEL[4];
            const s = ((a - (on ? f * 45 : 0)) % 90 + 90) % 90, c = base || [176, 182, 190];
            return s < 12 ? light(c, 0.35) : d > r - 0.9 ? dark(c, 0.35) : c;
        });
    }
    function impeller(g, cx, cy, r, f, on) {
        A.roundWindow(g, cx, cy, r, (x, y, d, a) => {
            if (d < 1.1) return STEEL[4];
            const s = ((a + d * 28 - (on ? f * 45 : 0)) % 60 + 60) % 60;
            return s < 14 ? [206, 212, 220] : d > r - 1 ? [64, 70, 78] : [42, 46, 54];
        });
    }
    function stirrer(g, f, on, x, y0, y1) {
        g.rect(x, y0, x, y1, [160, 164, 170]);
        const w = Math.abs(on ? [0, 1, 2, 1, 0, -1, -2, -1][f] : 2) + 1;
        g.rect(x - w, y1, x - 1, y1, [160, 164, 170]); g.rect(x + 1, y1, x + w, y1, dark([160, 164, 170], 0.3));
    }
    function pellets(g, x0, y0, x1, y1, c, f, on) {
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) g.px(x, y, (x * 3 + y + (on ? f : 0)) % 4 ? light(c, 0.25) : dark(c, 0.1));
    }
    function tubeBank(g, f, on, x0, y0, x1, y1, c) {
        A.recess(g, x0, y0, x1, y1);
        for (let y = y0 + 1; y < y1; y++) for (let x = x0 + 1; x < x1; x++) {
            if (y % 2) { g.px(x, y, dark(c, 0.45)); continue; }
            const hot = on ? mix(light(c, 0.2), [150, 156, 162], (x - x0) / (x1 - x0)) : [96, 100, 106];
            g.px(x, y, on && (x + f) % 6 === 0 ? light(hot, 0.4) : hot);
        }
    }
    function capBand(g, c) { g.rect(1, 1, 14, 1, c); g.rect(1, 2, 14, 2, dark(c, 0.35)); }

    // ---- templates: draw(g, f, on, c, seed)
    const T = {};
    T.column = (g, f, on, c, s) => {
        A.columnBase(g);
        A.recess(g, 3, 1, 10, 12);
        for (let y = 4; y < 12; y += 3) {
            g.rect(4, y, 9, y, STEEL[3]);
            g.rect(4, y - 1, 9, y - 1, on ? c : dark(c, 0.45));
            g.px((y / 3) % 2 ? 4 : 9, y, FRAME[0]);
        }
        bubbles(g, f, on, 4, 9, 2, 10, 4, light(c, 0.55), s);
        A.gauge(g, 13, 5, on ? 0.6 : 0.1);
    };
    const vessel = (stir, beads) => (g, f, on, c, s) => {
        A.tankBase(g, s);
        A.sightGlass(g, 3, 3, 11, 12, c, 0.65, f, on && !stir ? 3 : false, s);
        if (stir) stirrer(g, f, on, 7, 4, 10);
        if (on && beads) for (let i = 0; i < 5; i++) g.px(4 + (i * 3 + f) % 7, 6 + (i * 2 + f) % 6, WHITE);
        A.gauge(g, 13, 5, on ? 0.45 : 0.1);
    };
    T.anchor = vessel(true, false);
    T.slurry = vessel(true, true);
    T.emulsion = vessel(true, true);
    T.bubble = vessel(false, false);
    T.devol = (g, f, on, c, s) => {
        A.tankBase(g, s);
        A.recess(g, 2, 3, 12, 11);
        for (let y = 4; y <= 10; y++) for (let x = 3; x <= 11; x++) g.px(x, y, VOID);
        for (let x = 3; x <= 11; x++) { const y = 5 + Math.round(2 + Math.sin(x * 0.9 + (on ? f * 0.8 : 0)) * 1.5); g.px(x, y, c); g.px(x, y + 1, dark(c, 0.3)); }
        g.rect(3, 10, 11, 10, dark(c, 0.2));
        if (on) for (let i = 0; i < 3; i++) g.px(4 + ((i * 3 + f) % 7), 4, STEAM);
        A.gauge(g, 13, 4, on ? 0.15 : 0.6);
    };
    T.bed = (g, f, on, c, s) => {
        A.columnBase(g);
        A.recess(g, 3, 1, 10, 13);
        const top = on ? 5 + (f % 2) : 7;
        for (let y = 2; y <= 12; y++) for (let x = 4; x <= 9; x++) g.px(x, y, y >= top ? ((x * 3 + y + (on ? f : 0)) % 4 ? light(c, 0.3) : c) : [40, 46, 52]);
        g.rect(4, 12, 9, 12, STEEL[3]);
        bubbles(g, f, on, 4, 9, top, 11, 4, [180, 190, 200], s);
        A.gauge(g, 12, 4, on ? 0.6 : 0.1);
    };
    T.tubes = (g, f, on, c, s) => {
        A.casing(g, s);
        tubeBank(g, f, on, 1, 3, 14, 11, c);
        g.rect(1, 3, 1, 11, STEEL[4]); g.rect(14, 3, 14, 11, STEEL[4]);
    };
    T.coil = (g, f, on, c, s) => {
        A.columnBase(g);
        A.recess(g, 2, 1, 11, 12);
        for (let y = 2; y <= 11; y++) { const x = 3 + Math.round(3.5 + Math.sin(y * 1.1) * 3.5); g.px(x, y, on ? light(c, 0.2) : [130, 134, 140]); g.px(x + 1, y, dark(c, 0.3)); }
        if (on) g.px(3 + Math.round(3.5 + Math.sin((2 + f) * 1.1) * 3.5), 2 + f, WHITE);
        A.gauge(g, 13, 4, on ? 0.85 : 0.05);
    };
    T.gauze = (g, f, on, c, s) => {
        A.tankBase(g, s);
        A.recess(g, 2, 2, 12, 12);
        for (const y of [6, 8, 10]) for (let x = 3; x <= 11; x++) g.px(x, y, (x + y) % 2 ? (on ? [255, 184, 96] : [214, 214, 206]) : [90, 94, 100]);
        bubbles(g, f, on, 3, 11, 3, 5, 3, STEAM, s);
        A.gauge(g, 13, 4, on ? 0.7 : 0.1);
    };
    T.riser = (g, f, on, c, s) => {
        A.casing(g, s);
        A.recess(g, 2, 2, 5, 12); A.recess(g, 7, 4, 13, 12, [40, 34, 30]);
        for (let y = 3; y <= 11; y++) g.px(3 + (y % 2), y, on && (y + f) % 3 === 0 ? WHITE : light(c, 0.2));
        if (on) flame(g, f, 8, 12, 7, 11); else g.rect(8, 11, 12, 11, [90, 60, 40]);
    };
    T.furnace = (g, f, on, c, s) => {
        A.casing(g, s);
        A.recess(g, 2, 2, 13, 12, [44, 32, 28]);
        for (let y = 3; y <= 11; y += 2) for (let x = 3; x <= 12; x++) if ((x + (y >> 1) * 2) % 4 === 0) g.px(x, y, [66, 46, 38]);
        if (on) flame(g, f, 3, 12, 7, 11); else for (let x = 3; x <= 12; x += 3) g.px(x, 11, [90, 60, 40]);
        for (const x of [5, 9]) g.rect(x, 3, x, 9, on ? HOT[2] : light(c, 0.1));
    };
    T.arc = (g, f, on, c, s) => {
        A.casing(g, s);
        A.recess(g, 2, 5, 13, 12, [44, 32, 28]);
        g.rect(3, 10, 12, 11, on ? [255, 190, 110] : [90, 70, 60]);
        for (const x of [4, 7, 10]) { g.rect(x, 1, x + 1, 8, [60, 62, 66]); g.px(x, 1, STEEL[4]); if (on && (x + f) % 3) { g.px(x, 9, [200, 230, 255]); g.px(x + 1, 9, WHITE); } }
    };
    T.rotor = (g, f, on, c, s) => {
        A.casing(g, s);
        impeller(g, 6.5, 7, 4.6, f, on);
        A.pipeH(g, 11, 14, 5); A.pipeH(g, 11, 14, 9);
        A.gauge(g, 13, 2, on ? 0.5 : 0.05);
    };
    T.separator = T.bubble;
    T.drum = T.devol;
    T.bin = (g, f, on, c, s) => {
        A.tankBase(g, s);
        A.recess(g, 3, 2, 11, 11);
        for (let y = 4; y <= 10; y++) for (let x = 4; x <= 10; x++) g.px(x, y, (x + y) % 3 ? light(c, 0.35) : c);
        g.rect(6, 12, 8, 13, STEEL[2]);
        bubbles(g, f, on, 4, 10, 3, 10, 5, [170, 210, 230], s);
    };
    T.disc = (g, f, on, c, s) => {
        A.casing(g, s);
        A.recess(g, 1, 3, 14, 11);
        g.rect(2, 9, 13, 10, c);
        for (let x = 3; x <= 12; x += 3) { g.rect(x, 4, x, 10, [170, 174, 180]); if (on) g.px(x, 4 + ((f + x) % 6), light(c, 0.4)); }
        g.rect(2, 7, 13, 7, STEEL[3]);
    };
    T.cast = (g, f, on, c, s) => {
        A.tankBase(g, s);
        A.recess(g, 2, 3, 13, 12, [40, 70, 110]);
        for (const x of [4, 8]) { g.rect(x, 4, x + 2, 11, [150, 186, 196]); g.rect(x + 1, 5, x + 1, 10, mix(c, WHITE, on ? 0.5 : 0.2)); }
        bubbles(g, f, on, 3, 12, 9, 11, 3, [150, 206, 228], s);
    };
    const rollers = (n, film) => (g, f, on, c, s) => {
        A.casing(g, s);
        A.recess(g, 1, 3, 14, 11);
        const xs = n === 2 ? [4.5, 10.5] : [3, 7.5, 12];
        xs.forEach((x, i) => roll(g, x, i % 2 ? 8.5 : 5.5, 2.3, i % 2 ? (8 - f) % 8 : f, on));
        if (film) for (let x = 2; x <= 13; x++) g.px(x, 7, (on && (x + f) % 4 === 0) ? WHITE : mix(c, WHITE, 0.4));
    };
    T.rollers = rollers(3, true);
    T.calender = rollers(2, true);
    T.tenter = (g, f, on, c, s) => {
        A.casing(g, s);
        A.recess(g, 1, 2, 14, 12, [44, 34, 30]);
        for (let x = 2; x <= 13; x++) {
            const top = 6 - Math.round((x - 2) / 11 * 3), bot = 8 + Math.round((x - 2) / 11 * 3);
            for (let y = top; y <= bot; y++) g.px(x, y, mix(c, WHITE, 0.55));
            g.px(x, top - 1, on && (x + f) % 3 === 0 ? WHITE : STEEL[3]); g.px(x, bot + 1, on && (x + f) % 3 === 0 ? WHITE : STEEL[3]);
        }
        if (on) for (let x = 2; x <= 13; x += 4) g.px(x + f % 4, 2, [250, 150, 70]);
    };
    T.slitter = (g, f, on, c, s) => {
        A.casing(g, s);
        A.recess(g, 1, 2, 14, 12);
        roll(g, 4, 7, 3, f, on, mix(c, WHITE, 0.4));
        for (const y of [3, 6, 9]) { g.rect(10, y, 13, y + 1, mix(c, WHITE, 0.5)); if (on) g.px(10 + (f % 4), y, WHITE); }
        g.rect(8, 3, 8, 11, [226, 232, 238]);
    };
    T.spinneret = (g, f, on, c, s) => {
        A.casing(g, s);
        A.recess(g, 2, 2, 13, 12);
        g.rect(3, 3, 12, 4, [90, 80, 74]);
        for (let x = 4; x <= 11; x += 2) for (let y = 5; y <= 10; y++) g.px(x + (y > 8 ? (x < 8 ? 1 : -1) : 0), y, on && (y + f) % 4 === 0 ? WHITE : mix(c, WHITE, 0.5));
        roll(g, 7.5, 11, 1.4, f, on);
    };
    T.roto = (g, f, on, c, s) => {
        A.casing(g, s);
        A.recess(g, 1, 2, 14, 12, [48, 36, 32]);
        const a = on ? f * Math.PI / 4 : 0, rx = Math.round(4 * Math.abs(Math.cos(a))) + 1;
        for (let y = -3; y <= 3; y++) for (let x = -rx; x <= rx; x++) if ((x * x) / (rx * rx) + (y * y) / 9 <= 1) g.px(7 + x, 7 + y, light(c, 0.2));
        g.rect(2, 7, 13, 7, STEEL[3]);
        if (on) for (let x = 3; x <= 12; x += 3) g.px(x, 11, [250, 150, 70]);
    };
    T.loom = (g, f, on, c, s) => {
        A.casing(g, s);
        A.recess(g, 1, 2, 14, 12);
        for (let x = 2; x <= 13; x++) {
            const up = ((x >> 0) % 2) === (on ? f % 2 : 0);
            g.px(x, up ? 4 : 6, light(c, 0.3)); g.px(x, 5, dark(c, 0.2));
            for (let y = 8; y <= 11; y++) g.px(x, y, (x + y) % 2 ? mix(c, WHITE, 0.4) : mix(c, WHITE, 0.15));
        }
        const sx = 2 + (on ? [0, 3, 6, 9, 9, 6, 3, 0][f] : 0);
        g.rect(sx, 6, sx + 2, 7, [170, 130, 84]);
    };
    T.tunnel = (g, f, on, c, s) => {
        A.casing(g, s);
        A.recess(g, 1, 4, 14, 9, [40, 46, 52]);
        g.rect(2, 6, 13, 7, on ? light(c, 0.15) : [110, 100, 92]);
        for (let x = 2; x <= 13; x++) if ((x + (on ? f : 0)) % 4 === 0) g.px(x, 6, [30, 30, 34]);
        for (const x of [3, 7, 11]) g.rect(x, 2, x + 1, 3, on ? HOT[2] : COPPER[1]);
        A.gauge(g, 13, 11, on ? 0.7 : 0.1);
    };
    const press = heat => (g, f, on, c, s) => {
        A.casing(g, s);
        A.recess(g, 2, 2, 13, 12);
        const p = on ? [0, 1, 2, 3, 3, 2, 1, 0][f] : 0;
        g.rect(3, 3 + p, 12, 4 + p, STEEL[4]); g.rect(7, 3, 8, 3 + p, STEEL[3]);
        g.rect(4, 10, 11, 11, heat ? (on ? [236, 120, 60] : [120, 80, 60]) : light(c, 0.2));
        if (p === 3) g.rect(4, 9, 11, 9, light(c, 0.3));
    };
    T.press = press(false);
    T.hotplate = press(true);
    T.molder = (g, f, on, c, s) => {
        A.casing(g, s);
        A.recess(g, 1, 3, 14, 11);
        const p = on ? [0, 1, 2, 2, 2, 1, 0, 0][f] : 0;
        g.rect(2, 4, 5 + p, 10, STEEL[3]); g.rect(9 - p, 4, 13, 10, STEEL[3]);
        g.rect(6 + p, 5, 8 - p, 9, on && p === 2 ? mix(c, WHITE, 0.4) : VOID);
    };
    T.booth = (g, f, on, c, s) => {
        A.casing(g, s);
        A.recess(g, 1, 2, 14, 12, [56, 64, 70]);
        g.rect(8, 4, 12, 10, on ? c : [150, 154, 160]);
        g.rect(2, 11, 13, 11, [50, 80, 120]);
        const y = 4 + (on ? [0, 1, 2, 3, 4, 3, 2, 1][f] : 2);
        g.rect(2, y, 4, y, STEEL[4]);
        if (on) for (let i = 0; i < 4; i++) g.px(5 + i, y + (i % 2) - ((f + i) % 2), light(c, 0.4));
    };
    T.flame = (g, f, on, c, s) => {
        A.casing(g, s);
        A.recess(g, 1, 2, 14, 12);
        g.rect(2, 3, 13, 4, STEEL[3]);
        if (on) for (let x = 2; x <= 13; x += 2) { const t = 1 + ((x + f) % 3); for (let k = 0; k < t; k++) g.px(x, 5 + k, k ? [110, 160, 255] : WHITE); }
        for (let x = 3 + (on ? f % 4 : 0); x <= 12; x += 5) g.rect(x, 9, x + 2, 11, c);
    };
    T.plating = (g, f, on, c, s) => {
        A.tankBase(g, s);
        A.recess(g, 2, 4, 13, 12);
        g.rect(3, 6, 12, 11, dark(c, 0.4)); g.rect(3, 6, 12, 6, light(c, 0.2));
        g.rect(3, 5, 3, 11, [150, 110, 90]); g.rect(12, 5, 12, 11, [150, 110, 90]);
        for (const x of [6, 9]) { g.px(x, 4, STEEL[2]); g.rect(x - 1, 5, x, 10, on ? [226, 232, 238] : STEEL[3]); }
        bubbles(g, f, on, 4, 11, 7, 11, 4, light(c, 0.5), s);
        g.rect(2, 2, 13, 2, STEEL[4]);
    };
    T.sealer = (g, f, on, c, s) => {
        A.casing(g, s);
        A.recess(g, 1, 2, 14, 12);
        roll(g, 4, 6, 2.6, f, on, mix(c, WHITE, 0.4));
        g.rect(6, 6, 13, 6, mix(c, WHITE, 0.5));
        const down = on && f % 4 < 2;
        g.rect(9, down ? 4 : 3, 12, down ? 5 : 4, down ? [255, 120, 60] : STEEL[4]);
        for (let k = 0; k < 2; k++) g.rect(7 + k * 4, 9, 9 + k * 4, 11, mix(c, WHITE, 0.45));
    };
    T.laser = (g, f, on, c, s) => {
        A.casing(g, s);
        A.recess(g, 1, 2, 14, 12);
        g.rect(5, 3, 10, 5, STEEL[3]); g.rect(7, 6, 8, 6, FRAME[0]);
        g.rect(2, 11, 13, 11, STEEL[3]);
        for (let x = 3; x <= 12; x += 2) g.px(x, 10, dark(c, 0.4));
        if (on) { const tx = 3 + f; for (let y = 7; y <= 9; y++) g.px(Math.round(7.5 + (tx - 7.5) * (y - 6) / 4), y, [255, 70, 60]); g.px(tx, 10, WHITE); }
    };
    T.shredder = (g, f, on, c, s) => {
        A.casing(g, s);
        A.recess(g, 1, 3, 14, 12);
        roll(g, 5, 7.5, 3.2, f, on, [150, 156, 164]);
        roll(g, 10.5, 7.5, 3.2, (8 - f) % 8, on, [150, 156, 164]);
        if (on) for (let i = 0; i < 3; i++) g.px(4 + ((i * 3 + f) % 8), 11, light(c, 0.2));
    };
    T.trommel = (g, f, on, c, s) => {
        A.casing(g, s);
        A.recess(g, 1, 3, 14, 11);
        for (let y = 4; y <= 10; y++) for (let x = 2; x <= 13; x++) g.px(x, y, (x + (on ? f : 0)) % 3 === 0 && y % 2 === 0 ? VOID : y === 4 || y === 10 ? STEEL[3] : [86, 92, 100]);
        if (on) for (let i = 0; i < 3; i++) g.px(3 + ((i * 4 + f) % 10), 11 + (i % 2), [150, 130, 100]);
    };
    T.belt = (g, f, on, c, s) => {
        A.casing(g, s);
        A.recess(g, 1, 3, 14, 11);
        g.rect(2, 7, 11, 7, STEEL[4]); g.rect(2, 8, 11, 8, FRAME[1]);
        roll(g, 11.5, 8, 2.3, f, on, c);
        for (let x = 2 + (on ? f % 3 : 0); x <= 10; x += 3) g.px(x, 6, light(c, 0.2));
        if (on) { const t = f % 4; g.px(13, 9 + t, [200, 204, 210]); g.px(10, 9 + t, light(c, 0.2)); }
    };
    T.scanner = (g, f, on, c, s) => {
        A.casing(g, s);
        A.recess(g, 1, 2, 14, 12);
        g.rect(2, 4, 6, 4, STEEL[4]);
        g.rect(7, 2, 9, 3, STEEL[3]);
        for (let y = 4; y <= 11; y++) if (!on || (y + f) % 2) g.px(8, y, on ? [140, 255, 170] : [50, 80, 60]);
        if (on) { const t = f % 4; g.px(7 + t, 5 + t * 2, mix(c, WHITE, 0.4)); g.px(9 + t * 1.2, 5 + t * 2, light(c, 0.15)); }
        g.rect(3, 11, 6, 11, light(c, 0.15)); g.rect(10, 11, 13, 11, mix(c, WHITE, 0.4));
    };
    T.float = (g, f, on, c, s) => {
        A.tankBase(g, s);
        A.recess(g, 2, 3, 13, 12, [40, 70, 110]);
        g.rect(3, 4, 12, 4, light([72, 124, 186], 0.2));
        for (let x = 3; x <= 12; x += 2) g.px(x + (on ? f % 2 : 0), 5, light(c, 0.3));
        for (let x = 4; x <= 12; x += 3) g.px(x, 11, [196, 210, 220]);
        bubbles(g, f, on, 3, 12, 6, 10, 4, [150, 206, 228], s);
    };
    T.screw = (g, f, on, c, s) => {
        A.casing(g, s);
        A.recess(g, 1, 5, 14, 10);
        for (let x = 2; x <= 13; x++) for (let y = 6; y <= 9; y++) g.px(x, y, (x + y + (on ? f : 0)) % 4 < 2 ? [176, 182, 190] : [86, 92, 100]);
        g.rect(2, 2, 5, 4, STEEL[3]); g.rect(3, 2, 4, 2, light(c, 0.2));
    };
    T.spray = (g, f, on, c, s) => {
        A.columnBase(g);
        A.recess(g, 3, 1, 10, 12);
        g.rect(4, 2, 9, 2, STEEL[3]);
        if (on) for (let i = 0; i < 8; i++) g.px(4 + (i * 3 + f) % 6, 3 + ((i * 5 + f * 2) % 8), light(c, 0.4));
        g.rect(4, 11, 9, 11, dark(c, 0.3));
    };
    T.hotcell = (g, f, on, c, s) => {
        A.casing(g, s);
        A.recess(g, 1, 2, 14, 12, [24, 40, 46]);
        for (const x of [2, 6, 10]) { g.rect(x, 9, x + 3, 11, STEEL[3]); g.rect(x + 1, 10, x + 2, 10, on ? [140, 240, 255] : mix(c, [80, 220, 255], 0.2)); }
        const tx = 3 + (on ? [0, 2, 4, 6, 8, 6, 4, 2][f] : 0);
        g.rect(2, 3, 13, 3, STEEL[3]); g.rect(tx, 4, tx, 7, STEEL[4]); g.px(tx + 1, 8, [120, 220, 120]);
    };

    // which template each interior uses
    const KIND = {column: 'column', anchor: 'anchor', slurry: 'slurry', emulsion: 'emulsion', bubble: 'bubble',
        devol: 'devol', bed: 'bed', tubes: 'tubes', coil: 'coil', gauze: 'gauze', riser: 'riser', furnace: 'furnace',
        arc: 'arc', rotor: 'rotor', bin: 'bin', disc: 'disc', cast: 'cast', rollers: 'rollers', calender: 'calender',
        tenter: 'tenter', slitter: 'slitter', spinneret: 'spinneret', roto: 'roto', loom: 'loom', tunnel: 'tunnel',
        press: 'press', hotplate: 'hotplate', molder: 'molder', booth: 'booth', flame: 'flame', plating: 'plating',
        sealer: 'sealer', laser: 'laser', shredder: 'shredder', trommel: 'trommel', belt: 'belt', scanner: 'scanner',
        float: 'float', screw: 'screw', spray: 'spray', hotcell: 'hotcell'};
    // voltage tier per machine: IV for the stretching and reprocessing machines, HV for the light ones, EV otherwise
    const IV = new Set(['mdo_stretcher', 'tenter_frame', 'fuel_reprocessor']);
    const HV = new Set(['sulfuric_acid_plant', 'loom', 'ceramic_kiln', 'trommel_screen', 'bag_opener']);
    const tierOf = id => IV.has(id) ? 'IV' : HV.has(id) ? 'HV' : 'EV';

    function draw(m, g, f, on) {
        const seed = [...m.id].reduce((a, ch) => (a * 31 + ch.charCodeAt(0)) >>> 0, 7) % 997;
        const t = T[KIND[m.inner]];
        if (!t) throw new Error(m.id + ': no front template for ' + m.inner);
        t(g, f, on, m.tint, seed);
        A.lamp(g, 12, 13, on);
        tier(g, tierOf(m.id));
    }
    function write(m) {
        A.save(A.paint(g => draw(m, g, 0, false)), 'block/machine/process/' + m.id + '_front.png');
        A.save(A.paint((g, f) => draw(m, g, f, true), 8), 'block/machine/process/' + m.id + '_front_active.png', 3);
        return m.id;
    }
    function all() { return S4.MACHINES.map(write).length; }
    // a contact sheet: each machine idle, then running at frame 3, at k times, `cols` machines per row
    function preview(path, k, cols) {
        k = k || 4; cols = cols || 12;
        const list = S4.MACHINES, cw = 16 * k * 2 + 2 * k, ch = 16 * k + 2 * k;
        const W = cols * cw, H = Math.ceil(list.length / cols) * ch;
        const c = document.createElement('canvas'); c.width = W; c.height = H;
        const ctx = c.getContext('2d'); ctx.imageSmoothingEnabled = false;
        ctx.fillStyle = '#8c929a'; ctx.fillRect(0, 0, W, H);
        list.forEach((m, i) => {
            const idle = A.paint(g => draw(m, g, 0, false)), run = A.paint(g => draw(m, g, 3, true));
            const x = (i % cols) * cw, y = Math.floor(i / cols) * ch;
            ctx.drawImage(idle.canvas(), x, y, 16 * k, 16 * k);
            ctx.drawImage(run.canvas(), x + 16 * k + k, y, 16 * k, 16 * k);
        });
        A.fs.writeFileSync(path, Buffer.from(c.toDataURL('image/png').split(',')[1], 'base64'));
        return [W, H];
    }

    window.IUCEStage4Fronts = {T, KIND, tierOf, draw, write, all, preview};
    return 'stage 4 fronts loaded';
})();
