// Process-page schematics for the equipment() machines (2026-11-29 batch), painted inside Blockbench.
// Same flat metal look as gui.js's cracker pictures: plain grey drums either side, a blue-grey body with
// a cap in the machine's colour and a cut-away window that Java animates from <id>_progress.png.
// Load core.js and gui.js first, then this file; run IUCEProcessSchematics.all() to write every picture.
(function () {
    const A = window.IUCEArt;
    const {G} = window.IUCEGui;
    const {mix, light, dark, rng} = A;
    const save = window.IUCEGui.save;

    const IRON = [55, 55, 55], RIM = [218, 220, 224], SHELL = [170, 173, 178];
    const SHADE = [104, 108, 114], PIPE = [196, 198, 202], MARK = [85, 85, 85], BODY = [112, 122, 131];
    const GLASS = [33, 43, 51], DEEP = [26, 28, 32], WALL = [52, 62, 70];
    const FEED = [82, 150, 205], PRODUCT = [96, 188, 122], STEAM = [212, 222, 228];
    const HEAT = [226, 126, 58], WATER = [72, 124, 186], GAS = [150, 170, 196];
    const WARM = [232, 158, 78], COLD = [150, 206, 228];

    // ---- machine table: id, itemsIn, catalyst, card, itemsOut, fluidsIn, fluidsOut, interior, tint
    const MACHINES = [
        ['air_rectifier', 0, false, false, 0, 0, 2, 'column', 'ABCEE1'],
        ['depolymerization_reactor', 1, true, false, 1, 1, 1, 'anchor', 'ACB9D4'],
        ['pe_primary_compressor', 0, false, false, 0, 1, 1, 'rotor', 'BEA47C'],
        ['pe_high_pressure_compressor', 0, false, false, 0, 1, 1, 'piston', 'D38760'],
        ['pe_tubular_reactor', 1, false, false, 0, 1, 1, 'coil', 'EAAC67'],
        ['pe_high_pressure_separator', 0, false, false, 0, 1, 2, 'separator', 'DBAB83'],
        ['pe_low_pressure_separator', 0, false, false, 1, 1, 1, 'separator', 'BC956C'],
        ['pe_recycle_cooler', 0, false, false, 1, 1, 1, 'tubes', '88C5D9'],
        ['pe_slurry_reactor', 0, true, true, 0, 4, 1, 'slurry', 'A5C999'],
        ['pe_flash_drum', 0, false, false, 0, 1, 1, 'drum', 'D4C094'],
        ['pe_cycle_cooler', 0, false, false, 0, 1, 1, 'tubes', '85BACF'],
        ['pe_cycle_compressor', 0, false, false, 0, 1, 1, 'rotor', 'A9A6D0'],
        ['fluidized_bed_reactor', 0, true, true, 1, 4, 1, 'bed', 'A7C7AE'],
        ['polymer_degasser', 1, false, false, 1, 1, 0, 'bin', 'C2B0D5'],
        ['pp_loop_reactor', 0, true, true, 0, 2, 1, 'loop', 'D9AB72'],
        ['pp_flash_drum', 0, false, false, 1, 1, 2, 'drum', 'D7C98D'],
        ['pp_recovery_compressor', 0, false, false, 0, 1, 1, 'piston', 'C7CE9A'],
        ['styrene_stirred_reactor', 0, false, false, 0, 1, 1, 'anchor', 'B7BBDE'],
        ['styrene_suspension_reactor', 2, false, false, 0, 3, 1, 'suspension', 'D4C5B1'],
        ['vacuum_devolatilizer', 0, false, false, 1, 1, 2, 'devol', '96C4BB'],
        ['emulsion_reactor', 2, false, false, 0, 3, 1, 'emulsion', 'BD9CCE'],
        ['dewatering_extruder', 1, false, false, 1, 0, 1, 'screw', '85B6C6'],
        ['rubber_baler', 1, false, false, 1, 0, 0, 'press', 'C58A64'],
        ['pentane_separator', 0, false, false, 0, 1, 2, 'separator', 'D4BE88'],
        ['ethylene_chlorinator', 0, false, false, 0, 2, 1, 'bubble', 'B2C995'],
        ['oxychlorination_reactor', 0, false, false, 0, 2, 2, 'bed', 'D7B98D'],
        ['edc_distillation_column', 0, false, false, 0, 1, 1, 'column', 'CDDAA8'],
        ['edc_cracking_furnace', 0, false, false, 0, 1, 1, 'furnace', 'DE916A'],
        ['edc_quench_boiler', 0, false, false, 0, 2, 3, 'spray', '99B2CA'],
        ['vcm_rectifier', 0, false, false, 1, 1, 1, 'column', 'C6B6D3'],
        ['cast_film_line', 1, true, false, 1, 0, 0, 'rollers', '94C0D4'],
        ['extrusion_blow_molder', 1, true, false, 1, 0, 0, 'molder', 'DAAC78'],
        ['bead_foamer', 1, true, false, 1, 0, 0, 'beads', 'CADFE5'],
        ['calender', 2, true, false, 1, 0, 0, 'calender', 'D0A485'],
        ['thermoformer', 1, true, false, 1, 0, 0, 'former', '9DC9BD'],
        ['internal_mixer', 3, false, false, 1, 0, 0, 'banbury', 'CB987E'],
        ['open_mill', 1, false, false, 1, 0, 0, 'mill', 'B7A1D4'],
        ['asphalt_mixer', 2, false, false, 1, 1, 0, 'mixdrum', 'D5A369'],
        ['xlpe_crosslinker', 2, false, false, 1, 0, 0, 'tunnel', 'E39A6A'],
        ['case_packer', 2, false, false, 1, 0, 0, 'case', 'BAA37C'],
        ['palletizer', 3, false, false, 1, 0, 0, 'arm', 'AEA0DF'],
        ['atmospheric_column_small', 0, false, false, 0, 1, 4, 'column', 'CDB98A'],
        ['vacuum_column', 0, false, false, 0, 1, 2, 'column', 'B9C4A0'],
        ['gas_processing_unit', 0, false, false, 0, 1, 3, 'column', 'A8C8DA'],
        ['three_phase_separator', 0, false, false, 0, 1, 3, 'separator', 'C9B58C'],
        ['desalter', 0, false, false, 0, 2, 2, 'separator', '9FBFD0'],
        ['fired_heater', 0, false, false, 0, 2, 1, 'furnace', 'E39A6A'],
        ['delayed_coker', 0, false, false, 1, 1, 2, 'drum', 'B8A08A'],
        ['carbon_black_reactor', 0, false, false, 1, 1, 0, 'furnace', '8E8A86'],
        ['retort_furnace', 1, false, false, 1, 0, 1, 'furnace', 'C98E6A'],
    ].map(([id, ii, cat, card, io, fi, fo, inner, tint]) =>
        ({id, ii, cat, card, io, fi, fo, inner, tint: A.hex(tint)}));

    // ---- geometry handed to the shells and the interiors
    function geo(m) {
        const L = 26 + 15 * m.fi, R = 151 - 15 * m.fo;
        const ww = R - L - 7, wx = L + 4;
        const slots = [];
        for (let i = 0; i < m.ii; i++) slots.push(20 + 20 * i);
        let x = 20 + 20 * m.ii;
        if (m.cat) { slots.push(x); x += 20; }
        if (m.card) { slots.push(x); x += 20; }
        for (let i = 0; i < m.io; i++) slots.push(147 - 20 * i);
        // spans of the top band the item slots leave free
        const occ = slots.map(s => [s - 2, s + 18]).sort((a, b) => a[0] - b[0]);
        const free = [];
        let cur = 0;
        for (const [a, b] of occ) {
            if (a - 1 > cur) free.push([cur, a - 1]);
            cur = Math.max(cur, b + 1);
        }
        if (cur < 175) free.push([cur, 175]);
        return {L, R, ww, wx, wy: 24, wh: 28, slots, free,
            rail0: slots.length ? Math.min(...slots) - 3 : 0,
            rail1: slots.length ? Math.max(...slots) + 19 : 0};
    }

    // ---- primitives, all in the flat metal of gui.js: a dark outline, a lit top-left edge, a shaded
    // bottom-right one and nothing else on the face
    const COPPER = [205, 128, 72], COPPER_D = [150, 86, 48], KRAFT = [198, 160, 108], BRICK = [98, 62, 50];
    const PELLET = [228, 226, 212], COOL = [120, 160, 200], WHITE = [246, 248, 250], WOOD = [170, 130, 84];
    const TRI = [0, 1, 2, 3, 4, 3, 2, 1];
    // a fixed scatter for heaps of pellets, crumb and stone, so they never fall into stripes
    const speck = (x, y) => (Math.imul(x * 7 + 3, 73856093) ^ Math.imul(y * 13 + 5, 19349663)) >>> 8 & 255;

    function plate(g, x0, y0, x1, y1, face) {
        if (x1 <= x0 || y1 <= y0) return;
        face = face || SHELL;
        g.rect(x0, y0, x1, y1, IRON);
        if (x1 - x0 < 2 || y1 - y0 < 2) return;
        g.rect(x0 + 1, y0 + 1, x1 - 1, y1 - 1, face);
        if (x1 - x0 < 4 || y1 - y0 < 4) return;
        g.rect(x0 + 1, y1 - 1, x1 - 1, y1 - 1, mix(face, SHADE, 0.75));
        g.rect(x1 - 1, y0 + 1, x1 - 1, y1 - 1, mix(face, SHADE, 0.75));
        g.rect(x0 + 1, y0 + 1, x1 - 1, y0 + 1, mix(face, RIM, 0.8));
        g.rect(x0 + 1, y0 + 1, x0 + 1, y1 - 1, mix(face, RIM, 0.8));
    }
    // the outlined pipes that run between the drums and the body
    function pipeH(g, x0, x1, y) {
        if (x1 < x0) return;
        g.rect(x0, y - 1, x1, y - 1, IRON);
        g.rect(x0, y, x1, y, PIPE);
        g.rect(x0, y + 1, x1, y + 1, SHADE);
        g.rect(x0, y + 2, x1, y + 2, IRON);
    }
    function pipeV(g, x, y0, y1) {
        if (y1 < y0) return;
        g.rect(x - 1, y0, x - 1, y1, IRON);
        g.rect(x, y0, x, y1, PIPE);
        g.rect(x + 1, y0, x + 1, y1, SHADE);
        g.rect(x + 2, y0, x + 2, y1, IRON);
    }
    // inside the window nothing is outlined: a tray or a tube is a lit line over a shaded one
    function tray(g, x0, x1, y) {
        if (x1 < x0) return;
        g.rect(x0, y, x1, y, RIM);
        g.rect(x0, y + 1, x1, y + 1, SHADE);
    }
    function tubeV(g, x, y0, y1) {
        if (y1 < y0) return;
        g.rect(x, y0, x, y1, RIM);
        g.rect(x + 1, y0, x + 1, y1, SHADE);
    }
    // a block of metal, or with a fill a vessel cut open
    function box(g, x0, y0, x1, y1, fill) {
        g.rect(x0, y0, x1, y1, SHELL);
        g.rect(x0, y0, x1, y0, RIM);
        g.rect(x0, y0, x0, y1, RIM);
        g.rect(x0, y1, x1, y1, SHADE);
        g.rect(x1, y0, x1, y1, SHADE);
        if (fill) g.rect(x0 + 1, y0 + 1, x1 - 1, y1 - 1, fill);
    }
    function disc(g, cx, cy, r, c) {
        for (let y = -r; y <= r; y++) {
            const len = Math.floor(Math.sqrt(r * r - y * y));
            g.rect(cx - len, cy + y, cx + len, cy + y, c);
        }
    }
    function ring(g, cx, cy, r, c, a0, a1) {
        a0 = a0 === undefined ? 0 : a0; a1 = a1 === undefined ? Math.PI * 2 : a1;
        for (let t = a0; t <= a1; t += 0.04) g.px(cx + Math.cos(t) * r, cy + Math.sin(t) * r, c);
    }
    // a roll or a rotor seen end on, lit from the top left; the dark spokes show it turning
    function wheel(g, cx, cy, r, spin, spokes) {
        spokes = spokes || 2;
        for (let y = cy - r - 1; y <= cy + r + 1; y++) for (let x = cx - r - 1; x <= cx + r + 1; x++) {
            const d = Math.hypot(x - cx, y - cy);
            if (d > r + 0.3) continue;
            const a = Math.atan2(y - cy, x - cx);
            g.px(x, y, d > r - 0.7 || d < 1.2 ? IRON
                : Math.abs(Math.sin((a - spin) * spokes / 2)) < 0.28 ? SHADE
                : mix(RIM, SHADE, (1 - Math.cos(a + 2.4)) / 2));
        }
    }
    // a polyline; col(n) gives the colour of the n-th pixel along it, or null to skip it
    function line(g, pts, col) {
        let n = 0;
        for (let i = 0; i + 1 < pts.length; i++) {
            const [x0, y0] = pts[i], [x1, y1] = pts[i + 1];
            const len = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
            for (let k = 0; k < len; k++, n++) {
                const c = typeof col === 'function' ? col(n) : col;
                if (c) g.px(x0 + (x1 - x0) * k / len, y0 + (y1 - y0) * k / len, c);
            }
        }
    }
    function chamber(g, w, h) { g.rect(0, 0, w - 1, h - 1, GLASS); }
    const sump = c => dark(c, 0.5);
    // paints only the empty part of the idle picture, so a rising liquid never covers the machinery in it
    function wet(g, b, c, x0, y0, x1, y1, col, pat) {
        const empty = [DEEP, GLASS, sump(c)];
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
            const p = b.get(x, y);
            if (!p || (pat && !pat(x, y))) continue;
            if (empty.some(e => Math.abs(e[0] - p[0]) + Math.abs(e[1] - p[1]) + Math.abs(e[2] - p[2]) < 4)) {
                g.px(x, y, typeof col === 'function' ? col(x, y) : col);
            }
        }
    }
    const pool = (g, b, c, x0, y0, x1, y1) => wet(g, b, c, x0, y0, x1, y1, (x, y) => y === y0 ? light(c, 0.2) : dark(c, 0.22));

    // ---- interiors. bg is the idle machine, fill the product layer the run reveals from the left,
    // move one of the eight frames that loop over both while it runs.
    const INNER = {};

    // Trayed column with its reboiler and reflux condenser.
    INNER.column = {
        bg(g, w, h, c) {
            chamber(g, w, h);
            const cx = w >> 1, x0 = cx - 15, x1 = cx + 15;
            box(g, x0, 0, x1, h - 1, DEEP);
            for (let k = 0; k < 5; k++) tray(g, k % 2 ? x0 + 6 : x0 + 1, k % 2 ? x1 - 1 : x1 - 6, 4 + k * 4);
            g.rect(x0 + 1, h - 3, x1 - 1, h - 2, sump(c));
            box(g, 3, h - 11, x0 - 6, h - 3);
            for (let x = 6; x < x0 - 8; x += 4) { g.rect(x, h - 9, x, h - 5, COPPER_D); g.rect(x + 1, h - 9, x + 1, h - 5, COPPER); }
            tray(g, x0 - 5, x0 - 1, h - 7);
            tray(g, 1, x0 - 1, 9);
            box(g, x1 + 6, 3, w - 4, 11);
            for (let x = x1 + 9; x < w - 6; x += 3) g.rect(x, 5, x, 9, COOL);
            tray(g, x1 + 1, x1 + 5, 6);
            tray(g, x1 + 1, w - 2, h - 6);
        },
        fill(g, w, h, c, b) {
            const cx = w >> 1, x0 = cx - 15, x1 = cx + 15;
            for (let k = 0; k < 5; k++) g.rect(k % 2 ? x0 + 6 : x0 + 1, 3 + k * 4, k % 2 ? x1 - 1 : x1 - 6, 3 + k * 4, light(c, 0.1));
            pool(g, b, c, x0 + 1, h - 5, x1 - 1, h - 2);
        },
        move(g, w, h, c, f) {
            const x0 = (w >> 1) - 14;
            for (let i = 0; i < 12; i++) {
                const y = 22 - ((i * 5 + f * 3) % 20);
                if (y % 4 > 1) g.px(x0 + 1 + ((i * 7 + f) % 27), y, i % 3 ? STEAM : WHITE);
            }
        },
    };

    // Rotary compressor: two meshing rotors in the gas duct.
    INNER.rotor = {
        parts(g, w, f) {
            wheel(g, Math.round(w * 0.3), 14, 9, f * Math.PI / 8, 2);
            wheel(g, Math.round(w * 0.7), 14, 9, -f * Math.PI / 8, 2);
        },
        bg(g, w, h, c) {
            chamber(g, w, h);
            g.rect(1, 11, w - 2, 17, SHADE);
            g.rect(1, 11, w - 2, 11, RIM);
            g.rect(1, 17, w - 2, 17, MARK);
            box(g, (w >> 1) - 4, 9, (w >> 1) + 4, 19);
            this.parts(g, w, 0);
        },
        fill(g, w, h, c) {
            for (let x = Math.round(w * 0.7) + 11; x < w - 2; x++) if (x % 3) g.px(x, 14, light(c, 0.15));
            for (let x = 2; x < Math.round(w * 0.3) - 10; x++) if (x % 4 === 0) g.px(x, 14, dark(c, 0.2));
        },
        move(g, w, h, c, f) { this.parts(g, w, f); },
    };

    // Reciprocating compressor: crank, rod and piston in a cylinder with its two valves.
    INNER.piston = {
        parts(g, w, f) {
            const x0 = 5, x1 = Math.round(w * 0.6), kx = w - 11, ang = f * Math.PI / 4;
            g.rect(x0 + 1, 8, x1 - 1, 20, DEEP);
            g.rect(x1 + 1, 5, w - 2, 23, GLASS);
            const px = x0 + 2 + Math.round((x1 - x0 - 9) * (1 - Math.cos(ang)) / 2);
            wheel(g, kx, 14, 8, ang, 2);
            const pin = [kx - Math.cos(ang) * 5, 14 - Math.sin(ang) * 5];
            line(g, [[px + 5, 14], pin], RIM);
            line(g, [[px + 5, 15], [pin[0], pin[1] + 1]], SHADE);
            box(g, px, 8, px + 4, 20);
            g.rect(px + 2, 9, px + 2, 19, SHADE);
        },
        bg(g, w, h, c) {
            chamber(g, w, h);
            const x0 = 5, x1 = Math.round(w * 0.6);
            box(g, x0, 7, x1, 21, DEEP);
            box(g, x0 - 3, 5, x0, 23);
            box(g, x0 + 3, 2, x0 + 8, 6);
            box(g, x0 + 12, 2, x0 + 17, 6);
            g.px(x0 + 5, 4, COOL); g.px(x0 + 14, 4, c);
            this.parts(g, w, 0);
        },
        fill(g, w, h, c) {
            g.rect(6, 9, 6, 19, c);
            g.rect(9, 3, 12, 5, light(c, 0.1));
        },
        move(g, w, h, c, f) { this.parts(g, w, f); },
    };

    // Tubular reactor: one long tube folded back and forth inside a cooling jacket.
    INNER.coil = {
        rows: [4, 8, 12, 16, 20],
        bg(g, w, h, c) {
            chamber(g, w, h);
            box(g, 1, 1, w - 2, h - 2, DEEP);
            g.rect(2, h - 4, w - 3, h - 3, dark(WATER, 0.45));
            this.rows.forEach((y, r) => {
                tray(g, 6, w - 7, y);
                if (r < 4) { const x = r % 2 ? 5 : w - 6; g.rect(x, y, x, y + 5, RIM); g.rect(x + (r % 2 ? -1 : 1), y, x + (r % 2 ? -1 : 1), y + 5, SHADE); }
            });
            tray(g, 1, 5, 4);
            tray(g, w - 6, w - 2, 20);
        },
        fill(g, w, h, c) {
            this.rows.forEach(y => g.rect(6, y, w - 7, y, mix(c, RIM, 0.25)));
        },
        move(g, w, h, c, f) {
            this.rows.forEach((y, r) => {
                for (let i = 0; i < 3; i++) {
                    const t = (i * 23 + f * 4 + r * 9) % (w - 13);
                    g.px(r % 2 ? w - 7 - t : 6 + t, y, WHITE);
                }
            });
            for (let x = 4; x < w - 4; x += 6) g.px(x + f % 6, h - 4, COLD);
        },
    };

    // Cracking furnace: a brick firebox, hairpin tubes hanging in it and burners along the floor.
    INNER.furnace = {
        bg(g, w, h, c) {
            chamber(g, w, h);
            g.rect(1, 1, w - 2, h - 2, BRICK);
            for (let y = 4; y < h - 4; y += 4) {
                g.rect(1, y, w - 2, y, dark(BRICK, 0.3));
                for (let x = 4 + (y % 8 ? 4 : 0); x < w - 2; x += 8) g.rect(x, y - 3, x, y - 1, dark(BRICK, 0.3));
            }
            g.rect(1, h - 4, w - 2, h - 2, SHADE);
            g.rect(1, h - 4, w - 2, h - 4, RIM);
            let i = 0;
            for (let x = 8; x < w - 9; x += 8, i++) {
                tubeV(g, x, 4, h - 9);
                if (x + 8 < w - 9) tray(g, x, x + 9, i % 2 ? 3 : h - 9);
            }
            for (let x = 11; x < w - 12; x += 16) box(g, x, h - 6, x + 4, h - 4);
        },
        fill(g, w, h, c) {
            for (let x = 8; x < w - 9; x += 8) g.rect(x, 5, x, h - 10, WARM);
        },
        move(g, w, h, c, f) {
            for (let x = 11; x < w - 12; x += 16) {
                const tall = 3 + ((x + f * 3) % 4);
                for (let k = 0; k < tall; k++) {
                    g.px(x + 2, h - 7 - k, k < 2 ? [252, 226, 140] : HEAT);
                    if (k < tall - 1) { g.px(x + 1, h - 7 - k, HEAT); g.px(x + 3, h - 7 - k, k % 2 ? HEAT : WARM); }
                }
            }
        },
    };

    // Gas-liquid separator: feed hits a deflector, the liquid drops, the gas leaves through a demister.
    INNER.separator = {
        bg(g, w, h, c) {
            chamber(g, w, h);
            const cx = w >> 1;
            box(g, cx - 13, 1, cx + 13, h - 2, DEEP);
            for (let y = 3; y <= 4; y++) for (let x = cx - 12; x <= cx + 12; x++) if ((x + y) % 2) g.px(x, y, SHADE);
            tray(g, 1, cx - 7, 11);
            g.rect(cx - 6, 8, cx - 6, 15, RIM); g.rect(cx - 5, 8, cx - 5, 15, SHADE);
            tray(g, cx + 14, w - 2, 5);
            tray(g, cx + 14, w - 2, h - 6);
            g.rect(cx - 12, h - 5, cx + 12, h - 3, sump(c));
            g.rect(cx + 16, 9, cx + 16, h - 9, COOL);
            g.px(cx + 16, 8, RIM); g.px(cx + 16, h - 8, RIM);
        },
        fill(g, w, h, c, b) {
            const cx = w >> 1;
            pool(g, b, c, cx - 12, h - 11, cx + 12, h - 3);
            g.rect(cx + 16, h - 13, cx + 16, h - 9, light(c, 0.15));
        },
        move(g, w, h, c, f) {
            const cx = w >> 1;
            for (let i = 0; i < 7; i++) {
                g.px(cx - 3 + ((i * 5 + f) % 14), 10 + ((i * 7 + f * 2) % 7), light(c, 0.3));
                const y = 9 - ((i * 3 + f) % 5);
                g.px(cx - 10 + i * 3, y, STEAM);
            }
        },
    };

    // Shell-and-tube cooler: a tube bundle between two tubesheets, baffles steering the coolant.
    INNER.tubes = {
        bg(g, w, h, c) {
            chamber(g, w, h);
            box(g, 7, 5, w - 8, 22, DEEP);
            box(g, 3, 6, 7, 21); box(g, w - 8, 6, w - 4, 21);
            box(g, 11, 6, 12, 21); box(g, w - 13, 6, w - 12, 21);
            for (let y = 8; y <= 20; y += 2) g.rect(13, y, w - 14, y, y % 4 ? SHELL : RIM);
            let i = 0;
            for (let x = 22; x < w - 20; x += 12, i++) g.rect(x, i % 2 ? 11 : 6, x, i % 2 ? 21 : 16, SHADE);
            tubeV(g, 17, 1, 4); tubeV(g, w - 20, 23, h - 2);
            tray(g, 0, 2, 13); tray(g, w - 3, w - 1, 13);
        },
        fill(g, w, h, c) {
            for (let y = 8; y <= 20; y += 4) g.rect(13, y, w - 14, y, light(c, 0.1));
        },
        move(g, w, h, c, f) {
            for (let i = 0; i < 12; i++) g.px(14 + ((i * 9 + f * 4) % (w - 29)), 7 + (i % 7) * 2, COLD);
            g.px(17, 1 + f % 4, COLD); g.px(w - 20, 23 + f % 4, COLD);
        },
    };

    // Stirred tanks: the same jacketed vessel with the impeller each duty needs.
    function agit(kind) {
        const span = w => Math.min(26, (w >> 1) - 4);
        return {
            bg(g, w, h, c) {
                chamber(g, w, h);
                const cx = w >> 1, R = span(w), x0 = cx - R, x1 = cx + R;
                box(g, x0, 2, x1, h - 2, DEEP);
                g.rect(cx - 2, 0, cx + 2, 2, SHELL);
                g.rect(x0 + 1, h - 7, x1 - 1, h - 3, sump(c));
                if (kind !== 'anchor') { g.rect(x0 + 2, 5, x0 + 2, h - 5, SHADE); g.rect(x1 - 2, 5, x1 - 2, h - 5, SHADE); }
                if (x0 > 4) tray(g, 1, x0 - 1, 9);
                if (x1 < w - 5) tray(g, x1 + 1, w - 2, h - 7);
                tubeV(g, cx - 1, 2, kind === 'anchor' ? h - 6 : 19);
                if (kind === 'anchor') {
                    g.rect(x0 + 4, h - 5, x1 - 4, h - 5, SHADE);
                    g.rect(x0 + 4, 8, x0 + 4, h - 5, SHADE); g.rect(x1 - 4, 8, x1 - 4, h - 5, SHADE);
                    g.rect(x0 + 4, 8, x1 - 4, 8, SHADE);
                } else {
                    for (const y of kind === 'emulsion' ? [11, 19] : [19]) {
                        g.rect(cx - 8, y, cx + 8, y, SHADE);
                        g.rect(cx - 8, y - 1, cx - 7, y + 1, SHADE); g.rect(cx + 7, y - 1, cx + 8, y + 1, SHADE);
                    }
                }
            },
            fill(g, w, h, c, b) {
                const cx = w >> 1, R = span(w);
                const col = kind === 'emulsion' ? mix(c, WHITE, 0.45) : c;
                pool(g, b, col, cx - R + 1, 9, cx + R - 1, h - 3);
            },
            move(g, w, h, c, f) {
                const cx = w >> 1, R = span(w), x0 = cx - R, x1 = cx + R;
                const half = [8, 6, 3, 1, 3, 6, 8, 6][f];
                if (kind === 'anchor') {
                    const lit = f % 4 < 2;
                    g.rect(lit ? x0 + 4 : x1 - 4, 8, lit ? x0 + 4 : x1 - 4, h - 5, RIM);
                    g.rect(cx - half, h - 5, cx + half, h - 5, RIM);
                } else {
                    for (const y of kind === 'emulsion' ? [11, 19] : [19]) g.rect(cx - half, y, cx + half, y, RIM);
                }
                for (let i = 0; i < 9; i++) {
                    const x = x0 + 4 + ((i * 7 + f * 3) % (2 * R - 8)), y = h - 5 - ((i * 5 + f * 2) % 13);
                    if (kind === 'beads') g.rect(x, y, x + 1, y + 1, PELLET);
                    else g.px(x, y, kind === 'slurry' ? PELLET : kind === 'emulsion' ? WHITE : light(c, 0.35));
                }
            },
        };
    }
    INNER.slurry = agit('slurry');
    INNER.anchor = agit('anchor');
    INNER.suspension = agit('beads');
    INNER.emulsion = agit('emulsion');

    // Flash drum: the feed flashes across a let-down valve, vapour leaves through the pad, liquid over the weir.
    INNER.drum = {
        bg(g, w, h, c) {
            chamber(g, w, h);
            box(g, 4, 6, w - 5, 22, DEEP);
            for (const [x, y] of [[4, 6], [w - 5, 6], [4, 22], [w - 5, 22]]) g.px(x, y, GLASS);
            tubeV(g, 12, 1, 5); box(g, 10, 2, 15, 4);
            g.rect(11, 7, 14, 8, SHELL);
            tubeV(g, w - 15, 1, 5);
            for (let y = 7; y <= 8; y++) for (let x = w - 21; x <= w - 9; x++) if ((x + y) % 2) g.px(x, y, SHADE);
            tubeV(g, w >> 1, 23, h - 2);
            g.rect(w - 26, 15, w - 26, 21, RIM); g.rect(w - 25, 15, w - 25, 21, SHADE);
            g.rect(5, 19, w - 6, 21, sump(c));
        },
        fill(g, w, h, c, b) { pool(g, b, c, 5, 14, w - 6, 21); },
        move(g, w, h, c, f) {
            for (let i = 0; i < 12; i++) {
                const t = (i * 3 + f) % 8;
                g.px(12.5 + (i - 5.5) * t * 0.45, 9 + t, i % 2 ? STEAM : light(c, 0.3));
            }
            for (let i = 0; i < 6; i++) g.px(22 + ((i * 11 + f * 5) % Math.max(4, w - 46)), 9 + i % 3, STEAM);
        },
    };

    // Fluidized bed: gas through the grid lifts the powder; the vessel widens to drop the fines back.
    INNER.bed = {
        bg(g, w, h, c) {
            chamber(g, w, h);
            const cx = w >> 1, R = Math.min(15, (w >> 1) - 4);
            box(g, cx - R, 1, cx + R, h - 2, DEEP);
            tray(g, cx - R + 1, cx + R - 1, h - 8);
            for (let x = cx - R + 3; x < cx + R - 1; x += 3) g.px(x, h - 8, DEEP);
            for (let y = h - 11; y <= h - 9; y++) for (let x = cx - R + 1; x < cx + R; x++) if ((x + y) % 2) g.px(x, y, mix(PELLET, SHADE, 0.45));
            if (cx - R > 4) tray(g, 1, cx - R - 1, h - 5);
            if (cx + R < w - 5) tray(g, cx + R + 1, w - 2, 4);
            g.rect(cx - 2, 0, cx + 2, 1, SHELL);
        },
        fill(g, w, h, c, b) {
            const cx = w >> 1, R = Math.min(15, (w >> 1) - 4);
            wet(g, b, c, cx - R + 1, h - 15, cx + R - 1, h - 12, light(c, 0.15), (x, y) => (x + y) % 2 === 0);
        },
        move(g, w, h, c, f) {
            const cx = w >> 1, R = Math.min(15, (w >> 1) - 4);
            for (let i = 0; i < 18; i++) {
                g.px(cx - R + 2 + ((i * 7 + f * 3) % (2 * R - 3)), h - 10 - ((i * 5 + f * 4) % 15), i % 3 ? PELLET : light(c, 0.25));
            }
        },
    };

    // Purge bin: pellets fill the cone-bottomed bin while nitrogen strips the gas out of them.
    INNER.bin = {
        cone(w, y) { return 14 - Math.round((y - 15) * 1.5); },
        bg(g, w, h, c) {
            chamber(g, w, h);
            const cx = w >> 1;
            box(g, cx - 15, 1, cx + 15, 15, DEEP);
            for (let y = 15; y <= 23; y++) {
                const k = this.cone(w, y);
                g.rect(cx - k, y, cx + k, y, DEEP);
                g.px(cx - k - 1, y, RIM); g.px(cx + k + 1, y, SHADE);
            }
            for (let y = 5; y <= 23; y++) {
                const k = y < 15 ? 14 : this.cone(w, y);
                for (let x = cx - k; x <= cx + k; x++) { const n = speck(x, y); g.px(x, y, y === 5 ? PELLET : n < 50 ? PELLET : n < 100 ? mix(PELLET, SHADE, 0.6) : mix(PELLET, SHADE, 0.35)); }
            }
            wheel(g, cx, 25, 2, 0, 2);
            tray(g, 1, cx - 9, 20);
            tray(g, cx + 16, w - 2, 4);
        },
        fill(g, w, h, c) {
            const cx = w >> 1;
            for (let y = 5; y <= 23; y++) {
                const k = y < 15 ? 14 : this.cone(w, y);
                for (let x = cx - k; x <= cx + k; x++) if (speck(x, y) > 190) g.px(x, y, mix(c, PELLET, 0.3));
            }
        },
        move(g, w, h, c, f) {
            const cx = w >> 1;
            for (let i = 0; i < 10; i++) g.px(cx - 12 + ((i * 7 + f) % 25), 16 - ((i * 5 + f * 2) % 14), i % 2 ? COLD : WHITE);
            wheel(g, cx, 25, 2, f * Math.PI / 4, 2);
        },
    };

    // Loop reactor: the slurry is pumped round and round a jacketed pipe loop.
    INNER.loop = {
        path(w, h) {
            const x0 = 11, x1 = w - 12, y0 = 3, y1 = h - 7;
            return [[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]];
        },
        bg(g, w, h, c) {
            chamber(g, w, h);
            const x0 = 10, x1 = w - 11, y0 = 2, y1 = h - 6, cx = w >> 1;
            g.rect(x0, y0, x1, y1, RIM);
            g.rect(x0 + 1, y0 + 1, x1 - 1, y1 - 1, DEEP);
            g.rect(x0 + 2, y0 + 2, x1 - 2, y1 - 2, SHADE);
            g.rect(x0 + 3, y0 + 3, x1 - 3, y1 - 3, GLASS);
            g.rect(x0, y1, x1, y1, SHADE); g.rect(x1, y0, x1, y1, SHADE);
            for (let x = x0 + 8; x < x1 - 6; x += 8) g.rect(x, y0 + 3, x, y1 - 3, WALL);
            box(g, cx - 6, y1 - 4, cx + 6, y1 + 3);
            wheel(g, cx, y1 - 1, 3, 0, 2);
            tray(g, 1, x0 - 1, 12); tray(g, x1 + 1, w - 2, 12);
        },
        fill(g, w, h, c) {
            const cx = w >> 1;
            line(g, this.path(w, h), n => c);
            wheel(g, cx, h - 7, 3, 0, 2);
        },
        move(g, w, h, c, f) {
            const per = 2 * (w - 23) + 2 * (h - 10);
            line(g, this.path(w, h), n => (n + per - f * Math.round(per / 32)) % Math.round(per / 4) < 3 ? WHITE : null);
            box(g, (w >> 1) - 6, h - 10, (w >> 1) + 6, h - 3);
            wheel(g, w >> 1, h - 7, 3, f * Math.PI / 4, 2);
        },
    };

    // Vacuum devolatilizer: the melt falls as thin strands through a vacuum that pulls the monomer off.
    INNER.devol = {
        bg(g, w, h, c) {
            chamber(g, w, h);
            box(g, 6, 2, w - 7, h - 2, DEEP);
            tubeV(g, (w >> 1) - 1, 0, 4);
            tray(g, 7, w - 8, 6);
            for (let x = 10; x < w - 10; x += 4) { g.px(x, 7, DEEP); g.rect(x, 8, x, h - 7, dark(c, 0.3)); }
            g.rect(7, h - 6, w - 8, h - 3, sump(c));
            tray(g, w - 6, w - 2, 4);
            g.px(w - 9, 4, DEEP); g.px(w - 9, 5, DEEP);
        },
        fill(g, w, h, c, b) { pool(g, b, c, 7, h - 10, w - 8, h - 3); },
        move(g, w, h, c, f) {
            let i = 0;
            for (let x = 10; x < w - 10; x += 4, i++) {
                const y = 8 + ((i * 5 + f * 2) % (h - 16));
                g.px(x, y, light(c, 0.35)); g.px(x, y + 1, light(c, 0.15));
            }
            for (let k = 0; k < 6; k++) g.px(12 + ((k * 13 + f * 6) % (w - 24)), 3 + k % 2, STEAM);
        },
    };

    // Dewatering extruder: the screw squeezes the wet crumb, the water runs out through the barrel screen.
    INNER.screw = {
        parts(g, w, f, c) {
            g.rect(4, 9, w - 10, 18, DEEP);
            g.rect(4, 13, w - 10, 13, RIM); g.rect(4, 14, w - 10, 14, SHADE);
            for (let x = 4 + f; x < w - 11; x += 8) {
                for (let dy = -4; dy <= 4; dy++) g.px(x + (dy > 0 ? 1 : 0) + (dy < -2 ? -1 : 0), 13.5 + dy, dy < 0 ? RIM : SHELL);
            }
            if (c) for (let x = Math.round(w * 0.45); x < w - 12; x += 3) g.px(x + f % 3, 10 + (x % 4) * 2, c);
        },
        bg(g, w, h, c) {
            chamber(g, w, h);
            box(g, 3, 8, w - 9, 19, DEEP);
            box(g, w - 9, 10, w - 6, 17); g.rect(w - 5, 13, w - 3, 14, SHADE);
            box(g, 8, 2, 17, 8, DEEP); g.rect(9, 8, 16, 8, DEEP);
            for (let x = 22; x < w * 0.6; x += 3) g.px(x, 19, DEEP);
            g.rect(20, 23, Math.round(w * 0.6), 24, SHELL);
            g.rect(20, 22, 20, 24, RIM); g.rect(Math.round(w * 0.6), 22, Math.round(w * 0.6), 24, SHADE);
            this.parts(g, w, 0);
        },
        fill(g, w, h, c) {
            g.rect(21, 22, Math.round(w * 0.6) - 1, 22, WATER);
            g.rect(w - 5, 13, w - 2, 14, c);
        },
        move(g, w, h, c, f) {
            this.parts(g, w, f, c);
            for (let x = 22; x < w * 0.6; x += 6) g.px(x, 20 + ((x + f) % 3), COLD);
        },
    };

    // Baler: the hydraulic platen squeezes loose crumb into a bale.
    INNER.press = {
        parts(g, w, h, f, c) {
            const cx = w >> 1, s = TRI[f], py = 5 + s * 3;
            g.rect(cx - 19, 4, cx + 19, h - 5, GLASS);
            tubeV(g, cx - 1, 4, py - 1);
            box(g, cx - 16, py, cx + 16, py + 2);
            const top = Math.max(py + 3, h - 12);
            for (let y = top; y <= h - 5; y++) for (let x = cx - 15; x <= cx + 15; x++) {
                const n = speck(x, y);
                if (s >= 3 || n < 150) g.px(x, y, y === top && s >= 3 ? light(c, 0.2) : n % 3 ? c : dark(c, 0.22));
            }
        },
        bg(g, w, h, c) {
            chamber(g, w, h);
            const cx = w >> 1;
            box(g, cx - 23, 1, cx + 23, 3);
            box(g, cx - 23, 4, cx - 20, h - 5); box(g, cx + 20, 4, cx + 23, h - 5);
            box(g, cx - 26, h - 4, cx + 26, h - 2);
            this.parts(g, w, h, 0, c);
        },
        fill(g, w, h, c) { g.rect((w >> 1) - 24, h - 3, (w >> 1) + 24, h - 3, c); },
        move(g, w, h, c, f) { this.parts(g, w, h, f, c); },
    };

    // Bubble column: chlorine and ethylene bubble up through the liquid, a coil takes the heat away.
    INNER.bubble = {
        bg(g, w, h, c) {
            chamber(g, w, h);
            const cx = w >> 1, R = Math.min(20, (w >> 1) - 8), x0 = cx - R, x1 = cx + R;
            box(g, x0, 1, x1, h - 2, DEEP);
            g.rect(x0 + 1, 7, x1 - 1, h - 3, sump(c));
            g.rect(x0 + 3, h - 6, x1 - 3, h - 6, RIM);
            for (let x = x0 + 5; x < x1 - 3; x += 3) g.px(x, h - 6, DEEP);
            tray(g, 1, x0 - 1, h - 7); tray(g, 1, x0 - 1, h - 12);
            for (let y = 9; y <= 18; y += 3) g.rect(x1 - 9, y, x1 - 3, y, RIM);
            for (let y = 9; y < 18; y += 6) { g.rect(x1 - 3, y, x1 - 3, y + 3, SHADE); g.rect(x1 - 9, y + 3, x1 - 9, y + 6, SHADE); }
            tray(g, x1 + 1, w - 2, 9);
            g.rect(cx - 2, 0, cx + 2, 1, SHELL);
        },
        fill(g, w, h, c, b) {
            const cx = w >> 1, R = Math.min(20, (w >> 1) - 8);
            pool(g, b, c, cx - R + 1, 7, cx + R - 1, h - 3);
        },
        move(g, w, h, c, f) {
            const cx = w >> 1, R = Math.min(20, (w >> 1) - 8);
            for (let i = 0; i < 14; i++) {
                const x = cx - R + 3 + ((i * 7) % (2 * R - 14)), y = h - 8 - ((i * 5 + f * 2) % 16);
                g.px(x, y, WHITE);
                if (i % 3 === 0) g.px(x + 1, y, STEAM);
            }
        },
    };

    // Quench boiler: water sprays down over the hot gas, the boiler tubes below raise steam.
    INNER.spray = {
        bg(g, w, h, c) {
            chamber(g, w, h);
            g.rect(3, 3, w - 4, 5, SHADE); g.rect(3, 3, w - 4, 3, RIM);
            for (let x = 6; x < w - 4; x += 7) g.rect(x - 1, 6, x + 1, 7, RIM);
            g.rect(4, h - 10, w - 5, h - 10, COPPER); g.rect(4, h - 9, w - 5, h - 9, COPPER_D);
            g.rect(4, h - 7, w - 5, h - 7, COPPER); g.rect(4, h - 6, w - 5, h - 6, COPPER_D);
            g.rect(1, h - 4, w - 2, h - 2, sump(c));
        },
        fill(g, w, h, c, b) { pool(g, b, c, 1, h - 5, w - 2, h - 2); },
        move(g, w, h, c, f) {
            for (let x = 6; x < w - 4; x += 7) for (let y = 8; y < h - 11; y++) {
                if ((x + y + f * 2) % 6 < 2) g.px(x + y % 3 - 1, y, light(c, 0.3));
            }
            for (let x = 5; x < w - 5; x += 5) g.px(x + f % 5, h - 8, STEAM);
        },
    };

    // Cast film line: the melt curtain drops from the flat die onto the chill roll and is wound up.
    INNER.rollers = {
        path(w) {
            const pts = [[10, 10], [10, 12], [19, 14], [30, 4]];
            const n = Math.max(1, Math.floor((w - 62) / 18));
            for (let i = 0; i < n; i++) { const x = 34 + (i + 1) * (w - 62) / (n + 1); pts.push([Math.round(x), i % 2 ? 4 : 23]); }
            pts.push([w - 13, 7]);
            return pts;
        },
        parts(g, w, f, c) {
            const a = f * Math.PI / 8;
            wheel(g, 13, 19, 7, a, 2);
            wheel(g, 30, 8, 3, -a * 2, 2);
            this.path(w).slice(4, -1).forEach(([x, y], i) => wheel(g, x, y < 12 ? y + 4 : y - 4, 3, (i % 2 ? -2 : 2) * a, 2));
            wheel(g, w - 13, 15, 5, a, 2);
            ring(g, w - 13, 15, 7, c); ring(g, w - 13, 15, 8, dark(c, 0.15));
        },
        bg(g, w, h, c) {
            chamber(g, w, h);
            box(g, 4, 1, 16, 8); g.rect(9, 9, 11, 9, SHADE);
            tray(g, 1, 3, 4);
            g.rect(1, h - 2, w - 2, h - 2, WALL);
            line(g, this.path(w), dark(c, 0.25));
            this.parts(g, w, 0, c);
        },
        fill(g, w, h, c) { line(g, this.path(w), light(c, 0.15)); },
        move(g, w, h, c, f) {
            this.parts(g, w, f, c);
            line(g, this.path(w), n => (n + 80 - f) % 8 === 0 ? WHITE : null);
        },
    };

    // Blow molder: the parison drops between the mould halves, they close, it is blown and released.
    INNER.molder = {
        parts(g, w, f, c) {
            const cx = w >> 1, gap = [9, 6, 3, 0, 0, 3, 6, 9][f];
            g.rect(cx - 27, 8, cx + 27, 25, GLASS);
            for (const s of [-1, 1]) {
                const xa = s < 0 ? cx - gap - 10 : cx + gap, xb = xa + 9;
                box(g, xa, 9, xb, 24);
                const fx = s < 0 ? xb : xa;
                g.rect(Math.min(fx, fx - s * 2), 13, Math.max(fx, fx - s * 2), 23, DEEP);
                g.rect(fx, 10, fx, 12, DEEP);
                if (s < 0) tray(g, cx - 27, xa - 1, 16); else tray(g, xb + 1, cx + 27, 16);
            }
            if (f < 3) g.rect(cx - 1, 8, cx, 12 + f * 5, c);
            else {
                const dy = f === 7 ? 2 : 0;
                g.rect(cx - 3, 13 + dy, cx + 2, 23 + dy, c);
                g.rect(cx - 1, 10 + dy, cx, 12 + dy, c);
                g.rect(cx - 3, 13 + dy, cx - 3, 23 + dy, light(c, 0.3));
                g.rect(cx + 2, 13 + dy, cx + 2, 23 + dy, dark(c, 0.25));
            }
        },
        bg(g, w, h, c) {
            chamber(g, w, h);
            const cx = w >> 1;
            box(g, cx - 6, 0, cx + 6, 5); g.rect(cx - 2, 6, cx + 1, 7, SHADE);
            tray(g, 1, cx - 7, 2);
            box(g, cx - 31, 9, cx - 28, 25); box(g, cx + 28, 9, cx + 31, 25);
            g.rect(cx - 31, 26, cx + 31, 26, SHADE);
            this.parts(g, w, 0, c);
        },
        fill(g, w, h, c) { g.rect((w >> 1) - 27, 26, (w >> 1) + 27, 26, c); },
        move(g, w, h, c, f) { this.parts(g, w, f, c); },
    };

    // Bead pre-expander: steam from the chest below swells the stirred beads as they rise.
    INNER.beads = {
        bg(g, w, h, c) {
            chamber(g, w, h);
            const cx = w >> 1, R = Math.min(28, (w >> 1) - 6), x0 = cx - R, x1 = cx + R;
            box(g, x0, 2, x1, h - 3, DEEP);
            g.rect(cx - 2, 0, cx + 2, 2, SHELL);
            tubeV(g, cx - 1, 2, h - 7);
            for (const y of [9, 16]) g.rect(x0 + 4, y, x1 - 4, y, SHADE);
            g.rect(x0 + 1, h - 5, x1 - 1, h - 4, SHADE);
            for (let x = x0 + 3; x < x1 - 1; x += 4) g.px(x, h - 5, STEAM);
            tray(g, 1, x0 - 1, h - 6);
            tray(g, x1 + 1, w - 2, 6);
            for (let x = x0 + 2; x < x1 - 1; x += 2) g.px(x, h - 6, x % 4 ? PELLET : mix(PELLET, SHADE, 0.4));
        },
        fill(g, w, h, c, b) {
            const cx = w >> 1, R = Math.min(28, (w >> 1) - 6);
            wet(g, b, c, cx - R + 2, 11, cx + R - 2, h - 7, (x, y) => y === 11 || speck(x, y) < 60 ? PELLET : speck(x, y) < 130 ? mix(PELLET, SHADE, 0.5) : mix(PELLET, SHADE, 0.3));
        },
        move(g, w, h, c, f) {
            const cx = w >> 1, R = Math.min(28, (w >> 1) - 6);
            for (let i = 0; i < 14; i++) {
                const t = (i * 3 + f) % 8, x = cx - R + 3 + ((i * 11 + f * 2) % (2 * R - 7)), y = h - 8 - t * 2;
                if (t > 3) g.rect(x, y, x + 1, y + 1, WHITE); else g.px(x, y, PELLET);
            }
            const half = [10, 7, 4, 1, 4, 7, 10, 7][f];
            for (const y of [9, 16]) g.rect(cx - half, y, cx + half, y, RIM);
        },
    };

    // Calender: the bank is squeezed through a stack of four rolls into a sheet and wound up.
    INNER.calender = {
        parts(g, w, f, c) {
            const cx = Math.round(w * 0.3), a = f * Math.PI / 8;
            wheel(g, cx - 9, 5, 4, a, 2); wheel(g, cx, 5, 4, -a, 2);
            wheel(g, cx, 14, 4, a, 2); wheel(g, cx, 23, 4, -a, 2);
            wheel(g, w - 10, 18, 4, a, 2);
            ring(g, w - 10, 18, 6, c);
            wheel(g, (cx + w - 10) >> 1, 22, 3, -a * 2, 2);
            g.rect(cx - 5, 0, cx - 4, 1, c); g.px(cx - 5 + f % 2, 2, light(c, 0.2));
        },
        bg(g, w, h, c) {
            chamber(g, w, h);
            const cx = Math.round(w * 0.3);
            box(g, cx - 16, 0, cx + 7, h - 1, WALL);
            g.rect(cx + 5, 18, w - 16, 18, dark(c, 0.25));
            this.parts(g, w, 0, c);
        },
        fill(g, w, h, c) { g.rect(Math.round(w * 0.3) + 5, 18, w - 16, 18, light(c, 0.15)); },
        move(g, w, h, c, f) {
            this.parts(g, w, f, c);
            for (let x = Math.round(w * 0.3) + 6 + f; x < w - 16; x += 8) g.px(x, 18, WHITE);
        },
    };

    // Thermoformer: the heater softens the clamped sheet, the mould comes up and the sheet takes its shape.
    INNER.former = {
        parts(g, w, h, f, c) {
            const cx = w >> 1, s = TRI[f], mt = 21 - s * 3;
            g.rect(cx - 22, 6, cx + 22, h - 5, GLASS);
            box(g, cx - 12, mt, cx + 12, h - 5);
            g.rect(cx - 3, mt, cx + 3, mt + 1, GLASS); g.rect(cx - 3, mt + 2, cx + 3, mt + 2, SHADE);
            if (mt > 12) g.rect(cx - 22, 11, cx + 22, 11, c);
            else {
                g.rect(cx - 22, 11, cx - 14, 11, c); g.rect(cx + 14, 11, cx + 22, 11, c);
                g.rect(cx - 13, mt - 1, cx - 13, 11, c); g.rect(cx + 13, mt - 1, cx + 13, 11, c);
                g.rect(cx - 13, mt - 1, cx - 4, mt - 1, c); g.rect(cx + 4, mt - 1, cx + 13, mt - 1, c);
                g.rect(cx - 4, mt - 1, cx - 4, mt + 1, c); g.rect(cx + 4, mt - 1, cx + 4, mt + 1, c);
                g.rect(cx - 4, mt + 1, cx + 4, mt + 1, c);
            }
            for (let x = cx - 22; x <= cx + 22; x += 3) g.px(x, 6, (x + f) % 2 ? HEAT : [252, 226, 140]);
        },
        bg(g, w, h, c) {
            chamber(g, w, h);
            const cx = w >> 1;
            box(g, cx - 25, 1, cx + 25, 4);
            box(g, cx - 28, 9, cx - 23, 13); box(g, cx + 23, 9, cx + 28, 13);
            box(g, cx - 20, h - 4, cx + 20, h - 2);
            this.parts(g, w, h, 0, c);
            for (let x = cx - 22; x <= cx + 22; x += 3) g.px(x, 6, dark(HEAT, 0.35));
        },
        fill(g, w, h, c) { g.rect((w >> 1) - 18, h - 3, (w >> 1) + 18, h - 3, c); },
        move(g, w, h, c, f) { this.parts(g, w, h, f, c); },
    };

    // Internal mixer: two winged rotors in a figure-eight chamber under the ram, drop door below.
    INNER.banbury = {
        parts(g, w, f, c) {
            const cx = w >> 1, a = f * Math.PI / 8;
            for (const s of [-1, 1]) {
                const x = cx + s * 8, ang = s * a + (s > 0 ? 1.57 : 0);
                disc(g, x, 14, 7, DEEP);
                for (const o of [0, 1]) {
                    line(g, [[x - Math.cos(ang) * 6 + o, 14 - Math.sin(ang) * 6], [x + Math.cos(ang) * 6 + o, 14 + Math.sin(ang) * 6]], o ? SHADE : RIM);
                    line(g, [[x - Math.cos(ang) * 6, 14 - Math.sin(ang) * 6 + o], [x + Math.cos(ang) * 6, 14 + Math.sin(ang) * 6 + o]], o ? SHADE : RIM);
                }
                disc(g, x, 14, 2, SHELL); g.px(x, 14, IRON);
                for (let k = 0; k < 3; k++) g.px(x + Math.cos(ang + 1.3 + k * 0.5) * 5, 14 + Math.sin(ang + 1.3 + k * 0.5) * 5, c);
            }
        },
        bg(g, w, h, c) {
            chamber(g, w, h);
            const cx = w >> 1;
            box(g, cx - 22, 4, cx + 22, 24);
            g.rect(cx - 3, 0, cx + 3, 8, DEEP);
            g.rect(cx - 4, 0, cx - 4, 4, RIM); g.rect(cx + 4, 0, cx + 4, 4, SHADE);
            tubeV(g, cx - 1, 0, 2); box(g, cx - 3, 3, cx + 3, 6);
            g.rect(cx - 4, 23, cx + 4, 24, MARK);
            box(g, cx - 26, 25, cx + 26, 26);
            this.parts(g, w, 0, c);
        },
        fill(g, w, h, c) { g.rect((w >> 1) - 4, 23, (w >> 1) + 4, 23, c); },
        move(g, w, h, c, f) { this.parts(g, w, f, c); },
    };

    // Open mill: two big rolls turning towards each other, the rubber banded round the front one.
    INNER.mill = {
        parts(g, w, f, c) {
            const cx = w >> 1, a = f * Math.PI / 8;
            wheel(g, cx - 10, 14, 9, a, 2);
            wheel(g, cx + 10, 14, 9, -a, 2);
            ring(g, cx - 10, 14, 10, c, 1.2, 5.6);
            g.rect(cx - 2, 3, cx + 1, 5, c); g.rect(cx - 1 - f % 2, 2, cx + f % 2, 2, c);
            g.rect(cx - 1, 6, cx, 8, dark(c, 0.15));
        },
        bg(g, w, h, c) {
            chamber(g, w, h);
            const cx = w >> 1;
            box(g, cx - 26, 6, cx - 22, h - 4); box(g, cx + 22, 6, cx + 26, h - 4);
            box(g, cx - 28, h - 3, cx + 28, h - 1);
            tray(g, cx - 18, cx + 18, h - 5);
            this.parts(g, w, 0, c);
        },
        fill(g, w, h, c) { ring(g, (w >> 1) - 10, 14, 10, light(c, 0.25), 1.2, 5.6); },
        move(g, w, h, c, f) { this.parts(g, w, f, c); },
    };

    // Asphalt pugmill: paddles on the shaft fold the hot stone together under the bitumen spray bar.
    INNER.mixdrum = {
        STONE: [150, 142, 130], TAR: [44, 40, 38],
        parts(g, w, f) {
            g.rect(6, 11, w - 7, 14, DEEP); g.rect(6, 17, w - 7, 19, DEEP);
            let i = 0;
            for (let x = 10; x < w - 11; x += 9, i++) {
                const p = (i + (f >> 1)) % 4;
                if (p === 0) box(g, x, 11, x + 2, 14);
                else if (p === 2) box(g, x, 17, x + 2, 19);
                else { g.px(x + 1, 14, SHADE); g.px(x + 1, 17, SHADE); }
            }
        },
        bg(g, w, h, c) {
            chamber(g, w, h);
            box(g, 5, 7, w - 6, 23, DEEP);
            g.px(5, 23, GLASS); g.px(w - 6, 23, GLASS);
            tubeV(g, w - 13, 1, 8);
            g.rect(8, 9, w - 9, 9, SHADE);
            for (let x = 12; x < w - 10; x += 8) g.px(x, 10, RIM);
            g.rect(6, 15, w - 7, 15, RIM); g.rect(6, 16, w - 7, 16, SHADE);
            for (let y = 20; y <= 22; y++) for (let x = 6; x <= w - 7; x++) g.px(x, y, speck(x, y) < 90 ? light(this.STONE, 0.25) : speck(x, y) < 170 ? this.STONE : dark(this.STONE, 0.3));
            this.parts(g, w, 0);
        },
        fill(g, w, h, c) {
            for (let y = 20; y <= 22; y++) for (let x = 6; x <= w - 7; x++) g.px(x, y, speck(x, y) < 60 ? this.STONE : speck(x, y) < 120 ? light(this.TAR, 0.12) : this.TAR);
        },
        move(g, w, h, c, f) {
            this.parts(g, w, f);
            for (let x = 12; x < w - 10; x += 8) g.px(x, 11 + ((x + f) % 4), this.TAR);
        },
    };

    // Crosslinking tube: the insulated conductor runs through a heated curing zone, then a water-cooled one.
    INNER.tunnel = {
        bg(g, w, h, c) {
            chamber(g, w, h);
            const sx = Math.round(w * 0.62);
            box(g, 2, 8, w - 3, 19, DEEP);
            box(g, sx, 6, sx + 1, 21);
            for (let x = 6; x < sx - 5; x += 8) { g.rect(x, 5, x + 4, 6, dark(HEAT, 0.4)); g.rect(x, 21, x + 4, 22, dark(HEAT, 0.4)); }
            g.rect(sx + 2, 16, w - 4, 18, dark(WATER, 0.35));
            tubeV(g, w - 11, 20, h - 2); tubeV(g, sx + 6, 20, h - 2);
            box(g, 0, 10, 2, 17);
            g.rect(1, 12, w - 2, 15, dark(c, 0.3));
            g.rect(1, 13, w - 2, 13, COPPER); g.rect(1, 14, w - 2, 14, COPPER_D);
        },
        fill(g, w, h, c) {
            g.rect(1, 12, w - 2, 12, light(c, 0.15)); g.rect(1, 15, w - 2, 15, c);
        },
        move(g, w, h, c, f) {
            const sx = Math.round(w * 0.62);
            let i = 0;
            for (let x = 6; x < sx - 5; x += 8, i++) {
                const hot = (i + f) % 2 ? HEAT : [252, 226, 140];
                g.rect(x, 6, x + 4, 6, hot); g.rect(x, 21, x + 4, 21, hot);
            }
            for (let x = sx + 3; x < w - 4; x += 4) g.px(x + f % 4, 16, COLD);
            for (let x = 2 + (f * 3) % 12; x < w - 2; x += 12) g.px(x, 13, [252, 226, 190]);
        },
    };

    // Case packer: the gripper lowers product into the open carton; packed cartons leave on the conveyor.
    INNER.case = {
        carton(g, x, y, c) {
            g.rect(x, y, x + 9, y + 8, KRAFT);
            g.rect(x, y, x + 9, y, light(KRAFT, 0.25)); g.rect(x + 9, y, x + 9, y + 8, dark(KRAFT, 0.25));
            g.rect(x, y + 8, x + 9, y + 8, dark(KRAFT, 0.25));
            g.rect(x + 4, y, x + 5, y + 8, c);
        },
        parts(g, w, f, c) {
            const cx = w >> 1, gy = 4 + TRI[f] * 2;
            g.rect(cx - 6, 4, cx + 6, 11, GLASS);
            g.rect(cx - 6, 12, cx + 6, 20, DEEP);
            tubeV(g, cx - 1, 4, gy);
            g.rect(cx - 4, gy + 1, cx + 4, gy + 1, RIM);
            if (f <= 4) { g.rect(cx - 3, gy + 2, cx + 3, gy + 5, c); g.rect(cx - 3, gy + 2, cx + 3, gy + 2, light(c, 0.25)); }
            if (f > 4) { g.rect(cx - 5, 17, cx + 5, 20, c); g.rect(cx - 5, 17, cx + 5, 17, light(c, 0.25)); }
        },
        bg(g, w, h, c) {
            chamber(g, w, h);
            const cx = w >> 1;
            tray(g, 2, w - 3, 22);
            for (let x = 4; x < w - 3; x += 4) g.px(x, 23, MARK);
            for (const x of [6, w - 8]) g.rect(x, 24, x + 1, h - 2, SHADE);
            tray(g, cx - 14, cx + 14, 2);
            for (const x of [cx - 14, cx + 13]) g.rect(x, 4, x + 1, 21, SHADE);
            g.rect(cx - 7, 12, cx - 7, 21, KRAFT); g.rect(cx + 7, 12, cx + 7, 21, dark(KRAFT, 0.25));
            g.rect(cx - 7, 21, cx + 7, 21, dark(KRAFT, 0.25));
            line(g, [[cx - 7, 12], [cx - 11, 9]], KRAFT); line(g, [[cx + 7, 12], [cx + 11, 9]], dark(KRAFT, 0.2));
            for (const x of [8, 15]) { g.rect(x, 18, x + 4, 21, c); g.rect(x, 18, x + 4, 18, light(c, 0.25)); }
            this.parts(g, w, 0, c);
        },
        fill(g, w, h, c) {
            for (let x = (w >> 1) + 19; x < w - 13; x += 13) this.carton(g, x, 13, c);
        },
        move(g, w, h, c, f) {
            this.parts(g, w, f, c);
            for (let x = 4 + f % 4; x < w - 3; x += 4) g.px(x, 23, RIM);
        },
    };

    // Palletizer: the gantry gripper carries each case from the infeed and stacks it on the pallet.
    INNER.arm = {
        kase(g, x, y, c) {
            g.rect(x, y, x + 9, y + 4, KRAFT);
            g.rect(x, y, x + 9, y, light(KRAFT, 0.25)); g.rect(x + 9, y, x + 9, y + 4, dark(KRAFT, 0.25));
            g.rect(x, y + 4, x + 9, y + 4, dark(KRAFT, 0.25));
            g.rect(x + 4, y, x + 5, y + 4, c);
        },
        parts(g, w, f, c) {
            const cx = w >> 1, tx = Math.round(12 + (cx + 22 - 12) * TRI[f] / 4);
            g.rect(5, 4, w - 6, 12, GLASS);
            box(g, tx - 3, 3, tx + 3, 5);
            tubeV(g, tx - 1, 6, 7);
            g.rect(tx - 5, 8, tx + 5, 8, RIM);
            g.px(tx - 5, 9, SHADE); g.px(tx + 5, 9, SHADE);
            if (f >= 1 && f <= 4) {
                g.rect(tx - 4, 9, tx + 4, 12, KRAFT); g.rect(tx - 4, 9, tx + 4, 9, light(KRAFT, 0.25));
                g.rect(tx, 9, tx, 12, c);
            }
        },
        bg(g, w, h, c) {
            chamber(g, w, h);
            const cx = w >> 1;
            tray(g, 4, w - 5, 1);
            for (const x of [2, w - 4]) g.rect(x, 1, x + 1, h - 2, SHADE);
            tray(g, 5, cx - 14, 19);
            for (let x = 7; x < cx - 14; x += 4) g.px(x, 20, MARK);
            g.rect(8, 21, 9, h - 2, SHADE); g.rect(cx - 18, 21, cx - 17, h - 2, SHADE);
            this.kase(g, 8, 14, c);
            g.rect(cx + 2, h - 4, w - 8, h - 4, WOOD); g.rect(cx + 2, h - 4, w - 8, h - 4, light(WOOD, 0.15));
            g.rect(cx + 2, h - 2, w - 8, h - 2, dark(WOOD, 0.25));
            for (let x = cx + 2; x < w - 10; x += 9) g.rect(x, h - 3, x + 2, h - 3, WOOD);
            this.parts(g, w, 0, c);
        },
        fill(g, w, h, c) {
            const cx = w >> 1;
            for (let x = cx + 4; x + 9 <= w - 9; x += 11) { this.kase(g, x, h - 9, c); this.kase(g, x, h - 14, c); }
        },
        move(g, w, h, c, f) {
            this.parts(g, w, f, c);
            for (let x = 7 + f % 4; x < (w >> 1) - 14; x += 4) g.px(x, 20, RIM);
        },
    };

    // ---- the one fitting each machine carries on its cap
    const TOPS = {
        air_rectifier: 'condenser', pe_primary_compressor: 'motor', pe_high_pressure_compressor: 'motor',
        pe_tubular_reactor: 'relief', pe_high_pressure_separator: 'relief', pe_low_pressure_separator: 'relief',
        pe_recycle_cooler: 'fins', pe_slurry_reactor: 'motor', pe_flash_drum: 'relief', pe_cycle_cooler: 'fins',
        pe_cycle_compressor: 'motor', fluidized_bed_reactor: 'relief', polymer_degasser: 'hopper',
        pp_loop_reactor: 'motor', pp_flash_drum: 'relief', pp_recovery_compressor: 'motor',
        styrene_stirred_reactor: 'motor', styrene_suspension_reactor: 'motor', vacuum_devolatilizer: 'relief',
        emulsion_reactor: 'motor', dewatering_extruder: 'hopper', rubber_baler: 'ram', pentane_separator: 'condenser',
        ethylene_chlorinator: 'relief', oxychlorination_reactor: 'relief', edc_distillation_column: 'condenser',
        edc_cracking_furnace: 'stack', edc_quench_boiler: 'relief', vcm_rectifier: 'condenser',
        cast_film_line: 'hopper', extrusion_blow_molder: 'hopper', bead_foamer: 'relief', calender: 'motor',
        thermoformer: 'ram', internal_mixer: 'ram', open_mill: 'motor', asphalt_mixer: 'hopper',
        xlpe_crosslinker: 'stack', case_packer: 'lamp', palletizer: 'lamp',
        atmospheric_column_small: 'condenser', vacuum_column: 'condenser', gas_processing_unit: 'condenser',
        three_phase_separator: 'relief', desalter: 'relief', fired_heater: 'stack', delayed_coker: 'relief',
        carbon_black_reactor: 'stack', retort_furnace: 'stack',
    };
    const TOP_W = {condenser: 30, fins: 30, motor: 18, relief: 12, hopper: 16, ram: 10, stack: 8, lamp: 6};
    // the centre of a clear stretch of the cap, as near the middle of the body as the slots allow
    function seat(q, width) {
        const want = (q.L + q.R) / 2;
        let best = null;
        for (const [a, b] of q.free) {
            const lo = Math.max(a + 1, q.L + 6), hi = Math.min(b - 1, q.R - 6);
            if (hi - lo + 1 < width) continue;
            const x = Math.round(Math.min(Math.max(want, lo + width / 2), hi - width / 2));
            if (best === null || Math.abs(x - want) < Math.abs(best - want)) best = x;
        }
        return best;
    }
    const FITTINGS = {
        condenser(g, x, c) {
            plate(g, x - 14, 7, x + 14, 17);
            for (let k = x - 11; k <= x + 11; k += 3) g.rect(k, 9, k, 15, COOL);
            pipeV(g, x - 9, 18, 18); pipeV(g, x + 8, 18, 18);
        },
        fins(g, x, c) {
            plate(g, x - 14, 9, x + 14, 17);
            for (let k = x - 12; k <= x + 12; k += 2) g.rect(k, 11, k, 15, MARK);
            g.rect(x - 15, 7, x + 15, 8, IRON); g.rect(x - 14, 7, x + 14, 7, RIM);
            pipeV(g, x - 1, 18, 18);
        },
        motor(g, x, c) {
            plate(g, x - 8, 8, x + 8, 15);
            for (let k = x - 5; k <= x + 5; k += 3) g.rect(k, 10, k, 13, MARK);
            plate(g, x - 10, 10, x - 8, 13);
            plate(g, x - 2, 15, x + 2, 18);
            g.px(x + 6, 10, c);
        },
        relief(g, x, c) {
            pipeV(g, x - 1, 9, 18);
            plate(g, x - 3, 6, x + 3, 9);
            pipeH(g, x + 3, x + 6, 7);
            g.px(x, 5, IRON); g.rect(x - 2, 4, x + 2, 4, IRON);
        },
        hopper(g, x, c) {
            for (let y = 5; y <= 18; y++) {
                const k = y < 9 ? 7 : Math.max(2, 7 - Math.round((y - 8) * 0.6));
                g.rect(x - k, y, x + k, y, IRON);
                g.rect(x - k + 1, y, x + k - 1, y, SHELL);
                g.px(x - k + 1, y, RIM); g.px(x + k - 1, y, SHADE);
            }
            g.rect(x - 7, 5, x + 7, 5, IRON); g.rect(x - 6, 6, x + 6, 6, RIM);
        },
        ram(g, x, c) {
            plate(g, x - 4, 3, x + 4, 15);
            g.rect(x - 2, 5, x - 2, 13, RIM);
            plate(g, x - 5, 15, x + 5, 18);
            pipeH(g, x + 5, x + 8, 6);
        },
        stack(g, x, c) {
            plate(g, x - 3, 2, x + 3, 18);
            g.rect(x - 4, 1, x + 4, 2, IRON); g.rect(x - 3, 1, x + 3, 1, SHELL);
            for (const y of [7, 13]) g.rect(x - 2, y, x + 2, y, SHADE);
        },
        lamp(g, x, c) {
            plate(g, x - 2, 15, x + 2, 18);
            g.rect(x - 2, 10, x + 2, 15, IRON); g.rect(x - 1, 11, x + 1, 14, c); g.px(x - 1, 11, light(c, 0.4));
        },
    };

    // ---- the picture itself
    function drumsAt(g, x0, x1) {
        plate(g, x0, 21, x1, 56);
        g.rect(x0 + 2, 57, x0 + 4, 57, IRON);
        g.rect(x1 - 4, 57, x1 - 2, 57, IRON);
        for (let x = x0 + 3; x <= x1 - 3; x += 5) { g.px(x, 22, MARK); g.px(x, 55, MARK); }
    }
    function tankBank(g, m, q) {
        if (m.fi) {
            const x1 = 20 + 15 * (m.fi - 1) + 13;
            drumsAt(g, 17, x1);
            pipeH(g, x1 + 1, q.L - 3, 36);
            if (m.fi > 1) pipeH(g, x1 + 1, q.L - 3, 46);
        }
        if (m.fo) {
            const x0 = 152 - 15 * (m.fo - 1) - 3;
            drumsAt(g, x0, 165);
            pipeH(g, q.R + 3, x0 - 1, 40);
            if (m.fo > 1) pipeH(g, q.R + 3, x0 - 1, 30);
        }
    }
    function casing(g, q, c) {
        const L = q.L, R = q.R, wx = q.wx, ww = q.ww;
        plate(g, L + 2, 54, L + 8, 58);
        plate(g, R - 8, 54, R - 2, 58);
        plate(g, L - 2, 22, R + 2, 55, BODY);
        plate(g, L + 5, 19, R - 5, 23, dark(c, 0.35));
        g.rect(L + 6, 20, R - 6, 20, c);
        g.rect(L + 6, 22, R - 6, 22, SHADE);
        g.rect(wx - 1, 23, wx + ww, 23, MARK);
        g.rect(wx - 1, 23, wx - 1, 52, MARK);
        g.rect(wx - 1, 52, wx + ww, 52, [234, 234, 234]);
        g.rect(wx + ww, 23, wx + ww, 52, [234, 234, 234]);
        for (const x of [L, R]) for (const y of [24, 53]) g.px(x, y, RIM);
        const mid = (L + R) >> 1;
        g.rect(mid - 14, 53, mid + 14, 53, SHADE);
        g.rect(mid - 6, 53, mid + 6, 53, dark(c, 0.2));
    }
    function inside(m, q) {
        const b = new G(q.ww, q.wh);
        INNER[m.inner].bg(b, q.ww, q.wh, m.tint);
        return b;
    }
    function drawBase(m) {
        const q = geo(m), c = m.tint, g = new G(176, 60);
        const kind = TOPS[m.id], x = kind ? seat(q, TOP_W[kind]) : null;
        if (x !== null) FITTINGS[kind](g, x, c);
        tankBank(g, m, q);
        casing(g, q, c);
        g.draw(inside(m, q), q.wx, q.wy);
        return g;
    }
    function sheet(m) {
        const q = geo(m), c = m.tint, inner = INNER[m.inner];
        const s = new G(q.ww, q.wh * 9), row = new G(q.ww, q.wh);
        inner.fill(row, q.ww, q.wh, c, inside(m, q));
        s.draw(row, 0, 0);
        for (let f = 0; f < 8; f++) {
            const r = new G(q.ww, q.wh);
            inner.move(r, q.ww, q.wh, c, f);
            s.draw(r, 0, q.wh * (f + 1));
        }
        return s;
    }

    const DIR = 'gui/process/schematic/';
    function write(m) {
        save(drawBase(m), DIR + m.id + '.png');
        save(sheet(m), DIR + m.id + '_progress.png');
        return m.id;
    }
    function all() { return MACHINES.map(write); }
    function one(id) {
        const m = MACHINES.find(x => x.id === id);
        return m ? write(m) : null;
    }

    // ---- a contact sheet on the panel grey for judging the art outside the game: each machine idle,
    // then running at the given frame with the fill fully revealed
    function preview(ids, k, path, frame) {
        const list = ids || MACHINES.map(m => m.id);
        k = k || 3;
        const W = 176 * k * 2 + k * 4, H = 60 * k + 6;
        const out = new G(W, list.length * H);
        out.rect(0, 0, W - 1, out.h - 1, [140, 146, 154]);
        const blit = (src, ox, oy) => {
            for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) {
                const p = src.get(x, y);
                if (p[3]) out.rect(ox + x * k, oy + y * k, ox + x * k + k - 1, oy + y * k + k - 1, p, 255);
            }
        };
        list.forEach((id, i) => {
            const m = MACHINES.find(x => x.id === id), q = geo(m), inner = INNER[m.inner];
            const idle = drawBase(m), run = drawBase(m);
            const a = new G(q.ww, q.wh), b = new G(q.ww, q.wh);
            inner.fill(a, q.ww, q.wh, m.tint, inside(m, q));
            inner.move(b, q.ww, q.wh, m.tint, frame === undefined ? 3 : frame);
            run.draw(a, q.wx, q.wy); run.draw(b, q.wx, q.wy);
            blit(idle, 0, i * H); blit(run, 176 * k + k * 4, i * H);
            out.rect(0, i * H + H - 3, W - 1, i * H + H - 3, [96, 102, 110]);
        });
        A.fs.writeFileSync(path, Buffer.from(out.dataURL().split(',')[1], 'base64'));
        return [out.w, out.h];
    }

    window.IUCEProcessSchematics = {MACHINES, INNER, TOPS, geo, drawBase, sheet, write, all, one, preview,
        // for stage3_screens.js and console_screens.js, which paint the console and multiblock screens with the same parts
        parts: {plate, pipeH, pipeV, tray, tubeV, box, disc, ring, wheel, line, chamber, casing, tankBank, seat,
            FITTINGS, TOP_W, IRON, RIM, SHELL, SHADE, PIPE, MARK, BODY, GLASS, DEEP, WALL, FEED, PRODUCT, HEAT,
            WATER, GAS, STEAM, WARM, COLD, COPPER, COOL, PELLET, WHITE, KRAFT, BRICK}};
})();
