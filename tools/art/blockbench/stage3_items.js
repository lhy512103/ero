// Item icons for the polyolefin, styrenic, rubber, forming and factory-logistics lines, painted inside
// Blockbench after core.js and items.js. IUCEStage3Items.all() writes every icon.
// Same rules as items.js: transparent ground, light from the upper left, a dark rim in the object's own
// hue. One grade keeps one colour from wet powder to pellet, and every mould is the tool-steel block.
(function () {
    const A = window.IUCEArt, T = window.IUCEItems;
    const {mix, light, dark, hex} = A;
    const {tone, outline, pile, lump, poly, line, pelletHeap, bottle, mold, rectIn, ring} = T;
    const WHITE = [255, 255, 255], DROP = [170, 206, 232], DROP_L = [240, 250, 255];
    const KRAFT = [188, 148, 98], WOOD = [150, 112, 72], COPPER = [222, 146, 92];
    const I = {};

    // ---- shapes

    // A box seen from the upper left: lit top, plain front, shaded right side.
    function block(g, c, x0, y0, w, h, d, o) {
        o = o || {};
        poly(g, [[x0, y0 + d], [x0 + d, y0], [x0 + w + d, y0], [x0 + w, y0 + d]], o.top || light(c, 0.3));
        poly(g, [[x0, y0 + d], [x0 + w, y0 + d], [x0 + w, y0 + d + h], [x0, y0 + d + h]], o.front || c);
        poly(g, [[x0 + w, y0 + d], [x0 + w + d, y0], [x0 + w + d, y0 + h], [x0 + w, y0 + d + h]], o.side || dark(c, 0.3));
    }
    // A flat sheet lying on the ground with a visible front edge.
    function slab(g, c, y, thick, top) {
        poly(g, [[1, y + 4 + thick], [9, y + thick], [15, y + 3 + thick], [7, y + 7.5 + thick]], dark(c, 0.32));
        for (let k = thick - 1; k > 0; k--) poly(g, [[1, y + 4 + k], [9, y + k], [15, y + 3 + k], [7, y + 7.5 + k]], dark(c, 0.32));
        poly(g, [[1, y + 4], [9, y], [15, y + 3], [7, y + 7.5]], top || ((x, yy) => tone(c, 0.78 - 0.035 * (x - 1))));
    }
    function drops(g, at) {
        for (const [x, y] of at) { g.px(x, y, DROP); g.px(x, y - 1, DROP_L); }
    }
    function beads(g, c) {
        for (const [x, y] of [[2, 11], [5, 12], [8, 12], [11, 11], [3, 8], [6, 9], [9, 9], [12, 8], [5, 6], [8, 6], [10, 5], [7, 3]]) {
            g.rect(x, y, x + 1, y + 1, c);
            g.px(x, y, WHITE);
            g.px(x + 1, y + 1, dark(c, 0.24));
        }
    }
    // Three strands of melt as they leave the die, still soft and wavy.
    function strands(g, c) {
        for (let i = 0; i < 3; i++) for (let x = 1; x <= 14; x++) {
            const y = Math.round(3 + 4 * i + 1.3 * Math.sin(x * 0.7 + i * 1.9));
            g.px(x, y, x % 4 === 1 ? light(c, 0.55) : light(c, 0.18));
            g.px(x, y + 1, dark(c, 0.24));
        }
    }
    // A roll of film lying on its side, wound on a cardboard core.
    function roll(g, c, o) {
        o = o || {};
        for (let y = 3; y <= 12; y++) for (let x = 2; x <= 11; x++) {
            let col = tone(c, 0.98 - 0.075 * (y - 3) - (y > 10 ? 0.12 : 0));
            if (o.print && (x === 4 || x === 5 || x === 8)) col = mix(col, o.print, 0.7);
            g.px(x, y, col);
        }
        g.rect(2, 5, 11, 5, light(c, 0.6));
        for (let y = 2; y <= 13; y++) for (let x = 9; x <= 14; x++) {
            const d = Math.hypot((x + 0.5 - 11.5) / 2.7, (y + 0.5 - 8) / 5.4);
            if (d > 1) continue;
            g.px(x, y, d < 0.2 ? [58, 44, 32] : d < 0.42 ? KRAFT : d > 0.82 ? light(c, 0.2) : (Math.round(d * 9) % 2 ? dark(c, 0.18) : c));
        }
        if (o.tail) {
            const n = o.tail;
            for (let k = 0; k < n; k++) {
                const y = 12 + (o.drape ? Math.round(Math.sin(k * 1.3)) : 0);
                g.px(2 - 1 + (k > 2 ? 0 : 0) + (k % 4), y + 1 + (k >> 2), light(c, 0.4));
            }
            g.rect(1, 13, 4, 13, light(c, 0.35));
            g.rect(0, 14, 3, 14, light(c, 0.2));
            if (o.drape) { g.rect(4, 14, 6, 14, c); g.px(7, 13, light(c, 0.35)); }
        }
    }
    // A round bar from a to b, lit along its upper edge.
    function rod(g, ax, ay, bx, by, r, c) {
        const len = Math.hypot(bx - ax, by - ay), ux = (bx - ax) / len, uy = (by - ay) / len;
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
            const px = x + 0.5 - ax, py = y + 0.5 - ay;
            const t = px * ux + py * uy, s = -px * uy + py * ux;
            if (t < 0 || t > len || Math.abs(s) > r) continue;
            g.px(x, y, tone(c, s < -r * 0.45 ? 0.95 : s < 0.1 ? 0.8 : s < r * 0.55 ? 0.55 : 0.3));
        }
    }
    function grade(tint) { return hex(tint); }

    // ---- polyolefin and styrenic grades: wet powder -> powder -> pellet in one colour

    const GRADES = {
        hdpe_injection: ['9CC79C', ['wet_powder', 'powder', 'pellet']],
        hdpe_pipe: ['8EAFD4', ['wet_powder', 'powder', 'pellet']],
        hdpe_blow_molding: ['CCAE78', ['wet_powder', 'powder', 'pellet']],
        hdpe_film: ['AA9BCF', ['raw_powder', 'wet_powder', 'powder', 'pellet']],
        lldpe_film: ['93C4C4', ['raw_powder', 'powder', 'pellet']],
        ldpe_film: ['B6D7D0', ['strand', 'pellet']],
        ldpe_cable: ['D4A37C', ['strand', 'pellet']],
        pp_homopolymer: ['C8B784', ['raw_powder', 'powder', 'pellet']],
        pp_random: ['BCABC9', ['raw_powder', 'powder', 'pellet']],
        pp_impact: ['9CB0C5', ['raw_powder', 'powder', 'pellet']],
        gpps: ['CCD4E0', ['strand', 'pellet']],
    };
    const STAGE = {
        // straight from the reactor: clumped, greyed by catalyst residue
        raw_powder(g, c, seed) {
            const base = mix(c, [132, 128, 122], 0.3);
            pile(g, seed, base, [[dark(base, 0.45), 0.1], [light(c, 0.3), 0.06]], {height: 6, lumpy: true, grain: 0.15});
            outline(g, 0.55);
        },
        // centrifuge cake: darker, slumped, still dripping
        wet_powder(g, c, seed) {
            const base = mix(c, [96, 126, 156], 0.22);
            pile(g, seed, base, [[light(base, 0.3), 0.1]], {height: 7, lumpy: true, grain: 0.1});
            drops(g, [[4, 10], [8, 8], [11, 10], [6, 12]]);
            outline(g, 0.55);
        },
        // dried: a pale, even, free-flowing cone
        powder(g, c, seed) {
            pile(g, seed, light(c, 0.22), [[WHITE, 0.1]], {height: 8, grain: 0.05});
            outline(g, 0.55);
        },
        pellet(g, c) { pelletHeap(g, c, 13, light(c, 0.3)); outline(g); },
        strand(g, c) { strands(g, c); outline(g); },
    };
    let seed = 300;
    for (const [id, [tint, stages]] of Object.entries(GRADES)) {
        for (const stage of stages) {
            const s = seed++;
            I[id + '_' + stage] = g => STAGE[stage](g, grade(tint), s);
        }
    }
    I.eps_wet_beads = g => {
        beads(g, [196, 210, 232]);
        drops(g, [[4, 10], [10, 11], [7, 7]]);
        outline(g, 0.55);
    };
    I.eps_beads = g => { beads(g, [232, 238, 240]); outline(g, 0.55); };
    I.pe_cable_initiator = g => {
        bottle(g, [150, 100, 54], [226, 150, 80], 0.6, [226, 126, 58], g => {
            g.rect(5, 9, 10, 12, [236, 234, 224]);
            poly(g, [[7.5, 9], [9.5, 11], [7.5, 13], [5.5, 11]], [226, 126, 58]);
            g.px(7, 10, [60, 40, 24]);
        });
        outline(g);
    };
    // a cut length of cable: copper core, dark screen, thick crosslinked insulation
    I.xlpe_insulation = g => {
        const c = hex('DE9867');
        rod(g, 1.5, 14, 9, 6.5, 3, c);
        rod(g, 9, 6.5, 11.5, 4, 2, [58, 52, 54]);
        rod(g, 11.5, 4, 14.5, 1, 1.2, COPPER);
        g.px(13, 1, [250, 208, 160]);
        outline(g);
    };

    // ---- rubber

    I.sbr_coagulum = g => {
        const c = hex('CFB69D');
        lump(g, 8, 9, 6.4, 5, c, 91, {gloss: true, noise: 0.04, facets: 9});
        drops(g, [[5, 8], [10, 12], [11, 7]]);
        outline(g, 0.5);
    };
    I.sbr_dewatered_crumb = g => {
        const c = hex('BA9987');
        pile(g, 92, c, [[dark(c, 0.35), 0.16], [light(c, 0.3), 0.08]], {height: 6, lumpy: true, grain: 0.18});
        drops(g, [[9, 10]]);
        outline(g, 0.5);
    };
    I.sbr_dry_crumb = g => {
        const c = hex('AF9078');
        pile(g, 93, light(c, 0.1), [[dark(c, 0.3), 0.12], [light(c, 0.4), 0.1]], {height: 8, grain: 0.14});
        outline(g, 0.5);
    };
    // a pressed bale in its film wrap
    I.sbr_bale = g => {
        const c = hex('D1B19C');
        const speck = k => (x, y) => tone(c, k + ((x * 5 + y * 3) % 7 === 0 ? -0.14 : 0));
        block(g, c, 1, 3, 10, 8, 4, {top: speck(0.9), front: speck(0.68), side: speck(0.36)});
        for (const x of [4, 8]) {
            g.rect(x, 7, x, 14, [232, 236, 240]);
            line(g, x, 6, x + 3, 3, [246, 248, 250]);
        }
        g.rect(1, 7, 10, 7, light(c, 0.45));
        outline(g);
    };
    I.milled_rubber = g => {
        const c = hex('907E83');
        block(g, dark(c, 0.12), 1, 7, 10, 3, 4);
        block(g, c, 2, 3, 9, 3, 4);
        g.rect(2, 7, 10, 7, light(c, 0.4));
        g.rect(1, 11, 10, 11, light(c, 0.25));
        for (const x of [4, 7]) g.px(x, 5, light(c, 0.5));
        outline(g, 0.5);
    };
    I.uncured_rubber_sheet = g => {
        const c = hex('625B6A');
        slab(g, c, 3, 2);
        line(g, 3, 7, 9, 4, light(c, 0.45));
        outline(g, 0.45);
    };
    I.reinforced_rubber_sheet = g => {
        const c = hex('898294');
        slab(g, c, 3, 3, (x, y) => tone(c, 0.78 - 0.035 * (x - 1) + ((x - y + 20) % 3 === 0 ? -0.2 : 0)));
        for (let x = 2; x <= 6; x += 2) g.px(x, 9 + Math.round((x - 1) * 0.55), [226, 214, 180]);
        for (let x = 8; x <= 14; x += 2) g.px(x, 13 - Math.round((x - 7) * 0.55), [226, 214, 180]);
        outline(g, 0.45);
    };
    I.reinforced_rubber_belt = g => {
        const c = hex('716874');
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
            const px = x + 0.5, py = y + 0.5;
            const d = Math.hypot(px - Math.max(5, Math.min(11, px)), (py - 8) * 1.15);
            if (d > 4.6 || d <= 2.3) continue;
            let col = tone(c, py < 8 ? 0.9 - 0.03 * (x - 1) : 0.5 - 0.02 * (x - 1));
            if (d <= 3) col = dark(c, 0.45);
            else if (Math.abs(d - 3.8) < 0.4 && (x + y) % 2 === 0) col = [226, 214, 180];
            g.px(x, y, col);
        }
        outline(g, 0.45);
    };
    I.rubber_tire = g => {
        const c = hex('5A5558');
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
            const dx = x + 0.5 - 8, dy = y + 0.5 - 8, d = Math.hypot(dx, dy);
            if (d > 7 || d < 2.6) continue;
            const a = Math.atan2(dy, dx);
            let col = tone(c, 0.62 - 0.035 * (dx + dy));
            if (d > 5.6) col = Math.round(a * 7) % 2 ? dark(c, 0.4) : tone(c, 0.7 - 0.03 * (dx + dy));
            else if (d < 3.6) col = [176, 182, 190];
            else if (Math.abs(d - 4.6) < 0.45) col = dark(c, 0.25);
            g.px(x, y, col);
        }
        for (const [x, y] of [[5, 4], [4, 5]]) g.px(x, y, light(c, 0.45));
        g.px(6, 6, [226, 230, 236]);
        outline(g, 0.4);
    };

    // ---- formed goods

    I.cast_film_roll = g => { roll(g, hex('96C8CF'), {tail: 4}); outline(g); };
    I.packaging_film = g => { roll(g, hex('DCE6EE'), {tail: 4, print: [214, 110, 70]}); outline(g); };
    I.pvc_soft_film = g => { roll(g, hex('A1B6DC'), {tail: 4, drape: true}); outline(g); };
    // an upright hand roll, glossy and nearly clear
    I.stretch_wrap = g => {
        const c = hex('ACBBDA');
        for (let y = 4; y <= 13; y++) for (let x = 4; x <= 11; x++) g.px(x, y, tone(c, 0.95 - 0.09 * (x - 4)));
        g.rect(6, 5, 6, 12, light(c, 0.7));
        for (let y = 1; y <= 6; y++) for (let x = 3; x <= 12; x++) {
            const d = Math.hypot((x + 0.5 - 8) / 4.4, (y + 0.5 - 4) / 2.4);
            if (d > 1) continue;
            g.px(x, y, d < 0.3 ? [58, 44, 32] : d < 0.52 ? KRAFT : light(c, 0.3 - 0.2 * d));
        }
        for (let y = 7; y <= 14; y++) g.px(12, y, light(c, 0.45), 190);
        g.rect(13, 13, 14, 14, light(c, 0.3), 170);
        g.rect(4, 14, 11, 14, dark(c, 0.3));
        outline(g);
    };
    // a length of window profile, hollow chambers showing at the cut
    I.pvc_profile = g => {
        const c = hex('E4E8EA');
        poly(g, [[2, 8], [9, 1], [15, 1], [8, 8]], light(c, 0.5));
        poly(g, [[8, 8], [15, 1], [15, 8], [8, 15]], (x, y) => tone(c, (x + y) % 23 === 0 ? 0.3 : 0.5));
        line(g, 9, 11, 14, 6, dark(c, 0.3));
        g.rect(2, 8, 7, 14, c);
        g.rect(2, 8, 7, 8, WHITE);
        g.rect(3, 10, 4, 13, [70, 76, 86]); g.rect(6, 10, 6, 13, [70, 76, 86]);
        g.rect(2, 14, 7, 14, dark(c, 0.2));
        outline(g, 0.55);
    };
    I.faux_leather = g => {
        const c = hex('A8684E');
        poly(g, [[2, 4], [13, 3], [14, 12.5], [3, 13.5]], (x, y) =>
            tone(c, 0.76 - 0.03 * (x - 2) - 0.02 * (y - 3) + ((x * 7 + y * 11) % 5 === 0 ? -0.14 : 0)));
        poly(g, [[14, 12.5], [9.5, 13], [14, 8]], [222, 208, 184]);
        line(g, 10, 12, 13, 9, [190, 174, 148]);
        for (let x = 4; x <= 12; x += 2) g.px(x, 5, [236, 214, 178]);
        for (let y = 7; y <= 11; y += 2) g.px(3, y, [236, 214, 178]);
        outline(g);
    };
    I.foam_padding = g => {
        const c = hex('E6ECEA');
        block(g, c, 1, 5, 10, 6, 4, {
            top: (x, y) => (x + y * 2) % 3 === 0 ? [198, 208, 208] : WHITE,
            front: (x, y) => tone(c, 0.7 + ((x * 3 + y * 5) % 7 === 0 ? -0.2 : 0)),
        });
        outline(g, 0.5);
    };
    I.thermoforming_sheet = g => {
        const c = hex('ADCBE3');
        for (let k = 2; k >= 0; k--) {
            const y = 3 + k * 2;
            poly(g, [[1, y + 4.5], [9, y + 0.5], [15, y + 3.5], [7, y + 8]], dark(c, 0.3));
            poly(g, [[1, y + 4], [9, y], [15, y + 3], [7, y + 7.5]], (x, yy) => tone(c, 0.92 - 0.03 * (x - 1) - 0.05 * k));
        }
        line(g, 4, 6, 9, 4, WHITE);
        outline(g);
    };
    // a hinged clamshell standing open
    I.thermoformed_box = g => {
        const c = hex('ABBED7');
        g.rect(4, 2, 13, 8, light(c, 0.25));
        g.rect(4, 2, 13, 2, WHITE);
        g.rect(6, 4, 11, 6, c); g.rect(6, 4, 11, 4, dark(c, 0.2));
        block(g, c, 1, 8, 10, 3, 3, {top: dark(c, 0.3)});
        poly(g, [[1, 11], [4, 8], [14, 8], [11, 11]], dark(c, 0.3));
        g.rect(4, 8, 13, 8, light(c, 0.4));
        g.rect(1, 11, 10, 11, WHITE);
        g.rect(5, 9, 10, 10, dark(c, 0.45));
        outline(g);
    };
    I.plastic_tray = g => {
        const c = hex('89B8B0');
        block(g, c, 1, 6, 10, 3, 5, {top: light(c, 0.4)});
        poly(g, [[3, 10], [6, 7], [9.5, 7], [6.5, 10]], dark(c, 0.35));
        poly(g, [[8, 10], [11, 7], [14, 7], [11, 10]], dark(c, 0.35));
        g.rect(1, 11, 10, 11, light(c, 0.45));
        g.rect(4, 13, 7, 13, dark(c, 0.25));
        outline(g);
    };
    I.plastic_fuel_tank = g => {
        const c = hex('C1A174');
        for (let y = 4; y <= 14; y++) for (let x = 3; x <= 12; x++) {
            if (y === 4 && x > 10) continue;
            g.px(x, y, tone(c, 0.85 - 0.045 * (x - 3)));
        }
        g.rect(6, 2, 11, 2, c); g.rect(6, 2, 10, 2, light(c, 0.3));
        g.px(6, 3, c); g.px(11, 3, dark(c, 0.25));
        g.rect(3, 1, 5, 3, [52, 54, 60]); g.rect(3, 1, 5, 1, [110, 114, 122]);
        line(g, 5, 7, 10, 12, dark(c, 0.25)); line(g, 10, 7, 5, 12, dark(c, 0.25));
        line(g, 5, 6, 10, 11, light(c, 0.3));
        g.rect(3, 14, 12, 14, dark(c, 0.35));
        g.rect(4, 5, 4, 13, light(c, 0.4));
        outline(g);
    };

    // ---- moulds, all the same tool-steel block

    I.sheet_die = g => mold(g, (x, y) =>
        (y >= 5 && y <= 8 && Math.abs(x + 0.5 - 8) <= (y - 4) * 1.25) || (y >= 9 && y <= 10 && x >= 3 && x <= 12), 71);
    I.tank_mold = g => {
        const body = rectIn(4, 6, 11, 11);
        mold(g, (x, y) => (body(x, y) && !((x === 4 || x === 11) && (y === 6 || y === 11)) && !(y === 8 && x >= 6 && x <= 8))
            || (x >= 9 && x <= 10 && y === 5), 72);
    };
    I.tray_mold = g => {
        const outer = rectIn(3, 5, 12, 11), a = rectIn(4, 6, 7, 10), b = rectIn(9, 6, 11, 10);
        mold(g, (x, y) => outer(x, y) && !a(x, y) && !b(x, y), 73);
    };
    I.tire_mold = g => mold(g, ring(8, 8, 2.4, 4.6), 74);
    I.helmet_mold = g => mold(g, (x, y) =>
        (y >= 5 && y <= 10 && Math.hypot(x + 0.5 - 8, y + 0.5 - 10.5) <= 4.8) || (y === 11 && x >= 3 && x <= 12), 75);
    I.package_mold = g => {
        const a = rectIn(3, 5, 7, 11), b = rectIn(9, 5, 12, 11);
        mold(g, (x, y) => ((a(x, y) || b(x, y)) && !((x === 5 || x === 10 || x === 11) && y >= 7 && y <= 9)) || (x === 8 && y === 8), 76);
    };

    // ---- factory logistics

    // a one-tonne bag with four lifting loops
    I.bulk_bag = g => {
        const c = hex('E6DEC6');
        block(g, c, 2, 4, 9, 8, 3, {
            top: (x, y) => tone(c, 0.95), front: (x, y) => tone(c, 0.74 - 0.02 * (x - 2) + ((x + y) % 2 ? 0 : -0.07)),
            side: (x, y) => tone(c, 0.36 + ((x + y) % 2 ? 0 : -0.07)),
        });
        const loop = [60, 116, 186];
        for (const [x, y] of [[2, 6], [10, 6], [5, 3], [13, 3]]) {
            g.px(x, y, loop); g.px(x, y - 1, loop); g.px(x + 1, y - 2, light(loop, 0.3)); g.px(x + 2, y - 1, dark(loop, 0.2));
        }
        g.rect(4, 9, 8, 12, [246, 244, 236]);
        g.rect(5, 10, 7, 10, loop); g.rect(5, 12, 6, 12, [90, 94, 102]);
        g.rect(2, 14, 10, 14, dark(c, 0.3));
        outline(g);
    };
    I.packed_case = g => {
        block(g, KRAFT, 1, 3, 10, 8, 4);
        const tape = [226, 206, 160];
        g.rect(5, 7, 6, 14, tape);
        poly(g, [[5, 7], [9, 3], [11, 3], [7, 7]], light(tape, 0.4));
        g.rect(1, 7, 10, 7, light(KRAFT, 0.4));
        g.rect(8, 9, 9, 11, [70, 54, 38]); g.px(8, 9, KRAFT); g.px(9, 11, KRAFT);
        g.rect(2, 12, 3, 13, [240, 236, 224]);
        outline(g);
    };
    // four cases on a pallet under stretch wrap
    I.packed_pallet = g => {
        block(g, KRAFT, 2, 1, 9, 8, 3);
        g.rect(2, 4, 10, 4, light(KRAFT, 0.4));
        g.rect(2, 8, 10, 8, dark(KRAFT, 0.35)); g.rect(6, 4, 6, 11, dark(KRAFT, 0.35));
        line(g, 11, 8, 13, 6, dark(KRAFT, 0.5));
        for (const [x, y] of [[3, 6], [8, 10]]) line(g, x, y + 1, x + 2, y - 1, [236, 242, 248]);
        g.rect(1, 12, 11, 12, light(WOOD, 0.25));
        poly(g, [[11, 12], [14, 9], [14, 10], [11, 13]], dark(WOOD, 0.2));
        for (const x of [1, 5, 10]) g.rect(x, 13, x + 1, 14, WOOD);
        g.rect(13, 11, 13, 12, dark(WOOD, 0.3));
        outline(g);
    };
    // flattened board and balled-up film for the recycling loop
    I.waste_packaging = g => {
        poly(g, [[1, 11], [8, 8], [15, 11], [8, 14.5]], (x, y) => tone(KRAFT, 0.7 - 0.03 * (x - 1)));
        line(g, 5, 11, 11, 13, dark(KRAFT, 0.35));
        lump(g, 7, 7, 4.6, 3.8, [206, 220, 232], 97, {facets: 9, gloss: true, noise: 0.1});
        line(g, 11, 6, 14, 4, [226, 206, 160]); g.px(14, 5, [190, 170, 120]);
        outline(g);
    };
    // the pinned brass cylinder of a carillon
    I.music_roll = g => {
        const brass = [214, 168, 84];
        for (let y = 4; y <= 12; y++) for (let x = 3; x <= 12; x++) g.px(x, y, tone(brass, 1.0 - 0.09 * (y - 4)));
        g.rect(3, 6, 12, 6, light(brass, 0.6));
        for (const x of [3, 12]) g.rect(x, 4, x, 12, dark(brass, 0.35));
        for (const [x, y] of [[5, 5], [8, 5], [10, 7], [6, 8], [9, 9], [5, 10], [7, 11], [11, 10], [10, 4]]) {
            g.px(x, y, [255, 244, 190]); g.px(x, y + 1, [110, 78, 34]);
        }
        for (const x of [1, 13]) { g.rect(x, 7, x + 1, 9, [150, 156, 166]); g.rect(x, 7, x + 1, 7, [210, 214, 222]); }
        outline(g);
    };
    I.hard_hat = g => {
        const c = [240, 190, 52];
        for (let y = 3; y <= 10; y++) for (let x = 2; x <= 13; x++) {
            const d = Math.hypot((x + 0.5 - 8) / 5.8, (y + 0.5 - 10.5) / 7.4);
            if (d <= 1) g.px(x, y, tone(c, 0.9 - 0.045 * (x - 2) - 0.02 * (y - 3)));
        }
        for (let y = 3; y <= 9; y++) { g.px(7, y, light(c, 0.5)); g.px(8, y, light(c, 0.2)); g.px(9, y, dark(c, 0.15)); }
        g.rect(1, 11, 15, 11, light(c, 0.2)); g.rect(2, 12, 15, 12, dark(c, 0.3));
        g.rect(11, 11, 15, 11, c);
        g.px(4, 6, WHITE); g.px(5, 5, WHITE);
        g.rect(4, 13, 11, 13, [58, 62, 66]);
        outline(g);
    };
    I.raincoat = g => {
        const c = [58, 143, 149], band = [214, 226, 176];
        poly(g, [[4, 5], [1, 11], [3.5, 12.5], [5.5, 8]], (x, y) => tone(c, 0.78));
        poly(g, [[12, 5], [15, 11], [12.5, 12.5], [10.5, 8]], (x, y) => tone(c, 0.38));
        poly(g, [[4, 4], [12, 4], [12.6, 15], [3.4, 15]], (x, y) => tone(c, 0.8 - 0.05 * (x - 4)));
        for (let y = 1; y <= 5; y++) for (let x = 5; x <= 10; x++) {
            const d = Math.hypot((x + 0.5 - 8) / 3, (y + 0.5 - 3.4) / 2.7);
            if (d <= 1) g.px(x, y, d < 0.5 && y > 2 ? [26, 54, 60] : tone(c, 0.9 - 0.08 * (x - 5)));
        }
        g.rect(8, 6, 8, 14, dark(c, 0.4));
        g.rect(7, 6, 7, 14, light(c, 0.35));
        for (let x = 4; x <= 12; x++) if (x !== 8) g.px(x, 11, band);
        g.px(2, 10, band); g.px(3, 11, band); g.px(13, 11, band); g.px(14, 10, band);
        g.rect(5, 13, 6, 13, dark(c, 0.3)); g.rect(10, 13, 11, 13, dark(c, 0.3));
        outline(g);
    };

    function all() {
        for (const id in I) A.save(A.paint(I[id]), 'item/component/' + id + '.png');
        return Object.keys(I).length;
    }
    // a contact sheet on inventory grey for judging the set outside the game
    function preview(path, k, cols) {
        k = k || 6; cols = cols || 12;
        const ids = Object.keys(I), rows = Math.ceil(ids.length / cols), cell = 16 * k + k * 2;
        const cv = document.createElement('canvas');
        cv.width = cols * cell; cv.height = rows * cell;
        const ctx = cv.getContext('2d');
        ctx.imageSmoothingEnabled = false;
        ctx.fillStyle = '#8b8b8b'; ctx.fillRect(0, 0, cv.width, cv.height);
        ids.forEach((id, i) => ctx.drawImage(A.paint(I[id]).canvas(), (i % cols) * cell + k, Math.floor(i / cols) * cell + k, 16 * k, 16 * k));
        A.fs.writeFileSync(path, Buffer.from(cv.toDataURL('image/png').split(',')[1], 'base64'));
        return ids;
    }

    window.IUCEStage3Items = {ICONS: I, all, preview};
})();
