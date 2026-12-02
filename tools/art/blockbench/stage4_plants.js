// Stage 4 formed large-machine models (docs/STAGE4_ART_PLAN.md section 8), built with the plants.js helpers
// in the same steel chemical-plant style. Load core.js, plants.js and this file, then
//   IUCEPlants.build('polyester_complex')    // or biaxial_orientation_line, recycling_center, fission_power_plant_17/25/33
// and run tools/clean_plant_geometry.py <name> and tools/export_plant_model.py <name>.
// Every machine runs towards +z from the controller block at 0..16 and is centred on it across x.
(function () {
    const A = window.IUCEArt, P = window.IUCEPlants;
    const {TEXTURES, BUILD} = P;
    const {C, steel, weldH, weldV, rivet, grime, fbm, shape, within, box, fillet, tube, annulus, band, hbeam,
        rail, ladder, cellX, ports, skid, hopper, vessel, drum} = P.helpers;
    const {mix, light, dark} = A;
    const scene = P.helpers.scene;

    // Every swept pipe records its two ends and the shapes it made, so check() can list ends that touch
    // nothing (a pipe stopping in mid-air) and big pieces that cut into each other.
    const joints = [];
    const OPEN = new Set(['oven_exhaust', 'purge_vent', 'handrail_post', 'stair_stringer', 'stair_rail', 'strut', 'tower_leg',
        'cooling_fan_blade', 'strand']);
    function sweep(name, points, radius, tex, opt) {
        const i0 = scene.length, r = typeof radius === 'function' ? Math.max(radius(0), 1) : radius;
        const out = P.helpers.sweep(name, points, radius, tex, opt);
        if (!OPEN.has(name) && !(opt && opt.open)) joints.push({name, a: points[0], b: points[points.length - 1], r, own: [i0, scene.length]});
        return out;
    }
    const strut = (name, a, b, r) => P.helpers.sweep(name, [a, b], r || 1.6, 'frame', {seg: 4});
    function bounds(sh) {
        const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
        for (const k in sh.verts) { const p = sh.verts[k].p; for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], p[i]); hi[i] = Math.max(hi[i], p[i]); } }
        return [lo, hi];
    }
    // big: shape names whose boxes must not overlap each other by more than a few pixels
    function check(name, big) {
        scene.length = 0; joints.length = 0;
        BUILD[name]();
        const boxes = scene.map(s => s.faces.length ? bounds(s) : null);
        // one bounding box per face, so a pipe end near one beam of the big shared frame shape is not taken as joined
        const faceBoxes = [];
        scene.forEach((sh, i) => {
            const byId = {};
            for (const k in sh.verts) byId[sh.verts[k].id] = sh.verts[k].p;
            for (const f of sh.faces) {
                const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
                for (const id of f.ids) { const p = byId[id]; for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], p[k]); hi[k] = Math.max(hi[k], p[k]); } }
                faceBoxes.push([lo, hi, i]);
            }
        });
        const gap = (p, b) => Math.hypot(...[0, 1, 2].map(i => Math.max(b[0][i] - p[i], 0, p[i] - b[1][i])));
        const loose = [];
        for (const j of joints) for (const [end, p] of [['start', j.a], ['end', j.b]]) {
            let best = 1e9, who = '';
            for (const fb of faceBoxes) {
                if (fb[2] >= j.own[0] && fb[2] < j.own[1]) continue;
                const g = gap(p, fb); if (g < best) { best = g; who = scene[fb[2]].name; }
            }
            scene.forEach((sh, i) => { if (sh.smooth && boxes[i] && !(i >= j.own[0] && i < j.own[1]) && gap(p, boxes[i]) === 0) best = 0; });
            if (best > j.r + 1) loose.push(j.name + ' ' + end + ' [' + p.map(v => Math.round(v)).join(',') + '] gap ' + best.toFixed(1) + ' to ' + who);
        }
        // big pieces: each shape on its own, pairs of different names only
        const clash = [], seen = new Set();
        const list = scene.map((sh, i) => [sh, boxes[i]]).filter(([sh, bx]) => bx && (big || []).includes(sh.name));
        for (let a = 0; a < list.length; a++) for (let b = a + 1; b < list.length; b++) {
            const [sa, A2] = list[a], [sb, B2] = list[b];
            if (sa.name === sb.name) continue;
            const o = [0, 1, 2].map(k => Math.min(A2[1][k], B2[1][k]) - Math.max(A2[0][k], B2[0][k]));
            const key = sa.name + ' x ' + sb.name;
            if (o.every(v => v > 3) && !seen.has(key)) { seen.add(key); clash.push(key + ' overlap ' + o.map(v => Math.round(v)).join('x')); }
        }
        scene.length = 0;
        return {loose, clash};
    }

    // ---- extra materials
    TEXTURES.cherenkov = [32, 32, t => {
        const n = fbm(32, 32, 71, [[8, 8], [4, 4], [2, 2]]);
        t.each((x, y) => { const v = n(x, y); t.px(x, y, v > 0.62 ? [200, 236, 255] : v > 0.48 ? [110, 180, 255] : v > 0.36 ? [60, 120, 240] : [34, 70, 180]); });
    }];
    TEXTURES.scan = [16, 16, t => {
        t.rect(0, 0, 15, 15, [30, 120, 70]);
        for (let x = 0; x < 16; x++) { t.px(x, 7, [190, 255, 210]); t.px(x, 8, [120, 240, 160]); t.px(x, 6, [70, 200, 120]); t.px(x, 9, [70, 200, 120]); }
    }];
    TEXTURES.concrete = [64, 64, t => {
        const n = fbm(64, 64, 72, [[16, 16], [8, 8], [2, 2]]);
        t.each((x, y) => t.px(x, y, mix([150, 148, 140], [196, 194, 186], n(x, y))));
        for (let y = 0; y < 64; y += 16) for (let x = 0; x < 64; x++) t.px(x, y, [134, 132, 124]);
        for (let x = 0; x < 64; x += 32) for (let y = 0; y < 64; y++) t.tint(x, y, [0, 0, 0], 0.12);
        grime(t, 73, [90, 88, 80], 0.25, true);
    }];
    TEXTURES.dome = [64, 64, t => {
        steel(t, 74, [176, 180, 182], [212, 214, 214], true);
        weldH(t, 0, 0, 63);
        for (const x of [0, 32]) weldV(t, x, 0, 63);
        grime(t, 75, [100, 96, 90], 0.15, true);
    }];
    TEXTURES.belt = [16, 16, t => {
        t.each((x, y) => t.px(x, y, y % 4 === 0 ? [62, 64, 70] : [38, 40, 44]));
    }];
    TEXTURES.hazard = [16, 16, t => { t.each((x, y) => t.px(x, y, ((x + y) >> 2) % 2 ? [222, 176, 40] : [36, 36, 40])); }];

    const beacon = (cx, y, cz) => {
        box(shape('glow_beacon', false), [cx - 2, y, cz - 2], [cx + 2, y + 5, cz + 2], 'glow');
        box(shape('beacon_cap', false), [cx - 2.5, y + 5, cz - 2.5], [cx + 2.5, y + 6, cz + 2.5], 'cast');
    };
    const front = (w, row, d, side) => {
        for (let i = 0; i < w; i++) if (row[i] === '.') skid(w, i, i + 1, d, d + 1);
        ports(w, side || 'north', d, {0: row});
    };
    function rails(x0, x1, z0, z1, y) {
        const s = shape('handrail', false);
        box(s, [x0, y + 12, z0], [x1, y + 13, z0 + 1], 'frame');
        box(s, [x0, y + 12, z1 - 1], [x1, y + 13, z1], 'frame');
        box(s, [x0, y + 12, z0], [x0 + 1, y + 13, z1], 'frame');
        box(s, [x1 - 1, y + 12, z0], [x1, y + 13, z1], 'frame');
        for (let xx = x0; xx < x1; xx += 16) for (const zz of [z0, z1 - 1]) box(s, [xx, y + 2, zz], [xx + 1, y + 12, zz + 1], 'frame');
        for (let zz = z0 + 16; zz < z1 - 1; zz += 16) for (const xx of [x0, x1 - 1]) box(s, [xx, y + 2, zz], [xx + 1, y + 12, zz + 1], 'frame');
    }
    function ringWalk(cx, cz, r, y, R) {
        band('grating_walk', cx, cz, r + 0.4, R, y, y + 2, 'grating', 24);
        band('handrail', cx, cz, R - 1.5, R - 0.5, y + 12, y + 13, 'frame', 16);
        for (let n = 0; n < 8; n++) {
            const a = n * Math.PI / 4, ex = cx + (R - 1) * Math.cos(a), ez = cz + (R - 1) * Math.sin(a);
            sweep('handrail_post', [[ex, y + 2, ez], [ex, y + 12, ez]], 0.55, 'frame', {seg: 4, cap: false});
        }
    }
    // a stair flight along +z from (x, y0, z0) rising to y1, 12 px wide
    function stair(x, y0, z0, y1) {
        const s = shape('stair', false), n = Math.round((y1 - y0) / 6);
        for (let k = 0; k < n; k++) box(s, [x, y0 + k * 6 + 5, z0 + k * 6], [x + 12, y0 + k * 6 + 6, z0 + k * 6 + 6], 'grating');
        for (const xx of [x - 1, x + 12]) strut('stair_stringer', [xx + 0.5, y0, z0], [xx + 0.5, y1, z0 + n * 6], 0.8);
        for (const xx of [x - 1, x + 12]) strut('stair_rail', [xx + 0.5, y0 + 12, z0], [xx + 0.5, y1 + 12, z0 + n * 6], 0.5);
    }
    // a spinning coupling: flange, hub and four bolt heads, so the turning shows
    function coupling(name, cx, y, cz, r) {
        within(name, [cx, y, cz], () => {
            tube(name + '_flange', cx, cz, r, y, y + 3, 'cast', {seg: 16, noTile: true, cap: 'cast'});
            for (let k = 0; k < 4; k++) {
                const a = k * Math.PI / 2, bx = cx + Math.cos(a) * (r - 2), bz = cz + Math.sin(a) * (r - 2);
                box(shape(name + '_bolt', false), [bx - 1, y + 3, bz - 1], [bx + 1, y + 4.5, bz + 1], 'pipe');
            }
            box(shape(name + '_key', false), [cx - r, y + 3, cz - 0.6], [cx + r, y + 3.6, cz + 0.6], 'orange');
        });
    }

    // ---- Polyester complex, 13 x 25 x 33: paste mixer, three esterifiers in a row with their agitators, the
    // horizontal finisher on the far side, the vacuum header over both and the glycol column, strand pelletiser
    // and chip silo at the back, all on a platform with a stair.
    BUILD.polyester_complex = function () {
        const w = 13, X = i => cellX(w, i), x = i => X(i) + 8, z = d => d * 16 + 8;
        const fr = shape('frame', false);
        front(w, '.LQ.SI@OM.QR.', 0);
        skid(w, 0, w, 1, 32);
        front(w, '..O.......L..', 32, 'south');

        // paste mixer (x1..4, d2..5)
        const mx = x(2) + 8, mz = z(3) + 8;
        vessel('paste_mixer', mx, mz, 18, 16, 70, 'vessel', 8, true);
        box(shape('paste_mixer_motor', false), [mx - 6, 78, mz - 6], [mx + 6, 92, mz + 6], {all: 'blue', up: 'cabinet'});
        coupling('agitator_mix', mx, 92, mz, 5);
        hopper('paste_feed', mx + 22, mz, [8, 8], [3, 3], 70, 88, 'vessel');
        sweep('paste_feed', [[mx + 22, 70, mz], [mx + 22, 44, mz], [mx + 18, 44, mz]], 2, 'pipe', {seg: 8});

        // esterifiers (x2..5, d7..21)
        const ex = x(3) + 8, ests = [z(8) + 8, z(13) + 8, z(18) + 8];
        ests.forEach((ez, k) => {
            vessel('esterifier', ex, ez, 28, 16, 220, 'vessel', 14, true);
            for (const y of [60, 110, 160, 200]) band('esterifier_band', ex, ez, 27.8, 29.2, y, y + 2, 'blue', 24);
            tube('esterifier_jacket', ex, ez, 28.6, 30, 56, 'orange', {seg: 24, cap: false});
            box(shape('agitator_motor', false), [ex - 7, 234, ez - 7], [ex + 7, 252, ez + 7], {all: 'blue', up: 'cabinet'});
            coupling('agitator_' + (k + 1), ex, 252, ez, 6);
            beacon(ex + 14, 230, ez);
            sweep('vapour_line', fillet([[ex - 10, 228, ez], [ex - 10, 300, ez], [x(9) + 8, 300, ez]], 6, 4), 3, 'insul', {seg: 10});
            if (k < 2) sweep('transfer_line', fillet([[ex + 26, 40, ez], [ex + 34, 40, ez], [ex + 34, 40, ests[k + 1]], [ex + 26, 40, ests[k + 1]]], 4, 3), 2.4, 'orange', {seg: 8});
        });
        for (const y of [128, 228]) {
            box(shape('grating', false), [X(1), y - 2, z(6)], [X(7), y, z(21)], {all: 'frame', up: 'grating', down: 'grating'}, []);
            rails(X(1), X(7), z(6), z(21), y - 2);
        }
        for (const cx of [X(1) + 3, X(7) - 3]) for (const cz of [z(6) + 3, z(13) + 8, z(21) - 3]) hbeam(fr, [cx, 16, cz], [cx, 228, cz], 6);
        stair(X(7) + 2, 16, z(1), 128);
        stair(X(7) + 2, 128, z(9), 228);

        // finisher (x8..11, d5..21): horizontal disc-ring reactor with drive and vapour dome
        const fx = x(9) + 8, fy = 64;
        drum('finisher', [fx, fy, z(5)], [fx, fy, z(20)], 30, 'insul');
        for (let zz = z(6); zz < z(20); zz += 32) drum('finisher_band', [fx, fy, zz], [fx, fy, zz + 3], 31.4, 'blue');
        for (const cz of [z(6), z(13), z(19)]) box(shape('finisher_saddle', false), [fx - 26, 16, cz - 4], [fx + 26, 38, cz + 4], 'cast', ['down']);
        drum('finisher_drive', [fx, fy, z(20)], [fx, fy, z(21) + 6], 14, 'cast');
        box(shape('finisher_motor', false), [fx - 12, 40, z(21) + 6], [fx + 12, 88, z(22) + 12], {all: 'blue', up: 'cabinet'});
        within('finisher_shaft', [fx, fy, z(21) + 4], () => {
            drum('finisher_shaft_hub', [fx, fy, z(21)], [fx, fy, z(21) + 6], 8, 'pipe');
            for (let k = 0; k < 4; k++) {
                const a = k * Math.PI / 2;
                box(shape('finisher_shaft_bolt', false), [fx + Math.cos(a) * 6 - 1, fy + Math.sin(a) * 6 - 1, z(21) + 6], [fx + Math.cos(a) * 6 + 1, fy + Math.sin(a) * 6 + 1, z(21) + 7.5], 'orange');
            }
        });
        tube('finisher_dome', fx, z(12) + 8, 10, 92, 120, 'insul', {seg: 16, cap: 'pipe'});
        sweep('vacuum_header', [[fx, 120, z(12) + 8], [fx, 300, z(12) + 8]], 4, 'pipe', {seg: 10, cap: false});
        for (const cz of [z(6), z(12), z(18), z(23)]) hbeam(fr, [fx - 20, 16, cz], [fx - 20, 304, cz], 6);
        for (const cz of [z(6), z(12), z(18), z(23)]) hbeam(fr, [fx - 20, 292, cz], [fx + 10, 292, cz], 5);
        // vacuum ejector set (x10..12, d22..25)
        for (let k = 0; k < 3; k++) {
            const jz = z(24) - k * 14;
            drum('ejector', [x(11), 200 - k * 40, jz], [x(12) + 6, 200 - k * 40, jz], 5, 'pipe');
            sweep('ejector_leg', [[x(11) + 4, 200 - k * 40, jz], [x(11) + 4, 30, jz]], 1.6, 'pipe', {seg: 6});
        }
        drum('hotwell', [x(11) - 6, 30, z(22)], [x(11) - 6, 30, z(25)], 12, 'vessel');
        sweep('header_drop', fillet([[fx, 300, z(24)], [x(11) + 12, 300, z(24)], [x(11) + 12, 200, z(24)]], 6, 4), 4, 'pipe', {seg: 10});

        // glycol recovery column (x9..10, d2..3) in front of the finisher, the tallest thing on the skid; the
        // vacuum header starts in it
        const gx = x(10) + 8, gz = z(2) + 8;
        vessel('glycol_column', gx, gz, 14, 16, 360, 'insul', 8, true);
        for (let y = 50; y < 350; y += 40) band('glycol_tray', gx, gz, 13.8, 15.2, y, y + 1.5, 'water', 16);
        ringWalk(gx, gz, 14, 300, 22);
        ladder(gx - 8, gz - 24, 16, 300);
        beacon(gx + 10, 368, gz);
        drum('glycol_condenser', [gx, 382, gz - 16], [gx, 382, gz + 16], 7, 'water');
        for (const cz of [gz - 10, gz + 10]) box(shape('glycol_condenser', false), [gx - 2, 366, cz - 2], [gx + 2, 377, cz + 2], 'frame');
        sweep('vacuum_header', fillet([[gx, 300, gz], [fx, 300, gz], [fx, 300, z(24)]], 8, 4), 5, 'pipe', {seg: 12});

        // pipe rack along the middle (x6..7)
        // each line drops into the deck at both ends instead of stopping in the air
        for (const [i, y, m, a, b] of [[6, 140, 'gas', 24, 480], [6.5, 140, 'water', 24, 480], [7, 140, 'pipe', 24, 480], [6.25, 112, 'orange', 36, 468]]) {
            const px = X(6) + (i - 6) * 16 + 8;
            sweep('pipe_rack', fillet([[px, 12, a], [px, y, a], [px, y, b], [px, 12, b]], 6, 4), 3, m, {seg: 8, cap: false});
        }
        for (let d = 1; d < 30; d += 5) {
            hbeam(fr, [X(6) + 2, 16, z(d)], [X(6) + 2, 146, z(d)], 5);
            hbeam(fr, [X(8) - 2, 16, z(d)], [X(8) - 2, 146, z(d)], 5);
            hbeam(fr, [X(6) + 4, 134, z(d)], [X(8) - 4, 134, z(d)], 4);
        }

        // strand pelletiser and chip silo (d23..31)
        box(shape('strand_die', false), [X(2), 16, z(24) - 10], [X(5), 60, z(24) + 10], {all: 'cast', up: 'cabinet'}, ['down']);
        box(shape('strand_bath', false), [X(2) + 4, 16, z(25)], [X(5) - 4, 34, z(28)], {all: 'vessel', up: 'water'}, ['down']);
        for (let k = 0; k < 6; k++) sweep('strand', [[X(2) + 12 + k * 6, 46, z(24) + 10], [X(2) + 12 + k * 6, 35, z(25) + 4], [X(2) + 12 + k * 6, 35, z(28)]], 0.6, 'orange', {seg: 4});
        box(shape('pelletiser', false), [X(2), 16, z(28)], [X(5), 54, z(30)], {all: 'blue', up: 'cabinet', east: 'panel'}, ['down'], {east: true});
        sweep('chip_line', fillet([[x(3) + 8, 52, z(29)], [x(3) + 8, 200, z(29)], [x(9), 200, z(29)], [x(9), 200, z(28)], [x(9), 176, z(28)]], 6, 4), 2.4, 'pipe', {seg: 8});
        sweep('chip_silo', [[x(9), 40, z(28)], [x(9), 70, z(28)]], d => 5 + 20 * d / 30, 'vessel', {seg: 24, noTile: true, cap: 'vessel', capEnds: ['start']});
        vessel('chip_silo', x(9), z(28), 25, 70, 170, 'vessel', 10, true);
        box(shape('rotary_valve', false), [x(9) - 6, 26, z(28) - 6], [x(9) + 6, 40, z(28) + 6], 'cast');
        sweep('rotary_valve', [[x(9), 16, z(28)], [x(9), 26, z(28)]], 3, 'pipe', {seg: 8, cap: false});
        for (let n = 0; n < 4; n++) {
            const a = Math.PI / 4 + n * Math.PI / 2;
            hbeam(fr, [x(9) + 22 * Math.cos(a), 16, z(28) + 22 * Math.sin(a)], [x(9) + 22 * Math.cos(a), 74, z(28) + 22 * Math.sin(a)], 5);
        }
        beacon(x(9), 186, z(28));
        box(shape('control_house', false), [X(10) + 6, 16, z(30)], [X(13) - 2, 60, z(31) + 6], {all: 'cabinet', west: 'panel', up: 'cabinet_top'}, ['down'], {west: true});
    };

    // ---- Biaxial orientation line, 13 x 9 x 65 -> 129: the head (extruder, chill roll, machine-direction
    // rolls, oven inlet), the tenter oven bay and stand repeated down the length, and the tail (oven outlet,
    // gauge, trim and winder). The film runs through the whole line at y 48.
    const FILM_Y = 48;
    const film = (z0, z1, x0, x1) => box(shape('film', false), [x0, FILM_Y, z0], [x1, FILM_Y + 0.4, z1], 'film', ['north', 'south']);
    function oven(z0, stand) {
        const L = cellX(13, 1), R = cellX(13, 12);
        box(shape('oven', false), [L, 16, z0], [R, 26, z0 + 16], 'cast', ['down', 'north', 'south']);
        box(shape('oven', false), [L, 70, z0], [R, 96, z0 + 16], {all: 'orange', up: 'cabinet_top'}, ['north', 'south']);
        for (const [x0, x1] of [[L, L + 6], [R - 6, R]]) box(shape('oven', false), [x0, 26, z0], [x1, 70, z0 + 16], 'orange', ['north', 'south']);
        for (const xx of [L + 6, R - 6]) box(shape('glow_heater', false), [xx - (xx > 8 ? 1 : 0), 34, z0 + 3], [xx + (xx > 8 ? 0 : 1), 62, z0 + 13], 'glow');
        for (const [xx, k] of [[L + 10, 1], [R - 14, -1]]) {
            box(shape('tenter_rail', false), [xx, FILM_Y - 2, z0], [xx + 4, FILM_Y + 2, z0 + 16], 'hazard', ['north', 'south']);
            for (let zz = z0 + 1; zz < z0 + 16; zz += 5) box(shape('tenter_clip', false), [xx + (k > 0 ? 4 : -2), FILM_Y - 1, zz], [xx + (k > 0 ? 6 : 0), FILM_Y + 1.4, zz + 2.5], 'pipe');
        }
        film(z0, z0 + 16, L + 14, R - 14);
        if (stand) {
            for (const xx of [L - 6, R + 2]) {
                box(shape('oven_post', false), [xx, 0, z0 + 5], [xx + 4, 112, z0 + 11], 'frame', ['down']);
            }
            hbeam(shape('frame', false), [L - 6, 110, z0 + 8], [R + 6, 110, z0 + 8], 6);
            sweep('oven_exhaust', fillet([[8, 96, z0 + 8], [8, 128, z0 + 8], [R - 10, 128, z0 + 8], [R - 10, 140, z0 + 8]], 4, 4), 4, 'insul', {seg: 10});
            box(shape('burner', false), [R + 6, 16, z0 + 2], [R + 16, 44, z0 + 14], {all: 'blue', up: 'cabinet'}, ['down']);
            beacon(R + 12, 44, z0 + 8);
        }
    }
    BUILD.biaxial_orientation_line = function () {
        const w = 13, X = i => cellX(w, i);
        const fr = shape('frame', false);
        // head d0..15
        front(w, '..LQSI@OM.R..', 0);
        skid(w, 0, w, 1, 16);
        box(shape('drive_motor', false), [-6, 16, 18], [22, 44, 40], {all: 'blue', up: 'cabinet'}, ['down']);
        box(shape('drive_gearbox', false), [-8, 16, 40], [24, 50, 50], 'cast', ['down']);
        sweep('barrel', [[8, 36, 50], [8, 36, 96]], 4, 'pipe', {seg: 12});
        for (let zz = 54; zz < 92; zz += 7) sweep('barrel_heater', [[8, 36, zz], [8, 36, zz + 5]], 5.6, 'ceramic', {seg: 12, noTile: true});
        hopper('hopper_cone', 8, 60, [8, 8], [3, 3], 42, 52, 'vessel');
        tube('hopper_dryer', 8, 60, 8, 52, 84, 'vessel', {seg: 16, cap: 'pipe'});
        box(shape('flat_die', false), [X(2), 26, 96], [X(11), 46, 108], 'cast');
        // chill roll and water bath
        within('chill_roll', [8, 30, 124], () => {
            drum('chill_roll', [X(2), 30, 124], [X(11), 30, 124], 18, 'roll');
            for (let k = 0; k < 4; k++) box(shape('chill_roll_mark', false), [X(11), 30 + Math.sin(k * Math.PI / 2) * 12 - 1.5, 124 + Math.cos(k * Math.PI / 2) * 12 - 1.5], [X(11) + 1, 30 + Math.sin(k * Math.PI / 2) * 12 + 1.5, 124 + Math.cos(k * Math.PI / 2) * 12 + 1.5], 'orange');
        });
        box(shape('water_bath', false), [X(2) - 4, 16, 108], [X(11) + 4, 26, 144], {all: 'vessel', up: 'water'}, ['down']);
        for (const xx of [X(2) - 10, X(11) + 4]) box(shape('roll_stand', false), [xx, 16, 112], [xx + 6, 54, 136], 'cast', ['down']);
        // machine-direction stretcher: six rolls, alternately high and low, in a housing
        for (const xx of [X(2) - 10, X(11) + 4]) box(shape('mdo_frame', false), [xx, 16, 150], [xx + 6, 80, 210], {all: 'blue', up: 'cabinet'}, ['down']);
        for (let k = 0; k < 6; k++) {
            const rz = 156 + k * 10, ry = k % 2 ? 60 : 40;
            within('mdo_' + (k + 1), [8, ry, rz], () => {
                drum('mdo_' + (k + 1) + '_roll', [X(2) - 4, ry, rz], [X(11) + 4, ry, rz], 4.4, 'roll');
                box(shape('mdo_' + (k + 1) + '_mark', false), [X(11) + 4, ry + 2, rz - 1], [X(11) + 5, ry + 4, rz + 1], 'orange');
            });
        }
        film(106, 150, X(2), X(11));
        film(210, 256, X(2), X(11));
        box(shape('mdo_hood', false), [X(2) - 10, 80, 148], [X(11) + 10, 86, 212], 'cabinet');
        box(shape('cabinet', false), [X(0) + 2, 16, 150], [X(1), 64, 200], {all: 'cabinet', east: 'panel', up: 'cabinet_top'}, ['down'], {east: true});
        // oven inlet: the rails spread from the MD width to the oven width over d14..15
        const L = cellX(13, 1), R = cellX(13, 12);
        box(shape('oven', false), [L, 70, 224], [R, 96, 256], {all: 'orange', up: 'cabinet_top'});
        box(shape('oven', false), [L, 16, 224], [R, 26, 256], 'cast', ['down']);
        for (const [x0, x1] of [[L, L + 6], [R - 6, R]]) box(shape('oven', false), [x0, 26, 224], [x1, 70, 256], 'orange', ['south']);
        // bays and stands from d16
        within('bay', null, () => { skid(w, 0, w, 16, 17); oven(256, false); });
        within('stand', null, () => { skid(w, 0, w, 16, 17); oven(256, true); });
        // tail d49..64
        within('tail', null, () => {
            skid(w, 0, w, 49, 64);
            front(w, '.....O.......', 64, 'south');
            const z0 = 49 * 16;
            box(shape('oven', false), [L, 70, z0], [R, 96, z0 + 24], {all: 'orange', up: 'cabinet_top'});
            box(shape('oven', false), [L, 16, z0], [R, 26, z0 + 24], 'cast', ['down']);
            for (const [x0, x1] of [[L, L + 6], [R - 6, R]]) box(shape('oven', false), [x0, 26, z0], [x1, 70, z0 + 24], 'orange', ['north']);
            film(z0, z0 + 24, L + 14, R - 14);
            film(z0 + 24, z0 + 150, X(1) + 4, X(12) - 4);
            // cooling rolls
            for (let k = 0; k < 3; k++) drum('cooling_roll', [X(1), FILM_Y - 5, z0 + 34 + k * 12], [X(12), FILM_Y - 5, z0 + 34 + k * 12], 4.6, 'water');
            for (const xx of [X(1) - 6, X(12)]) box(shape('roll_stand', false), [xx, 16, z0 + 28], [xx + 6, 56, z0 + 66], 'cast', ['down']);
            // thickness gauge gantry with its scanning head
            for (const xx of [X(0) + 2, X(12) + 8]) box(shape('gauge_post', false), [xx, 16, z0 + 76], [xx + 6, 92, z0 + 84], 'frame', ['down']);
            hbeam(fr, [X(0) + 2, 90, z0 + 80], [X(12) + 14, 90, z0 + 80], 8);
            box(shape('gauge_head', false), [X(5), 64, z0 + 74], [X(8), 86, z0 + 86], {all: 'blue', up: 'cabinet'});
            box(shape('glow_scan', false), [X(1) + 4, FILM_Y + 6, z0 + 79], [X(12) - 4, FILM_Y + 7, z0 + 81], 'scan');
            // edge trim knives and trim duct
            for (const xx of [X(1) + 4, X(12) - 8]) {
                box(shape('trim_knife', false), [xx, FILM_Y + 1, z0 + 100], [xx + 4, FILM_Y + 18, z0 + 106], 'pipe');
                sweep('trim_duct', fillet([[xx + 2, FILM_Y + 18, z0 + 103], [xx + 2, 110, z0 + 103], [8, 110, z0 + 103]], 4, 3), 2.4, 'insul', {seg: 8});
            }
            // winder: turret with the film reel
            for (const xx of [X(1) - 10, X(12) + 4]) box(shape('winder_arm', false), [xx, 16, z0 + 140], [xx + 6, 90, z0 + 190], {all: 'blue', up: 'cabinet'}, ['down']);
            within('winder', [8, 54, z0 + 166], () => {
                drum('winder_reel', [X(1) - 4, 54, z0 + 166], [X(12) + 4, 54, z0 + 166], 20, 'film');
                drum('winder_core', [X(1) - 6, 54, z0 + 166], [X(12) + 6, 54, z0 + 166], 4, 'pipe');
                box(shape('winder_mark', false), [X(12) + 6, 56, z0 + 164], [X(12) + 7, 70, z0 + 168], 'orange');
            });
            box(shape('cabinet', false), [X(0) + 2, 16, z0 + 196], [X(3), 64, z0 + 236], {all: 'cabinet', east: 'panel', up: 'cabinet_top'}, ['down'], {east: true});
            beacon(X(12) + 7, 90, z0 + 186);
        });
    };

    // ---- Recycling center, 17 x 13 x 33: bag opener, the incline belt up to the sorting deck with the
    // optical scanner and air-jet bar, the shredder, float-sink and friction washers, the dryer and the
    // pelletising extruder, with the mixed-plastic outlet on the side.
    BUILD.recycling_center = function () {
        const w = 17, X = i => cellX(w, i), x = i => X(i) + 8, z = d => d * 16 + 8;
        const fr = shape('frame', false);
        front(w, '...LQ.SI@OM.R....', 0);
        skid(w, 0, w, 1, 32);
        front(w, '...O.........O...', 32, 'south');

        // bag opener (x5..11, d2..6)
        hopper('bag_hopper', 8, z(4), [36, 26], [20, 14], 60, 96, 'hazard');
        box(shape('bag_opener', false), [-20, 16, z(2)], [36, 60, z(6)], {all: 'cast', up: 'cabinet'}, ['down']);
        box(shape('bag_opener_motor', false), [36, 24, z(3)], [56, 48, z(5)], {all: 'blue', up: 'cabinet'}, ['down']);
        // incline belt (d6..10) up to the sorting deck at y 96
        const deckY = 96, bL = -14, bR = 30;
        const inc = shape('incline_belt', false);
        for (let k = 0; k < 8; k++) {
            const z0 = z(6) + k * 8, y0 = 30 + k * 8;
            box(inc, [bL, y0, z0], [bR, y0 + 4, z0 + 8], {all: 'frame', up: 'belt'});
        }
        for (const zz of [z(7), z(9)]) for (const xx of [bL - 2, bR]) hbeam(fr, [xx + 1, 16, zz], [xx + 1, 30 + (zz - z(6)), zz], 3);
        // sorting deck (x2..14, d10..19)
        box(shape('grating', false), [X(2), deckY - 2, z(10)], [X(15), deckY, z(19)], {all: 'frame', up: 'grating', down: 'grating'});
        rails(X(2), X(15), z(10), z(19), deckY - 2);
        for (const cx of [X(2) + 3, X(15) - 3]) for (const cz of [z(10) + 3, z(14) + 8, z(19) - 3]) hbeam(fr, [cx, 16, cz], [cx, deckY - 2, cz], 6);
        box(shape('sorting_belt', false), [bL, deckY, z(10)], [bR, deckY + 8, z(18)], {all: 'frame', up: 'belt'});
        for (const [name, cz] of [['belt_tail', z(10)], ['belt_head', z(18)]]) {
            within(name, [8, deckY + 4, cz], () => {
                drum(name + '_drum', [bL - 3, deckY + 4, cz], [bR + 3, deckY + 4, cz], 5, 'roll');
                box(shape(name + '_mark', false), [bR + 3, deckY + 6, cz - 1], [bR + 4, deckY + 9, cz + 1], 'orange');
            });
        }
        // scanner gantry with its light bar and the air-jet bar after it
        for (const xx of [bL - 10, bR + 4]) box(shape('scanner_post', false), [xx, deckY, z(12)], [xx + 6, deckY + 40, z(12) + 8], 'frame');
        box(shape('scanner_head', false), [bL - 10, deckY + 30, z(12) - 2], [bR + 10, deckY + 44, z(12) + 10], {all: 'blue', up: 'cabinet', north: 'panel'}, [], {north: true});
        box(shape('glow_scan', false), [bL, deckY + 29, z(12) + 3], [bR, deckY + 30, z(12) + 5], 'scan');
        sweep('air_jet_bar', [[bL - 4, deckY + 12, z(15)], [bR + 4, deckY + 12, z(15)]], 2, 'pipe', {seg: 8});
        for (const xx of [bL - 8, bR + 4]) box(shape('air_jet_post', false), [xx, deckY, z(15) - 2], [xx + 4, deckY + 15, z(15) + 2], 'frame');
        for (let xx = bL; xx < bR; xx += 6) box(shape('air_jet', false), [xx, deckY + 9, z(15) - 1], [xx + 2, deckY + 11, z(15) + 1], 'copper');
        // reject chute down the east side to the mixed-plastic outlet
        sweep('reject_chute', fillet([[bR - 2, deckY + 4, z(16)], [x(13), deckY + 4, z(16)], [x(13), 30, z(16)], [x(13), 30, z(31) - 4], [x(13), 10, 520]], 6, 4), 6, 'hazard', {seg: 10});
        // operator cabin on the deck
        box(shape('sort_cabin', false), [X(11), deckY, z(10)], [X(15) - 2, deckY + 44, z(14)], {all: 'cabinet', west: 'panel', up: 'cabinet_top'}, [], {west: true});
        beacon(X(13), deckY + 44, z(12));
        // shredder (d19..22) below the head drum
        hopper('shredder_hopper', 8, z(20), [22, 20], [14, 12], 70, 92, 'vessel');
        box(shape('shredder', false), [-16, 16, z(19)], [32, 70, z(22)], {all: 'cast', up: 'cabinet'}, ['down']);
        box(shape('shredder_motor', false), [-36, 24, z(19) + 6], [-16, 52, z(21)], {all: 'blue', up: 'cabinet'}, ['down']);
        // float-sink tank (x1..8, d22..27) and friction washers
        box(shape('float_tank', false), [X(1), 16, z(22)], [X(8), 54, z(27)], {all: 'vessel', up: 'water'}, ['down']);
        for (let k = 0; k < 4; k++) within('paddle_' + (k + 1), [X(1) + 14 + k * 20, 56, z(24) + 8], () => {
            drum('paddle_' + (k + 1) + '_hub', [X(1) + 14 + k * 20, 56, z(22) + 4], [X(1) + 14 + k * 20, 56, z(27) - 4], 2.4, 'pipe');
            for (let n = 0; n < 4; n++) {
                const a = n * Math.PI / 2;
                box(shape('paddle_' + (k + 1) + '_blade', false), [X(1) + 14 + k * 20 + Math.cos(a) * 3 - 1, 56 + Math.sin(a) * 3 - 1, z(22) + 6],
                    [X(1) + 14 + k * 20 + Math.cos(a) * 8 + 1, 56 + Math.sin(a) * 8 + 1, z(27) - 6], 'orange');
            }
        });
        for (let k = 0; k < 2; k++) {
            const wx = x(10) + k * 32;
            sweep('friction_washer', [[wx, 24, z(22)], [wx, 90, z(27)]], 7, 'vessel', {seg: 14, cap: 'pipe'});
            box(shape('washer_motor', false), [wx - 7, 90, z(27)], [wx + 7, 104, z(27) + 12], {all: 'blue', up: 'cabinet'});
            box(shape('washer_stand', false), [wx - 6, 16, z(26)], [wx + 6, 80, z(27)], 'frame', ['down']);
        }
        // centrifugal dryer (x13..15, d27..29)
        tube('dryer', x(15), z(28), 12, 16, 100, 'vessel', {seg: 18, cap: 'pipe'});
        band('dryer', x(15), z(28), 11.8, 13, 60, 63, 'orange', 18);
        box(shape('dryer_motor', false), [x(15) - 7, 100, z(28) - 7], [x(15) + 7, 116, z(28) + 7], {all: 'blue', up: 'cabinet'});
        sweep('flake_line', fillet([[x(15), 114, z(28)], [x(15), 130, z(28)], [x(4), 130, z(28)], [x(4), 130, z(30)], [x(4), 58, z(30)]], 6, 4), 2.6, 'pipe', {seg: 8});
        // pelletising extruder (x1..10, d28..31)
        const pz = z(30);
        box(shape('extruder_bed', false), [X(1), 16, pz - 10], [X(11), 20, pz + 10], 'cast', ['down']);
        drum('extruder_motor', [X(1) + 2, 34, pz], [X(2) + 10, 34, pz], 10, 'blue');
        box(shape('extruder_gearbox', false), [X(2) + 10, 20, pz - 11], [X(3) + 10, 50, pz + 11], {all: 'cast', up: 'cabinet'});
        drum('extruder_barrel', [X(3) + 10, 34, pz], [X(9), 34, pz], 5, 'pipe');
        for (let xx = X(4); xx < X(9) - 4; xx += 9) drum('barrel_heater', [xx, 34, pz], [xx + 6, 34, pz], 7.6, 'ceramic');
        hopper('extruder_hopper', x(4), pz, [8, 8], [3, 3], 42, 60, 'vessel');
        sweep('melt_filter', [[X(9), 34, pz], [X(9) + 10, 34, pz]], 9, 'cast', {seg: 16, cap: 'cast'});
        box(shape('pelletiser', false), [X(9) + 10, 18, pz - 12], [X(11) + 4, 52, pz + 12], {all: 'blue', up: 'cabinet', east: 'panel'}, [], {east: true});
        box(shape('control_house', false), [X(14) + 2, 16, z(30) + 4], [X(17) - 2, 60, z(32) - 2], {all: 'cabinet', north: 'panel', up: 'cabinet_top'}, ['down'], {north: true});
        beacon(X(15) + 8, 60, z(31));
    };

    // ---- Fission power plant, 17^3, 25^3 or 33^3: the containment with its viewing window glowing
    // Cherenkov blue, two steam generators, the turbine hall and the hyperbolic cooling tower with its fan.
    // Laid out in size-17 pixels from the controller (x across from 8, z back from 0) and scaled with the plant:
    // containment front west, steam generators beside it, turbine hall east with the control building in front
    // and the switchyard behind, cooling tower back west. Every line runs from one piece into another.
    for (const size of [17, 25, 33]) BUILD['fission_power_plant_' + size] = function () {
        const w = size, s = size / 17;
        const px = v => 8 + v * s, pz = v => v * s, n = v => v * s;
        const fr = shape('frame', false);
        const row = [...'.'.repeat(size)], mid = w >> 1;
        [['@', 0], ['I', -1], ['O', 1], ['L', -2], ['R', 2], ['S', -3], ['M', 3], ['Q', 4]].forEach(([c, k]) => row[mid + k] = c);
        front(w, row.join(''), 0);
        skid(w, 0, w, 1, size);

        // containment
        const cx = px(-62), cz = pz(92), r = n(56), hc = n(110);
        band('containment_base', cx, cz, r - 1, r + n(5), 16, 28, 'concrete', 32);
        tube('containment', cx, cz, r, 28, 28 + hc, 'dome', {seg: 32, cap: false});
        sweep('containment', [[cx, 28 + hc, cz], [cx, 28 + hc + r, cz]], d => r * Math.sqrt(Math.max(0, 1 - (d / r) ** 2)), 'dome',
            {seg: 32, noTile: true, cap: false, extra: [r * 0.3, r * 0.55, r * 0.75, r * 0.9, r * 0.97], open: true});
        for (let y = 28 + 40; y < 28 + hc - 10; y += 40) band('containment_band', cx, cz, r - 0.2, r + 1.2, y, y + 2, 'frame', 32);
        band('crane_ring', cx, cz, r - 0.2, r + 3, 28 + hc - 6, 28 + hc, 'hazard', 32);
        beacon(cx, 28 + hc + r - 1, cz);
        // viewing window on the front, its frame let into the wall
        const ww = n(14), wz = cz - Math.sqrt(r * r - ww * ww);
        box(shape('window_frame', false), [cx - ww - 3, 40, cz - r - 3], [cx + ww + 3, 40 + ww * 1.6 + 6, wz + 2], 'cast');
        box(shape('glow_core', false), [cx - ww, 43, cz - r - 3.4], [cx + ww, 37 + ww * 1.6 + 6, cz - r - 3], 'cherenkov');
        // equipment hatch west of the window
        const h0 = n(34), h1 = n(20), hz = cz - Math.sqrt(r * r - h0 * h0);
        box(shape('equipment_hatch', false), [cx - h0, 28, cz - r - 6], [cx - h1, 28 + n(30), hz + 2], {all: 'cast', north: 'door'});

        // steam generators, each fed from the containment by a hot leg
        const gx = px(24), gr = n(14), gh = n(120), gzs = [pz(62), pz(122)];
        for (const gz of gzs) {
            vessel('steam_generator', gx, gz, gr, 16, gh, 'vessel', n(8), true);
            for (let y = 50; y < gh - 6; y += 36) band('steam_generator_band', gx, gz, gr - 0.2, gr + 1.2, y, y + 2, 'blue', 24);
            const surf = cx + Math.sqrt(r * r - (gz - cz) ** 2);
            sweep('hot_leg', [[surf - 4, 54, gz], [gx - gr + 3, 54, gz]], n(5), 'orange', {seg: 12, cap: false});
            box(shape('hot_leg_flange', false), [surf - 2, 54 - n(7), gz - n(7)], [surf + 2, 54 + n(7), gz + n(7)], 'cast');
        }

        // turbine hall; the steam lines go up out of the generator heads, across and down into its roof
        const hx0 = px(54), hx1 = px(128), hz0 = pz(58), hz1 = pz(170), hy = n(84);
        box(shape('turbine_hall', false), [hx0, 16, hz0], [hx1, hy, hz1], {all: 'cabinet', up: 'cabinet_top'}, ['down']);
        box(shape('turbine_hall_roof', false), [hx0 - 2, hy, hz0 - 2], [hx1 + 2, hy + 4, hz1 + 2], 'frame');
        for (let zz = hz0 + 12; zz < hz1 - 8; zz += 24) box(shape('hall_rib', false), [hx0 - 1.5, 16, zz], [hx0, hy, zz + 3], 'blue');
        for (const gz of gzs) {
            const top = gh + n(8), sx = px(76);
            sweep('steam_line', fillet([[gx, top - 4, gz], [gx, hy + n(40), gz], [sx, hy + n(40), gz], [sx, hy + 2, gz]], n(8), 4), n(4), 'insul', {seg: 10});
        }
        // control building in front of the hall
        box(shape('control_house', false), [px(60), 16, pz(18)], [px(124), n(54), pz(50)], {all: 'cabinet', north: 'panel', up: 'cabinet_top'}, ['down'], {north: true});
        beacon(px(92), n(54), pz(34));
        // switchyard behind the hall, cabled into its back wall
        for (const k of [0, 1]) {
            const tx = px(70 + k * 30), tz = pz(186);
            box(shape('transformer', false), [tx, 16, tz], [tx + n(22), n(40), tz + n(20)], {all: 'tank', up: 'cabinet_top'}, ['down']);
            for (const f of [0.25, 0.5, 0.75]) tube('insulator', tx + n(22) * f, tz + n(10), n(2), n(40), n(54), 'ceramic', {seg: 8, cap: 'copper', open: true});
            sweep('bus_duct', [[tx + n(11), n(30), tz + 2], [tx + n(11), n(30), hz1 - 2]], n(3), 'cast', {seg: 8});
        }

        // cooling tower back west on its basin, the fan on two beams across the throat
        const tx = px(-56), tz = pz(212), R0 = n(54), H = n(200);
        const prof = d => R0 * (0.62 + 0.38 * ((d / H - 0.72) / 0.72) ** 2);
        box(shape('basin', false), [tx - R0 - 4, 16, tz - R0 - 4], [tx + R0 + 4, 22, tz + R0 + 4], {all: 'concrete', up: 'water'}, ['down']);
        const toe = prof(24);
        const ring = shape('cooling_tower_shell', true), lining = shape('cooling_tower_lining', true);
        const lip = shape('cooling_tower_rim', false);
        const segments = 48, courses = 24, wall = Math.max(2, n(2));
        function vertex(k, j, inset) {
            const a = k * Math.PI * 2 / segments, radius = prof(24 + H * j / courses) - inset;
            return [tx + Math.cos(a) * radius, 40 + H * j / courses, tz + Math.sin(a) * radius];
        }
        const uv = [[0, 0], [16, 0], [16, 16], [0, 16]];
        for (let k = 0; k < segments; k++) {
            for (let j = 0; j < courses; j++) {
                ring.face([vertex(k,j,0), vertex(k,j+1,0), vertex(k+1,j+1,0), vertex(k+1,j,0)], 'concrete', uv);
                lining.face([vertex(k+1,j,wall), vertex(k+1,j+1,wall), vertex(k,j+1,wall), vertex(k,j,wall)], 'concrete', uv);
            }
            lip.face([vertex(k,courses,0), vertex(k,courses,wall), vertex(k+1,courses,wall), vertex(k+1,courses,0)], 'concrete', uv);
            lip.face([vertex(k,0,wall), vertex(k,0,0), vertex(k+1,0,0), vertex(k+1,0,wall)], 'concrete', uv);
        }
        band('basin_foundation', tx, tz, R0 - n(8), R0 + n(2), 18, 25, 'concrete', 48);
        band('intake_ring_beam', tx, tz, toe - wall - 1, toe + 1, 37, 41, 'concrete', 48);
        for (let k = 0; k < 16; k++) {
            const a = k / 16 * Math.PI * 2;
            const foot = [tx + Math.cos(a) * (R0 - 3), 24, tz + Math.sin(a) * (R0 - 3)];
            for (const offset of [-0.16, 0.16]) {
                sweep('intake_pier', [foot, [tx + Math.cos(a+offset)*(toe-1),39,tz + Math.sin(a+offset)*(toe-1)]],
                    n(2.4), 'concrete', {seg: 6, cap: false, open: true});
            }
        }
        for (let lane = -3; lane <= 3; lane++) {
            const dx = lane * toe / 4, dz = Math.sqrt((toe-wall)**2 - dx**2);
            box(shape('distribution_launder', false), [tx+dx-1.5,31,tz-dz], [tx+dx+1.5,34,tz+dz], 'cast');
        }
        const fy = 40 + H - 6, reach = prof(H + 18) - 1;
        hbeam(fr, [tx - reach, fy - 4, tz], [tx + reach, fy - 4, tz], 4);
        hbeam(fr, [tx, fy - 4, tz - reach], [tx, fy - 4, tz + reach], 4);
        within('cooling_fan', [tx, fy, tz], () => {
            tube('cooling_fan_hub', tx, tz, n(6), fy - 2, fy + 4, 'cast', {seg: 16, cap: 'cast', open: true});
            for (let k = 0; k < 6; k++) {
                const a = k / 6 * Math.PI * 2, L = reach - 8;
                strut('cooling_fan_blade', [tx + Math.cos(a) * n(6), fy + 1, tz + Math.sin(a) * n(6)], [tx + Math.cos(a) * L, fy + 1, tz + Math.sin(a) * L], 2.2 * s);
            }
        });
        // condenser cooling water: out of the hall's west wall, west behind the generators, down into the basin
        sweep('cooling_water', fillet([[hx0 + 4, 30, pz(160)], [px(10), 30, pz(160)], [px(10), 30, tz], [tx + R0, 30, tz], [tx + R0, 19, tz]], n(6), 4), n(4), 'water', {seg: 12});
    };

    const BIG = {
        polyester_complex: ['paste_mixer', 'esterifier', 'finisher', 'finisher_motor', 'glycol_column', 'hotwell', 'chip_silo', 'control_house',
            'strand_die', 'strand_bath', 'pelletiser'],
        biaxial_orientation_line: ['drive_motor', 'drive_gearbox', 'flat_die', 'water_bath', 'mdo_frame', 'cabinet', 'oven', 'burner', 'winder_arm'],
        recycling_center: ['bag_opener', 'bag_opener_motor', 'shredder', 'shredder_motor', 'float_tank', 'friction_washer', 'dryer', 'extruder_bed',
            'extruder_gearbox', 'pelletiser', 'control_house', 'sort_cabin', 'dryer'],
        fission: ['containment', 'containment_base', 'steam_generator', 'turbine_hall', 'transformer', 'cooling_tower', 'basin', 'control_house'],
    };
    window.IUCEStage4Plants = {check, BIG, report: () => {
        const out = {};
        for (const n of ['polyester_complex', 'biaxial_orientation_line', 'recycling_center', 'fission_power_plant_17', 'fission_power_plant_25', 'fission_power_plant_33'])
            out[n] = check(n, BIG[n.startsWith('fission') ? 'fission' : n]);
        return out;
    }};
    return 'stage 4 plants loaded';
})();
