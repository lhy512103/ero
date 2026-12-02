// Stage 4 blocks (docs/STAGE4_ART_PLAN.md sections 3-5): the IV tier blocks, the two new screw segments, the
// product and building blocks, the 20 structure blocks and the 9 large-machine controller fronts, painted inside
// Blockbench after core.js, gui.js, parts.js and transformers.js. IUCEStage4Blocks.all() writes every texture;
// sheet(path) writes a contact sheet.
// Same language as parts.js and structure_library.js: steel plate with a faint grain, light from the top left,
// bevels, seams and corner bolts. IV wears the GregTech blue where EV wears violet.
(function () {
    const A = window.IUCEArt, P = window.IUCEParts;
    const {paint, save, mix, light, dark, STEEL, FRAME, GLASS, HOT, COPPER} = A;
    const IV = [[24, 64, 110], [46, 104, 168], [72, 156, 226], [150, 204, 246]];
    const HAZARD = [222, 176, 40], WHITE = [240, 242, 244], PORCELAIN = [[150, 144, 136], [206, 200, 190], [236, 232, 224]];
    const SCREEN = [14, 34, 26], INK = [110, 230, 140], AMBER = [214, 150, 50];
    const CHERENKOV = [[40, 80, 160], [80, 150, 255], [170, 220, 255]];
    const B = {}, DIR = {};
    const put = (dir, id, fn) => { B[id] = fn; DIR[id] = dir; };
    let seed = 8100;
    const flat = (t, c, x0, y0, x1, y1) => A.noise(t, x0 || 0, y0 || 0, x1 === undefined ? 15 : x1, y1 === undefined ? 15 : y1, dark(c, 0.12), light(c, 0.1), seed++);
    const cylc = (c, i) => mix(dark(c, 0.42), light(c, 0.22), A.vcol(i));
    const cyl = (t, c, horiz) => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) t.px(x, y, cylc(c, horiz ? y : x)); };
    const edge = (t, c) => t.bevel(0, 0, 15, 15, light(c, 0.35), FRAME[0]);
    const bolts4 = t => { for (const [x, y] of [[1, 1], [13, 1], [1, 13], [13, 13]]) A.bolt(t, x, y); };
    const ivBand = (t, y, x0, x1) => { for (let x = x0; x <= x1; x++) t.px(x, y, (x >> 1) % 2 === 0 ? IV[2] : FRAME[0]); };
    function disc(t, cx, cy, r0, r1, f) {
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
            const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
            if (d >= r0 && d < r1) { const c = typeof f === 'function' ? f(x, y, d) : f; if (c) t.px(x, y, c); }
        }
    }

    // ---- IV tier: cable, transformer faces, energy hatch, logistics port
    put('block/cable/', 'iv_cable', () => paint(t => {
        const R = [38, 40, 46];
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) t.px(x, y, mix(dark(R, 0.25), light(R, 0.12), 0.5 + ((x * 7 + y * 13) % 5) / 40));
        for (let x = 0; x < 16; x++) { t.px(x, 6, light(R, 0.2)); t.px(x, 9, dark(R, 0.4)); }
        for (let x = 0; x < 16; x += 4) { t.rect(x, 7, x + 1, 7, IV[2]); t.rect(x, 8, x + 1, 8, IV[1]); }
        t.px(7, 7, [230, 236, 244]); t.px(8, 8, [150, 156, 170]);
    }));
    put('item/cable/', 'iv_cable_item', () => paint(t => {
        const R = [38, 40, 46];
        for (let i = 2; i <= 13; i++) { const x = i, y = 15 - i; t.px(x, y, R); t.px(x + 1, y, light(R, 0.25)); t.px(x - 1, y, dark(R, 0.4)); if (i % 3 === 0) t.px(x, y, IV[2]); }
        t.px(13, 2, [230, 236, 244]); t.px(14, 1, WHITE); t.px(2, 13, [200, 206, 214]);
    }));
    put('block/machine/plant/', 'energy_hatch_iv', () => paint(t => {
        A.casing(t, 48);
        A.recess(t, 3, 3, 12, 10, FRAME[1]);
        for (const x0 of [3, 7, 11]) {
            t.rect(x0, 6, x0 + 1, 9, PORCELAIN[2]); t.rect(x0, 9, x0 + 1, 9, PORCELAIN[1]);
            t.rect(x0, 4, x0 + 1, 5, COPPER[2]); t.px(x0, 4, COPPER[3]);
        }
        for (let x = 2; x <= 13; x++) { t.px(x, 12, (x >> 1) % 2 ? IV[2] : FRAME[0]); t.px(x, 13, (x >> 1) % 2 ? FRAME[0] : IV[2]); }
    }));
    put('block/', 'logistics_port_iv', () => paint(g => {
        A.casing(g, 742);
        g.rect(2, 2, 13, 13, STEEL[2]); g.bevel(2, 2, 13, 13, STEEL[4], FRAME[1]);
        A.recess(g, 4, 4, 11, 11);
        for (let y = 5; y <= 10; y++) for (let x = 5; x <= 10; x++) {
            const dx = x + 0.5 - 8, dy = y + 0.5 - 8, d = Math.hypot(dx, dy);
            if (d > 3.2) continue;
            g.px(x, y, d < 1.3 ? [12, 12, 20] : dx + dy < 0 ? IV[3] : dx + dy < 2 ? IV[2] : IV[1]);
        }
        for (const [x, y] of [[3, 3], [12, 3], [3, 12], [12, 12]]) g.px(x, y, IV[3]);
    }));
    put('block/', 'logistics_port_iv_pipe', () => paint(g => {
        A.noise(g, 0, 0, 15, 15, STEEL[1], STEEL[3], 743);
        const tube = [STEEL[1], STEEL[4], STEEL[3], STEEL[2], STEEL[1], STEEL[0]], band = [IV[1], IV[3], IV[2], IV[2], IV[1], IV[0]];
        for (let y = 0; y < 6; y++) for (let x = 0; x < 16; x++) g.px(x, y, x === 2 || x === 3 || x === 7 ? band[y] : tube[y]);
        g.rect(0, 6, 15, 6, STEEL[4]); g.rect(0, 7, 15, 7, STEEL[1]);
        g.rect(8, 8, 15, 15, STEEL[2]); g.bevel(8, 8, 15, 15, STEEL[4], FRAME[1]);
        g.rect(10, 10, 13, 13, [14, 14, 20]); g.bevel(10, 10, 13, 13, FRAME[0], IV[2]);
    }));

    // ---- screw segments, on the shared barrel shell of parts.js
    function segment(id, s, accent) {
        put('block/', id, () => paint(t => {
            A.noise(t, 0, 0, 15, 2, FRAME[1], FRAME[3], s); A.noise(t, 0, 13, 15, 15, FRAME[1], FRAME[3], s + 100);
            t.rect(0, 0, 15, 0, FRAME[0]); t.rect(0, 1, 15, 1, FRAME[4]); t.rect(0, 2, 15, 2, FRAME[1]);
            t.rect(0, 13, 15, 13, FRAME[3]); t.rect(0, 14, 15, 14, FRAME[1]); t.rect(0, 15, 15, 15, FRAME[0]);
            const BARREL = [STEEL[1], STEEL[2], STEEL[3], STEEL[4], STEEL[4], STEEL[3], STEEL[2], STEEL[2], STEEL[1], FRAME[1]];
            for (let y = 3; y <= 12; y++) { const c = BARREL[y - 3]; A.noise(t, 0, y, 15, y, dark(c, 0.08), light(c, 0.06), s * 16 + y); }
            for (const x of [2, 7, 12]) { t.px(x, 1, STEEL[4]); t.px(x + 1, 1, STEEL[2]); t.px(x, 14, STEEL[3]); t.px(x + 1, 14, FRAME[0]); }
            accent(t);
        }));
    }
    segment('vacuum_segment', 61, g => {
        A.roundWindow(g, 7.5, 7.5, 3.6, (x, y, d) => d < 1.6 ? [14, 16, 20] : [60, 66, 74]);
        g.rect(7, 3, 8, 4, STEEL[4]); A.gauge(g, 12, 8, 0.1);
    });
    segment('filter_segment', 62, g => {
        g.rect(3, 4, 10, 11, FRAME[1]); g.bevel(3, 4, 10, 11, STEEL[3], FRAME[0]);
        for (let y = 5; y <= 10; y++) for (let x = 4; x <= 9; x++) if ((x + y) % 2) g.px(x, y, STEEL[3]);
        g.rect(11, 6, 13, 7, HAZARD); g.rect(13, 6, 13, 10, HAZARD);
    });

    // ---- product and utility blocks
    put('block/', 'sorting_station', () => paint(t => {
        A.casing(t, 811);
        A.recess(t, 2, 2, 13, 12, [30, 36, 42]);
        for (const y of [3, 6, 9]) {
            t.rect(3, y, 5, y + 1, [86, 92, 100]); t.px(3, y, [150, 190, 120]);
            t.rect(7, y, 9, y, AMBER); t.px(10, y, AMBER); t.px(9, y + 1, AMBER);
            t.rect(11, y, 12, y + 1, y === 6 ? [214, 110, 80] : [96, 188, 122]);
        }
        A.lamp(t, 12, 13, true);
    }));
    put('block/', 'pmma_sheet', () => paint(t => {
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) t.px(x, y, [214, 236, 240], 70);
        t.rect(0, 0, 15, 0, [236, 248, 250], 200); t.rect(0, 0, 0, 15, [236, 248, 250], 200);
        t.rect(0, 15, 15, 15, [150, 186, 196], 200); t.rect(15, 0, 15, 15, [150, 186, 196], 200);
        for (let k = 0; k < 4; k++) t.px(3 + k, 6 - k, [255, 255, 255], 190);
    }));
    put('block/', 'pc_blast_panel', () => paint(t => {
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) t.px(x, y, [196, 222, 236], 90);
        for (const k of [0, 5, 10, 15]) { t.rect(k, 0, k, 15, [120, 140, 156], 230); t.rect(0, k, 15, k, [120, 140, 156], 230); }
        for (const [x, y] of [[0, 0], [5, 5], [10, 10], [15, 15], [0, 10], [10, 0], [5, 15], [15, 5]]) t.px(x, y, STEEL[4], 255);
        for (let k = 0; k < 3; k++) t.px(2 + k, 3 - k, [255, 255, 255], 200);
    }));
    put('block/', 'light_pipe', () => paint(t => {
        cyl(t, [204, 210, 218]);
        for (let y = 0; y < 16; y++) { t.px(5, y, [255, 255, 240]); t.px(6, y, [246, 244, 222]); }
        for (const y of [0, 15]) for (let x = 0; x < 16; x++) t.px(x, y, FRAME[2]);
    }));
    put('block/', 'light_pipe_end', () => paint(t => {
        flat(t, STEEL[2]); edge(t, STEEL[2]);
        disc(t, 8, 8, 0, 6, (x, y, d) => mix([255, 252, 220], [236, 220, 150], d / 6));
        disc(t, 8, 8, 6, 7, STEEL[4]);
    }));
    put('block/', 'plastic_float', () => paint(t => {
        const c = [240, 196, 70];
        flat(t, c);
        for (let y = 1; y < 15; y += 3) for (let x = 1; x < 15; x += 3) { t.rect(x, y, x + 1, y + 1, light(c, 0.2)); t.px(x + 1, y + 1, dark(c, 0.25)); }
        edge(t, c);
    }));
    put('block/', 'plastic_float_side', () => paint(t => {
        const c = [240, 196, 70];
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) t.px(x, y, cylc(c, y));
        t.rect(0, 5, 15, 5, [60, 120, 200]);
    }));
    put('block/', 'nylon_rope', () => paint(t => {
        for (let y = 0; y < 16; y++) {
            const x = 7 + Math.round(Math.sin(y * 0.8) * 0.6);
            t.px(x, y, [236, 226, 196]); t.px(x + 1, y, (y % 3) ? [204, 190, 150] : [150, 136, 100]);
        }
    }));
    const WOOD = [150, 112, 72];
    put('block/', 'wpc_floor', () => paint(t => {
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
            const g2 = Math.sin(y * 0.9 + Math.sin(x * 0.3) * 1.5) * 0.06;
            t.px(x, y, mix(dark(WOOD, 0.1), light(WOOD, 0.15), 0.5 + g2 + ((x * 3 + y) % 7 === 0 ? -0.15 : 0)));
        }
        for (const y of [0, 4, 8, 12]) t.rect(0, y, 15, y, dark(WOOD, 0.35));
        for (const y of [1, 5, 9, 13]) t.rect(0, y, 15, y, light(WOOD, 0.25));
    }));
    put('block/', 'wpc_railing', () => paint(t => {
        for (const x of [1, 6, 11]) for (let y = 0; y < 16; y++) { t.px(x, y, light(WOOD, 0.15)); t.px(x + 1, y, WOOD); t.px(x + 2, y, dark(WOOD, 0.25)); }
        for (const y of [2, 9]) for (let x = 0; x < 16; x++) { t.px(x, y, light(WOOD, 0.25)); t.px(x, y + 1, dark(WOOD, 0.2)); }
    }));
    put('block/', 'trash_bin', () => paint(t => {
        const c = [70, 128, 86];
        cyl(t, c);
        for (let x = 0; x < 16; x += 3) for (let y = 3; y < 15; y++) t.tint(x, y, [0, 0, 0], 0.2);
        t.rect(0, 0, 15, 1, light(c, 0.2)); t.rect(0, 2, 15, 2, dark(c, 0.4));
        t.rect(5, 6, 10, 8, [236, 240, 236]); t.rect(6, 7, 9, 7, c);
    }));
    put('block/', 'trash_bin_top', () => paint(t => {
        const c = [70, 128, 86];
        flat(t, c); edge(t, c);
        t.rect(5, 6, 10, 9, dark(c, 0.3)); t.rect(6, 7, 9, 7, light(c, 0.3));
    }));
    put('block/', 'traffic_barrier', () => paint(t => {
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) t.px(x, y, ((y >> 2) % 2 ? [236, 238, 236] : [214, 62, 50]));
        for (let y = 0; y < 16; y++) { t.tint(0, y, [0, 0, 0], 0.25); t.tint(15, y, [0, 0, 0], 0.35); t.tint(1, y, [255, 255, 255], 0.15); }
    }));
    put('block/', 'frp_grating', () => paint(t => {
        const c = [202, 194, 86];
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
            const bar = x % 4 === 0 || y % 4 === 0;
            if (bar) t.px(x, y, (x % 4 === 0 && y % 4 === 0) ? light(c, 0.3) : (x % 4 === 0 ? c : dark(c, 0.15)));
        }
    }));
    put('block/', 'vitrified_waste', () => paint(t => {
        A.noise(t, 0, 0, 15, 15, [30, 34, 40], [58, 66, 76], 821);
        for (let k = 0; k < 7; k++) t.px((k * 5 + 2) % 15, (k * 7 + 3) % 15, [110, 170, 190]);
        for (let x = 2; x <= 13; x++) { t.px(x, 13, (x >> 1) % 2 ? HAZARD : FRAME[0]); }
        disc(t, 8, 7, 0, 3.3, (x, y, d) => d < 1 ? HAZARD : (Math.floor((Math.atan2(y + 0.5 - 7, x + 0.5 - 8) + Math.PI) / (Math.PI / 3)) % 2 ? HAZARD : FRAME[0]));
        edge(t, [58, 66, 76]);
    }));
    put('block/', 'rotomolded_tank', () => paint(t => {
        const c = [92, 140, 190];
        cyl(t, c);
        for (const y of [4, 11]) for (let x = 0; x < 16; x++) { t.px(x, y, cylc(light(c, 0.2), x)); t.px(x, y + 1, cylc(dark(c, 0.3), x)); }
    }));
    put('block/', 'rotomolded_tank_top', () => paint(t => {
        const c = [92, 140, 190];
        flat(t, c); disc(t, 8, 8, 0, 3, dark(c, 0.3)); disc(t, 8, 8, 3, 4, light(c, 0.3)); edge(t, c);
    }));
    function corrugated(t, c) {
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) t.px(x, y, [light(c, 0.25), c, c, dark(c, 0.3)][x % 4]);
        t.rect(0, 0, 15, 0, light(c, 0.4)); t.rect(0, 15, 15, 15, dark(c, 0.45));
    }
    put('block/', 'container', () => paint(t => {
        corrugated(t, [196, 92, 58]);
        t.rect(2, 3, 5, 4, [240, 240, 236]); t.rect(2, 6, 7, 6, [240, 240, 236]);
    }));
    put('block/', 'container_end', () => paint(t => {
        corrugated(t, [196, 92, 58]);
        for (const x of [4, 11]) { t.rect(x, 1, x, 14, STEEL[4]); t.rect(x + 1, 1, x + 1, 14, FRAME[1]); }
        for (const y of [3, 12]) { t.rect(3, y, 6, y, STEEL[3]); t.rect(10, y, 13, y, STEEL[3]); }
        t.rect(7, 1, 8, 14, dark([196, 92, 58], 0.5));
    }));

    // ---- structure blocks
    const S = 'block/structure/';
    put(S, 'esterifier_shell', () => paint(t => {
        cyl(t, [198, 204, 210]);
        for (let y = 2; y < 16; y += 5) for (let x = 0; x < 16; x++) t.px(x, y, cylc([150, 156, 164], x));
        t.rect(10, 7, 12, 9, [70, 76, 84]); t.px(10, 7, STEEL[4]);
    }));
    put(S, 'vacuum_header', () => paint(t => {
        flat(t, FRAME[2]);
        for (let y = 4; y <= 11; y++) for (let x = 0; x < 16; x++) t.px(x, y, cylc(STEEL[2], y - 2));
        for (const x of [3, 12]) { t.rect(x, 3, x + 1, 12, STEEL[4]); t.rect(x + 2, 3, x + 2, 12, FRAME[0]); }
        A.gauge(t, 8, 8, 0.15);
    }));
    put(S, 'ssp_hopper', () => paint(t => {
        flat(t, [176, 182, 190]);
        for (let y = 0; y < 16; y += 4) t.rect(0, y, 15, y, FRAME[1]);
        for (const x of [0, 8]) t.rect(x, 0, x, 15, FRAME[1]);
        A.recess(t, 10, 5, 13, 10, [228, 226, 214]);
        t.rect(11, 8, 12, 9, [200, 196, 180]);
        bolts4(t);
    }));
    put(S, 'stretch_roll', () => paint(t => {
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) t.px(x, y, cylc([210, 216, 224], y));
        for (const x of [0, 15]) t.rect(x, 0, x, 15, FRAME[0]);
        for (let y = 0; y < 16; y++) t.px(1, y, IV[2]);
    }));
    put(S, 'tenter_rail', () => paint(t => {
        flat(t, FRAME[2]);
        t.rect(0, 5, 15, 10, STEEL[2]); t.rect(0, 5, 15, 5, STEEL[4]); t.rect(0, 10, 15, 10, FRAME[0]);
        for (let x = 0; x < 16; x += 4) { t.rect(x, 6, x + 2, 9, FRAME[1]); t.rect(x, 6, x + 2, 6, STEEL[3]); t.px(x + 1, 8, HAZARD); }
    }));
    put(S, 'tenter_hood', () => paint(t => {
        flat(t, [178, 92, 60]); edge(t, [178, 92, 60]);
        A.recess(t, 3, 3, 12, 8, [40, 30, 26]);
        for (let x = 4; x <= 11; x += 2) t.px(x, 7, HOT[2]);
        for (let y = 10; y <= 13; y += 2) t.rect(2, y, 13, y, dark([178, 92, 60], 0.35));
        bolts4(t);
    }));
    put(S, 'spin_beam', () => paint(t => {
        flat(t, [120, 96, 84]); edge(t, [120, 96, 84]);
        t.rect(2, 11, 13, 13, FRAME[0]);
        for (let x = 3; x <= 12; x += 2) t.px(x, 12, [236, 226, 196]);
        for (const x of [3, 9]) { t.rect(x, 3, x + 3, 8, HOT[3]); t.rect(x, 3, x + 3, 3, HOT[2]); }
    }));
    put(S, 'quench_cabinet', () => paint(t => {
        flat(t, [150, 180, 200]); edge(t, [150, 180, 200]);
        A.recess(t, 2, 2, 13, 13);
        for (let y = 3; y <= 12; y += 2) t.rect(3, y, 12, y, [96, 130, 156]);
        for (let x = 4; x <= 11; x += 2) for (let y = 3; y <= 12; y++) if ((y + x) % 4 === 0) t.px(x, y, [200, 230, 246]);
    }));
    put(S, 'paint_booth_wall', () => paint(t => {
        flat(t, [214, 218, 220]); edge(t, [214, 218, 220]);
        A.recess(t, 2, 2, 13, 10, [60, 72, 80]);
        for (let k = 0; k < 4; k++) t.px(3 + k, 5 - k, [160, 176, 186]);
        t.rect(2, 12, 13, 13, [214, 86, 70]);
        bolts4(t);
    }));
    put(S, 'overhead_conveyor', () => paint(t => {
        t.rect(0, 1, 15, 4, STEEL[2]); t.rect(0, 1, 15, 1, STEEL[4]); t.rect(0, 4, 15, 4, FRAME[0]);
        for (let x = 1; x < 16; x += 5) { t.rect(x, 5, x, 11, FRAME[1]); t.rect(x - 2, 11, x + 2, 12, HAZARD); }
    }));
    put(S, 'sorting_belt', () => paint(t => {
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) t.px(x, y, (y % 4 === 0) ? [66, 70, 76] : [44, 46, 52]);
        for (const x of [0, 15]) t.rect(x, 0, x, 15, HAZARD);
        for (const [x, y, c] of [[4, 2, [140, 180, 220]], [9, 6, [214, 110, 80]], [6, 10, [236, 236, 220]], [11, 13, [150, 200, 140]]]) t.rect(x, y, x + 1, y + 1, c);
    }));
    put(S, 'optical_scanner', () => paint(t => {
        flat(t, FRAME[2]); edge(t, FRAME[2]);
        A.recess(t, 2, 4, 13, 9, [20, 30, 26]);
        for (let x = 3; x <= 12; x++) t.px(x, 6, (x % 2) ? [140, 255, 170] : [80, 200, 120]);
        A.lamp(t, 12, 12, true);
    }));
    put(S, 'shredder_housing', () => paint(t => {
        flat(t, [120, 132, 96]); edge(t, [120, 132, 96]);
        for (let x = 2; x <= 13; x++) { t.px(x, 13, (x >> 1) % 2 ? HAZARD : FRAME[0]); }
        disc(t, 8, 7, 0, 4.6, (x, y, d) => d < 1.4 ? STEEL[4] : (Math.floor((Math.atan2(y + 0.5 - 7, x + 0.5 - 8) + Math.PI) * 2) % 2 ? STEEL[3] : FRAME[1]));
        bolts4(t);
    }));
    put(S, 'pressure_vessel_wall', () => paint(t => {
        cyl(t, [150, 156, 160]);
        for (const y of [0, 8]) for (let x = 0; x < 16; x++) { t.px(x, y, cylc(STEEL[3], x)); t.px(x, y + 1, cylc(FRAME[1], x)); }
        for (const x of [3, 12]) for (const y of [3, 12]) A.bolt(t, x, y);
    }));
    put(S, 'control_rod_drive', () => paint(t => {
        flat(t, FRAME[2]); edge(t, FRAME[2]);
        for (const x of [3, 7, 11]) { t.rect(x, 1, x + 1, 11, STEEL[3]); t.rect(x, 1, x, 11, STEEL[4]); t.rect(x - 1, 11, x + 2, 13, FRAME[0]); t.px(x, 12, [120, 220, 120]); }
    }));
    put(S, 'cooling_tower_shell', () => paint(t => {
        A.noise(t, 0, 0, 15, 15, [168, 166, 158], [196, 194, 186], 831);
        for (let y = 3; y < 16; y += 6) t.rect(0, y, 15, y, [150, 148, 140]);
        for (let x = 0; x < 16; x += 8) for (let y = 0; y < 16; y++) t.tint(x, y, [0, 0, 0], 0.12);
    }));
    put(S, 'ionization_coil', () => paint(t => {
        flat(t, FRAME[1]);
        for (let y = 1; y < 16; y += 2) for (let x = 0; x < 16; x++) t.px(x, y, mix(COPPER[1], COPPER[3], A.vcol(x)));
        t.rect(0, 0, 15, 0, FRAME[0]);
        for (const y of [5, 11]) t.px(15, y, [190, 230, 255]);
    }));
    put(S, 'porcelain_insulator_stack', () => paint(t => {
        t.rect(6, 0, 9, 15, [140, 100, 70]);
        for (let y = 1; y < 16; y += 4) for (let x = 2; x <= 13; x++) { t.px(x, y, mix(PORCELAIN[0], PORCELAIN[2], A.vcol(x, 2, 13))); t.px(x, y + 1, mix(PORCELAIN[0], PORCELAIN[1], A.vcol(x, 2, 13))); }
    }));
    put(S, 'gantry_rail', () => paint(t => {
        flat(t, HAZARD);
        for (let k = -16; k < 16; k += 6) for (let y = 0; y < 16; y++) { const x = k + y; if (x >= 0 && x < 16) { t.px(x, y, FRAME[0]); if (x + 1 < 16) t.px(x + 1, y, FRAME[0]); } }
        t.rect(0, 6, 15, 9, STEEL[3]); t.rect(0, 6, 15, 6, STEEL[4]); t.rect(0, 9, 15, 9, FRAME[0]);
    }));
    put(S, 'container_wall', () => paint(t => corrugated(t, [70, 110, 160])));

    // ---- large-machine controller fronts, in the look of parts.js's controllers
    function controller(t, s, formed, picture) {
        A.casing(t, s);
        A.recess(t, 3, 3, 12, 9, SCREEN);
        picture(t, formed ? INK : AMBER, formed);
        A.glare(t, 4, 4);
        for (const x of [4, 6, 8]) { t.px(x, 11, formed ? STEEL[4] : STEEL[3]); t.px(x, 12, FRAME[0]); }
        A.lamp(t, 11, 11, formed);
        ivBand(t, 14, 2, 9);
    }
    const CONTROLLERS = {
        polyester_complex(t, ink) { for (const x of [4, 7, 10]) { t.rect(x, 5, x + 1, 8, dark(ink, 0.4)); t.px(x, 5, ink); } t.rect(4, 8, 11, 8, ink); },
        ssp_tower(t, ink) { for (let y = 4; y <= 8; y++) { const k = y < 7 ? 3 : 3 - (y - 6); t.rect(8 - k, y, 7 + k, y, dark(ink, 0.4)); } t.rect(6, 4, 9, 4, ink); },
        biaxial_orientation_line(t, ink) { for (let x = 4; x <= 11; x++) { const w = Math.round((x - 4) / 3); t.rect(x, 6 - w, x, 6 + w, x % 2 ? ink : dark(ink, 0.4)); } },
        spinning_tower(t, ink) { t.rect(5, 4, 10, 4, ink); for (const x of [5, 7, 9]) t.rect(x, 5, x, 8, dark(ink, 0.3)); t.px(8, 8, ink); },
        coating_line(t, ink) { t.rect(4, 4, 11, 4, ink); for (const x of [5, 8, 11]) { t.rect(x, 5, x, 6, dark(ink, 0.4)); t.rect(x - 1, 7, x, 8, ink); } },
        recycling_center(t, ink) { t.rect(5, 4, 9, 4, ink); t.px(10, 5, ink); t.px(10, 6, ink); t.rect(6, 8, 10, 8, ink); t.px(5, 7, ink); t.px(5, 6, ink); t.px(9, 3 + 1, dark(ink, 0.3)); },
        fission_power_plant(t, ink, formed) { for (let y = 4; y <= 8; y++) for (let x = 5; x <= 10; x++) if ((x + y) % 2) t.px(x, y, formed ? CHERENKOV[1] : dark(ink, 0.4)); t.px(7, 6, formed ? CHERENKOV[2] : ink); },
        aurora_tower(t, ink) { for (let x = 4; x <= 11; x++) t.px(x, 4 + Math.round(1 + Math.sin(x * 0.9)), x % 2 ? ink : [120, 200, 255]); t.rect(7, 6, 8, 8, dark(ink, 0.3)); },
        container_dock(t, ink) { t.rect(4, 4, 11, 4, ink); t.rect(7, 5, 7, 6, ink); t.rect(5, 7, 10, 8, dark(ink, 0.3)); t.rect(5, 7, 10, 7, ink); },
    };
    for (const [id, pic] of Object.entries(CONTROLLERS)) {
        const s = seed++;
        put('block/', id, () => paint(t => controller(t, s, false, pic)));
        put('block/', id + '_on', () => paint(t => controller(t, s, true, pic)));
    }

    function all() {
        const out = [];
        for (const id in B) out.push(save(B[id](), DIR[id] + id + '.png'));
        out.push(window.IUCETransformers.all('iv', IV[2], [[240, 250, 255], [170, 214, 255], [80, 140, 230]]));
        return out;
    }
    function sheet(path) {
        const names = Object.keys(B), K = 6, C = 12, cell = 16 * K + 8;
        const cv = document.createElement('canvas'); cv.width = C * cell; cv.height = Math.ceil(names.length / C) * cell;
        const g = cv.getContext('2d'); g.fillStyle = '#5c5f64'; g.fillRect(0, 0, cv.width, cv.height); g.imageSmoothingEnabled = false;
        names.forEach((n, i) => { const img = B[n](); g.drawImage(img.canvas(), 0, 0, 16, 16, (i % C) * cell + 4, Math.floor(i / C) * cell + 4, 16 * K, 16 * K); });
        A.fs.writeFileSync(path, Buffer.from(cv.toDataURL('image/png').split(',')[1], 'base64'));
        return names.length;
    }

    window.IUCEStage4Blocks = {B, DIR, CONTROLLERS, all, sheet, IV};
    return 'stage 4 blocks loaded: ' + Object.keys(B).length;
})();
