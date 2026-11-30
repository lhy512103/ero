// Fronts for the petrochemical, polymer, rubber and forming machines added on 2026-11-29, painted inside Blockbench.
// Load core.js first, then this file; run IUCEProcessFronts.all() to write every front.
// Same style as machines.js: the equipment fills the face, the lamp and tier stripe sit in the bottom strip,
// and the active strip shows what the machine is doing over 8 frames.
(function () {
    const A = window.IUCEArt;
    const need = ['paint', 'save', 'casing', 'vessel', 'columnBase', 'recess', 'lamp', 'tier', 'sightGlass',
        'roundWindow', 'gauge', 'heaterRow', 'pipeH', 'blades', 'rng', 'glare', 'mix', 'light', 'dark'];
    const missing = need.filter(k => typeof A[k] !== 'function');
    if (missing.length) throw new Error('IUCEArt is missing ' + missing.join(', '));
    const { mix, light, dark, STEEL, FRAME, HOT, COPPER } = A;
    const WHITE = [236, 238, 232];
    const STEAM = [222, 228, 232];
    const FROST = [196, 222, 238];
    const MELT = [236, 226, 196];

    // ---- small parts

    function stirrer(g, f, on, x, y0, y1, shaft) {
        shaft = shaft || [160, 164, 170];
        g.rect(x, y0, x, y1, shaft);
        const s = on ? [0, 1, 2, 1, 0, -1, -2, -1][f] : 2;
        const w = Math.abs(s) + 1;
        g.rect(x - w, y1, x - 1, y1, shaft);
        g.rect(x + 1, y1, x + w, y1, dark(shaft, 0.3));
    }
    function ribbon(g, f, on, x0, x1, y0, y1) {
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
            if (((x + y + (on ? f : 0)) % 4) === 0) g.px(x, y, (x + y + f) % 8 < 4 ? [196, 200, 206] : [120, 126, 134]);
        }
        g.rect((x0 + x1) >> 1, y0 - 1, (x0 + x1) >> 1, y1, [170, 174, 180]);
    }
    function flame(g, f, x0, x1, ytop, ybase, pal) {
        pal = pal || HOT;
        for (let x = x0; x <= x1; x++) {
            const h = (ybase - ytop) * (0.55 + 0.45 * Math.sin(x * 1.7 + f * 1.3));
            for (let y = ybase; y >= ybase - h; y--) {
                const t = (ybase - y) / Math.max(1, h);
                g.px(x, y, t < 0.3 ? pal[1] : t < 0.7 ? pal[2] : pal[3]);
            }
        }
    }
    function bubbles(g, f, on, x0, x1, ytop, ybot, n, c, seed) {
        if (!on) return;
        const r = A.rng(seed);
        const h = ybot - ytop + 1;
        for (let i = 0; i < n; i++) {
            const bx = x0 + Math.floor(r() * (x1 - x0 + 1));
            const by = ybot - (Math.floor(r() * h) + f) % h;
            g.px(bx, by, c);
        }
    }
    // a distillation section: trays every third row, liquid on each tray, vapour rising between them
    function trays(g, f, on, x0, y0, x1, y1, liq, seed) {
        A.recess(g, x0, y0, x1, y1);
        for (let y = y0 + 3; y < y1; y += 3) {
            g.rect(x0 + 1, y, x1 - 1, y, STEEL[3]);
            g.rect(x0 + 1, y - 1, x1 - 1, y - 1, on ? liq : dark(liq, 0.45));
            g.px((y / 3) % 2 ? x0 + 1 : x1 - 1, y, FRAME[0]);
        }
        g.rect(x0 + 1, y1 - 1, x1 - 1, y1 - 1, on ? dark(liq, 0.15) : dark(liq, 0.5));
        bubbles(g, f, on, x0 + 1, x1 - 1, y0 + 1, y1 - 2, 4, light(liq, 0.55), seed);
    }
    // a small name plate with n pips, used to tell the C1..C4 columns apart
    function pips(g, n, x, y, c) {
        g.rect(x, y, x + 2 * n, y + 2, FRAME[0]);
        for (let i = 0; i < n; i++) g.px(x + 1 + 2 * i, y + 1, c);
    }
    function fan(g, cx, cy, r, f, on, n, speed) {
        A.roundWindow(g, cx, cy, r, (x, y, d, a) => {
            if ((x + y) % 2 === 0 && d > r - 0.9) return FRAME[0];
            return A.blades(n || 4, on ? f * (speed || 22.5) : 10, [176, 182, 190], [40, 44, 50], STEEL[4])(x, y, d, a);
        });
    }
    function impeller(g, cx, cy, r, f, on) {
        A.roundWindow(g, cx, cy, r, (x, y, d, a) => {
            if (d < 1.1) return STEEL[4];
            const s = ((a + d * 28 - (on ? f * 45 : 0)) % 60 + 60) % 60;
            return s < 14 ? [206, 212, 220] : d > r - 1 ? [64, 70, 78] : [42, 46, 54];
        });
    }
    function cylinder(g, f, on, x, ph, w, head) {
        A.recess(g, x, 3, x + w, 9);
        const p = on ? [0, 1, 2, 3, 3, 2, 1, 0][(f + ph) % 8] : 1;
        g.rect(x + 1, 4 + p, x + w - 1, 5 + p, head || STEEL[4]);
        g.rect(x + 1, 6 + p, x + w - 1, 9, [90, 96, 104]);
    }
    function finBank(g, f, on, x0, y0, x1, y1) {
        A.recess(g, x0, y0, x1, y1);
        for (let x = x0 + 1; x < x1; x++) for (let y = y0 + 1; y < y1; y++) {
            g.px(x, y, x % 2 ? STEEL[3] : FRAME[1]);
            if (on && x % 2 && (y + f) % 4 === 0) g.px(x, y, light(STEEL[3], 0.35));
        }
    }
    // a horizontal drum seen from the side: rounded ends, liquid in the lower part
    function drum(g, f, on, x0, y0, x1, y1, liq, level) {
        const top = Math.round(y1 - (y1 - y0) * level);
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
            const corner = (x === x0 || x === x1) && (y === y0 || y === y1);
            if (corner) continue;
            const edge = x === x0 || x === x1 || y === y0 || y === y1;
            if (edge) g.px(x, y, y === y0 ? STEEL[4] : FRAME[0]);
            else if (y >= top) g.px(x, y, y === top ? light(liq, on ? 0.3 : 0.1) : liq);
            else g.px(x, y, [34, 40, 46]);
        }
        if (on) g.px(x0 + 1 + (f % Math.max(1, x1 - x0 - 1)), top, light(liq, 0.6));
        return top;
    }
    function roll(g, cx, cy, r, f, on, base) {
        A.roundWindow(g, cx, cy, r, (x, y, d, a) => {
            if (d < 0.8) return STEEL[4];
            const s = ((a - (on ? f * 45 : 0)) % 90 + 90) % 90;
            const c = base || [176, 182, 190];
            return s < 12 ? light(c, 0.35) : d > r - 0.9 ? dark(c, 0.35) : c;
        });
    }
    function tubes(g, f, on, x0, y0, x1, y1, cool) {
        A.recess(g, x0, y0, x1, y1);
        for (let y = y0 + 1; y < y1; y++) for (let x = x0 + 1; x < x1; x++) {
            const tube = y % 2 === 0;
            if (!tube) { g.px(x, y, cool || [70, 110, 140]); continue; }
            const t = (x - x0) / Math.max(1, x1 - x0);
            const hot = on ? mix(HOT[2], [150, 156, 162], t) : [96, 100, 106];
            g.px(x, y, on && (x + f) % 6 === 0 ? light(hot, 0.4) : hot);
        }
    }

    // ---- shells

    function tankShell(g, seed) { A.vessel(g, 61 + seed, [1, 14]); }
    function columnShell(g) { A.columnBase(g); }
    function boxShell(g, seed) { A.casing(g, seed); }

    // ---- fronts. draw(g, f, on): f is the frame 0..7, on whether the machine runs.

    const FRONTS = {};

    // Cracking and separation ------------------------------------------------------

    FRONTS.cracking_furnace = { v: 'MV', draw(g, f, on) {
        boxShell(g, 201);
        A.recess(g, 2, 2, 13, 12, [44, 32, 28]);
        for (let y = 3; y <= 11; y += 2) for (let x = 3; x <= 12; x++) if ((x + (y >> 1) * 2) % 4 === 0) g.px(x, y, [66, 46, 38]);
        if (on) flame(g, f, 3, 12, 7, 11);
        else for (let x = 3; x <= 12; x += 3) g.px(x, 11, [90, 60, 40]);
        for (const x of [4, 7, 10]) {
            g.rect(x, 3, x + 1, 10, on ? HOT[2] : [104, 88, 80]);
            g.rect(x, 3, x, 10, on ? HOT[1] : [130, 112, 100]);
        }
        g.rect(4, 3, 11, 3, on ? HOT[2] : [104, 88, 80]);
        if (on) g.px(4 + (f % 8), 3, HOT[0]);
        A.lamp(g, 12, 13, on);
        A.tier(g, 'MV', 14, 2, 10);
    } };

    FRONTS.quench_boiler = { v: 'LV', draw(g, f, on) {
        tankShell(g, 30);
        tubes(g, f, on, 2, 5, 11, 12);
        A.recess(g, 2, 2, 11, 4, [30, 36, 42]);
        if (on) for (let x = 3; x <= 10; x++) if ((x + f) % 3 === 0) g.px(x, 3 - ((x + f) % 2), STEAM);
        A.gauge(g, 13, 4, on ? 0.7 : 0.1);
        A.lamp(g, 12, 13, on);
    } };

    FRONTS.cracked_gas_compressor = { v: 'MV', draw(g, f, on) {
        boxShell(g, 202);
        impeller(g, 6.5, 7, 4.6, f, on);
        A.pipeH(g, 11, 14, 4);
        A.gauge(g, 13, 8, on ? 0.8 + 0.05 * (f % 2) : 0.05);
        A.lamp(g, 12, 13, on);
        A.tier(g, 'MV', 14, 2, 10);
    } };

    FRONTS.caustic_drying_tower = { v: 'LV', draw(g, f, on) {
        columnShell(g);
        A.sightGlass(g, 3, 2, 10, 6, [176, 200, 214], 0.6, f, on ? 2 : false, 31);
        A.recess(g, 3, 8, 10, 13);
        for (let y = 9; y <= 12; y++) for (let x = 4; x <= 9; x++) g.px(x, y, (x + y) % 2 ? [214, 202, 150] : [176, 160, 110]);
        if (on) g.px(4 + (f % 6), 12 - (f % 4), [250, 246, 220]);
        g.rect(3, 7, 10, 7, STEEL[3]);
        A.lamp(g, 12, 13, on);
    } };

    FRONTS.cracker_cold_box = { v: 'MV', draw(g, f, on) {
        boxShell(g, 203);
        A.recess(g, 2, 2, 11, 12, [36, 52, 66]);
        for (let y = 3; y <= 11; y++) for (let x = 3; x <= 10; x++) {
            const fin = x % 3 === 0;
            g.px(x, y, fin ? [150, 170, 186] : (y % 2 ? [86, 120, 146] : [70, 100, 126]));
        }
        if (on) for (let i = 0; i < 4; i++) g.px(3 + (f * 3 + i * 5) % 8, 3 + (f + i * 3) % 9, FROST);
        for (let x = 2; x <= 11; x++) if (x % 3) g.px(x, 2, on ? FROST : [150, 170, 186]);
        A.gauge(g, 13, 4, on ? 0.15 : 0.6);
        A.lamp(g, 12, 13, on);
        A.tier(g, 'MV', 14, 2, 10);
    } };

    const COLUMNS = [
        ['demethanizer', 1, [170, 210, 236]],
        ['deethanizer', 2, [190, 220, 200]],
        ['depropanizer', 3, [222, 214, 160]],
        ['debutanizer', 4, [226, 182, 120]],
    ];
    COLUMNS.forEach(([id, n, liq], i) => {
        FRONTS[id] = { v: 'LV', draw(g, f, on) {
            columnShell(g);
            trays(g, f, on, 3, 1, 10, 13, liq, 40 + i);
            pips(g, n, 11, 2, on ? light(liq, 0.2) : dark(liq, 0.4));
            A.gauge(g, 13, 8, on ? 0.3 + 0.12 * n : 0.1);
            A.lamp(g, 12, 13, on);
        } };
    });

    FRONTS.aromatics_unit = { v: 'LV', draw(g, f, on) {
        tankShell(g, 32);
        const oil = [222, 176, 92];
        A.sightGlass(g, 3, 3, 11, 12, oil, 0.6, f, on ? 2 : false, 33);
        const ring = [[6, 5], [7, 4], [8, 4], [9, 5], [9, 6], [8, 7], [7, 7], [6, 6]];
        ring.forEach(([x, y], k) => g.px(x, y, on && k === f ? [255, 250, 220] : [70, 52, 30]));
        A.gauge(g, 13, 5, on ? 0.55 : 0.1);
        A.lamp(g, 12, 13, on);
    } };

    FRONTS.butadiene_extractor = { v: 'LV', draw(g, f, on) {
        columnShell(g);
        A.recess(g, 3, 1, 9, 13);
        const solvent = [214, 196, 110];
        for (let y = 2; y <= 12; y++) for (let x = 4; x <= 8; x++) g.px(x, y, y > 6 ? solvent : [44, 50, 56]);
        g.rect(4, 7, 8, 7, light(solvent, 0.3));
        bubbles(g, f, on, 4, 8, 2, 12, 5, [246, 248, 240], 34);
        A.pipeH(g, 10, 14, 4);
        if (on) g.px(10 + (f % 5), 4, [190, 230, 200]);
        A.lamp(g, 12, 13, on);
    } };

    FRONTS.pentane_separator = { v: 'LV', draw(g, f, on) {
        columnShell(g);
        A.sightGlass(g, 3, 2, 10, 6, [210, 224, 170], 0.55, f, on ? 2 : false, 35);
        A.sightGlass(g, 3, 8, 10, 13, [200, 150, 90], 0.7, f, on ? 3 : false, 36);
        A.heaterRow(g, 4, 9, 12, on, f);
        pips(g, 5, 2, 0, on ? [210, 224, 170] : FRAME[1]);
        A.lamp(g, 12, 13, on);
    } };

    FRONTS.air_rectifier = { v: 'MV', draw(g, f, on) {
        boxShell(g, 204);
        A.recess(g, 2, 1, 8, 12, [30, 44, 58]);
        g.rect(3, 6, 7, 6, STEEL[3]);
        trays(g, f, on, 2, 1, 8, 6, [180, 210, 236], 37);
        A.sightGlass(g, 3, 7, 7, 11, [120, 170, 230], 0.6, f, on ? 2 : false, 38);
        for (let y = 2; y <= 11; y += 2) g.px(10, y, on ? FROST : [120, 140, 156]);
        A.gauge(g, 12, 4, on ? 0.2 : 0.6);
        A.lamp(g, 12, 13, on);
        A.tier(g, 'MV', 14, 2, 10);
    } };

    // Polyethylene ----------------------------------------------------------------

    FRONTS.pe_primary_compressor = { v: 'MV', draw(g, f, on) {
        boxShell(g, 205);
        cylinder(g, f, on, 2, 0, 3);
        cylinder(g, f, on, 7, 4, 3);
        g.rect(2, 10, 10, 11, FRAME[1]); g.rect(2, 10, 10, 10, STEEL[3]);
        A.gauge(g, 13, 5, on ? 0.6 : 0.05);
        A.lamp(g, 12, 13, on);
        A.tier(g, 'MV', 14, 2, 10);
    } };

    FRONTS.pe_high_pressure_compressor = { v: 'MV', draw(g, f, on) {
        boxShell(g, 206);
        const red = [176, 62, 50];
        cylinder(g, f, on, 1, 0, 3, red);
        cylinder(g, f, on, 5, 3, 3, red);
        cylinder(g, f, on, 9, 6, 3, red);
        g.rect(1, 10, 12, 11, FRAME[1]); g.rect(1, 10, 12, 10, STEEL[3]);
        for (let x = 1; x <= 12; x += 2) g.px(x, 2, [220, 190, 60]);
        A.lamp(g, 12, 13, on);
        A.tier(g, 'MV', 14, 2, 10);
    } };

    FRONTS.pe_tubular_reactor = { v: 'MV', draw(g, f, on) {
        boxShell(g, 207);
        A.recess(g, 2, 2, 13, 12);
        const path = [];
        for (let row = 0; row < 5; row++) {
            const y = 3 + row * 2;
            const xs = []; for (let x = 3; x <= 12; x++) xs.push(x);
            if (row % 2) xs.reverse();
            xs.forEach(x => path.push([x, y]));
            if (row < 4) path.push([row % 2 ? 3 : 12, y + 1]);
        }
        path.forEach(([x, y], k) => {
            const d = ((k - f * 7) % path.length + path.length) % path.length;
            g.px(x, y, on ? (d < 4 ? HOT[1] : d < 10 ? HOT[2] : [196, 170, 150]) : [140, 144, 150]);
        });
        A.lamp(g, 12, 13, on);
        A.tier(g, 'MV', 14, 2, 10);
    } };

    FRONTS.pe_high_pressure_separator = { v: 'MV', draw(g, f, on) {
        tankShell(g, 40);
        g.bevel(2, 2, 12, 13, STEEL[4], FRAME[0]);
        g.bevel(3, 3, 11, 12, FRAME[0], STEEL[4]);
        A.sightGlass(g, 4, 4, 10, 11, MELT, 0.45, f, on ? 2 : false, 41);
        A.gauge(g, 13, 4, on ? 0.9 : 0.05);
        A.lamp(g, 12, 13, on);
        A.tier(g, 'MV', 14, 2, 10);
    } };

    FRONTS.pe_low_pressure_separator = { v: 'LV', draw(g, f, on) {
        tankShell(g, 42);
        const s = A.sightGlass(g, 3, 4, 11, 12, MELT, 0.3, f, false, 43);
        if (on) for (let x = 4; x <= 10; x += 2) g.px(x, s - 1 - ((x + f) % 4), STEAM);
        g.rect(6, 1, 8, 3, STEEL[2]); g.rect(7, 1, 7, 3, FRAME[0]);
        if (on) g.px(7, 1 - 0 + (f % 2), STEAM);
        A.gauge(g, 13, 5, on ? 0.3 : 0.05);
        A.lamp(g, 12, 13, on);
    } };

    FRONTS.pe_recycle_cooler = { v: 'LV', draw(g, f, on) {
        boxShell(g, 208);
        finBank(g, f, on, 2, 2, 7, 12);
        fan(g, 10.5, 6.5, 3.4, f, on, 3, 30);
        A.lamp(g, 12, 13, on);
    } };

    FRONTS.pe_slurry_reactor = { v: 'LV', draw(g, f, on) {
        tankShell(g, 44);
        A.sightGlass(g, 3, 3, 11, 12, [226, 228, 220], 0.7, f, false, 45);
        stirrer(g, f, on, 7, 4, 10);
        if (on) for (let i = 0; i < 5; i++) g.px(4 + (i * 3 + f) % 7, 6 + (i * 2 + f) % 6, [250, 252, 248]);
        A.gauge(g, 13, 5, on ? 0.45 : 0.1);
        A.lamp(g, 12, 13, on);
    } };

    FRONTS.pe_flash_drum = { v: 'LV', draw(g, f, on) {
        boxShell(g, 209);
        const top = drum(g, f, on, 1, 4, 13, 10, [214, 216, 210], 0.4);
        if (on) for (let x = 3; x <= 11; x += 2) g.px(x, top - 1 - ((x + f) % 2), STEAM);
        g.rect(5, 11, 5, 12, FRAME[1]); g.rect(10, 11, 10, 12, FRAME[1]);
        g.rect(6, 2, 8, 3, STEEL[2]);
        A.lamp(g, 12, 13, on);
    } };

    FRONTS.pe_cycle_compressor = { v: 'MV', draw(g, f, on) {
        boxShell(g, 210);
        A.recess(g, 1, 3, 13, 10);
        for (const [x, ph] of [[3, 0], [7, 2], [11, 4]]) {
            for (let y = 4; y <= 9; y++) {
                const s = (y + (on ? f + ph : ph)) % 3;
                g.px(x - 1, y, s === 0 ? [200, 206, 214] : [70, 76, 84]);
                g.px(x, y, s === 1 ? [200, 206, 214] : [96, 102, 110]);
                g.px(x + 1, y, s === 2 ? [200, 206, 214] : [70, 76, 84]);
            }
        }
        A.gauge(g, 13, 1, on ? 0.6 : 0.05);
        A.lamp(g, 12, 13, on);
        A.tier(g, 'MV', 14, 2, 10);
    } };

    FRONTS.pe_cycle_cooler = { v: 'LV', draw(g, f, on) {
        boxShell(g, 211);
        A.recess(g, 1, 4, 14, 10);
        for (let x = 2; x <= 13; x++) for (let y = 5; y <= 9; y++) {
            const tube = y % 2 === 1;
            g.px(x, y, tube ? (on && (x - f * 2 + 16) % 6 < 2 ? [150, 200, 230] : [150, 156, 164]) : [56, 90, 116]);
        }
        g.rect(1, 3, 1, 11, STEEL[4]); g.rect(14, 3, 14, 11, STEEL[4]);
        A.pipeH(g, 3, 6, 2);
        A.gauge(g, 11, 2, on ? 0.4 : 0.1);
        A.lamp(g, 12, 13, on);
    } };

    FRONTS.fluidized_bed_reactor = { v: 'MV', draw(g, f, on) {
        columnShell(g);
        A.recess(g, 3, 1, 10, 13);
        const bedTop = on ? 5 + (f % 2) : 8;
        for (let y = 2; y <= 12; y++) for (let x = 4; x <= 9; x++) {
            if (y >= bedTop) g.px(x, y, (x * 3 + y + (on ? f : 0)) % 4 ? [232, 230, 218] : [206, 202, 190]);
            else g.px(x, y, [40, 46, 52]);
        }
        g.rect(4, 12, 9, 12, STEEL[3]);
        for (let x = 4; x <= 9; x += 2) g.px(x, 12, FRAME[0]);
        bubbles(g, f, on, 4, 9, bedTop, 11, 4, [150, 160, 170], 46);
        A.gauge(g, 12, 4, on ? 0.6 : 0.1);
        A.lamp(g, 12, 13, on);
        A.tier(g, 'MV', 14, 2, 10);
    } };

    FRONTS.polymer_degasser = { v: 'LV', draw(g, f, on) {
        tankShell(g, 47);
        A.recess(g, 3, 2, 11, 11);
        for (let y = 5; y <= 10; y++) for (let x = 4; x <= 10; x++) g.px(x, y, (x + y) % 3 ? [232, 228, 214] : [208, 204, 190]);
        g.rect(6, 12, 8, 13, STEEL[2]);
        bubbles(g, f, on, 4, 10, 3, 10, 5, [170, 210, 230], 48);
        A.lamp(g, 12, 13, on);
    } };

    FRONTS.xlpe_crosslinker = { v: 'MV', draw(g, f, on) {
        boxShell(g, 212);
        A.recess(g, 1, 4, 14, 9, [40, 46, 52]);
        g.rect(2, 6, 13, 7, on ? [196, 120, 70] : [110, 100, 92]);
        for (let x = 2; x <= 13; x++) if ((x + (on ? f : 0)) % 4 === 0) g.px(x, 6, [30, 30, 34]);
        if (on) for (let x = 2; x <= 13; x += 3) g.px(x, 5 - ((x + f) % 2), STEAM);
        for (const x of [3, 7, 11]) g.rect(x, 2, x + 1, 3, COPPER[1]);
        A.gauge(g, 13, 2, on ? 0.7 : 0.1);
        A.lamp(g, 12, 13, on);
        A.tier(g, 'MV', 14, 2, 10);
    } };

    // Polypropylene and styrene ---------------------------------------------------------

    FRONTS.pp_loop_reactor = { v: 'MV', draw(g, f, on) {
        boxShell(g, 213);
        A.recess(g, 2, 1, 13, 12);
        const loop = [];
        for (let y = 2; y <= 11; y++) loop.push([4, y]);
        for (let x = 5; x <= 10; x++) loop.push([x, 11]);
        for (let y = 11; y >= 2; y--) loop.push([11, y]);
        for (let x = 10; x >= 5; x--) loop.push([x, 2]);
        loop.forEach(([x, y], k) => {
            g.px(x, y, [170, 176, 184]);
            g.px(x + (x === 4 ? 1 : x === 11 ? -1 : 0), y + (y === 2 ? 1 : y === 11 ? -1 : 0), [214, 216, 206]);
            if (on && (k + f * 3) % 8 === 0) g.px(x, y, WHITE);
        });
        A.roundWindow(g, 7.5, 6.5, 1.8, (x, y, d, a) => A.blades(3, on ? f * 30 : 0, [200, 206, 214], [60, 66, 74], STEEL[4])(x, y, d, a));
        A.lamp(g, 12, 13, on);
        A.tier(g, 'MV', 14, 2, 10);
    } };

    FRONTS.pp_flash_drum = { v: 'LV', draw(g, f, on) {
        tankShell(g, 50);
        A.recess(g, 3, 2, 11, 12);
        for (let y = 3; y <= 11; y++) {
            const w = y < 7 ? 3 : 3 - (y - 7) * 0.6;
            for (let x = 4; x <= 10; x++) {
                const inside = Math.abs(x - 7) <= w;
                if (!inside) continue;
                const swirl = (x + y * 2 + (on ? f : 0)) % 5 === 0;
                g.px(x, y, y > 8 ? [228, 226, 214] : swirl && on ? [200, 210, 220] : [44, 50, 58]);
            }
        }
        g.rect(6, 1, 8, 1, STEEL[2]);
        if (on) g.px(7, 1, STEAM);
        A.lamp(g, 12, 13, on);
    } };

    FRONTS.pp_recovery_compressor = { v: 'LV', draw(g, f, on) {
        boxShell(g, 214);
        A.recess(g, 1, 4, 13, 10);
        for (let x = 2; x <= 12; x++) {
            const a = (x + (on ? f : 0)) % 4;
            const b = (x - (on ? f : 0) + 16) % 4;
            for (let y = 5; y <= 6; y++) g.px(x, y, a < 2 ? [206, 212, 220] : [80, 86, 94]);
            for (let y = 8; y <= 9; y++) g.px(x, y, b < 2 ? [206, 212, 220] : [80, 86, 94]);
        }
        g.rect(2, 7, 12, 7, FRAME[0]);
        A.gauge(g, 13, 2, on ? 0.55 : 0.05);
        A.lamp(g, 12, 13, on);
    } };

    FRONTS.styrene_unit = { v: 'MV', draw(g, f, on) {
        columnShell(g);
        trays(g, f, on, 3, 1, 10, 8, [226, 200, 140], 51);
        A.recess(g, 3, 9, 10, 13, [44, 32, 28]);
        if (on) flame(g, f, 4, 9, 10, 12);
        else g.rect(4, 12, 9, 12, [90, 60, 40]);
        A.gauge(g, 12, 4, on ? 0.65 : 0.1);
        A.lamp(g, 12, 13, on);
        A.tier(g, 'MV', 14, 11, 13);
    } };

    FRONTS.styrene_stirred_reactor = { v: 'LV', draw(g, f, on) {
        tankShell(g, 52);
        A.sightGlass(g, 3, 3, 11, 12, [238, 220, 160], 0.7, f, false, 53);
        ribbon(g, f, on, 4, 10, 6, 11);
        A.heaterRow(g, 4, 10, 12, on, f);
        A.gauge(g, 13, 5, on ? 0.6 : 0.1);
        A.lamp(g, 12, 13, on);
    } };

    FRONTS.styrene_suspension_reactor = { v: 'LV', draw(g, f, on) {
        tankShell(g, 54);
        A.sightGlass(g, 3, 3, 11, 12, [150, 196, 220], 0.75, f, false, 55);
        stirrer(g, f, on, 7, 4, 9);
        const r = A.rng(56);
        for (let i = 0; i < 9; i++) {
            const x = 4 + Math.floor(r() * 7), y0 = 6 + Math.floor(r() * 6);
            const y = on ? 6 + (y0 - 6 + f + i) % 6 : y0;
            g.px(x, y, [250, 248, 236]);
        }
        A.lamp(g, 12, 13, on);
    } };

    FRONTS.vacuum_devolatilizer = { v: 'MV', draw(g, f, on) {
        tankShell(g, 57);
        A.recess(g, 3, 2, 11, 12, [30, 34, 40]);
        g.rect(4, 3, 10, 3, STEEL[3]);
        for (const x of [5, 7, 9]) for (let y = 4; y <= 10; y++) if (!on || (y + f + x) % 5) g.px(x, y, MELT);
        g.rect(4, 11, 10, 11, dark(MELT, 0.15));
        A.gauge(g, 13, 5, on ? 0.05 : 0.5);
        A.lamp(g, 12, 13, on);
        A.tier(g, 'MV', 14, 2, 10);
    } };

    FRONTS.bead_foamer = { v: 'LV', draw(g, f, on) {
        boxShell(g, 215);
        A.recess(g, 2, 2, 11, 12);
        const r = A.rng(58);
        for (let i = 0; i < 12; i++) {
            const x = 3 + Math.floor(r() * 8), y = 3 + Math.floor(r() * 9);
            const big = on && (i + f) % 3 === 0;
            g.px(x, y, WHITE);
            if (big) { g.px(x + 1 > 10 ? x : x + 1, y, [246, 246, 240]); g.px(x, y + 1 > 11 ? y : y + 1, [222, 224, 220]); }
        }
        if (on) for (let x = 3; x <= 10; x += 3) g.px(x + (f % 2), 2, STEAM);
        A.gauge(g, 13, 4, on ? 0.5 : 0.1);
        A.lamp(g, 12, 13, on);
    } };

    // Vinyl chloride ---------------------------------------------------------------------

    FRONTS.ethylene_chlorinator = { v: 'LV', draw(g, f, on) {
        tankShell(g, 60);
        A.sightGlass(g, 3, 3, 11, 12, [214, 200, 150], 0.7, f, false, 61);
        bubbles(g, f, on, 4, 10, 5, 11, 7, [210, 230, 110], 62);
        g.rect(1, 12, 4, 12, [210, 200, 80]); g.rect(1, 13, 4, 13, [150, 196, 220]);
        A.lamp(g, 12, 13, on);
    } };

    FRONTS.oxychlorination_reactor = { v: 'MV', draw(g, f, on) {
        columnShell(g);
        A.recess(g, 3, 1, 10, 13);
        const bedTop = on ? 4 + (f % 2) : 7;
        for (let y = 2; y <= 12; y++) for (let x = 4; x <= 9; x++) {
            if (y < bedTop) { g.px(x, y, [40, 46, 52]); continue; }
            g.px(x, y, (x + y * 2 + (on ? f : 0)) % 3 ? [96, 150, 110] : [150, 110, 70]);
        }
        for (let y = 6; y <= 11; y += 2) g.rect(4, y, 9, y, on ? COPPER[2] : COPPER[1]);
        A.gauge(g, 12, 4, on ? 0.7 : 0.1);
        A.lamp(g, 12, 13, on);
        A.tier(g, 'MV', 14, 11, 13);
    } };

    FRONTS.edc_distillation_column = { v: 'LV', draw(g, f, on) {
        columnShell(g);
        trays(g, f, on, 3, 1, 10, 13, [214, 190, 120], 63);
        g.rect(11, 2, 13, 4, FRAME[0]); g.px(12, 3, on ? [210, 200, 80] : FRAME[1]);
        A.gauge(g, 13, 8, on ? 0.5 : 0.1);
        A.lamp(g, 12, 13, on);
    } };

    FRONTS.edc_cracking_furnace = { v: 'MV', draw(g, f, on) {
        boxShell(g, 216);
        A.recess(g, 2, 2, 13, 12, [44, 32, 28]);
        if (on) flame(g, f, 3, 12, 9, 11);
        for (const y of [3, 5, 7]) {
            g.rect(3, y, 12, y, on ? HOT[2] : [110, 92, 84]);
            g.px(y === 5 ? 3 : 12, y + 1, on ? HOT[2] : [110, 92, 84]);
        }
        if (on) g.px(3 + ((f * 2) % 10), 3 + 2 * (f % 3), HOT[0]);
        A.lamp(g, 12, 13, on);
        A.tier(g, 'MV', 14, 2, 10);
    } };

    FRONTS.edc_quench_boiler = { v: 'LV', draw(g, f, on) {
        tankShell(g, 64);
        A.recess(g, 3, 2, 11, 12);
        g.rect(4, 3, 10, 3, STEEL[3]);
        for (let x = 4; x <= 10; x += 2) g.px(x, 4, FRAME[0]);
        if (on) for (const x of [4, 6, 8, 10]) for (let k = 0; k < 2; k++) g.px(x, 5 + (f + x + k * 3) % 6, [150, 200, 230]);
        g.rect(4, 11, 10, 11, [120, 170, 200]);
        A.pipeH(g, 11, 14, 9);
        A.gauge(g, 13, 4, on ? 0.6 : 0.1);
        A.lamp(g, 12, 13, on);
    } };

    FRONTS.vcm_rectifier = { v: 'LV', draw(g, f, on) {
        columnShell(g);
        trays(g, f, on, 3, 1, 10, 13, [226, 230, 236], 65);
        for (let x = 3; x <= 10; x += 2) g.px(x, 0, on ? FROST : [150, 166, 176]);
        A.gauge(g, 12, 4, on ? 0.35 : 0.1);
        A.lamp(g, 12, 13, on);
    } };

    // Rubber -----------------------------------------------------------------------------

    FRONTS.emulsion_reactor = { v: 'LV', draw(g, f, on) {
        tankShell(g, 66);
        A.sightGlass(g, 4, 3, 10, 12, [244, 240, 226], 0.7, f, false, 67);
        stirrer(g, f, on, 7, 4, 10);
        for (let y = 3; y <= 12; y++) {
            const c = on && (y + f) % 4 === 0 ? [140, 200, 236] : [90, 140, 176];
            g.px(3, y, c); g.px(11, y, c);
        }
        A.gauge(g, 13, 5, on ? 0.4 : 0.1);
        A.lamp(g, 12, 13, on);
    } };

    FRONTS.dewatering_extruder = { v: 'LV', draw(g, f, on) {
        boxShell(g, 217);
        g.rect(1, 5, 14, 8, STEEL[2]); g.rect(1, 5, 14, 5, STEEL[4]); g.rect(1, 8, 14, 8, FRAME[0]);
        for (let x = 2; x <= 13; x++) if ((x + (on ? f : 0)) % 3 === 0) g.rect(x, 6, x, 7, [70, 76, 84]);
        g.rect(2, 2, 4, 4, STEEL[3]);
        for (let x = 5; x <= 12; x += 2) g.px(x, 9, FRAME[1]);
        if (on) for (const x of [5, 7, 9, 11]) g.px(x, 10 + (f + x) % 2, [140, 196, 220]);
        g.rect(13, 6, 14, 7, [70, 70, 66]);
        A.lamp(g, 12, 13, on);
    } };

    FRONTS.rubber_baler = { v: 'MV', draw(g, f, on) {
        boxShell(g, 218);
        A.recess(g, 2, 1, 12, 12);
        const p = on ? [0, 1, 2, 3, 4, 4, 2, 1][f] : 0;
        g.rect(7, 2, 7, 3 + p, STEEL[4]);
        g.rect(3, 4 + p, 11, 4 + p, STEEL[3]);
        const top = 5 + p;
        for (let y = top + 1; y <= 11; y++) for (let x = 3; x <= 11; x++) g.px(x, y, (x * 3 + y) % 4 ? [70, 62, 54] : [96, 84, 72]);
        if (top + 1 <= 11) g.rect(3, Math.max(top + 1, 5), 11, Math.max(top + 1, 5), [120, 106, 90]);
        A.lamp(g, 12, 13, on);
        A.tier(g, 'MV', 14, 2, 10);
    } };

    FRONTS.internal_mixer = { v: 'MV', draw(g, f, on) {
        boxShell(g, 219);
        A.recess(g, 1, 5, 14, 12);
        const rotor = (cx, dir) => A.roundWindow(g, cx, 8.5, 3, (x, y, d, a) => {
            const s = ((a * dir - (on ? f * 45 : 0)) % 180 + 180) % 180;
            if (d < 0.8) return STEEL[4];
            return s < 40 ? [200, 204, 210] : [54, 48, 44];
        });
        rotor(4.5, 1); rotor(10.5, -1);
        const ram = on ? [0, 1, 1, 1, 0, 0, 0, 0][f] : 0;
        g.rect(6, 1, 9, 3 + ram, STEEL[3]); g.rect(6, 1, 9, 1, STEEL[4]);
        A.lamp(g, 12, 13, on);
        A.tier(g, 'MV', 14, 2, 10);
    } };

    FRONTS.open_mill = { v: 'LV', draw(g, f, on) {
        boxShell(g, 220);
        roll(g, 4.5, 6.5, 3.3, f, on, [190, 194, 200]);
        roll(g, 10.5, 6.5, 3.3, (8 - f) % 8, on, [190, 194, 200]);
        for (let x = 2; x <= 13; x++) g.px(x, 2, (x + (on ? f : 0)) % 4 ? [66, 58, 52] : [90, 80, 70]);
        g.rect(1, 3, 1, 7, [66, 58, 52]); g.rect(14, 3, 14, 7, [66, 58, 52]);
        g.rect(2, 11, 13, 11, FRAME[1]);
        A.lamp(g, 12, 13, on);
    } };

    FRONTS.calender = { v: 'MV', draw(g, f, on) {
        boxShell(g, 221);
        roll(g, 5, 3.5, 2.4, f, on);
        roll(g, 5, 7.5, 2.4, (8 - f) % 8, on);
        roll(g, 5, 11.5, 2.4, f, on);
        for (let x = 8; x <= 14; x++) g.px(x, 9, (x - (on ? f : 0) + 16) % 4 ? [66, 58, 52] : [96, 86, 76]);
        g.rect(8, 10, 14, 10, FRAME[0]);
        A.gauge(g, 12, 4, on ? 0.5 : 0.1);
        A.lamp(g, 12, 13, on);
        A.tier(g, 'MV', 14, 9, 11);
    } };

    // Forming, packaging and other -------------------------------------------------------

    FRONTS.cast_film_line = { v: 'LV', draw(g, f, on) {
        boxShell(g, 222);
        g.rect(3, 1, 8, 3, STEEL[3]); g.rect(4, 4, 7, 4, FRAME[0]);
        for (let x = 4; x <= 7; x++) g.px(x, 3, on ? HOT[2] : COPPER[1]);
        g.rect(5, 5, 6, 6, on ? light(MELT, 0.2) : [150, 150, 146]);
        roll(g, 6, 9.5, 3, f, on, [150, 180, 200]);
        for (let x = 9; x <= 14; x++) g.px(x, 12, (x - (on ? f : 0) + 16) % 3 ? [214, 226, 232] : [240, 248, 250]);
        A.lamp(g, 12, 13, on);
    } };

    FRONTS.extrusion_blow_molder = { v: 'MV', draw(g, f, on) {
        boxShell(g, 223);
        g.rect(2, 1, 13, 3, STEEL[2]); g.rect(2, 1, 13, 1, STEEL[4]);
        for (const x of [4, 7, 10]) g.rect(x, 2, x, 3, on ? HOT[2] : COPPER[1]);
        A.recess(g, 2, 4, 13, 12);
        const t = on ? f : 0;
        const len = Math.min(7, 2 + t);
        for (let y = 5; y < 5 + len; y++) g.rect(7, y, 8, y, MELT);
        const gap = t >= 5 ? 0 : 3;
        g.rect(3 + 3 - gap, 6, 5 + 3 - gap - 2, 11, [176, 70, 52]);
        g.rect(10 - 3 + gap + 2, 6, 12 - 3 + gap, 11, [176, 70, 52]);
        if (t >= 5) { g.rect(6, 7, 9, 11, [150, 200, 220]); g.rect(7, 6, 8, 6, [150, 200, 220]); }
        A.lamp(g, 12, 13, on);
        A.tier(g, 'MV', 14, 2, 10);
    } };

    FRONTS.thermoformer = { v: 'LV', draw(g, f, on) {
        boxShell(g, 224);
        A.recess(g, 1, 2, 14, 12);
        for (let x = 2; x <= 13; x++) g.px(x, 3, on ? HOT[(x + f) % 2 + 1] : [110, 90, 80]);
        const up = on ? [0, 0, 1, 2, 3, 3, 1, 0][f] : 0;
        const sheet = 7;
        for (let x = 2; x <= 13; x++) {
            const bulge = up >= 2 && x >= 5 && x <= 10 ? 1 : 0;
            g.px(x, sheet - bulge, [214, 230, 236]);
        }
        g.rect(4, 11 - up, 11, 11, [150, 156, 166]); g.rect(5, 11 - up, 10, 11 - up, [196, 200, 206]);
        A.lamp(g, 12, 13, on);
    } };

    FRONTS.case_packer = { v: 'LV', draw(g, f, on) {
        boxShell(g, 225);
        A.recess(g, 1, 2, 14, 12);
        for (let x = 2; x <= 13; x++) g.px(x, 8, (x + (on ? f : 0)) % 2 ? FRAME[0] : STEEL[3]);
        const s = on ? f : 0;
        for (let i = 0; i < 3; i++) {
            const x = 2 + ((i * 3 + s) % 8);
            g.rect(x, 5, x, 7, [96, 176, 214]); g.px(x, 4, [214, 124, 40]);
        }
        g.rect(10, 9, 13, 11, [190, 150, 96]); g.rect(10, 9, 13, 9, [214, 176, 120]);
        const drop = on ? [0, 1, 2, 3, 3, 2, 1, 0][f] : 0;
        g.rect(11, 3, 12, 3 + drop, STEEL[4]);
        A.lamp(g, 12, 13, on);
    } };

    FRONTS.palletizer = { v: 'MV', draw(g, f, on) {
        boxShell(g, 226);
        A.recess(g, 1, 1, 14, 12);
        g.rect(2, 11, 13, 11, [150, 110, 70]);
        for (let x = 2; x <= 13; x += 3) g.px(x, 11, [110, 80, 50]);
        const box = [190, 150, 96];
        g.rect(3, 9, 6, 10, box); g.rect(8, 9, 11, 10, box); g.rect(5, 7, 8, 8, box);
        for (const [x0, y0] of [[3, 9], [8, 9], [5, 7]]) g.rect(x0, y0, x0 + 3, y0, light(box, 0.2));
        const t = on ? [0, 1, 2, 3, 4, 3, 2, 1][f] : 0;
        g.rect(2, 2, 13, 2, STEEL[3]);
        g.rect(4 + t, 3, 4 + t, 4, STEEL[4]);
        if (on && t >= 2) g.rect(3 + t, 5, 6 + t, 6, box);
        A.lamp(g, 12, 13, on);
        A.tier(g, 'MV', 14, 2, 10);
    } };

    FRONTS.asphalt_mixer = { v: 'LV', draw(g, f, on) {
        boxShell(g, 227);
        A.roundWindow(g, 7, 6.5, 5, (x, y, d, a) => {
            if (d > 4.2) return FRAME[0];
            const s = ((a - (on ? f * 40 : 0)) % 72 + 72) % 72;
            if (y > 7.5) return s < 20 ? [130, 120, 100] : [36, 32, 30];
            return s < 8 ? [96, 90, 80] : [52, 46, 42];
        });
        if (on) flame(g, f, 12, 14, 9, 12);
        else g.rect(12, 12, 14, 12, [90, 60, 40]);
        A.lamp(g, 12, 13, on);
    } };

    const ORDER = [
        'cracking_furnace', 'quench_boiler', 'cracked_gas_compressor', 'caustic_drying_tower', 'cracker_cold_box',
        'demethanizer', 'deethanizer', 'depropanizer', 'debutanizer', 'aromatics_unit', 'butadiene_extractor',
        'pentane_separator', 'air_rectifier',
        'pe_primary_compressor', 'pe_high_pressure_compressor', 'pe_tubular_reactor', 'pe_high_pressure_separator',
        'pe_low_pressure_separator', 'pe_recycle_cooler', 'pe_slurry_reactor', 'pe_flash_drum', 'pe_cycle_compressor',
        'pe_cycle_cooler', 'fluidized_bed_reactor', 'polymer_degasser', 'xlpe_crosslinker',
        'pp_loop_reactor', 'pp_flash_drum', 'pp_recovery_compressor', 'styrene_unit', 'styrene_stirred_reactor',
        'styrene_suspension_reactor', 'vacuum_devolatilizer', 'bead_foamer',
        'ethylene_chlorinator', 'oxychlorination_reactor', 'edc_distillation_column', 'edc_cracking_furnace',
        'edc_quench_boiler', 'vcm_rectifier',
        'emulsion_reactor', 'dewatering_extruder', 'rubber_baler', 'internal_mixer', 'open_mill', 'calender',
        'cast_film_line', 'extrusion_blow_molder', 'thermoformer', 'case_packer', 'palletizer', 'asphalt_mixer',
    ];

    function write(id) {
        const def = FRONTS[id];
        const idle = A.paint(g => def.draw(g, 0, false));
        const active = A.paint((g, f) => def.draw(g, f, true), 8);
        A.save(idle, 'block/machine/process/' + id + '_front.png');
        A.save(active, 'block/machine/process/' + id + '_front_active.png', 3);
        return id;
    }

    function all() {
        const absent = ORDER.filter(id => !FRONTS[id]);
        if (absent.length) throw new Error('no front for ' + absent.join(', '));
        return ORDER.map(write).length;
    }

    window.IUCEProcessFronts = { FRONTS, ORDER, write, all };
    return 'process fronts loaded';
})();
