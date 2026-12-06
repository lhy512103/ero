// The three fission power stations, modelled as real nuclear sites. Load after core.js, plants.js and
// stage4_plants.js; IUCEPlants.build('fission_power_plant_<depth>') for depth 65, 97 or 129.
// Dimensions below are Minecraft blocks: x runs across from the controller (cell 0 at x 0..1), z runs back
// from the front gate row at z 0, y up from the ground. Surfaces tile one texel per Blockbench pixel, so the
// cladding ribs, lift joints and window mullions stay crisp at any building size.
(function () {
    const {BUILD, TEXTURES, helpers: H} = window.IUCEPlants;
    const {mix, light, dark, rng} = window.IUCEArt;
    const P = v => v * 16;
    const px = p => p.map(P);
    // world-tiled box; tex is a name or {all, up, ...}; skip lists faces left out
    const block = (name, a, b, tex, skip) => H.box(H.shape(name, false), px(a), px(b), tex, skip || []);
    const pipe = (name, pts, r, tex, opt) => H.sweep(name, pts.map(px), P(r), tex, Object.assign({seg: 10, cap: false}, opt || {}));
    const vtube = (name, x, z, r, y0, y1, tex, opt) => H.tube(name, P(x), P(z), P(r), P(y0), P(y1), tex, Object.assign({seg: 24}, opt || {}));

    // ---------------------------------------------------------------- materials
    const noise = (t, seed, lo, hi) => { const r = rng(seed); t.each((x, y) => t.px(x, y, mix(lo, hi, 0.35 + r() * 0.3))); };
    TEXTURES.concrete_warm = [32, 32, t => {
        noise(t, 901, [188, 184, 172], [212, 208, 196]);
        t.each((x, y) => { if (y % 16 === 0) t.px(x, y, [168, 164, 152]); if (y % 16 === 1) t.tint(x, y, [255, 255, 255], 0.18); });
        for (let y = 4; y < 32; y += 8) for (let x = 4; x < 32; x += 8) t.px(x, y, [160, 156, 146]);
    }];
    TEXTURES.containment_wall = [32, 32, t => {
        noise(t, 902, [214, 212, 204], [232, 230, 222]);
        t.each((x, y) => {
            if (y % 32 === 0) t.px(x, y, [182, 180, 172]);
            if (y % 32 === 1) t.tint(x, y, [255, 255, 255], 0.25);
            if (x % 16 === 0) t.tint(x, y, [0, 0, 0], 0.05);
        });
    }];
    TEXTURES.dome_shell = [32, 32, t => {
        noise(t, 903, [222, 222, 216], [240, 240, 234]);
        t.each((x, y) => { if (x % 16 === 0) t.px(x, y, [196, 196, 190]); });
    }];
    TEXTURES.cladding = [32, 32, t => t.each((x, y) => {
        const k = x % 4, c = k === 0 ? [242, 243, 244] : k === 1 ? [226, 228, 230] : k === 2 ? [214, 216, 219] : [186, 190, 194];
        t.px(x, y, y % 32 === 31 ? dark(c, 0.06) : c);
    })];
    TEXTURES.cladding_navy = [32, 16, t => t.each((x, y) => {
        const k = x % 4, base = [30, 62, 112];
        t.px(x, y, k === 0 ? light(base, 0.22) : k === 3 ? dark(base, 0.28) : base);
    })];
    TEXTURES.cladding_grey = [32, 32, t => t.each((x, y) => {
        const k = x % 4, base = [146, 152, 158];
        t.px(x, y, k === 0 ? light(base, 0.2) : k === 3 ? dark(base, 0.22) : base);
    })];
    TEXTURES.glazing = [32, 16, t => t.each((x, y) => {
        let c = mix([58, 102, 140], [138, 186, 210], 1 - y / 16);
        if ((x + y * 2) % 23 < 2) c = light(c, 0.3);
        if (x % 8 === 0 || y === 0 || y === 15) c = [70, 78, 86];
        t.px(x, y, c);
    })];
    TEXTURES.louver = [16, 16, t => t.each((x, y) => t.px(x, y, y % 3 === 0 ? [96, 102, 108] : y % 3 === 1 ? [168, 172, 176] : [132, 138, 144]))];
    TEXTURES.roof_seam = [32, 32, t => {
        noise(t, 904, [118, 124, 130], [134, 140, 146]);
        t.each((x, y) => { if (x % 8 === 0) t.px(x, y, [162, 168, 172]); if (x % 8 === 1) t.px(x, y, [96, 100, 106]); });
    }];
    TEXTURES.parapet = [32, 16, t => t.each((x, y) => t.px(x, y, y < 3 ? [238, 238, 236] : y === 3 ? [150, 150, 148] : [214, 214, 210]))];
    TEXTURES.asphalt = [32, 32, t => { const r = rng(905); t.each((x, y) => { const v = r(); t.px(x, y, v > 0.93 ? [96, 98, 100] : mix([50, 52, 55], [66, 68, 71], v)); }); }];
    TEXTURES.lane_white = [16, 16, t => t.rect(0, 0, 15, 15, [236, 236, 232])];
    TEXTURES.lane_yellow = [16, 16, t => t.rect(0, 0, 15, 15, [232, 186, 52])];
    TEXTURES.paving_slab = [32, 32, t => {
        noise(t, 906, [170, 170, 164], [188, 188, 182]);
        t.each((x, y) => { if (x % 32 === 0 || y % 32 === 0) t.px(x, y, [140, 140, 134]); });
    }];
    TEXTURES.lawn = [32, 32, t => { const r = rng(907); t.each((x, y) => { const v = r(); t.px(x, y, v > 0.9 ? [124, 170, 86] : mix([78, 122, 58], [98, 144, 70], v)); }); }];
    TEXTURES.foliage = [32, 32, t => { const r = rng(908); t.each((x, y) => { const v = r(); t.px(x, y, v > 0.85 ? [92, 150, 70] : v < 0.12 ? [34, 66, 32] : mix([46, 92, 44], [66, 118, 56], v)); }); }];
    TEXTURES.bark = [16, 16, t => t.each((x, y) => t.px(x, y, x % 4 === 0 ? [74, 54, 40] : [104, 78, 56]))];
    TEXTURES.tower_concrete = [32, 32, t => {
        noise(t, 909, [168, 166, 158], [186, 184, 176]);
        t.each((x, y) => { if (y % 16 === 0) t.px(x, y, [150, 148, 140]); });
        for (let x = 3; x < 32; x += 11) for (let y = 2; y < 32; y += 7) t.tint(x, y, [90, 90, 84], 0.25);
    }];
    TEXTURES.tower_inner = [32, 32, t => noise(t, 910, [112, 110, 104], [132, 130, 124])];
    TEXTURES.stripe_red = [16, 16, t => t.each((x, y) => t.px(x, y, y < 8 ? [204, 54, 44] : [240, 238, 234]))];
    TEXTURES.stack_white = [16, 16, t => t.each((x, y) => t.px(x, y, x % 8 === 0 ? [208, 208, 204] : [234, 234, 230]))];
    TEXTURES.aviation_red = [16, 16, t => t.each((x, y) => t.px(x, y, (x + y) % 5 === 0 ? [255, 160, 150] : [240, 40, 32]))];
    TEXTURES.window_warm = [16, 16, t => t.each((x, y) => t.px(x, y, x % 8 === 0 || y % 8 === 0 ? [60, 62, 66] : [255, 226, 150]))];
    TEXTURES.transformer_tank = [32, 32, t => t.each((x, y) => t.px(x, y, x % 4 === 0 ? [66, 82, 74] : x % 4 === 3 ? [48, 60, 54] : [88, 106, 96]))];
    TEXTURES.galvanized = [16, 16, t => { const r = rng(911); t.each((x, y) => t.px(x, y, mix([150, 156, 160], [186, 190, 194], r()))); }];
    TEXTURES.fence = [16, 16, t => t.each((x, y) => t.px(x, y, (x + y) % 4 === 0 || (x - y + 16) % 4 === 0 ? [150, 156, 160] : [0, 0, 0, 0]))];
    TEXTURES.water_deep = [32, 32, t => { const r = rng(912); t.each((x, y) => t.px(x, y, mix([38, 84, 118], [62, 116, 150], r() * 0.6 + (y % 8 === 0 ? 0.3 : 0)))); }];

    // ---------------------------------------------------------------- the round shells
    // A surface of revolution through [height, radius] points, 1 tile per block around and up.
    function surface(name, x, z, profile, tex, inside, sides) {
        const mesh = H.shape(name, true), n = sides || 48;
        const [W, Ht] = TEXTURES[tex];
        const point = (i, [h, r]) => px([x + r * Math.cos(i * 2 * Math.PI / n), h, z + r * Math.sin(i * 2 * Math.PI / n)]);
        for (let j = 1; j < profile.length; j++) for (let i = 0; i < n; i++) {
            const a = profile[j - 1], b = profile[j];
            // the panel's texture span must stay inside its own tile, or the atlas neighbour bleeds in
            const around = Math.min(W, 2 * Math.PI * Math.max(a[1], b[1]) / n * 16);
            const u0 = Math.min((i * around) % W, W - around), u1 = u0 + around, v0 = Ht - Math.min(Ht, (b[0] - a[0]) * 16);
            const face = [point(i, a), point(i + 1, a), point(i + 1, b), point(i, b)];
            const uv = [[u0, Ht], [u1, Ht], [u1, v0], [u0, v0]];
            if (inside) { face.reverse(); uv.reverse(); }
            mesh.face(face, tex, uv);
        }
    }
    // Containment: a skirt, a ribbed concrete cylinder with four buttresses, a ring girder and a dome
    // with its crane hatch and aviation light; an equipment hatch and a personnel lock on the front.
    function containment(name, x, z, r, wall, rise) {
        H.band(name + '_base', P(x), P(z), P(r - 0.5), P(r + 1.6), P(0.85), P(3), 'concrete_warm', 48);
        vtube(name, x, z, r, 3, wall, 'containment_wall', {seg: 48});
        H.band(name + '_ring_girder', P(x), P(z), P(r - 0.3), P(r + 0.7), P(wall - 1.5), P(wall + 0.2), 'concrete_warm', 48);
        const dome = [];
        for (let j = 0; j <= 12; j++) { const a = j * Math.PI / 24; dome.push([wall + rise * Math.sin(a), r * Math.cos(a) + 0.02]); }
        surface(name + '_dome', x, z, dome, 'dome_shell', false, 48);
        block(name + '_dome_hatch', [x - 1.2, wall + rise - 0.3, z - 1.2], [x + 1.2, wall + rise + 0.6, z + 1.2], 'cladding_grey');
        block('glow_aviation', [x - 0.3, wall + rise + 0.6, z - 0.3], [x + 0.3, wall + rise + 1.1, z + 0.3], 'aviation_red');
        for (let k = 0; k < 4; k++) {
            const a = Math.PI / 4 + k * Math.PI / 2, bx = x + Math.cos(a) * (r + 0.6), bz = z + Math.sin(a) * (r + 0.6);
            block(name + '_buttress', [bx - 1, 3, bz - 1], [bx + 1, wall - 1.5, bz + 1], 'concrete_warm');
        }
        for (let y = 10; y < wall - 3; y += 9) H.band(name + '_tendon', P(x), P(z), P(r - 0.1), P(r + 0.18), P(y), P(y + 0.35), 'concrete_warm', 48);
        // equipment hatch and personnel lock, set into the front of the wall
        const fz = z - r;
        block(name + '_hatch_frame', [x - 3.5, 3, fz - 1.4], [x + 3.5, 11, fz + 1.2], 'concrete_warm');
        block('hatch_door', [x - 2.6, 3.4, fz - 1.5], [x + 2.6, 10.2, fz - 1.4], 'cladding_grey');
        block(name + '_hatch_band', [x - 3.5, 9.6, fz - 1.5], [x + 3.5, 10.2, fz - 1.4], 'stripe_red');
    }
    // A clad building: concrete plinth, white ribbed walls, a navy fascia, window bands, a parapet and a
    // standing-seam roof with louvre boxes. bands: heights (above ground) of the window strips.
    function building(name, x0, z0, x1, z1, h, bands, opt) {
        opt = opt || {};
        const wall = opt.wall || 'cladding';
        block(name + '_plinth', [x0, 0.85, z0], [x1, 2, z1], 'concrete_warm', ['down']);
        block(name + '_wall', [x0 + 0.1, 2, z0 + 0.1], [x1 - 0.1, h - 2, z1 - 0.1], wall, ['down', 'up']);
        block(name + '_fascia', [x0, h - 2, z0], [x1, h - 0.4, z1], opt.band || 'cladding_navy', ['down']);
        block(name + '_parapet', [x0 - 0.15, h - 0.4, z0 - 0.15], [x1 + 0.15, h, z1 + 0.15], 'parapet', []);
        block('roof_' + name, [x0 + 0.4, h - 0.6, z0 + 0.4], [x1 - 0.4, h - 0.3, z1 - 0.4], 'roof_seam', ['down']);
        for (const y of bands || []) {
            block('glazing_' + name, [x0, y, z0], [x1, y + 1.4, z1], 'glazing', ['up', 'down']);
        }
        if (opt.louvres) for (let z = z0 + 3; z + 2 < z1 - 2; z += 6)
            block('louver_' + name, [(x0 + x1) / 2 - 1.5, h - 0.3, z], [(x0 + x1) / 2 + 1.5, h + 1.2, z + 2.4], {all: 'louver', up: 'cladding_grey'});
        if (opt.door) block('door_' + name, [opt.door - 2.5, 2, z0 - 0.15], [opt.door + 2.5, 7, z0], 'cladding_grey');
    }
    // Turbine hall with a raised crane bay: lower side aisles and a taller centre nave with a clerestory.
    function turbineHall(x0, z0, x1, z1, h) {
        const aisle = Math.min(6, (x1 - x0) / 4);
        building('turbine_aisle_w', x0, z0, x0 + aisle, z1, h * 0.62, [h * 0.3], {});
        building('turbine_aisle_e', x1 - aisle, z0, x1, z1, h * 0.62, [h * 0.3], {});
        building('turbine_hall', x0 + aisle, z0, x1 - aisle, z1, h, [h * 0.3, h * 0.72], {louvres: true, door: (x0 + x1) / 2});
        // gable end ribs show the crane-bay frame from the front
        for (let x = x0 + aisle + 3; x < x1 - aisle - 1; x += 4) block('hall_rib', [x, 2, z0 - 0.35], [x + 0.4, h - 2, z0 + 0.1], 'cladding_grey');
    }
    // Vent stack on a lattice: white tube with red and white bands at the top and aviation lights.
    function ventStack(x, z, h, r) {
        vtube('stack', x, z, r, 0.85, h - 6, 'stack_white', {seg: 16});
        vtube('stack_band', x, z, r + 0.05, h - 6, h, 'stripe_red', {seg: 16, noTile: false});
        H.annulus('stack_lip', P(x), P(z), P(r - 0.2), P(r + 0.05), P(h), true, 'cladding_grey', 16);
        for (let k = 0; k < 4; k++) {
            const a = k * Math.PI / 2 + Math.PI / 4, lx = x + Math.cos(a) * (r + 2.5), lz = z + Math.sin(a) * (r + 2.5);
            H.strut('stack_lattice', px([lx, 0.85, lz]), px([x + Math.cos(a) * r, h * 0.62, z + Math.sin(a) * r]), 5);
        }
        for (const y of [h * 0.35, h * 0.62]) H.band('stack_platform', P(x), P(z), P(r), P(r + 1.4), P(y), P(y + 0.25), 'galvanized', 16);
        for (let k = 0; k < 4; k++) { const a = k * Math.PI / 2; block('glow_aviation', [x + Math.cos(a) * (r + 0.1) - 0.25, h - 0.8, z + Math.sin(a) * (r + 0.1) - 0.25], [x + Math.cos(a) * (r + 0.1) + 0.25, h - 0.3, z + Math.sin(a) * (r + 0.1) + 0.25], 'aviation_red'); }
    }
    // Natural-draught cooling tower: a hyperbolic concrete shell on raking X columns over a ring basin,
    // a lining, a red-and-white band and aviation lights at the lip, the spray fill visible through the legs.
    function coolingTower(x, z, r, h) {
        const leg = Math.max(4, h * 0.07), throat = 0.58, top = 0.64;
        const prof = t => r * (throat + (1 - throat) * Math.pow(Math.max(0, 0.76 - t) / 0.76, 1.45) + (top - throat) * Math.pow(Math.max(0, t - 0.78) / 0.22, 2));
        const pts = []; for (let j = 0; j <= 14; j++) { const t = j / 14; pts.push([leg + t * (h - leg), prof(t)]); }
        surface('cooling_tower', x, z, pts, 'tower_concrete', false, 56);
        surface('cooling_tower_inner', x, z, pts.map(([y, rr]) => [y, rr - 0.5]), 'tower_inner', true, 56);
        H.annulus('cooling_tower_lip', P(x), P(z), P(prof(1) - 0.5), P(prof(1) + 0.02), P(h), true, 'tower_concrete', 56);
        surface('cooling_tower_band', x, z, [[h - 5, prof((h - 5 - leg) / (h - leg)) + 0.06], [h, prof(1) + 0.06]], 'stripe_red', false, 56);
        H.annulus('cooling_tower_sill', P(x), P(z), P(prof(0) - 0.5), P(prof(0) + 0.3), P(leg), false, 'tower_concrete', 56);
        const n = Math.round(r * 1.2);
        for (let k = 0; k < n; k++) {
            const a = k * 2 * Math.PI / n, b = a + Math.PI / n, rr = prof(0) - 0.1;
            for (const c of [a - Math.PI / n * 0.5, a + Math.PI / n * 0.5]) {
                H.strut('tower_leg', px([x + Math.cos(c) * (r + 0.5), 1.2, z + Math.sin(c) * (r + 0.5)]), px([x + Math.cos(b - Math.PI / n * 0.5) * rr, leg, z + Math.sin(b - Math.PI / n * 0.5) * rr]), 6);
            }
        }
        H.tube('basin', P(x), P(z), P(r + 1.5), P(0.85), P(1.2), 'water_deep', {seg: 56, cap: 'water_deep', noTile: true});
        H.band('basin_curb', P(x), P(z), P(r + 1.5), P(r + 2.2), P(0.85), P(1.8), 'concrete_warm', 56);
        // spray fill deck inside the legs
        H.band('tower_fill', P(x), P(z), P(1), P(prof(0) - 0.8), P(2.2), P(2.6), 'galvanized', 40);
        for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; block('glow_aviation', [x + Math.cos(a) * prof(1) - 0.3, h + 0.02, z + Math.sin(a) * prof(1) - 0.3], [x + Math.cos(a) * prof(1) + 0.3, h + 0.5, z + Math.sin(a) * prof(1) + 0.3], 'aviation_red'); }
    }
    // Main transformer: tank, radiator banks, conservator drum and three bushings.
    function transformer(x, z, w) {
        block('transformer', [x, 0.85, z], [x + w, 4.2, z + w * 0.7], {all: 'transformer_tank', up: 'cladding_grey'});
        for (const dx of [-1, w]) block('transformer_radiator', [x + dx, 1, z + 0.5], [x + dx + 1, 3.8, z + w * 0.7 - 0.5], 'transformer_tank');
        pipe('transformer_conservator', [[x + 0.6, 5.2, z + w * 0.55], [x + w - 0.6, 5.2, z + w * 0.55]], 0.55, 'cladding_grey', {cap: 'cladding_grey'});
        for (const f of [0.25, 0.5, 0.75]) {
            H.tube('insulator', P(x + w * f), P(z + w * 0.25), P(0.28), P(4.2), P(7), 'ceramic', {seg: 8, cap: 'copper'});
        }
    }
    // Lattice transmission pylon with two cross-arms; the lines are left to the switchyard gantries.
    function pylon(x, z, h) {
        const b = h * 0.13;
        for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) H.strut('pylon', px([x + sx * b, 0.85, z + sz * b]), px([x + sx * 0.5, h, z + sz * 0.5]), 3);
        for (let y = h * 0.2; y < h; y += h * 0.18) {
            const k = b * (1 - y / h) + 0.5 * y / h;
            for (const [a, c] of [[[-k, -k], [k, -k]], [[k, -k], [k, k]], [[k, k], [-k, k]], [[-k, k], [-k, -k]]])
                H.strut('pylon_brace', px([x + a[0], y, z + a[1]]), px([x + c[0], y, z + c[1]]), 2);
        }
        for (const y of [h * 0.7, h * 0.86]) block('pylon_arm', [x - h * 0.24, y, z - 0.3], [x + h * 0.24, y + 0.6, z + 0.3], 'galvanized');
        for (const y of [h * 0.7, h * 0.86]) for (const dx of [-h * 0.22, h * 0.22])
            H.tube('insulator', P(x + dx), P(z), P(0.2), P(y - 1.6), P(y), 'ceramic', {seg: 6});
    }
    // Switchyard gantry bay: two lattice legs and a beam, with insulator strings hanging from it.
    function gantry(x0, x1, z, h) {
        for (const x of [x0, x1]) for (const dz of [-0.6, 0.6]) H.strut('gantry', px([x, 0.85, z + dz]), px([x, h, z + dz]), 3);
        for (const dz of [-0.6, 0.6]) H.strut('gantry', px([x0, h, z + dz]), px([x1, h, z + dz]), 3);
        for (let x = x0 + 2; x < x1 - 1; x += 3) H.tube('insulator', P(x), P(z), P(0.18), P(h - 1.8), P(h), 'ceramic', {seg: 6});
    }
    function tree(x, z, h) {
        vtube('tree_trunk', x, z, 0.25, 0.85, h * 0.45, 'bark', {seg: 6});
        block('tree_crown', [x - h * 0.22, h * 0.4, z - h * 0.22], [x + h * 0.22, h * 0.85, z + h * 0.22], 'foliage');
        block('tree_crown', [x - h * 0.14, h * 0.85, z - h * 0.14], [x + h * 0.14, h, z + h * 0.14], 'foliage');
    }
    function lamp(x, z) {
        vtube('lamp_post', x, z, 0.09, 0.85, 6, 'galvanized', {seg: 6});
        block('lamp_arm', [x, 5.8, z - 0.08], [x + 1.2, 6, z + 0.08], 'galvanized');
        block('glow_lamp', [x + 0.8, 5.55, z - 0.2], [x + 1.4, 5.8, z + 0.2], 'window_warm');
    }
    // Ground: paving everywhere, an asphalt ring road with lane lines, lawns and the controller row.
    function site(w, d, outlets, lawns) {
        const left = -(w >> 1), right = left + w;
        const row = [...'.'.repeat(w)], mid = w >> 1;
        for (const [offset, c] of [[-3, 'L'], [-2, 'I'], [-1, 'M'], [0, '@'], [1, 'O'], [2, 'Q'], [3, 'R']]) row[mid + offset] = c;
        for (let i = 0; i < outlets; i++) row[2 + i * 2] = 'S';
        for (let i = 0; i < w; i++) if (row[i] === '.') block('paving', [left + i, 0, 0], [left + i + 1, 0.85, 1], 'paving_slab', ['down']);
        H.ports(w, 'north', 0, {0: row.join('')});
        block('paving', [left, 0, 1], [right, 0.85, d], 'paving_slab', ['down']);
        for (const [x0, z0, x1, z1] of lawns) block('lawn', [x0, 0.85, z0], [x1, 0.9, z1], 'lawn', ['down']);
        // ring road with centre line
        const road = (x0, z0, x1, z1) => {
            block('road', [x0, 0.85, z0], [x1, 0.92, z1], 'asphalt', ['down']);
            if (x1 - x0 > z1 - z0) for (let x = x0 + 1; x + 2 < x1; x += 5) block('road_line', [x, 0.92, (z0 + z1) / 2 - 0.08], [x + 2.5, 0.94, (z0 + z1) / 2 + 0.08], 'lane_white', ['down']);
            else for (let z = z0 + 1; z + 2 < z1; z += 5) block('road_line', [(x0 + x1) / 2 - 0.08, 0.92, z], [(x0 + x1) / 2 + 0.08, 0.94, z + 2.5], 'lane_white', ['down']);
        };
        road(left + 1, 3, right - 1, 7);
        road(left + 1, 7, left + 5, d - 2);
        road(right - 5, 7, right - 1, d - 2);
        road(left + 5, d - 6, right - 5, d - 2);
        for (let z = 12; z < d - 4; z += 14) { lamp(left + 5.3, z); lamp(right - 6.5, z); }
        // perimeter fence along the sides and back
        for (const [a, b] of [[[left, 1], [left + 0.1, d]], [[right - 0.1, 1], [right, d]], [[left, d - 0.1], [right, d]]])
            block('fence', [a[0], 0.85, a[1]], [b[0], 3, b[1]], 'fence', ['up', 'down']);
        return {left, right};
    }

    // ---------------------------------------------------------------- three sites
    // Coastal single-unit station: no cooling tower, a seawater intake basin and pump house behind.
    BUILD.fission_power_plant_65 = () => {
        const w = 81, d = 65;
        const {left, right} = site(w, d, 3, [[left0(w) + 6, 9, -12, 20], [8, 9, 34, 15]]);
        containment('containment', -22, 32, 12, 34, 10);
        building('aux_building', -38, 18, -27, 48, 18, [8, 13], {wall: 'concrete_warm', band: 'cladding_grey'});
        building('fuel_building', -18, 45, -8, 56, 16, [9], {wall: 'cladding', band: 'cladding_navy'});
        turbineHall(-6, 20, 22, 48, 26);
        building('admin', 26, 9, 36, 17, 12, [4, 8], {door: 31});
        ventStack(-12, 18, 58, 1.6);
        for (const z of [24, 34]) transformer(26, z, 5);
        gantry(31, 36, 22, 12); gantry(31, 36, 40, 12);
        pylon(30, 48, 30);
        // seawater intake: open basin, screen house and pump house, with the circulating water line
        block('intake_basin_curb', [-20, 0.85, 54], [26, 2, 62], 'concrete_warm', ['down']);
        block('intake_water', [-19, 1.2, 55], [25, 1.6, 61], 'water_deep', ['down']);
        building('pump_house', 10, 50, 22, 56, 10, [5], {wall: 'cladding_grey', band: 'cladding_navy'});
        pipe('cw_pipe', [[8, 3, 48], [8, 3, 52], [10, 3, 52]], 0.9, 'cladding_grey');
        pipe('cw_pipe', [[16, 3, 48], [16, 3, 50]], 0.9, 'cladding_grey');
        pipe('steam_line', [[-10, 16, 32], [-6, 16, 32]], 1.0, 'cladding');
        for (const z of [10, 13, 16]) tree(left + 8, z, 6);
        for (const x of [14, 18, 22]) tree(x, 11, 6);
    };
    const left0 = w => -(w >> 1);

    // Inland single-unit station: one tall cooling tower, the unit on the west, switchyard north-east.
    BUILD.fission_power_plant_97 = () => {
        const w = 141, d = 97;
        const L = left0(w);
        const {right} = site(w, d, 5, [[L + 6, 9, -20, 22], [10, 9, 44, 16], [L + 6, 76, -26, 90]]);
        containment('containment', -36, 42, 15, 44, 13);
        building('aux_building', -56, 24, -40, 62, 24, [10, 17], {wall: 'concrete_warm', band: 'cladding_grey'});
        building('fuel_building', -32, 59, -18, 72, 20, [11], {});
        turbineHall(-16, 26, 18, 64, 32);
        building('admin', 50, 9, 66, 22, 16, [5, 10], {door: 58});
        ventStack(-22, 22, 74, 2);
        for (const x of [22, 30, 38]) transformer(x, 30, 5);
        gantry(22, 46, 24, 14); gantry(22, 46, 38, 14);
        pylon(right - 13, 32, 44);
        coolingTower(44, 66, 23, 84);
        building('pump_house', -6, 70, 10, 80, 12, [6], {wall: 'cladding_grey'});
        pipe('cw_pipe', [[0, 3, 64], [0, 3, 75], [-6, 3, 75]], 1.1, 'cladding_grey');
        pipe('cw_pipe', [[10, 3, 75], [21, 3, 75]], 1.1, 'cladding_grey');
        pipe('cw_return', [[14, 6, 60], [24, 6, 60], [24, 6, 66], [21, 6, 66]], 0.9, 'cladding_grey');
        pipe('steam_line', [[-21, 20, 40], [-16, 20, 40]], 1.2, 'cladding');
        for (let k = 0; k < 4; k++) { block('water_tank', [-52 + k * 7, 0.85, 78], [-47 + k * 7, 8, 83], {all: 'stack_white', up: 'cladding_grey'}); }
        for (let x = L + 8; x < -22; x += 5) tree(x, 13, 7);
        for (let x = 12; x < 46; x += 6) tree(x, 12.5, 7);
    };

    // Two-unit station: twin containments and turbine halls, a shared stack, two cooling towers of different
    // heights, a large switchyard with pylons leaving east, and the administration front.
    BUILD.fission_power_plant_129 = () => {
        const w = 201, d = 129;
        const L = left0(w);
        site(w, d, 11, [[L + 6, 9, -30, 22], [34, 8, 94, 11], [L + 6, 112, -20, 122]]);
        for (const [tag, z] of [['a', 40], ['b', 84]]) {
            containment('containment_' + tag, -50, z, 16, 46, 14);
            building('aux_building_' + tag, -76, z - 16, -66, z + 16, 26, [11, 19], {wall: 'concrete_warm', band: 'cladding_grey'});
            turbineHall(-28, z - 15, 10, z + 15, 34);
            pipe('steam_line', [[-34, 22, z], [-28, 22, z]], 1.3, 'cladding');
            for (const dz of [-8, 0, 8]) transformer(13, z + dz - 2, 5.5);
        }
        building('fuel_building', -44, 58, -30, 66, 22, [12], {});
        ventStack(-68, 62, 96, 2.3);
        building('admin', -24, 9, 6, 20, 18, [5, 10, 14], {door: -9});
        building('training_centre', 10, 9, 30, 19, 12, [5, 9], {wall: 'cladding_grey', band: 'cladding_navy', door: 20});
        // switchyard between the halls and the towers, the lines leaving on pylons at the back
        for (let z = 24; z < 108; z += 14) gantry(22, 32, z, 16);
        pylon(10, 118, 46); pylon(26, 118, 46);
        coolingTower(63, 42, 28, 100);
        coolingTower(64, 99, 21, 86);
        building('pump_house', -24, 108, -6, 118, 12, [6], {wall: 'cladding_grey'});
        pipe('cw_pipe', [[10, 3, 30], [18, 3, 30], [18, 3, 36], [35, 3, 36]], 1.3, 'cladding_grey');
        pipe('cw_pipe', [[10, 3, 92], [18, 3, 92], [18, 3, 104], [43, 3, 104]], 1.3, 'cladding_grey');
        pipe('cw_return', [[-6, 6, 113], [36, 6, 113], [36, 6, 102], [43, 6, 102]], 1.0, 'cladding_grey');
        for (let k = 0; k < 6; k++) block('water_tank', [-60 + k * 7, 0.85, 110], [-55 + k * 7, 9, 116], {all: 'stack_white', up: 'cladding_grey'});
        for (let x = L + 8; x < -30; x += 5) tree(x, 13.5, 8);
        for (let x = 36; x < 92; x += 6) tree(x, 9.5, 7);
    };
    return 'fission stations loaded';
})();
