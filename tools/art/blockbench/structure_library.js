// Structure-block library for the large plants: towers and vessels, furnaces, storage, steelwork and
// pipe racks, forming-line parts, clock-tower masonry and lighting. Same palette and lighting as
// structure.js (steel greys with faint grain, light from the top left, bevels, seams and bolts).
// Run inside Blockbench (risky_eval) after core.js:
//   eval(fs.readFileSync('D:/Code/java/IUCE/tools/art/blockbench/structure_library.js', 'utf8'));
//   IUCEStructureLibrary.paintAll(); IUCEStructureLibrary.sheet()
(function () {
    const A = window.IUCEArt;
    const { paint, save, mix, light, dark, STEEL, FRAME, COPPER, HOT } = A;
    const YELLOW = [[96, 70, 14], [168, 124, 22], [222, 176, 40], [244, 210, 96]];
    const BLUE = [[34, 48, 70], [52, 74, 104], [78, 104, 138], [116, 142, 172]];
    const RED = [[96, 26, 22], [170, 48, 38], [222, 84, 66], [250, 170, 150]];
    const STONE = [[112, 102, 82], [150, 138, 112], [184, 170, 140], [214, 202, 172]];
    const VERD = [[30, 84, 72], [56, 128, 108], [88, 166, 142], [132, 200, 176]];
    const CONCRETE = [[104, 102, 96], [136, 134, 126], [164, 162, 154], [190, 188, 180]];
    const DRYER = [62, 108, 96];
    const CHROME = [204, 208, 214];
    const WATER = [[34, 74, 116], [52, 102, 150], [104, 166, 212]];

    function rand(s) {
        let a = s >>> 0;
        return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
    }
    let seed = 4200;
    // A plate of colour c with the faint grain of the machine casings.
    const flat = (t, c, x0, y0, x1, y1) => A.noise(t, x0 || 0, y0 || 0, x1 === undefined ? 15 : x1, y1 === undefined ? 15 : y1, dark(c, 0.12), light(c, 0.1), seed++);
    // Round shading across a cylinder: i is the column (vertical barrel) or row (horizontal barrel).
    const cylc = (c, i) => mix(dark(c, 0.42), light(c, 0.22), A.vcol(i));
    function grain(t, k) {
        const r = rand(seed++);
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (t.alpha(x, y)) t.tint(x, y, r() < 0.5 ? [0, 0, 0] : [255, 255, 255], r() * (k || 0.05));
    }
    function cyl(t, c, horiz, y0, y1) {
        for (let y = y0 || 0; y <= (y1 === undefined ? 15 : y1); y++) for (let x = 0; x < 16; x++) t.px(x, y, cylc(c, horiz ? y : x));
        grain(t);
    }
    function disc(t, cx, cy, r0, r1, f) {
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
            const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
            if (d >= r0 && d < r1) { const c = typeof f === 'function' ? f(x, y, d, Math.atan2(y + 0.5 - cy, x + 0.5 - cx)) : f; if (c) t.px(x, y, c); }
        }
    }
    const spoke = (a, n, w) => { const k = (a + Math.PI) / (2 * Math.PI / n); return Math.abs(k - Math.round(k)) < w; };
    // A raised stiffening ring three rows tall on a vertical shell.
    function ring(t, y, c) { for (let x = 0; x < 16; x++) { t.px(x, y, cylc(light(c, 0.25), x)); t.px(x, y + 1, cylc(c, x)); t.px(x, y + 2, FRAME[0]); } }
    // A circumferential weld seam two rows tall.
    function seam(t, y) { for (let x = 0; x < 16; x++) { t.px(x, y, cylc(FRAME[1], x)); t.px(x, y + 1, cylc(STEEL[3], x)); } }
    const edge = (t, c) => t.bevel(0, 0, 15, 15, light(c, 0.35), FRAME[0]);
    const bolts4 = t => { for (const [x, y] of [[1, 1], [13, 1], [1, 13], [13, 13]]) A.bolt(t, x, y); };
    const plate = (t, x0, y0, x1, y1) => { t.rect(x0, y0, x1, y1, STEEL[4]); t.rect(x0, y1, x1, y1, STEEL[2]); t.px(x0 + 1, y0 + 1, FRAME[1]); t.px(x1 - 1, y0 + 1, FRAME[1]); };

    // ---- Furnace casing panel, shared by the wall, peephole and burner faces.
    function furnacePanel(t) {
        flat(t, FRAME[3]);
        for (const x of [0, 8]) { t.rect(x, 0, x, 15, FRAME[0]); t.rect(x + 1, 0, x + 1, 15, light(FRAME[3], 0.2)); }
        t.rect(0, 0, 15, 0, light(FRAME[3], 0.3)); t.rect(0, 15, 15, 15, FRAME[0]);
        for (const y of [3, 8, 12]) { A.bolt(t, 3, y); A.bolt(t, 11, y); }
    }
    function coil(t, hot) {
        flat(t, hot ? [74, 26, 16] : [44, 38, 34]);
        const m = hot ? [HOT[3], HOT[1], HOT[0]] : [[86, 70, 60], [138, 112, 96], [184, 156, 136]];
        for (const c of [1, 6, 11]) for (let y = 0; y < 16; y++) { t.px(c, y, m[0]); t.px(c + 1, y, m[2]); t.px(c + 2, y, m[1]); t.px(c + 3, y, m[0]); }
        for (const y of [4, 12]) { t.rect(0, y, 15, y, hot ? HOT[4] : FRAME[1]); }
    }
    function burner(t, on) {
        flat(t, FRAME[2]); edge(t, FRAME[2]);
        disc(t, 8, 8, 5, 6.6, (x, y, d, a) => spoke(a, 8, 0.22) ? STEEL[4] : STEEL[2]);
        disc(t, 8, 8, 4.2, 5, FRAME[0]);
        disc(t, 8, 8, 0, 4.2, (x, y, d) => on ? (d < 1.5 ? HOT[0] : d < 2.8 ? HOT[1] : HOT[2]) : mix([22, 20, 18], [64, 58, 52], 1 - d / 4.2));
        for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; t.px(Math.floor(8 + Math.cos(a) * 2.6), Math.floor(8 + Math.sin(a) * 2.6), on ? [255, 250, 220] : FRAME[3]); }
        t.rect(1, 1, 3, 2, YELLOW[2]); t.px(1, 1, YELLOW[3]);
    }
    function peephole(t, on) {
        furnacePanel(t);
        t.rect(4, 4, 11, 11, FRAME[0]); t.rect(5, 5, 10, 10, STEEL[3]); t.bevel(5, 5, 10, 10, STEEL[4], STEEL[1]);
        if (on) { t.rect(6, 6, 9, 9, HOT[2]); t.rect(7, 7, 8, 8, HOT[0]); t.px(6, 6, HOT[1]); }
        else { t.rect(6, 6, 9, 9, [44, 40, 38]); t.px(6, 6, [150, 170, 180]); t.px(7, 6, [96, 108, 116]); }
    }
    function flood(t, on) {
        flat(t, FRAME[2]); edge(t, FRAME[2]);
        t.rect(2, 3, 13, 12, FRAME[0]);
        for (let y = 4; y <= 11; y++) for (let x = 3; x <= 12; x++) t.px(x, y, on ? ((x + y) % 3 ? [255, 244, 200] : [255, 222, 128]) : ((x + y) % 3 ? STEEL[1] : STEEL[2]));
        t.rect(2, 3, 13, 3, STEEL[4]);
    }
    function aviation(t, on) {
        t.rect(5, 12, 10, 15, FRAME[2]); t.rect(5, 12, 10, 12, STEEL[3]); t.rect(4, 11, 11, 11, FRAME[0]);
        disc(t, 8, 7.5, 0, 4.6, (x, y, d) => on ? (d < 1.8 ? RED[3] : RED[2]) : (d < 1.8 ? RED[1] : RED[0]));
        disc(t, 8, 7.5, 4.0, 4.6, on ? RED[1] : [70, 20, 18]);
    }

    const PAINTS = {
        // ---- Towers and vessels
        column_shell: () => paint(t => {
            cyl(t, STEEL[2]); ring(t, 0, STEEL[3]); seam(t, 9);
            for (let y = 3; y < 16; y++) if (y !== 9 && y !== 10) t.tint(11, y, FRAME[0], 0.45);
        }),
        column_shell_top: () => paint(t => {
            flat(t, STEEL[2]);
            disc(t, 8, 8, 0, 6, (x, y, d) => mix(STEEL[1], STEEL[3], 1 - d / 7));
            disc(t, 8, 8, 6, 7, STEEL[4]); disc(t, 8, 8, 7, 8, FRAME[1]); disc(t, 8, 8, 0, 2, FRAME[1]);
        }),
        column_manway: () => paint(t => {
            cyl(t, STEEL[2]); ring(t, 0, STEEL[3]);
            disc(t, 8, 9.5, 5.2, 6.1, FRAME[0]);
            disc(t, 8, 9.5, 4.3, 5.2, (x, y, d, a) => spoke(a, 8, 0.18) ? STEEL[4] : cylc(STEEL[3], x));
            disc(t, 8, 9.5, 0, 4.3, (x, y) => cylc(y < 8 ? light(STEEL[2], 0.08) : STEEL[2], x));
            t.rect(5, 9, 10, 9, STEEL[4]); t.px(5, 8, FRAME[1]); t.px(10, 8, FRAME[1]); t.rect(5, 10, 10, 10, FRAME[1]);
        }),
        column_head: () => paint(t => {
            cyl(t, STEEL[2]);
            for (let y = 0; y < 6; y++) for (let x = 0; x < 16; x++) t.tint(x, y, FRAME[0], 0.32 - y * 0.05);
            seam(t, 6); ring(t, 13, STEEL[3]);
        }),
        column_head_top: () => paint(t => {
            flat(t, STEEL[2]);
            disc(t, 8, 8, 0, 8, (x, y, d) => mix(STEEL[1], STEEL[4], 1 - d / 8 - (x + y > 16 ? 0.12 : 0)));
            disc(t, 8, 8, 7.2, 8, FRAME[1]); disc(t, 8, 8, 2.2, 3.2, STEEL[4]); disc(t, 8, 8, 0, 2.2, FRAME[1]);
        }),
        column_skirt: () => paint(t => {
            cyl(t, STEEL[1]); ring(t, 0, STEEL[3]);
            t.rect(6, 5, 9, 13, FRAME[0]); t.px(7, 4, FRAME[0]); t.px(8, 4, FRAME[0]);
            t.rect(5, 5, 5, 13, STEEL[3]); t.px(6, 4, STEEL[3]); t.px(9, 4, STEEL[2]); t.rect(10, 5, 10, 13, FRAME[1]);
            t.rect(0, 14, 15, 14, FRAME[2]); t.rect(0, 15, 15, 15, FRAME[0]);
            A.bolt(t, 2, 12); A.bolt(t, 13, 12);
        }),
        reactor_jacket: () => paint(t => {
            cyl(t, STEEL[2]);
            for (let y = 3; y < 16; y++) for (let x = 0; x < 16; x++) {
                const q = (y + Math.floor(x / 4)) % 4;
                if (q === 0) t.px(x, y, cylc(STEEL[3], x)); else if (q === 1) t.px(x, y, cylc(FRAME[1], x));
            }
            ring(t, 0, STEEL[3]);
            t.rect(1, 7, 2, 8, COPPER[1]); t.px(1, 7, COPPER[3]); t.rect(13, 11, 14, 12, COPPER[1]); t.px(13, 11, COPPER[3]);
        }),
        agitator_drive: () => paint(t => {
            flat(t, FRAME[2], 0, 10, 15, 15); t.bevel(0, 10, 15, 15, FRAME[4], FRAME[0]);
            for (let y = 0; y <= 8; y++) for (let x = 2; x <= 13; x++) t.px(x, y, cylc(x % 2 ? BLUE[2] : BLUE[1], x));
            t.rect(2, 0, 13, 0, BLUE[3]); t.rect(2, 9, 13, 9, FRAME[0]);
            t.rect(9, 3, 12, 5, BLUE[1]); t.bevel(9, 3, 12, 5, BLUE[3], BLUE[0]);
            plate(t, 3, 4, 6, 5);
            A.bolt(t, 1, 12); A.bolt(t, 13, 12);
        }),
        agitator_drive_top: () => paint(t => {
            flat(t, FRAME[2]);
            disc(t, 8, 8, 0, 6, (x, y) => (x + y) % 2 ? BLUE[1] : BLUE[2]);
            disc(t, 8, 8, 6, 7, BLUE[3]); disc(t, 8, 8, 7, 8, FRAME[0]); disc(t, 8, 8, 0, 1.5, STEEL[4]);
        }),
        exchanger_shell: () => paint(t => {
            cyl(t, STEEL[2], true);
            for (let y = 0; y < 16; y++) { t.px(4, y, cylc(FRAME[1], y)); t.px(5, y, cylc(STEEL[4], y)); }
            plate(t, 9, 5, 12, 7);
        }),
        exchanger_head: () => paint(t => {
            flat(t, FRAME[2]);
            disc(t, 8, 8, 6.3, 8, (x, y, d, a) => spoke(a, 12, 0.2) ? STEEL[4] : STEEL[2]);
            disc(t, 8, 8, 5.6, 6.3, FRAME[0]);
            disc(t, 8, 8, 0, 5.6, (x, y) => x + y < 14 ? light(STEEL[2], 0.1) : dark(STEEL[2], 0.08));
            disc(t, 8, 8, 1.8, 2.6, STEEL[4]); disc(t, 8, 8, 0, 1.8, FRAME[1]);
        }),
        compressor_casing: () => paint(t => {
            flat(t, STEEL[2]); edge(t, STEEL[2]);
            t.rect(1, 7, 14, 7, STEEL[4]); t.rect(1, 8, 14, 8, FRAME[0]);
            for (let x = 2; x < 15; x += 3) { t.px(x, 6, STEEL[4]); t.px(x, 9, FRAME[1]); }
            plate(t, 3, 2, 7, 4);
            t.px(12, 3, [98, 228, 138]); t.px(12, 4, [40, 110, 64]);
        }),
        coupling_guard: () => paint(t => {
            t.rect(0, 0, 15, 15, FRAME[0]); flat(t, YELLOW[2], 1, 1, 14, 14);
            t.bevel(1, 1, 14, 14, YELLOW[3], YELLOW[0]);
            for (let y = 3; y <= 12; y++) for (let x = 3; x <= 12; x++) if (x % 3 === 1 && y % 3 === 1) t.px(x, y, FRAME[0]);
            bolts4(t);
        }),

        // ---- Furnaces
        furnace_wall: () => paint(furnacePanel),
        furnace_wall_top: () => paint(t => { flat(t, FRAME[3]); edge(t, FRAME[3]); }),
        radiant_coil: () => paint(t => coil(t, false)),
        radiant_coil_on: () => paint(t => coil(t, true)),
        burner_block: () => paint(t => burner(t, false)),
        burner_block_on: () => paint(t => burner(t, true)),
        furnace_peephole: () => paint(t => peephole(t, false)),
        furnace_peephole_on: () => paint(t => peephole(t, true)),
        convection_bank: () => paint(t => {
            t.rect(0, 0, 15, 15, FRAME[0]);
            for (const y of [1, 4, 7, 10, 13]) for (let x = 0; x < 16; x++) { t.px(x, y, x % 2 ? STEEL[4] : STEEL[2]); t.px(x, y + 1, STEEL[1]); }
            t.rect(0, 0, 0, 15, FRAME[3]); t.rect(15, 0, 15, 15, FRAME[0]);
        }),
        convection_bank_top: () => paint(t => {
            flat(t, FRAME[2]);
            for (let y = 2; y < 15; y += 3) for (let x = 2; x < 15; x += 3) { t.px(x, y, STEEL[4]); t.px(x + 1, y + 1, FRAME[0]); }
            edge(t, FRAME[2]);
        }),
        stack_segment: () => paint(t => {
            cyl(t, [118, 112, 106]); ring(t, 0, STEEL[2]);
            for (let x = 0; x < 16; x++) { t.px(x, 9, cylc(RED[1], x)); t.px(x, 10, cylc(RED[1], x)); t.px(x, 11, cylc([214, 214, 208], x)); t.px(x, 12, cylc([214, 214, 208], x)); }
            const r = rand(77); for (let y = 3; y < 9; y++) for (let x = 0; x < 16; x++) if (r() < 0.08) t.tint(x, y, [20, 18, 16], 0.4);
        }),
        stack_segment_top: () => paint(t => {
            flat(t, FRAME[2]);
            disc(t, 8, 8, 6, 8, STEEL[3]); disc(t, 8, 8, 5, 6, FRAME[0]);
            disc(t, 8, 8, 0, 5, (x, y, d) => mix([14, 14, 14], [34, 32, 30], d / 5));
        }),

        // ---- Storage
        tank_wall: () => paint(t => {
            cyl(t, STEEL[3]);
            for (let x = 0; x < 16; x++) { t.px(x, 0, cylc(STEEL[4], x)); t.px(x, 7, cylc(FRAME[1], x)); t.px(x, 8, cylc(STEEL[4], x)); t.px(x, 15, cylc(FRAME[1], x)); }
            for (let y = 1; y < 7; y++) t.tint(5, y, FRAME[0], 0.35);
            for (let y = 9; y < 15; y++) t.tint(12, y, FRAME[0], 0.35);
        }),
        tank_wall_top: () => paint(t => { flat(t, STEEL[3]); edge(t, STEEL[3]); }),
        tank_roof: () => paint(t => {
            flat(t, STEEL[3]);
            disc(t, 8, 8, 0, 8, (x, y, d, a) => spoke(a, 16, 0.1) && d > 2 ? STEEL[1] : mix(STEEL[2], STEEL[4], 1 - d / 8));
            disc(t, 8, 8, 0, 2, FRAME[2]); disc(t, 8, 8, 0, 1, STEEL[4]);
        }),
        tank_roof_side: () => paint(t => {
            cyl(t, STEEL[3]);
            for (let y = 4; y < 15; y += 4) for (let x = 0; x < 16; x++) t.px(x, y, cylc(STEEL[4], x));
            t.rect(0, 15, 15, 15, FRAME[0]);
            t.rect(0, 1, 15, 1, YELLOW[2]); for (let x = 1; x < 16; x += 5) t.rect(x, 1, x, 3, YELLOW[1]);
        }),
        silo_hopper: () => paint(t => {
            for (let y = 0; y < 16; y++) {
                const i = Math.floor(y / 3);
                for (let x = i; x <= 15 - i; x++) t.px(x, y, cylc(STEEL[3], Math.round((x - i) * 15 / Math.max(1, 15 - 2 * i))));
                t.px(i, y, STEEL[4]); t.px(15 - i, y, FRAME[1]);
            }
            t.rect(0, 0, 15, 0, STEEL[4]);
            t.rect(6, 13, 9, 15, FRAME[1]); t.rect(6, 13, 9, 13, YELLOW[2]);
        }),
        bucket_elevator: () => paint(t => {
            flat(t, BLUE[1]); t.rect(0, 0, 0, 15, BLUE[3]); t.rect(15, 0, 15, 15, FRAME[0]);
            t.rect(3, 1, 12, 14, FRAME[0]);
            for (let y = 1; y < 14; y += 3) { t.rect(4, y, 11, y + 1, STEEL[3]); t.rect(4, y, 11, y, STEEL[4]); t.px(4, y + 1, STEEL[1]); t.px(11, y + 1, STEEL[1]); }
            t.rect(1, 6, 1, 8, YELLOW[2]); t.rect(14, 6, 14, 8, YELLOW[2]);
        }),
        bucket_elevator_top: () => paint(t => {
            flat(t, BLUE[1]); t.bevel(0, 0, 15, 15, BLUE[3], FRAME[0]);
            t.rect(4, 4, 11, 11, FRAME[0]); t.rect(5, 5, 10, 10, BLUE[0]);
        }),
        bund_wall: () => paint(t => {
            flat(t, CONCRETE[2]);
            for (let y = 3; y < 16; y++) for (let x = 0; x < 16; x++) if (x % 5 === 2 && y % 5 === 4) t.px(x, y, CONCRETE[0]);
            t.rect(0, 9, 15, 9, CONCRETE[1]);
            for (let x = 0; x < 16; x++) { const c = (x >> 1) % 2 ? YELLOW[2] : FRAME[0]; t.px(x, 0, c); t.px(x, 1, c); }
            t.rect(0, 2, 15, 2, CONCRETE[0]);
        }),
        bund_wall_top: () => paint(t => { flat(t, CONCRETE[2]); t.bevel(0, 0, 15, 15, CONCRETE[3], CONCRETE[0]); }),

        // ---- Steelwork and pipe racks
        steel_column: () => paint(t => {
            flat(t, FRAME[1]);
            flat(t, STEEL[2], 3, 0, 12, 15);
            t.rect(3, 0, 3, 15, STEEL[4]); t.rect(12, 0, 12, 15, FRAME[0]);
            t.rect(6, 0, 9, 15, STEEL[1]); t.rect(7, 0, 7, 15, STEEL[2]);
            for (const y of [2, 8, 13]) { t.px(4, y, STEEL[4]); t.px(11, y, FRAME[0]); }
        }),
        steel_column_top: () => paint(t => {
            flat(t, FRAME[2]); edge(t, FRAME[2]);
            t.rect(2, 2, 13, 4, STEEL[3]); t.rect(2, 11, 13, 13, STEEL[3]); t.rect(7, 5, 8, 10, STEEL[2]);
            t.rect(2, 2, 13, 2, STEEL[4]); t.rect(2, 11, 13, 11, STEEL[4]); t.rect(2, 4, 13, 4, FRAME[0]); t.rect(2, 13, 13, 13, FRAME[0]);
            A.bolt(t, 0, 6); A.bolt(t, 14, 8);
        }),
        cross_bracing: () => paint(t => {
            for (let k = 0; k < 16; k++) { t.px(k, k, STEEL[3]); t.px(k, 15 - k, STEEL[3]); if (k < 15) { t.px(k + 1, k, FRAME[1]); t.px(k, 14 - k, FRAME[1]); } }
            t.rect(0, 0, 15, 0, STEEL[4]); t.rect(0, 15, 15, 15, FRAME[1]); t.rect(0, 0, 0, 15, STEEL[3]); t.rect(15, 0, 15, 15, FRAME[1]);
            t.rect(6, 6, 9, 9, STEEL[2]); t.bevel(6, 6, 9, 9, STEEL[4], FRAME[0]);
        }),
        pipe_rack: () => paint(t => {
            for (const [x0, y0, x1, y1] of [[0, 0, 15, 2], [0, 13, 15, 15], [0, 0, 2, 15], [13, 0, 15, 15]]) flat(t, STEEL[2], x0, y0, x1, y1);
            t.rect(0, 0, 15, 0, STEEL[4]); t.rect(0, 13, 15, 13, STEEL[3]); t.rect(0, 0, 0, 15, STEEL[4]); t.rect(13, 3, 13, 12, STEEL[3]);
            t.rect(3, 2, 12, 2, FRAME[0]); t.rect(0, 15, 15, 15, FRAME[0]); t.rect(2, 3, 2, 12, FRAME[0]); t.rect(15, 0, 15, 15, FRAME[0]);
            bolts4(t);
        }),
        insulated_pipe: () => paint(t => {
            cyl(t, CHROME);
            for (let y = 0; y < 16; y += 5) for (let x = 0; x < 16; x++) { t.px(x, y, cylc(light(CHROME, 0.3), x)); t.px(x, y + 1, cylc(dark(CHROME, 0.22), x)); }
        }),
        insulated_pipe_end: () => paint(t => {
            flat(t, FRAME[2]);
            disc(t, 8, 8, 6.5, 8, (x, y) => x + y < 15 ? CHROME : dark(CHROME, 0.2));
            disc(t, 8, 8, 5, 6.5, [206, 186, 112]);
            disc(t, 8, 8, 3.6, 5, STEEL[3]); disc(t, 8, 8, 0, 3.6, FRAME[0]);
        }),
        valve_station: () => paint(t => {
            flat(t, FRAME[1]);
            for (let y = 6; y <= 9; y++) for (let x = 0; x < 16; x++) t.px(x, y, cylc(STEEL[3], (y - 6) * 5));
            for (const x of [3, 11]) { t.rect(x, 4, x + 1, 11, STEEL[2]); t.rect(x, 4, x, 11, STEEL[4]); t.rect(x + 1, 11, x + 1, 11, FRAME[0]); }
            t.rect(5, 3, 10, 12, RED[1]); t.bevel(5, 3, 10, 12, RED[2], RED[0]);
            t.rect(7, 1, 8, 2, STEEL[3]); t.rect(4, 0, 11, 0, RED[2]);
        }),
        hazard_plate: () => paint(t => {
            for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) t.px(x, y, ((x + y) >> 2) % 2 ? YELLOW[2] : FRAME[0]);
            grain(t, 0.06); t.bevel(0, 0, 15, 15, STEEL[3], FRAME[0]);
            A.bolt(t, 1, 1); A.bolt(t, 13, 13);
        }),
        louver_vent: () => paint(t => {
            flat(t, STEEL[2]); edge(t, STEEL[2]);
            for (let y = 2; y < 14; y += 2) { t.rect(2, y, 13, y, STEEL[4]); t.rect(2, y + 1, 13, y + 1, FRAME[0]); }
        }),

        // ---- Forming-line parts
        film_die_block: () => paint(t => {
            cyl(t, STEEL[3]); ring(t, 0, STEEL[3]); ring(t, 13, STEEL[2]);
            for (let y = 4; y <= 11; y++) for (let x = 0; x < 16; x++) if (x % 3 === 0) t.px(x, y, cylc(COPPER[2], x));
            t.rect(6, 6, 9, 9, YELLOW[2]); t.px(6, 6, YELLOW[3]); t.rect(7, 7, 8, 8, FRAME[0]);
        }),
        film_die_block_top: () => paint(t => {
            flat(t, FRAME[2]);
            disc(t, 8, 8, 6, 8, (x, y, d, a) => spoke(a, 6, 0.2) ? STEEL[4] : STEEL[2]);
            disc(t, 8, 8, 3, 6, (x, y) => x + y < 15 ? COPPER[2] : COPPER[1]);
            disc(t, 8, 8, 2.2, 3, FRAME[0]); disc(t, 8, 8, 0, 2.2, [206, 226, 236]);
        }),
        bubble_cage: () => paint(t => {
            for (const x of [0, 5, 10, 15]) for (let y = 0; y < 16; y++) t.px(x, y, STEEL[3]);
            t.rect(0, 0, 15, 0, STEEL[4]); t.rect(0, 7, 15, 7, STEEL[2]); t.rect(0, 15, 15, 15, STEEL[1]);
            for (let x = 1; x < 16; x++) if (x % 5) { t.px(x, 3, YELLOW[2]); t.px(x, 11, YELLOW[2]); t.px(x, 4, YELLOW[0]); t.px(x, 12, YELLOW[0]); }
        }),
        nip_roll: () => paint(t => {
            flat(t, FRAME[2]);
            for (let y = 1; y <= 6; y++) t.rect(1, y, 14, y, mix(light(CHROME, 0.2), dark(CHROME, 0.35), (y - 1) / 5));
            for (let y = 9; y <= 14; y++) t.rect(1, y, 14, y, mix([70, 70, 72], [26, 26, 28], (y - 9) / 5));
            t.rect(1, 7, 14, 8, FRAME[0]);
            t.rect(0, 0, 0, 15, STEEL[4]); t.rect(15, 0, 15, 15, FRAME[0]);
        }),
        collapsing_frame: () => paint(t => {
            for (let k = 0; k < 8; k++) { t.rect(k, 2 * k, 15 - k, 2 * k, STEEL[3]); t.px(k, 2 * k + 1, STEEL[1]); t.px(15 - k, 2 * k + 1, STEEL[1]); }
            for (let x = 2; x < 14; x += 3) t.px(x, 0, STEEL[4]);
        }),
        barrel_heater: () => paint(t => {
            cyl(t, STEEL[2], true);
            for (let x = 0; x < 16; x++) if (x % 4 < 3) {
                for (let y = 2; y <= 13; y++) t.px(x, y, cylc([184, 82, 30], y));
                t.px(x, 2, [232, 138, 74]); t.px(x, 13, [106, 42, 16]);
            }
            t.rect(6, 0, 9, 1, YELLOW[2]); t.px(6, 0, YELLOW[3]);
        }),
        cooling_trough: () => paint(t => {
            flat(t, STEEL[2]); edge(t, STEEL[2]);
            t.rect(1, 3, 14, 5, WATER[1]); t.rect(1, 3, 14, 3, WATER[2]); t.rect(1, 6, 14, 6, FRAME[0]);
            for (let x = 3; x < 14; x += 4) A.bolt(t, x, 10);
        }),
        cooling_trough_top: () => paint(t => {
            flat(t, STEEL[2]); edge(t, STEEL[2]);
            t.rect(2, 2, 13, 13, WATER[0]);
            for (let y = 3; y < 13; y += 3) for (let x = 2; x <= 13; x++) if ((x + y) % 4) t.px(x, y, WATER[1]);
            t.px(4, 4, WATER[2]); t.px(9, 10, WATER[2]);
        }),
        haul_off: () => paint(t => {
            flat(t, BLUE[1]); t.bevel(0, 0, 15, 15, BLUE[3], FRAME[0]);
            for (const y0 of [2, 9]) { t.rect(2, y0, 13, y0 + 4, [30, 30, 32]); for (let x = 2; x <= 13; x += 2) t.rect(x, y0, x, y0 + 4, [70, 70, 74]); t.rect(2, y0, 13, y0, [96, 96, 100]); }
            t.rect(2, 7, 13, 8, YELLOW[2]);
        }),
        platen: () => paint(t => {
            flat(t, STEEL[2]); edge(t, STEEL[2]);
            for (const [cx, cy] of [[3, 3], [13, 3], [3, 13], [13, 13]]) { disc(t, cx, cy, 0, 2.2, (x, y) => x + y < cx + cy ? light(CHROME, 0.1) : dark(CHROME, 0.25)); disc(t, cx, cy, 2.2, 2.8, FRAME[0]); }
            t.rect(5, 5, 10, 10, FRAME[1]); t.rect(6, 6, 9, 9, YELLOW[2]); t.rect(7, 7, 8, 8, FRAME[0]);
        }),
        tie_bar: () => paint(t => {
            cyl(t, CHROME, true);
            for (let y = 0; y < 16; y++) { t.px(0, y, cylc(STEEL[1], y)); t.px(15, y, cylc(STEEL[1], y)); }
        }),
        tie_bar_end: () => paint(t => {
            flat(t, STEEL[3]);
            disc(t, 8, 8, 0, 7.2, (x, y, d) => mix(light(CHROME, 0.25), dark(CHROME, 0.3), (x + y) / 30 + d / 20));
            disc(t, 8, 8, 7.2, 8, STEEL[1]); disc(t, 8, 8, 0, 1.2, STEEL[2]);
        }),
        hopper_dryer: () => paint(t => {
            cyl(t, DRYER); ring(t, 0, light(DRYER, 0.15));
            t.rect(5, 5, 10, 10, FRAME[0]);
            const r = rand(31); for (let y = 6; y <= 9; y++) for (let x = 6; x <= 9; x++) t.px(x, y, r() < 0.5 ? [226, 216, 176] : [192, 182, 146]);
            t.px(6, 6, [250, 246, 230]);
            t.rect(0, 12, 15, 12, YELLOW[2]); t.rect(0, 13, 15, 13, YELLOW[0]);
        }),
        hopper_dryer_top: () => paint(t => {
            flat(t, FRAME[2]);
            disc(t, 8, 8, 6, 8, light(DRYER, 0.15)); disc(t, 8, 8, 0, 6, (x, y, d) => mix(FRAME[0], FRAME[2], d / 6));
            disc(t, 8, 8, 0, 1.4, STEEL[4]);
        }),

        // ---- Clock tower masonry and lighting
        arched_window: () => paint(t => {
            flat(t, STONE[2]);
            for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
                const dx = x - 7.5, dy = y - 6;
                const outer = y >= 6 ? (x >= 3 && x <= 12) : dx * dx + dy * dy <= 22;
                const inner = y >= 6 ? (x >= 4 && x <= 11 && y <= 13) : dx * dx + dy * dy <= 13 && y >= 2;
                if (inner) t.px(x, y, (x === 7 || x === 8 || y === 9) ? FRAME[1] : (y < 6 ? [72, 112, 136] : [52, 88, 112]));
                else if (outer) t.px(x, y, STONE[0]);
            }
            t.rect(3, 14, 12, 14, STONE[3]); t.rect(3, 15, 12, 15, STONE[0]);
            t.px(5, 7, [150, 190, 210]); t.px(5, 3, [150, 190, 210]);
        }),
        cornice: () => paint(t => {
            flat(t, STONE[1]);
            t.rect(0, 0, 15, 2, STONE[3]); t.rect(0, 0, 15, 0, light(STONE[3], 0.2)); t.rect(0, 3, 15, 3, STONE[0]);
            for (let x = 0; x < 16; x += 3) { t.rect(x, 4, x + 1, 6, STONE[2]); t.px(x, 7, STONE[0]); t.px(x + 1, 7, STONE[0]); }
            t.rect(0, 12, 15, 12, STONE[0]);
        }),
        copper_roof: () => paint(t => {
            for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) t.px(x, y, x % 4 === 0 ? VERD[3] : x % 4 === 3 ? VERD[0] : (y % 4 === 0 ? VERD[2] : VERD[1]));
            grain(t, 0.08);
            const r = rand(55); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) if (x % 4 && r() < 0.06) t.px(x, y, COPPER[1]);
        }),
        clock_face: () => paint(t => {
            flat(t, [232, 222, 196]);
            disc(t, 8, 8, 6.6, 8, (x, y) => x + y < 15 ? YELLOW[3] : YELLOW[1]);
            for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6; t.px(Math.floor(8 + Math.cos(a) * 5.6), Math.floor(8 + Math.sin(a) * 5.6), FRAME[0]); }
            t.rect(7, 3, 7, 7, FRAME[0]); t.rect(8, 8, 11, 8, FRAME[0]); t.rect(7, 7, 8, 8, YELLOW[2]);
        }),
        floodlight: () => paint(t => flood(t, false)),
        floodlight_on: () => paint(t => flood(t, true)),
        aviation_light: () => paint(t => aviation(t, false)),
        aviation_light_on: () => paint(t => aviation(t, true)),
    };

    function paintAll() {
        const out = [];
        for (const name in PAINTS) out.push(save(PAINTS[name](), 'block/structure/' + name + '.png'));
        return out.length + ' structure textures';
    }

    // An enlarged contact sheet of every texture, for checking the set by eye.
    function sheet(path) {
        const names = Object.keys(PAINTS), S = 6, C = 11, cell = 16 * S + 8;
        const cv = document.createElement('canvas'); cv.width = C * cell; cv.height = Math.ceil(names.length / C) * cell;
        const g = cv.getContext('2d'); g.fillStyle = '#2b2b2b'; g.fillRect(0, 0, cv.width, cv.height); g.imageSmoothingEnabled = false;
        names.forEach((n, i) => g.drawImage(PAINTS[n]().canvas(), (i % C) * cell + 4, Math.floor(i / C) * cell + 4, 16 * S, 16 * S));
        const file = path || A.ROOT + 'build/tmp/redraw_structure_sheet.png';
        A.fs.mkdirSync(file.substring(0, file.lastIndexOf('/')), { recursive: true });
        A.fs.writeFileSync(file, Buffer.from(cv.toDataURL('image/png').split(',')[1], 'base64'));
        return names.length + ' on sheet';
    }

    window.IUCEStructureLibrary = { PAINTS, paintAll, sheet };
    return 'structure library loaded';
})();
