// Stage 4 item icons (docs/STAGE4_ART_PLAN.md section 6) and the diving suit's worn sheets, painted inside
// Blockbench after core.js, gui.js, items.js and stage3_items.js. IUCEStage4Items.all() writes everything.
// Same rules as items.js: transparent ground, light from the upper left, a dark rim in the object's own hue.
// A family keeps one colour from powder to pellet; recycled pellets carry a green arrow, the second generation a
// second dot; every mould is the tool-steel block.
(function () {
    const A = window.IUCEArt, T = window.IUCEItems, Gui = window.IUCEGui;
    const {mix, light, dark, hex} = A;
    const {tone, outline, pile, lump, poly, line, pelletHeap, bottle, sack, mold, rectIn, ring, flake} = T;
    const S3 = window.IUCEStage3Items;
    const WHITE = [255, 255, 255], KRAFT = [188, 148, 98], COPPER = [222, 146, 92], STEEL = [176, 182, 192];
    const GREEN = [84, 190, 96], BRASS = [214, 170, 84];
    const I = {}, DIR = {};
    const put = (id, dir, fn) => { I[id] = fn; DIR[id] = dir; };

    // ---- shapes
    function block(g, c, x0, y0, w, h, d, o) {
        o = o || {};
        poly(g, [[x0, y0 + d], [x0 + d, y0], [x0 + w + d, y0], [x0 + w, y0 + d]], o.top || light(c, 0.3));
        poly(g, [[x0, y0 + d], [x0 + w, y0 + d], [x0 + w, y0 + d + h], [x0, y0 + d + h]], o.front || c);
        poly(g, [[x0 + w, y0 + d], [x0 + w + d, y0], [x0 + w + d, y0 + h], [x0 + w, y0 + d + h]], o.side || dark(c, 0.3));
    }
    function roll(g, c, print) {
        for (let y = 3; y <= 12; y++) for (let x = 2; x <= 11; x++) {
            let col = tone(c, 0.98 - 0.075 * (y - 3) - (y > 10 ? 0.12 : 0));
            if (print && (x === 4 || x === 5 || x === 8)) col = mix(col, print, 0.7);
            g.px(x, y, col);
        }
        g.rect(2, 5, 11, 5, light(c, 0.6));
        for (let y = 2; y <= 13; y++) for (let x = 9; x <= 14; x++) {
            const d = Math.hypot((x + 0.5 - 11.5) / 2.7, (y + 0.5 - 8) / 5.4);
            if (d > 1) continue;
            g.px(x, y, d < 0.2 ? [58, 44, 32] : d < 0.42 ? KRAFT : d > 0.82 ? light(c, 0.2) : (Math.round(d * 9) % 2 ? dark(c, 0.18) : c));
        }
        g.rect(1, 13, 4, 13, light(c, 0.35)); g.rect(0, 14, 3, 14, light(c, 0.2));
    }
    function slab(g, c, y, thick, top) {
        for (let k = thick; k > 0; k--) poly(g, [[1, y + 4 + k], [9, y + k], [15, y + 3 + k], [7, y + 7.5 + k]], dark(c, 0.32));
        poly(g, [[1, y + 4], [9, y], [15, y + 3], [7, y + 7.5]], top || ((x) => tone(c, 0.78 - 0.035 * (x - 1))));
    }
    // a spool of yarn on a paper cone
    function spool(g, c) {
        for (let y = 3; y <= 13; y++) {
            const k = 3 + Math.round((y - 3) * 0.25);
            for (let x = 8 - k; x <= 7 + k; x++) g.px(x, y, (y + x) % 3 === 0 ? dark(c, 0.15) : tone(c, 0.92 - 0.06 * (x - 8 + k)));
        }
        g.rect(6, 1, 9, 2, KRAFT); g.rect(6, 1, 9, 1, light(KRAFT, 0.3));
        g.rect(4, 14, 11, 14, dark(KRAFT, 0.2));
        g.rect(5, 4, 5, 12, light(c, 0.5));
    }
    // a folded bolt of cloth
    function bolt(g, c, pattern) {
        for (let k = 2; k >= 0; k--) {
            const y = 4 + k * 3;
            poly(g, [[1, y + 4], [9, y], [15, y + 3], [7, y + 7]], (x, yy) => {
                const base = tone(c, 0.9 - 0.035 * (x - 1) - 0.06 * k);
                return pattern && pattern(x, yy) ? dark(base, 0.25) : base;
            });
        }
        line(g, 2, 8, 8, 5, light(c, 0.5));
    }
    // a small bin of powder with its scoop mark, for intermediates sold by the drum
    function powder(g, c, seed, grain) { pile(g, seed, c, [[light(c, 0.35), 0.08], [dark(c, 0.25), 0.05]], {height: 8, grain: grain || 0.08}); }
    // small spheres or cylinders for catalysts
    function catalyst(g, c, shape) {
        const at = [[2, 11], [5, 12], [9, 12], [12, 11], [3, 8], [7, 9], [10, 8], [5, 5], [9, 5], [7, 2]];
        for (const [x, y] of at) {
            if (shape === 'ring') { g.rect(x, y, x + 2, y + 2, c); g.px(x + 1, y + 1, dark(c, 0.5)); g.px(x, y, light(c, 0.4)); }
            else { g.rect(x, y, x + 1, y + 1, c); g.px(x, y, light(c, 0.45)); g.px(x + 1, y + 1, dark(c, 0.3)); }
        }
    }
    // a heap of pellets with a recycling arrow badge; gen 2 adds a second dot
    function recycled(g, c, gen) {
        pelletHeap(g, mix(c, [150, 150, 140], 0.25 * gen), 11, light(c, 0.2));
        outline(g);
        g.rect(10, 0, 15, 5, dark(GREEN, 0.45));
        g.rect(11, 1, 14, 4, GREEN);
        line(g, 11, 3, 13, 1, WHITE); g.px(14, 1, WHITE); g.px(13, 2, WHITE);
        g.px(12, 4, gen > 1 ? WHITE : GREEN); g.px(14, 4, gen > 1 ? WHITE : GREEN); g.px(11, 4, WHITE);
    }
    function flakes(g, cs, seed) {
        const r = A.rng(seed);
        const at = [[4, 11], [9, 12], [12, 9], [3, 7], [7, 8], [11, 5], [6, 4], [9, 2]];
        at.forEach(([x, y], i) => flake(g, x + 0.5, y + 0.5, 2.4, 1.6, cs[i % cs.length], r() > 0.5 ? 1 : -1));
    }
    function bar(g, c) {
        for (let y = 2; y <= 13; y++) for (let x = 2; x <= 13; x++) {
            const t = x + y;
            if (t < 12 || t > 18) continue;
            g.px(x, y, tone(c, t < 14 ? 0.95 : t < 16 ? 0.7 : 0.4));
        }
    }

    // ---- powders and solid intermediates (item/component)
    const POWDERS = {crude_pta: 'D8D2C0', pta_powder: 'F2F2EE', bisphenol_a: 'EEE8DC', adipic_acid: 'F0EEE6',
        ammonium_sulfate: 'E6E2D8', nylon_salt: 'ECE6D4', abs_graft_powder: 'E8D6B8', pigment: 'C8584C'};
    let seed = 500;
    for (const [id, c] of Object.entries(POWDERS)) { const s = seed++; put(id, 'component', g => { powder(g, hex(c), s); outline(g, 0.55); }); }
    put('industrial_silicon', 'component', g => {
        lump(g, 6, 9, 4.8, 4.2, [132, 138, 150], 601, {facets: 6, sparkle: 0.12, sparkleColour: [210, 220, 236]});
        lump(g, 11, 11, 3.6, 3, [118, 124, 136], 602, {facets: 5, sparkle: 0.1, sparkleColour: [210, 220, 236]});
        outline(g, 0.5);
    });
    for (const [id, c, shape] of [['silver_catalyst', 'CDD2D8', 'ring'], ['ammoxidation_catalyst', '9C7FB0', 'ball'],
        ['fcc_catalyst', 'D9C9A0', 'ball'], ['reforming_catalyst', '8FB2A4', 'ring']]) {
        put(id, 'component', g => { catalyst(g, hex(c), shape); outline(g, 0.5); });
    }

    // ---- chips and pellets: PET chips are rounded squares, the rest use the pellet heap
    const CHIP = {pet_fiber_chip: 'DCE8EC', pet_film_chip: 'C8DDE8', pet_crystallized_chip: 'F0F0EA',
        pet_bottle_chip: 'B4D4E4', pet_industrial_chip: 'D8D8C8', pa66_chip: 'EEE6CC'};
    for (const [id, c] of Object.entries(CHIP)) put(id, 'component', g => {
        const col = hex(c);
        for (const [x, y] of [[1, 11], [5, 12], [9, 12], [12, 10], [3, 8], [7, 8], [11, 6], [5, 4], [9, 3]]) {
            g.rect(x, y, x + 2, y + 1, col); g.px(x, y, light(col, 0.45)); g.px(x + 2, y + 1, dark(col, 0.3));
        }
        outline(g, 0.55);
    });
    const PELLETS = {san_resin: 'D6D8B8', abs_general_pellet: 'E6D3AC', abs_high_impact_pellet: 'D8BE94',
        abs_plating_pellet: 'C7C2B6', pc_general_pellet: 'B9D3E6', pc_optical_pellet: 'D8ECF6', pmma_pellet: 'C4E6EA'};
    for (const [id, c] of Object.entries(PELLETS)) put(id, 'component', g => { pelletHeap(g, hex(c), 13, light(hex(c), 0.3)); outline(g); });
    const RECYCLED = {pe: '8EAFD4', pp: 'C8B784', pet: 'B4D4E4', ps: 'CCD4E0'};
    for (const [k, c] of Object.entries(RECYCLED)) for (const gen of [1, 2]) put('recycled_' + k + '_' + gen, 'component', g => recycled(g, hex(c), gen));
    for (const [id, c] of [['pet_strand', 'C8DDE8'], ['san_strand', 'D6D8B8']]) put(id, 'component', g => {
        const col = hex(c);
        for (let i = 0; i < 3; i++) for (let x = 1; x <= 14; x++) {
            const y = Math.round(3 + 4 * i + 1.3 * Math.sin(x * 0.7 + i * 1.9));
            g.px(x, y, x % 4 === 1 ? light(col, 0.55) : light(col, 0.18)); g.px(x, y + 1, dark(col, 0.24));
        }
        outline(g);
    });

    // ---- recycling feed
    put('mixed_plastic_flakes', 'component', g => { flakes(g, [hex('8EAFD4'), hex('C8B784'), hex('D4685C'), hex('E8E8E0'), hex('6C9C6C')], 611); outline(g, 0.5); });
    put('pet_flakes', 'component', g => { flakes(g, [hex('9CC4A4'), hex('B4D4E4'), hex('8CB4D0')], 612); outline(g, 0.5); });
    put('clear_pet_flakes', 'component', g => { flakes(g, [hex('DCEEF6'), hex('C4E0EE'), hex('ECF6FA')], 613); outline(g, 0.5); });
    put('mixed_plastic', 'component', g => {
        lump(g, 8, 9, 6.4, 5, [120, 112, 106], 614, {facets: 9, noise: 0.12, sparkle: 0.18, sparkleColour: [200, 120, 90]});
        outline(g, 0.5);
    });

    // ---- rubber and silicone
    put('graft_crumb', 'component', g => { pile(g, 621, hex('E2CCA8'), [[light(hex('E2CCA8'), 0.35), 0.1]], {height: 7, lumpy: true, grain: 0.16}); outline(g, 0.5); });
    put('silicone_gum', 'component', g => { lump(g, 8, 9, 6.2, 4.8, hex('E6ECEE'), 622, {gloss: true, facets: 10, noise: 0.03}); outline(g, 0.5); });
    put('silicone_rubber', 'component', g => {
        const c = hex('D86E58');
        block(g, c, 1, 5, 10, 5, 4);
        g.rect(1, 9, 10, 9, light(c, 0.35));
        outline(g, 0.5);
    });
    put('silicone_seal', 'component', g => {
        const c = hex('D86E58');
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
            const d = Math.hypot((x + 0.5 - 8) / 1.0, (y + 0.5 - 8) / 0.7);
            if (d > 6.8 || d < 4.2) continue;
            g.px(x, y, tone(c, 0.7 - 0.04 * (x + y - 16)));
        }
        outline(g, 0.5);
    });

    // ---- films and sheets
    put('cast_sheet', 'component', g => { slab(g, hex('C8D8E0'), 3, 3); line(g, 3, 7, 9, 4, WHITE); outline(g); });
    put('mdo_film', 'component', g => { roll(g, hex('D4E4EC')); outline(g); });
    put('bopp_film_roll', 'component', g => { roll(g, hex('ECF0F2')); g.rect(3, 4, 8, 4, WHITE); outline(g); });
    put('bopet_film_roll', 'component', g => { roll(g, hex('BCD8E6')); g.rect(3, 4, 8, 4, WHITE); outline(g); });
    put('printed_film', 'component', g => { roll(g, hex('E8ECEE'), [206, 80, 70]); outline(g); });
    put('laminated_film', 'component', g => { roll(g, hex('C4C8CC'), [190, 196, 204]); g.rect(2, 11, 11, 11, [232, 236, 240]); outline(g); });
    put('aluminium_foil', 'component', g => {
        roll(g, [200, 206, 214]);
        for (let x = 2; x <= 11; x += 3) g.px(x, 7, WHITE);
        outline(g);
    });

    // ---- yarn, fibre and cloth
    for (const [id, c] of [['polyester_poy', 'E4ECF0'], ['polyester_yarn', 'F4F6F8'], ['nylon_yarn', 'F0E8D4'], ['pp_yarn', 'D8E4C8']]) {
        put(id, 'component', g => { spool(g, hex(c)); outline(g); });
    }
    put('glass_fiber', 'component', g => {
        const c = [228, 236, 238];
        for (let i = 0; i < 9; i++) line(g, 1 + i, 14, 6 + i, 1 + (i % 3), i % 2 ? c : light(c, 0.4));
        g.rect(2, 7, 13, 8, [214, 200, 150]);
        outline(g, 0.5);
    });
    put('glass_fiber_cloth', 'component', g => { bolt(g, [226, 232, 230], (x, y) => (x + y) % 2 === 0); outline(g); });
    put('filter_cloth', 'component', g => { bolt(g, [214, 214, 200], (x, y) => (x * 2 + y) % 4 === 0); outline(g); });
    put('canvas', 'component', g => { bolt(g, [196, 176, 132], (x, y) => (x + y * 2) % 5 === 0); outline(g); });
    put('parachute_cloth', 'component', g => { bolt(g, [226, 96, 72], (x, y) => x % 4 === 0); outline(g); });
    put('fabric_backing', 'component', g => { bolt(g, [232, 224, 204], (x, y) => (x + y) % 3 === 0); outline(g); });

    // ---- composites
    put('frp_profile', 'component', g => { bar(g, [204, 196, 96]); for (let i = 3; i < 13; i += 3) g.px(i + 1, 15 - i - 1, light([204, 196, 96], 0.5)); outline(g); });
    put('copper_clad_laminate', 'component', g => {
        slab(g, [214, 196, 120], 4, 2, (x) => tone(COPPER, 0.9 - 0.035 * (x - 1)));
        line(g, 3, 8, 9, 5, [255, 214, 170]);
        outline(g);
    });

    // ---- moulds
    put('preform_mold', 'component', g => mold(g, (x, y) => (x >= 6 && x <= 9 && y >= 4 && y <= 11) || (y === 4 && x >= 5 && x <= 10), 81));
    put('float_mold', 'component', g => mold(g, (x, y) => Math.hypot((x + 0.5 - 8) / 5, (y + 0.5 - 7.5) / 3.2) <= 1, 82));
    put('boat_hull_mold', 'component', g => mold(g, (x, y) => y >= 5 && y <= 10 && x >= 3 + (y - 5) * 0.6 && x <= 12 - (y - 5) * 0.2 || (y === 5 && x >= 3 && x <= 13), 83));
    put('large_tank_mold', 'component', g => mold(g, (x, y) => rectIn(4, 5, 11, 11)(x, y) && !((x === 4 || x === 11) && (y === 5 || y === 11)) || (x >= 7 && x <= 8 && y === 4), 84));
    put('gear_mold', 'component', g => mold(g, (x, y) => {
        const d = Math.hypot(x + 0.5 - 8, y + 0.5 - 7.5), a = Math.atan2(y + 0.5 - 7.5, x + 0.5 - 8);
        return d <= (Math.cos(a * 8) > 0 ? 4.6 : 3.6) && d >= 1.4;
    }, 85));

    // ---- PET bottle line
    put('pet_preform', 'component', g => {
        const c = [150, 196, 222];
        for (let y = 4; y <= 14; y++) for (let x = 6; x <= 9; x++) g.px(x, y, tone(c, 0.85 - 0.12 * (x - 6)));
        g.rect(5, 2, 10, 3, [90, 150, 196]); g.rect(5, 2, 10, 2, light([90, 150, 196], 0.3));
        g.rect(7, 14, 8, 14, dark(c, 0.2));
        g.rect(6, 5, 6, 12, light(c, 0.5));
        outline(g);
    });
    put('pet_bottle', 'component', g => { bottle(g, [190, 222, 236], null, 0, [60, 120, 200]); outline(g); });
    put('bottled_water', 'component', g => {
        bottle(g, [190, 222, 236], [120, 180, 230], 0.75, [60, 120, 200], gg => { gg.rect(4, 9, 11, 11, [236, 240, 244]); gg.rect(5, 10, 10, 10, [60, 140, 210]); });
        outline(g);
    });

    // ---- housings and finishing
    put('abs_housing_half', 'component', g => {
        const c = hex('E6D3AC');
        block(g, c, 1, 6, 10, 4, 4);
        g.rect(2, 10, 9, 10, dark(c, 0.45));
        g.rect(1, 10, 10, 10, light(c, 0.35));
        outline(g);
    });
    put('welded_housing', 'component', g => {
        const c = hex('E6D3AC');
        block(g, c, 1, 4, 10, 7, 4);
        g.rect(1, 11, 10, 11, dark(c, 0.15)); g.rect(1, 8, 10, 8, dark(c, 0.3));
        for (let x = 2; x <= 9; x += 2) g.px(x, 8, light(c, 0.4));
        outline(g);
    });
    put('painted_housing', 'component', g => {
        const c = [70, 120, 190];
        block(g, c, 1, 4, 10, 7, 4, {top: light(c, 0.45)});
        g.rect(2, 9, 4, 10, [220, 226, 232]);
        g.px(9, 6, WHITE);
        outline(g);
    });
    put('chrome_trim', 'component', g => {
        bar(g, [210, 218, 228]);
        for (let i = 2; i < 13; i += 2) g.px(i + 1, 14 - i, WHITE);
        outline(g, 0.5);
    });
    put('coating_resin', 'component', g => { T.can(g, [184, 190, 200], [214, 196, 120], gg => gg.rect(6, 8, 9, 10, [150, 120, 60])); outline(g); });

    // ---- packaging and consumer goods
    put('packaging_bag', 'component', g => sackIcon(g, [236, 238, 240], [206, 80, 70]));
    function sackIcon(g, cloth, band) { sack(g, cloth, band, gg => { gg.rect(6, 7, 9, 8, band); gg.px(7, 12, dark(band, 0.3)); }); outline(g); }
    put('electric_fan', 'component', g => {
        const c = [232, 236, 240];
        for (let y = 1; y <= 10; y++) for (let x = 2; x <= 13; x++) {
            const d = Math.hypot(x + 0.5 - 8, y + 0.5 - 5.5);
            if (d > 5.2) continue;
            const a = Math.atan2(y + 0.5 - 5.5, x + 0.5 - 8);
            g.px(x, y, d > 4.4 ? [150, 160, 172] : d < 1.2 ? [90, 96, 106] : (Math.sin(a * 3) > 0.3 ? [120, 180, 220] : [200, 216, 228]));
        }
        g.rect(7, 11, 8, 13, [180, 186, 194]);
        block(g, c, 4, 12, 7, 1, 1);
        outline(g);
    });
    put('rc_car', 'component', g => {
        const c = [214, 70, 60];
        block(g, c, 2, 5, 10, 3, 3, {top: light(c, 0.3)});
        g.rect(5, 4, 8, 5, [60, 110, 160]);
        for (const x of [3, 9]) { g.rect(x, 10, x + 2, 12, [40, 40, 44]); g.px(x + 1, 11, [160, 164, 170]); }
        g.px(12, 3, [60, 60, 66]); g.px(12, 2, [60, 60, 66]);
        outline(g);
    });

    // ---- products
    put('nylon_parachute', 'component', g => {
        const c = [226, 96, 72];
        for (let y = 1; y <= 7; y++) for (let x = 1; x <= 14; x++) {
            const d = Math.hypot((x + 0.5 - 8) / 7, (y + 0.5 - 7.5) / 6.5);
            if (d <= 1 && y <= 7) g.px(x, y, Math.floor((x + 1) / 3) % 2 ? tone(c, 0.85 - 0.04 * x) : tone([244, 240, 232], 0.85 - 0.04 * x));
        }
        for (const x of [2, 6, 10, 13]) line(g, x, 7, 8, 13, [200, 200, 200]);
        g.rect(7, 13, 8, 14, [110, 90, 60]);
        outline(g, 0.5);
    });
    put('engineering_gear', 'component', g => {
        const c = [228, 220, 196];
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
            const d = Math.hypot(x + 0.5 - 8, y + 0.5 - 8), a = Math.atan2(y + 0.5 - 8, x + 0.5 - 8);
            if (d > (Math.cos(a * 8) > 0 ? 7 : 5.6) || d < 1.8) continue;
            g.px(x, y, tone(c, 0.75 - 0.05 * (x + y - 16) / 2));
        }
        outline(g, 0.5);
    });
    put('plastic_boat', 'component', g => {
        const c = [240, 196, 70];
        poly(g, [[1, 7], [15, 7], [12.5, 12], [3, 12]], (x, y) => tone(c, 0.9 - 0.05 * (y - 7)));
        g.rect(2, 7, 14, 7, light(c, 0.5));
        g.rect(3, 8, 13, 9, dark(c, 0.35));
        g.rect(7, 4, 10, 7, KRAFT); g.rect(7, 4, 10, 4, light(KRAFT, 0.3));
        outline(g);
    });

    // ---- diving suit (item/tools)
    const SUIT = [56, 70, 82], VISOR = [120, 190, 220];
    put('diving_helmet', 'tools', g => {
        for (let y = 2; y <= 13; y++) for (let x = 2; x <= 13; x++) {
            const d = Math.hypot(x + 0.5 - 8, y + 0.5 - 8);
            if (d <= 5.8) g.px(x, y, tone(BRASS, 0.85 - 0.04 * (x + y - 16)));
        }
        for (let y = 5; y <= 10; y++) for (let x = 5; x <= 10; x++) if (Math.hypot(x + 0.5 - 8, y + 0.5 - 7.5) <= 2.8) g.px(x, y, mix(VISOR, [30, 50, 70], (y - 5) / 6));
        g.px(6, 6, WHITE);
        g.rect(3, 13, 12, 14, dark(BRASS, 0.3));
        outline(g);
    });
    put('diving_suit', 'tools', g => {
        poly(g, [[4, 2], [12, 2], [14, 6], [12.5, 15], [3.5, 15], [2, 6]], (x) => tone(SUIT, 0.85 - 0.05 * (x - 2)));
        g.rect(5, 2, 10, 3, BRASS); g.rect(5, 2, 10, 2, light(BRASS, 0.4));
        g.rect(4, 8, 11, 8, [240, 200, 60]);
        outline(g);
    });
    put('diving_leggings', 'tools', g => {
        poly(g, [[3, 2], [13, 2], [13, 15], [9, 15], [8, 7], [7, 15], [3, 15]], (x) => tone(SUIT, 0.85 - 0.05 * (x - 3)));
        g.rect(3, 2, 13, 3, dark(SUIT, 0.3));
        g.rect(3, 11, 7, 11, [240, 200, 60]); g.rect(9, 11, 13, 11, [240, 200, 60]);
        outline(g);
    });
    put('diving_fins', 'tools', g => {
        const c = [240, 200, 60];
        for (const ox of [0, 7]) {
            poly(g, [[ox + 2, 3], [ox + 6, 3], [ox + 8, 14], [ox + 1, 14]], (x, y) => tone(c, 0.85 - 0.04 * (y - 3)));
            g.rect(ox + 2, 3, ox + 6, 6, SUIT);
        }
        outline(g);
    });

    // ---- nuclear fuel
    put('fuel_pellet', 'component', g => {
        const c = [70, 74, 72];
        for (const [x, y] of [[3, 9], [7, 10], [10, 7], [5, 5]]) {
            g.rect(x, y, x + 3, y + 3, c); g.rect(x, y, x + 3, y, [120, 200, 110]); g.px(x, y, [170, 240, 150]); g.rect(x + 3, y + 1, x + 3, y + 3, dark(c, 0.4));
        }
        outline(g, 0.5);
    });
    function rod(g, glow) {
        for (let i = 0; i < 12; i++) {
            const x = 2 + i, y = 13 - i;
            g.px(x, y, STEEL); g.px(x + 1, y, dark(STEEL, 0.3)); g.px(x, y - 1, light(STEEL, 0.3));
            if (i > 1 && i < 11 && i % 2) g.px(x + 1, y - 1, glow);
        }
        g.rect(12, 1, 14, 3, [120, 126, 134]); g.rect(1, 12, 3, 14, [120, 126, 134]);
    }
    put('fuel_rod', 'component', g => { rod(g, [120, 210, 110]); outline(g); });
    put('spent_fuel_rod', 'component', g => { rod(g, [100, 170, 220]); outline(g); });
    put('recovered_uranium', 'component', g => { powder(g, [120, 160, 96], 631); outline(g, 0.55); });

    // ---- ceramics and conductors
    put('porcelain_insulator', 'component', g => {
        const c = [236, 236, 228];
        for (let k = 0; k < 4; k++) {
            const y = 3 + k * 3;
            for (let x = 3; x <= 12; x++) g.px(x, y, tone(c, 0.9 - 0.05 * (x - 3)));
            g.rect(4, y + 1, 11, y + 1, dark(c, 0.3));
        }
        g.rect(7, 1, 8, 14, [190, 120, 70]);
        for (let k = 0; k < 4; k++) g.rect(7, 3 + k * 3, 8, 3 + k * 3, c);
        outline(g, 0.5);
    });
    put('iv_conductor', 'component', g => {
        for (let i = 0; i < 3; i++) for (let k = 0; k < 13; k++) {
            const x = 1 + k + i, y = 13 - k + Math.round(Math.sin(k * 0.8 + i * 2));
            g.px(x, y, i === 1 ? [200, 206, 214] : COPPER);
        }
        g.rect(1, 12, 4, 14, [72, 156, 226]);
        outline(g, 0.5);
    });

    // ---- the worn diving suit, on the 64x32 humanoid sheets
    function suitSheets() {
        const g = new Gui.G(64, 32);
        const sh = dark(SUIT, 0.3), hi = light(SUIT, 0.25), band = [240, 200, 60];
        // helmet: brass dome round the whole head with a round visor at the front
        for (let s = 0; s < 4; s++) {
            const x = s * 8;
            for (let y = 8; y <= 15; y++) for (let i = 0; i < 8; i++) g.px(x + i, y, i > 5 ? dark(BRASS, 0.3) : i < 1 ? light(BRASS, 0.3) : BRASS);
        }
        g.rect(8, 0, 15, 7, BRASS); g.rect(16, 0, 23, 7, dark(BRASS, 0.25));
        g.rect(10, 10, 13, 13, VISOR); g.bevel(10, 10, 13, 13, dark(BRASS, 0.5), light(BRASS, 0.4)); g.px(11, 11, WHITE);
        // torso and arms
        const panel = (x0, y0, x1, y1, k) => g.rect(x0, y0, x1, y1, mix(SUIT, sh, k));
        panel(16, 20, 19, 31, 0.3); panel(20, 20, 27, 31, 0); panel(28, 20, 31, 31, 0.3); panel(32, 20, 39, 31, 0.1);
        g.rect(16, 20, 39, 21, BRASS); g.rect(16, 26, 39, 26, band);
        g.rect(20, 16, 27, 19, hi); g.rect(28, 16, 35, 19, sh);
        panel(40, 20, 43, 31, 0.1); panel(44, 20, 47, 31, 0); panel(48, 20, 51, 31, 0.35); panel(52, 20, 55, 31, 0.15);
        g.rect(40, 29, 55, 30, band); g.rect(44, 16, 47, 19, hi); g.rect(48, 16, 51, 19, sh);
        // boots with fins on the leg columns
        for (let s = 0; s < 4; s++) g.rect(s * 4, 27, s * 4 + 3, 31, s === 1 ? band : dark(band, 0.2));
        g.rect(4, 16, 7, 19, dark(band, 0.2)); g.rect(8, 16, 11, 19, dark(band, 0.4));
        const a = Gui.save(g, 'entity/equipment/humanoid/diving_suit.png');
        const l = new Gui.G(64, 32);
        for (let s = 0; s < 4; s++) { l.rect(s * 4, 20, s * 4 + 3, 31, s % 2 ? sh : SUIT); l.rect(s * 4, 26, s * 4 + 3, 26, band); }
        l.rect(4, 16, 7, 19, hi); l.rect(8, 16, 11, 19, sh);
        l.rect(16, 20, 39, 23, SUIT); l.rect(16, 20, 39, 20, sh);
        const b = Gui.save(l, 'entity/equipment/humanoid_leggings/diving_suit.png');
        return [a, b];
    }

    function all() {
        for (const id in I) A.save(A.paint(I[id]), 'item/' + DIR[id] + '/' + id + '.png');
        return {icons: Object.keys(I).length, worn: suitSheets()};
    }
    function preview(path, k, cols) {
        k = k || 5; cols = cols || 16;
        const ids = Object.keys(I), rows = Math.ceil(ids.length / cols), cell = 16 * k + k * 2;
        const cv = document.createElement('canvas');
        cv.width = cols * cell; cv.height = rows * cell;
        const ctx = cv.getContext('2d');
        ctx.imageSmoothingEnabled = false;
        ctx.fillStyle = '#8b8b8b'; ctx.fillRect(0, 0, cv.width, cv.height);
        ids.forEach((id, i) => ctx.drawImage(A.paint(I[id]).canvas(), (i % cols) * cell + k, Math.floor(i / cols) * cell + k, 16 * k, 16 * k));
        A.fs.writeFileSync(path, Buffer.from(cv.toDataURL('image/png').split(',')[1], 'base64'));
        return ids.length;
    }

    window.IUCEStage4Items = {ICONS: I, DIR, all, preview};
    return 'stage 4 items loaded: ' + Object.keys(I).length;
})();
