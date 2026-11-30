// Tier III logistics hardware, the factory consoles, the packing crate, the polymer building materials
// and the workwear layers, painted inside Blockbench after core.js and gui.js.
// IUCEStage3Blocks.all() writes every texture and the block models that go with them.
(function () {
    const A = window.IUCEArt, Gui = window.IUCEGui;
    const {mix, light, dark, STEEL, FRAME, GLASS} = A;
    const {G} = Gui;
    // tier III wears violet where tier II wears blue
    const EV = [[58, 44, 112], [104, 84, 170], [150, 128, 214], [204, 188, 250]];
    const AMBER = [232, 164, 60], AMBER_D = [150, 96, 30], MINT = [180, 239, 231];
    const hash = (x, y, s) => ((Math.imul(x * 7 + 3 + s, 73856093) ^ Math.imul(y * 13 + 5 + s * 31, 19349663)) >>> 8 & 255) / 255;
    const mod = (v, n) => ((v % n) + n) % n;
    const B = {};

    // ---- conveyor III: an animated belt between raised violet rails

    const BELT = k => k === 0 ? [118, 122, 130] : k === 1 ? [30, 31, 35] : k % 2 ? [54, 55, 60] : [46, 47, 52];
    // The belt runs towards the top of the texture, chevrons first.
    B.conveyor_iii = () => A.paint((g, f) => {
        for (let y = 0; y < 16; y++) {
            g.px(0, y, EV[2]); g.px(15, y, EV[2]);
            g.px(1, y, FRAME[0]); g.px(14, y, FRAME[0]);
            for (let x = 2; x <= 13; x++) g.px(x, y, BELT(mod(y - Math.floor(Math.abs(x - 7.5) / 2) + f, 8)));
        }
    }, 8);
    // The same belt swept round the top left corner: in from the left edge, out over the top edge.
    B.conveyor_iii_curve = () => A.paint((g, f) => {
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
            const r = Math.hypot(x + 0.5, y + 0.5);
            if (r > 15) g.px(x, y, mix(STEEL[1], STEEL[3], 0.45 + 0.2 * hash(x, y, 4)));
            else if (r < 2 || r > 14) g.px(x, y, FRAME[0]);
            else {
                const t = Math.atan2(y + 0.5, x + 0.5) / (Math.PI / 2);
                g.px(x, y, BELT(mod(Math.floor(t * 16 + f), 8)));
            }
        }
        A.bolt(g, 12, 12);
    }, 8);
    // Rows 12-15 are the rail seen from the side, row 13 also runs along the rail tops; rows 0-2 are the
    // belt's cut end and the rest its underside.
    B.conveyor_iii_side = () => A.paint(g => {
        for (let y = 0; y < 12; y++) for (let x = 0; x < 16; x++) g.px(x, y, mix(FRAME[0], FRAME[1], hash(x, y, 9)));
        g.rect(0, 0, 15, 0, [86, 88, 96]); g.rect(0, 1, 15, 2, [40, 41, 46]);
        g.rect(0, 12, 15, 12, EV[3]); g.rect(0, 13, 15, 13, EV[2]);
        g.rect(0, 14, 15, 14, EV[1]); g.rect(0, 15, 15, 15, EV[0]);
        for (const x of [1, 5, 9, 13]) { g.px(x, 13, STEEL[4]); g.px(x + 1, 13, STEEL[1]); }
    });

    // ---- logistics port III: only the middle 12x12 shows on the plate

    B.logistics_port_iii = () => A.paint(g => {
        A.casing(g, 732);
        g.rect(2, 2, 13, 13, STEEL[2]);
        g.bevel(2, 2, 13, 13, STEEL[4], FRAME[1]);
        A.recess(g, 4, 4, 11, 11);
        for (let y = 5; y <= 10; y++) for (let x = 5; x <= 10; x++) {
            const dx = x + 0.5 - 8, dy = y + 0.5 - 8, d = Math.hypot(dx, dy);
            if (d > 3.2) continue;
            g.px(x, y, d < 1.3 ? [12, 12, 20] : dx + dy < 0 ? EV[3] : dx + dy < 2 ? EV[2] : EV[1]);
        }
        for (const [x, y] of [[3, 3], [12, 3], [3, 12], [12, 12]]) g.px(x, y, AMBER);
    });
    // Rows 0-5 the tube, rows 6-7 the edge of plate and flanges, the lower right 8x8 a flange face.
    B.logistics_port_iii_pipe = () => A.paint(g => {
        A.noise(g, 0, 0, 15, 15, STEEL[1], STEEL[3], 733);
        const tube = [STEEL[1], STEEL[4], STEEL[3], STEEL[2], STEEL[1], STEEL[0]];
        const band = [EV[1], EV[3], EV[2], EV[2], EV[1], EV[0]];
        for (let y = 0; y < 6; y++) for (let x = 0; x < 16; x++) g.px(x, y, x === 2 || x === 3 || x === 7 ? band[y] : tube[y]);
        g.rect(0, 6, 15, 6, STEEL[4]); g.rect(0, 7, 15, 7, STEEL[1]);
        for (const x of [1, 5, 9, 13]) g.px(x, 6, FRAME[0]);
        g.rect(8, 8, 15, 15, STEEL[2]);
        g.bevel(8, 8, 15, 15, STEEL[4], FRAME[1]);
        g.rect(10, 10, 13, 13, [14, 14, 20]);
        g.bevel(10, 10, 13, 13, FRAME[0], EV[2]);
        for (const [x, y] of [[9, 9], [14, 9], [9, 14], [14, 14]]) g.px(x, y, STEEL[4]);
    });

    // ---- consoles

    // A network socket: violet ring, mint contact, cable ducts running out to both sides.
    B.me_coupler = () => A.paint(g => {
        A.casing(g, 514);
        A.recess(g, 3, 3, 12, 12);
        g.rect(4, 7, 11, 8, FRAME[1]);
        for (let y = 4; y <= 11; y++) for (let x = 4; x <= 11; x++) {
            const dx = x + 0.5 - 8, dy = y + 0.5 - 8, d = Math.hypot(dx, dy);
            if (d > 3.7) continue;
            g.px(x, y, d < 1.1 ? MINT : d < 2.3 ? [20, 18, 34] : dx + dy < -1 ? EV[3] : dx + dy < 2 ? EV[2] : EV[1]);
        }
        g.px(8, 8, [96, 190, 180]);
        for (const [x, y] of [[4, 4], [11, 4], [4, 11], [11, 11]]) g.px(x, y, AMBER);
        A.glare(g, 5, 5);
    });
    // The builder's white enamel face, its screen now a plan: built blocks, the one being set, and
    // ghosts of those still to come.
    B.builder_ii = () => A.paint(g => {
        const rim = [95, 109, 120], rimL = [118, 131, 141];
        g.rect(0, 0, 15, 15, rim);
        g.rect(5, 0, 10, 0, rimL); g.rect(5, 15, 10, 15, rimL); g.rect(0, 5, 0, 10, rimL); g.rect(15, 5, 15, 10, rimL);
        for (let y = 1; y <= 14; y++) for (let x = 1; x <= 14; x++) g.px(x, y, mix([211, 225, 223], [221, 234, 232], hash(x, y, 2)));
        g.bevel(1, 1, 14, 14, [237, 246, 246], [167, 181, 184]);
        g.rect(2, 2, 13, 2, EV[2]); g.rect(2, 13, 13, 13, EV[2]);
        g.rect(3, 3, 12, 12, rim);
        g.rect(4, 4, 11, 11, [44, 50, 62]);
        const built = [176, 110, 86], cell = (cx, cy, c) => {
            g.rect(4 + cx * 3, 4 + cy * 3, 5 + cx * 3, 5 + cy * 3, c);
            g.px(4 + cx * 3, 4 + cy * 3, light(c, 0.3));
        };
        for (const [cx, cy] of [[0, 2], [1, 2], [2, 2], [0, 1]]) cell(cx, cy, built);
        cell(1, 1, [240, 150, 40]);
        for (const [cx, cy] of [[2, 1], [0, 0], [1, 0], [2, 0]]) cell(cx, cy, EV[0]);
    });
    // Order slips under a clip rail, a stamp on each, and the delivery hatch below.
    B.order_board = () => A.paint(g => {
        A.casing(g, 795);
        A.recess(g, 2, 2, 13, 10, [36, 44, 50]);
        const paper = [232, 226, 204];
        for (const [x, stamp] of [[3, [96, 188, 122]], [7, [96, 188, 122]], [11, AMBER]]) {
            g.rect(x, 4, x + 1 + (x < 11 ? 1 : 0), 9, paper);
            g.rect(x, 9, x + 1 + (x < 11 ? 1 : 0), 9, dark(paper, 0.2));
            g.px(x, 5, [120, 124, 130]); g.px(x + 1, 5, [120, 124, 130]);
            g.px(x, 7, [150, 154, 160]);
            g.px(x + 1, 8, stamp);
        }
        g.rect(3, 3, 12, 3, STEEL[4]);
        g.rect(5, 12, 10, 13, FRAME[0]);
        g.rect(5, 12, 10, 12, [14, 16, 20]);
        g.px(12, 12, [240, 204, 96]); g.px(12, 13, AMBER_D);
    });

    // ---- packing crate: a steel shipping crate on skids under an overhanging lid

    const CR = [[44, 58, 72], [70, 90, 108], [98, 120, 138], [134, 156, 172], [182, 200, 212]];
    B.packing_crate = () => A.paint(g => {
        g.rect(0, 0, 15, 15, FRAME[0]);
        g.rect(0, 0, 15, 0, CR[4]); g.rect(0, 1, 15, 1, CR[3]); g.rect(0, 2, 15, 2, CR[1]);
        for (const x of [2, 3, 12, 13]) g.px(x, 1, AMBER);
        for (let y = 3; y <= 13; y++) for (let x = 1; x <= 14; x++) g.px(x, y, mix(CR[1], CR[2], 0.5 + 0.3 * hash(x, y, 6)));
        g.rect(1, 3, 14, 3, CR[0]);
        for (const x of [1, 14]) { g.rect(x, 4, x, 13, CR[3]); }
        g.rect(14, 4, 14, 13, CR[0]);
        for (const x of [4, 11]) { g.rect(x, 4, x, 12, CR[3]); g.rect(x + (x === 4 ? -1 : 1), 4, x + (x === 4 ? -1 : 1), 12, CR[0]); }
        g.rect(1, 13, 14, 13, CR[0]);
        g.rect(6, 6, 9, 10, AMBER); g.rect(6, 10, 9, 10, AMBER_D); g.rect(6, 6, 9, 6, light(AMBER, 0.4));
        g.rect(7, 7, 8, 7, [60, 44, 24]); g.px(7, 9, [60, 44, 24]);
        g.px(1, 4, CR[4]); g.px(1, 12, CR[4]); g.px(14, 4, CR[2]); g.px(14, 12, CR[2]);
        g.rect(0, 14, 15, 14, FRAME[2]); g.rect(0, 15, 15, 15, FRAME[0]);
        for (const x of [1, 2, 3, 12, 13, 14]) g.px(x, 14, FRAME[3]);
    });
    B.packing_crate_top = () => A.paint(g => {
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) g.px(x, y, mix(CR[2], CR[3], 0.4 + 0.3 * hash(x, y, 7)));
        g.bevel(0, 0, 15, 15, CR[4], CR[0]);
        g.bevel(2, 2, 13, 13, CR[1], CR[4]);
        for (const x of [4, 10]) { g.rect(x, 3, x + 1, 12, AMBER); g.rect(x + 1, 3, x + 1, 12, AMBER_D); }
        g.rect(6, 7, 9, 8, CR[0]); g.rect(6, 7, 9, 7, [20, 26, 32]);
        g.rect(7, 6, 8, 6, CR[4]);
        for (const [x, y] of [[1, 1], [14, 1], [1, 14], [14, 14]]) g.px(x, y, STEEL[4]);
    });
    B.packing_crate_inner = () => A.paint(g => {
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) g.px(x, y, mix([22, 30, 38], [34, 44, 54], hash(x, y, 8)));
        for (const y of [4, 8, 12]) { g.rect(1, y, 14, y, [16, 22, 28]); g.rect(1, y + 1, 14, y + 1, [48, 60, 72]); }
        g.bevel(0, 0, 15, 15, [14, 18, 24], [56, 70, 84]);
    });

    // ---- building materials, all of them tiling

    // rolled aggregate: mostly dark binder, pale stones and a few pits
    B.asphalt_road = () => A.paint(g => {
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
            const h = hash(x, y, 11), base = [64, 67, 72];
            g.px(x, y, h < 0.07 ? [112, 114, 118] : h < 0.2 ? [86, 89, 94] : h > 0.9 ? [42, 43, 47] : mix(dark(base, 0.1), light(base, 0.06), hash(x, y, 12)));
        }
    });
    // one extruded board per block: closed cells, a shiplap edge and the maker's stripe
    B.foam_insulation_board = () => A.paint(g => {
        const c = [206, 226, 236];
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
            const h = hash(x, y, 13);
            g.px(x, y, h < 0.12 ? light(c, 0.55) : h > 0.9 ? dark(c, 0.1) : mix(c, light(c, 0.25), hash(x, y, 14)));
        }
        g.rect(0, 0, 15, 0, light(c, 0.7)); g.rect(0, 0, 0, 15, light(c, 0.7));
        g.rect(0, 15, 15, 15, dark(c, 0.25)); g.rect(15, 0, 15, 15, dark(c, 0.25));
        for (const x of [2, 3, 4, 5, 7, 8, 10]) g.px(x, 12, [120, 170, 214]);
    });
    // welded sheet vinyl: four tiles in two tones with coloured chips
    B.pvc_flooring = () => A.paint(g => {
        const c = [148, 169, 169];
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
            const t = ((x >> 3) + (y >> 3)) % 2 ? light(c, 0.1) : dark(c, 0.06), h = hash(x, y, 15);
            g.px(x, y, h < 0.05 ? light(t, 0.3) : h > 0.96 ? dark(t, 0.2) : h > 0.93 ? mix(t, [96, 150, 160], 0.4) : t);
        }
        for (const k of [7, 15]) { g.rect(0, k, 15, k, dark(c, 0.22)); g.rect(k, 0, k, 15, dark(c, 0.22)); }
        for (const k of [0, 8]) for (let i = 0; i < 16; i++) if (i % 8 !== 7) { g.px(i, k, light(c, 0.3)); g.px(k, i, light(c, 0.3)); }
    });
    // clear film on its batten: a faint green cast, two glints and a little condensation
    B.greenhouse_film = () => A.paint(g => {
        g.rect(0, 0, 15, 15, [176, 222, 196, 30]);
        g.rect(0, 0, 15, 0, [226, 246, 234, 150]); g.rect(0, 0, 0, 15, [226, 246, 234, 150]);
        g.rect(1, 15, 15, 15, [120, 170, 144, 110]); g.rect(15, 1, 15, 15, [120, 170, 144, 110]);
        for (let i = 0; i < 5; i++) { g.px(3 + i, 7 - i, [240, 252, 246, 120]); g.px(9 + i, 12 - i, [240, 252, 246, 80]); }
        for (const [x, y] of [[11, 4], [5, 11], [12, 13]]) { g.px(x, y, [214, 238, 244, 150]); g.px(x, y + 1, [150, 196, 204, 110]); }
    });

    const DIR = {builder_ii: 'machine/plant/', order_board: 'machine/plant/'};
    const TIME = {conveyor_iii: 1, conveyor_iii_curve: 1};
    function textures() {
        return Object.keys(B).map(id => A.save(B[id](), 'block/' + (DIR[id] || '') + id + '.png', TIME[id]));
    }

    // ---- models

    const MODELS = 'src/main/resources/assets/iuce/models/block/';
    function model(name, textures, elements) {
        A.fs.writeFileSync(A.ROOT + MODELS + name + '.json',
            JSON.stringify({parent: 'minecraft:block/block', textures, elements}, null, 2) + '\n');
        return name;
    }
    const face = (texture, uv, rotation, cullface) => {
        const f = {texture};
        if (uv) f.uv = uv;
        if (rotation) f.rotation = rotation;
        if (cullface) f.cullface = cullface;
        return f;
    };
    const RAIL_SIDE = [0, 12, 16, 16], RAIL_TOP = [0, 13, 16, 14], RAIL_IN = [0, 14, 16, 15];
    function rail(from, to, alongX) {
        const end = [0, 12, 1, 16];
        return {from, to, faces: {
            north: face('#side', alongX ? RAIL_SIDE : end), south: face('#side', alongX ? RAIL_SIDE : end),
            east: face('#side', alongX ? end : RAIL_SIDE), west: face('#side', alongX ? end : RAIL_SIDE),
            up: face('#side', RAIL_TOP, alongX ? 0 : 90), down: face('#side', RAIL_IN, alongX ? 0 : 90, 'down'),
        }};
    }
    function conveyorModels() {
        const tex = top => ({particle: 'iuce:block/conveyor_iii', side: 'iuce:block/conveyor_iii_side', top});
        const beltEnd = [1, 0, 15, 3], under = [0, 3, 16, 12];
        const slab = (from, to, up) => ({from, to, faces: {
            north: face('#side', beltEnd), south: face('#side', beltEnd),
            east: face('#side', [0, 0, 16, 3]), west: face('#side', [0, 0, 16, 3]),
            up: face('#top', up), down: face('#side', under, 0, 'down'),
        }});
        const out = [];
        out.push(model('conveyor_iii', tex('iuce:block/conveyor_iii'), [
            slab([1, 0, 0], [15, 3, 16], [1, 0, 15, 16]),
            rail([0, 0, 0], [1, 4, 16], false), rail([15, 0, 0], [16, 4, 16], false),
        ]));
        // the belt comes in from the side named and leaves to the north
        for (const left of [true, false]) {
            const x = left ? 15 : 0, post = left ? 0 : 15;
            out.push(model('conveyor_iii_curve_' + (left ? 'left' : 'right'), tex('iuce:block/conveyor_iii_curve'), [
                slab([left ? 0 : 1, 0, 0], [left ? 15 : 16, 3, 15], left ? [0, 0, 15, 15] : [15, 0, 0, 15]),
                rail([x, 0, 0], [x + 1, 4, 16], false),
                rail([left ? 0 : 1, 0, 15], [left ? 15 : 16, 4, 16], true),
                rail([post, 3, 0], [post + 1, 4, 1], false),
            ]));
        }
        for (const [name, angle] of [['conveyor_iii_ramp', 45], ['conveyor_iii_ramp_down', -45]]) {
            const rotation = {origin: [8, 12, 8], axis: 'x', angle};
            const tilt = e => Object.assign(e, {rotation, shade: false});
            const belt = slab([1, 9.172, -3.314], [15, 11.293, 19.314], [1, 0, 15, 16]);
            delete belt.faces.down.cullface;
            const rails = [rail([0, 9.172, -3.314], [1, 12, 19.314], false), rail([15, 9.172, -3.314], [16, 12, 19.314], false)];
            for (const r of rails) delete r.faces.down.cullface;
            out.push(model(name, tex('iuce:block/conveyor_iii'), [belt, ...rails].map(tilt)));
        }
        return out;
    }
    function portModel() {
        const EDGE = [2, 6, 14, 8], SHORT = [4, 6, 12, 8], TUBE = [0, 0, 10, 6], FLANGE = [8, 8, 16, 16];
        const ring = (from, to, north, south) => ({from, to, faces: {
            north: face(north[0], north[1]), south: face(south[0], south[1]),
            east: face('#pipe', to[0] - from[0] > 8 ? EDGE : SHORT, 90), west: face('#pipe', to[0] - from[0] > 8 ? EDGE : SHORT, 90),
            up: face('#pipe', to[0] - from[0] > 8 ? EDGE : SHORT), down: face('#pipe', to[0] - from[0] > 8 ? EDGE : SHORT),
        }});
        return model('logistics_port_iii', {
            front: 'iuce:block/logistics_port_iii', pipe: 'iuce:block/logistics_port_iii_pipe', particle: 'iuce:block/logistics_port_iii',
        }, [
            ring([2, 2, 0], [14, 14, 2], ['#front', [2, 2, 14, 14]], ['#front', [2, 2, 14, 14]]),
            ring([4, 4, 2], [12, 12, 4], ['#pipe', FLANGE], ['#pipe', FLANGE]),
            {from: [5, 5, 4], to: [11, 11, 14], faces: {
                east: face('#pipe', TUBE), west: face('#pipe', TUBE),
                up: face('#pipe', TUBE, 90), down: face('#pipe', TUBE, 90),
            }},
            ring([4, 4, 14], [12, 12, 16], ['#pipe', FLANGE], ['#pipe', FLANGE]),
        ]);
    }
    function crateModels() {
        const tex = {side: 'iuce:block/packing_crate', top: 'iuce:block/packing_crate_top',
            inner: 'iuce:block/packing_crate_inner', particle: 'iuce:block/packing_crate'};
        const cube = (from, to, f) => ({from, to, faces: f});
        const sides = t => ({north: face(t), south: face(t), east: face(t), west: face(t)});
        const skids = [[1, 0, 0], [12, 0, 0]].map(([x]) => cube([x, 0, 0], [x + 3, 2, 16],
            Object.assign(sides('#side'), {up: face('#inner'), down: face('#inner', null, 0, 'down')})));
        const closed = [
            ...skids,
            cube([1, 2, 1], [15, 13, 15], Object.assign(sides('#side'), {down: face('#inner')})),
            cube([0, 13, 0], [16, 16, 16], Object.assign(sides('#side'), {up: face('#top', null, 0, 'up'), down: face('#inner')})),
        ];
        const wall = (from, to) => cube(from, to, Object.assign(sides('#side'), {up: face('#top')}));
        const inward = {north: 'south', south: 'north', east: 'west', west: 'east'};
        const walls = [
            ['north', [1, 2, 1], [15, 13, 2]], ['south', [1, 2, 14], [15, 13, 15]],
            ['west', [1, 2, 2], [2, 13, 14]], ['east', [14, 2, 2], [15, 13, 14]],
        ].map(([side, from, to]) => {
            const w = wall(from, to);
            w.faces[inward[side]] = face('#inner');
            return w;
        });
        const rims = [
            ['north', [0, 13, 0], [16, 15, 2]], ['south', [0, 13, 14], [16, 15, 16]],
            ['west', [0, 13, 2], [2, 15, 14]], ['east', [14, 13, 2], [16, 15, 14]],
        ].map(([side, from, to]) => {
            const r = cube(from, to, Object.assign(sides('#side'), {up: face('#top'), down: face('#inner')}));
            r.faces[inward[side]] = face('#inner');
            return r;
        });
        const floor = cube([2, 2, 2], [14, 3, 14], {up: face('#inner'), down: face('#inner')});
        return [model('packing_crate', tex, closed), model('packing_crate_open', tex, [...skids, ...walls, ...rims, floor])];
    }
    function models() { return [...conveyorModels(), portModel(), ...crateModels()]; }

    // ---- workwear, on the 64x32 humanoid sheet

    function hardHat() {
        const g = new G(64, 32);
        const c = [240, 190, 52], hi = [255, 228, 124], sh = [200, 146, 32], under = [146, 100, 22];
        g.rect(8, 0, 15, 7, c);
        g.bevel(8, 0, 15, 7, sh, sh);
        for (const x of [9, 14]) g.rect(x, 1, x, 6, sh);
        g.rect(11, 0, 11, 7, hi); g.rect(12, 0, 12, 7, c); g.rect(10, 1, 10, 6, light(c, 0.2));
        // the shell sits above the eyes: three rows of crown, the brim and its shadow
        for (let side = 0; side < 4; side++) {
            const x = side * 8;
            g.rect(x, 8, x + 7, 8, hi);
            for (let y = 9; y <= 10; y++) for (let i = 0; i < 8; i++) g.px(x + i, y, i > 5 ? sh : i === 1 ? light(c, 0.3) : c);
            g.rect(x, 11, x + 7, 11, hi);
            g.rect(x, 12, x + 7, 12, under);
        }
        for (const x of [0, 16]) { g.px(x + 3, 9, under); g.px(x + 4, 9, under); }
        g.rect(11, 8, 11, 10, hi);
        g.rect(11, 9, 12, 10, [246, 248, 250]); g.px(12, 10, [206, 60, 48]);
        return Gui.save(g, 'entity/equipment/humanoid/hard_hat.png');
    }
    function raincoat() {
        const g = new G(64, 32);
        const c = [58, 143, 149], hi = [104, 200, 192], sh = [35, 79, 89], band = [220, 230, 180], bandD = [168, 184, 136];
        const panel = (x0, y0, x1, y1, k) => {
            for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
                g.px(x, y, mix(mix(c, sh, k), sh, Math.max(0, (y - y0) / (y1 - y0) - 0.6) * 0.7));
            }
        };
        // torso: right side, front, left side, back
        panel(16, 20, 19, 31, 0.3); panel(20, 20, 27, 31, 0); panel(28, 20, 31, 31, 0.3); panel(32, 20, 39, 31, 0.1);
        g.rect(16, 20, 39, 20, hi);
        g.rect(16, 27, 39, 27, band); g.rect(16, 28, 39, 28, bandD);
        g.rect(16, 31, 39, 31, sh);
        g.rect(23, 20, 23, 31, sh); g.rect(24, 21, 24, 30, hi);
        g.px(23, 27, bandD); g.px(24, 27, band);
        for (const y of [22, 25, 30]) g.px(24, y, [226, 240, 234]);
        g.rect(22, 20, 25, 20, sh); g.px(21, 20, hi); g.px(26, 20, hi);
        for (const x of [20, 26]) { g.rect(x, 24, x + 1, 24, sh); g.px(x, 25, hi); }
        g.rect(32, 23, 39, 23, sh); g.rect(32, 24, 39, 24, hi, 255);
        g.rect(35, 29, 36, 31, sh);
        g.rect(20, 16, 27, 19, mix(c, hi, 0.5)); g.rect(22, 17, 25, 18, sh);
        g.rect(28, 16, 35, 19, sh);
        // sleeve: outer, front, inner, back
        panel(40, 20, 43, 31, 0.1); panel(44, 20, 47, 31, 0); panel(48, 20, 51, 31, 0.35); panel(52, 20, 55, 31, 0.15);
        g.rect(40, 20, 55, 20, hi);
        g.rect(40, 26, 47, 26, mix(c, sh, 0.5)); g.rect(52, 26, 55, 26, mix(c, sh, 0.5));
        g.rect(40, 29, 55, 29, band); g.rect(40, 30, 55, 30, bandD); g.rect(40, 31, 55, 31, sh);
        g.rect(44, 16, 47, 19, hi); g.rect(48, 16, 51, 19, sh);
        return Gui.save(g, 'entity/equipment/humanoid/raincoat.png');
    }
    function workwear() { return [hardHat(), raincoat()]; }

    function all() { return {textures: textures(), models: models(), workwear: workwear()}; }

    // every block texture's first frame, the tiling ones laid 2x2, on inventory grey
    function preview(path, k) {
        k = k || 8;
        const ids = Object.keys(B), tile = new Set(['asphalt_road', 'foam_insulation_board', 'pvc_flooring', 'greenhouse_film', 'conveyor_iii']);
        const cv = document.createElement('canvas');
        cv.width = 8 * 34 * k; cv.height = Math.ceil(ids.length / 8) * 34 * k;
        const ctx = cv.getContext('2d');
        ctx.imageSmoothingEnabled = false;
        ctx.fillStyle = '#8b8b8b'; ctx.fillRect(0, 0, cv.width, cv.height);
        ids.forEach((id, i) => {
            const src = B[id]().canvas(), x = (i % 8) * 34 * k + k, y = Math.floor(i / 8) * 34 * k + k;
            if (tile.has(id)) for (const [dx, dy] of [[0, 0], [1, 0], [0, 1], [1, 1]]) ctx.drawImage(src, 0, 0, 16, 16, x + dx * 16 * k, y + dy * 16 * k, 16 * k, 16 * k);
            else ctx.drawImage(src, 0, 0, 16, 16, x, y, 32 * k, 32 * k);
        });
        A.fs.writeFileSync(path, Buffer.from(cv.toDataURL('image/png').split(',')[1], 'base64'));
        return ids;
    }

    window.IUCEStage3Blocks = {BLOCKS: B, textures, models, workwear, all, preview};
})();
