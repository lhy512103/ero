// Controller fronts and GUI schematics of the nine large plants, redrawn in the steel-casing look of the
// 11-12..11-27 machines. Pipes follow one colour code: feed blue, product green, steam/gas white, heat orange.
// The 120x42 panels get a six-frame _progress overlay that runs along the process lines; the 160x78 storage and
// clock panels keep the screen areas the GUI writes text into.
// Load core.js and gui.js first, then this file; run IUCEPlantPanels.all().
(function () {
    const A = window.IUCEArt;
    const { G, save, parts } = window.IUCEGui;
    const { sheet, rowsOf, roller } = parts;
    const { mix, light, dark, HOT, COPPER, STEEL, FRAME } = A;

    const FEED = [96, 156, 220], PROD = [122, 200, 124], STEAM = [226, 232, 236], HEAT = [240, 142, 58];
    const BG = [20, 31, 38], SCREEN = [26, 40, 48], GRID = [33, 49, 57], RIM_L = [118, 134, 140], RIM_D = [34, 46, 52];
    const SH = [112, 128, 136], SH_D = [56, 70, 78], FR = [78, 92, 98], MOTOR = [70, 102, 140];
    const BRICK = [132, 74, 54], FIRE = [40, 26, 22], BRASS = [205, 160, 82], FILM = [190, 222, 236];

    function base(seed) {
        const g = new G(120, 42);
        g.rect(0, 0, 119, 41, BG);
        g.grain(2, 2, 117, 39, SCREEN, seed, 0.1);
        for (let x = 8; x < 116; x += 8) for (let y = 3; y < 36; y += 2) g.px(x, y, GRID);
        for (let y = 8; y < 36; y += 8) for (let x = 3; x < 117; x += 2) g.px(x, y, GRID);
        g.bevel(0, 0, 119, 41, RIM_L, RIM_D);
        g.bevel(1, 1, 118, 40, RIM_D, [60, 76, 82]);
        g.rect(2, 36, 117, 37, FR);
        g.rect(2, 38, 117, 39, SH_D);
        for (let x = 4; x < 117; x += 6) g.px(x, 36, SH);
        return g;
    }
    function shell(g, x0, y0, x1, y1, c) {
        c = c || SH;
        g.rect(x0, y0, x1, y1, c);
        g.rect(x0, y0, x1, y0, light(c, 0.2));
        g.rect(x0, y0, x0, y1, light(c, 0.3));
        g.rect(x1, y0, x1, y1, dark(c, 0.4));
        g.rect(x0, y1, x1, y1, dark(c, 0.5));
    }
    function vessel(g, x0, y0, x1, y1, c) {
        c = c || SH;
        shell(g, x0, y0, x1, y1, c);
        if (x1 - x0 > 3) g.rect(x0 + 1, y0 - 1, x1 - 1, y0 - 1, light(c, 0.15));
        g.rect(x0 + 1, y1 - 2, x1 - 1, y1 - 2, dark(c, 0.25));
    }
    function column(g, x0, y0, x1, y1, c) {
        vessel(g, x0, y0, x1, y1, c);
        for (let y = y0 + 3; y < y1 - 2; y += 3) g.rect(x0 + 1, y, x1 - 1, y, dark(c || SH, 0.3));
    }
    function heaters(g, xs, y0, y1, f) {
        xs.forEach((x, i) => {
            const on = f !== undefined;
            const c = on ? (((i + f) % 3) === 0 ? HOT[1] : HOT[2]) : dark(HEAT, 0.45);
            g.rect(x, y0, x + 1, y1, c);
        });
    }
    function flame(g, x0, x1, y, f) {
        for (let x = x0; x <= x1; x++) {
            const h = 1 + ((x * 7 + f * 3) % 3);
            for (let k = 0; k < h; k++) g.px(x, y - k, HOT[k === 0 ? 2 : k === 1 ? 1 : 0]);
        }
    }
    function walk(points, fn) {
        let s = 0;
        for (let i = 1; i < points.length; i++) {
            const [ax, ay] = points[i - 1], [bx, by] = points[i];
            const dx = Math.sign(bx - ax), dy = Math.sign(by - ay), n = Math.max(Math.abs(bx - ax), Math.abs(by - ay));
            for (let k = i === 1 ? 0 : 1; k <= n; k++) fn(ax + dx * k, ay + dy * k, s++, dx, dy);
        }
    }
    function pipe(g, points, c) {
        walk(points, (x, y, s, dx) => {
            g.px(x, y, mix(c, SH_D, 0.4));
            if (dx) g.px(x, y + 1, dark(c, 0.65)); else g.px(x + 1, y, dark(c, 0.65));
        });
    }
    function flow(g, points, c, f) {
        walk(points, (x, y, s) => {
            const k = ((s - f) % 6 + 6) % 6;
            if (k === 0) g.px(x, y, light(c, 0.4));
            else if (k === 1) g.px(x, y, c);
        });
    }

    const PANELS = {};

    PANELS.ethylene_cracker = {
        seed: 161,
        draw(g) {
            for (const x0 of [5, 16, 27]) {
                shell(g, x0, 19, x0 + 9, 35, BRICK);
                g.rect(x0 + 2, 26, x0 + 7, 33, FIRE);
                g.bevel(x0 + 2, 26, x0 + 7, 33, dark(BRICK, 0.6), light(BRICK, 0.2));
                shell(g, x0 + 2, 12, x0 + 7, 18, SH);
                for (let y = 14; y < 18; y += 2) g.rect(x0 + 3, y, x0 + 6, y, SH_D);
            }
            vessel(g, 41, 19, 47, 35);
            shell(g, 52, 22, 74, 32, MOTOR);
            roller(g, 58, 27, 4, 0); roller(g, 68, 27, 4, 0);
            shell(g, 78, 13, 85, 35, [96, 130, 150]);
            for (let y = 16; y < 34; y += 3) g.rect(79, y, 84, y, [70, 100, 118]);
            column(g, 89, 9, 94, 35); column(g, 97, 6, 102, 35); column(g, 105, 11, 110, 35);
            g.rect(114, 5, 114, 35, SH); g.rect(115, 5, 115, 35, SH_D); g.px(114, 4, dark(HEAT, 0.3));
        },
        flows: [
            [[[2, 10], [36, 10]], FEED], [[[10, 10], [10, 11]], FEED], [[[21, 10], [21, 11]], FEED], [[[32, 10], [32, 11]], FEED],
            [[[37, 27], [40, 27]], HEAT],
            [[[44, 18], [44, 13], [58, 13], [58, 21]], STEAM], [[[75, 27], [77, 27]], STEAM],
            [[[86, 30], [88, 30]], FEED], [[[95, 30], [96, 30]], FEED], [[[103, 30], [104, 30]], FEED],
            [[[91, 7], [91, 3], [112, 3]], PROD], [[[99, 4], [99, 3]], PROD], [[[107, 9], [107, 3]], PROD],
            [[[111, 33], [113, 33]], STEAM],
        ],
        anim(g, f) {
            for (const x0 of [5, 16, 27]) flame(g, x0 + 2, x0 + 7, 33, f + x0);
            roller(g, 58, 27, 4, f * Math.PI / 6); roller(g, 68, 27, 4, -f * Math.PI / 6);
            g.px(114, 4, HOT[1]); g.px(114, 3 - f % 2, HOT[2]);
        },
    };

    PANELS.blown_film_tower = {
        seed: 631,
        draw(g) {
            g.rect(24, 4, 57, 4, FR);
            for (const x of [24, 56]) g.rect(x, 4, x + 1, 35, FR);
            for (const y of [12, 20, 28]) { g.rect(24, y, 29, y, FR); g.rect(52, y, 57, y, FR); }
            shell(g, 2, 25, 6, 35, MOTOR);
            shell(g, 7, 28, 30, 32, SH);
            heaters(g, [10, 14, 18, 22, 26], 27, 33);
            shell(g, 12, 18, 18, 24, SH); g.rect(14, 25, 16, 27, SH_D);
            shell(g, 31, 30, 49, 35, SH_D);
            for (let y = 6; y <= 29; y++) {
                const r = Math.round(3 + 9 * Math.sin((y - 6) * Math.PI / 24));
                g.rect(40 - r, y, 40 + r, y, mix(FILM, SCREEN, 0.55));
                g.px(40 - r, y, FILM); g.px(40 + r, y, dark(FILM, 0.25));
            }
            for (let k = 0; k <= 8; k++) { g.px(29 + k, 13 - Math.round(k * 0.75), FR); g.px(51 - k, 13 - Math.round(k * 0.75), FR); }
            roller(g, 38, 4, 2, 0); roller(g, 43, 4, 2, 0);
            shell(g, 86, 32, 106, 35, SH_D);
            roller(g, 96, 24, 7, 0);
            roller(g, 111, 29, 3, 0);
        },
        flows: [
            [[[2, 21], [11, 21]], FEED],
            [[[40, 1], [62, 1], [62, 24], [88, 24]], PROD],
            [[[50, 33], [54, 33]], STEAM],
        ],
        anim(g, f) {
            heaters(g, [10, 14, 18, 22, 26], 27, 33, f);
            for (let y = 6; y <= 29; y++) {
                if ((y + f) % 6) continue;
                const r = Math.round(3 + 9 * Math.sin((y - 6) * Math.PI / 24));
                g.rect(41 - r, y, 39 + r, y, light(FILM, 0.3));
            }
            roller(g, 96, 24, 7, f * Math.PI / 6);
        },
    };

    PANELS.extrusion_line = {
        seed: 632,
        draw(g) {
            shell(g, 2, 20, 8, 32, MOTOR);
            shell(g, 9, 21, 13, 31, SH_D);
            shell(g, 14, 23, 40, 27, SH);
            heaters(g, [18, 23, 28, 33], 22, 28);
            shell(g, 16, 12, 22, 19, SH); g.rect(18, 20, 20, 22, SH_D);
            shell(g, 41, 20, 46, 30, SH_D);
            g.rect(50, 21, 78, 31, [34, 70, 96]);
            g.rect(49, 20, 79, 20, light(SH, 0.3)); g.rect(49, 21, 49, 31, SH); g.rect(79, 21, 79, 31, SH);
            g.rect(49, 32, 79, 32, SH_D);
            g.rect(50, 17, 78, 17, SH);
            for (let x = 51; x < 78; x += 4) g.px(x, 18, light(FEED, 0.3));
            for (const x of [52, 76]) g.rect(x, 33, x, 35, FR);
            g.rect(82, 14, 82, 35, FR); g.rect(96, 14, 96, 35, FR);
            shell(g, 83, 16, 95, 21, [60, 60, 62]); shell(g, 83, 27, 95, 32, [60, 60, 62]);
            shell(g, 99, 13, 109, 18, [214, 124, 40]);
            g.rect(110, 28, 117, 28, FR);
            for (let x = 111; x < 118; x += 3) g.px(x, 27, SH);
        },
        flows: [
            [[[19, 3], [19, 11]], FEED],
            [[[47, 24], [117, 24]], PROD],
        ],
        anim(g, f) {
            heaters(g, [18, 23, 28, 33], 22, 28, f);
            for (let x = 51; x < 78; x += 4) g.px(x, 19 + (x + f) % 2, STEAM);
            for (let x = 84 + f % 3; x < 95; x += 3) { g.px(x, 21, STEAM); g.px(x, 27, STEAM); }
            roller(g, 104, 24, 4, f * Math.PI / 6);
        },
    };

    const robotX = f => 47 - [0, 6, 12, 18, 12, 6][f];
    PANELS.injection_island = {
        seed: 633,
        draw(g) {
            shell(g, 8, 29, 108, 34, SH_D);
            g.rect(25, 13, 58, 13, light(SH, 0.35)); g.rect(25, 25, 58, 25, light(SH, 0.35));
            shell(g, 12, 14, 24, 26, MOTOR);
            g.rect(25, 19, 35, 21, light(SH, 0.25));
            shell(g, 36, 11, 40, 27, SH); shell(g, 51, 11, 55, 27, SH);
            shell(g, 41, 15, 45, 24, BRASS); shell(g, 46, 15, 50, 24, BRASS);
            g.rect(44, 18, 47, 21, FIRE);
            g.rect(56, 20, 58, 21, SH);
            shell(g, 59, 19, 92, 23, SH);
            heaters(g, [63, 69, 75, 81, 87], 18, 24);
            shell(g, 84, 8, 92, 15, SH); g.rect(87, 16, 89, 18, SH_D);
            shell(g, 93, 15, 104, 27, MOTOR);
            g.rect(28, 3, 72, 4, FR); g.rect(70, 3, 71, 28, FR);
        },
        idle(g) { g.rect(47, 5, 48, 9, light(SH, 0.4)); g.rect(45, 10, 50, 10, HEAT); },
        flows: [
            [[[88, 2], [88, 7]], FEED],
            [[[45, 28], [3, 28]], PROD],
            [[[52, 9], [52, 6], [66, 6], [66, 18]], FEED],
        ],
        anim(g, f) {
            heaters(g, [63, 69, 75, 81, 87], 18, 24, f);
            const x = robotX(f);
            g.rect(x, 5, x + 1, 9, light(SH, 0.4)); g.rect(x - 2, 10, x + 3, 10, HEAT);
            if (f >= 2 && f <= 4) g.rect(x - 1, 11, x + 2, 12, PROD);
            g.rect(44, 18, 47, 21, f === 0 ? HOT[2] : f === 1 ? HOT[3] : dark(PROD, 0.2));
        },
    };

    PANELS.polyolefin_complex = {
        seed: 314,
        draw(g) {
            shell(g, 9, 32, 18, 35, MOTOR);
            vessel(g, 27, 16, 34, 35);
            column(g, 38, 6, 44, 35);
            vessel(g, 52, 16, 62, 35);
            shell(g, 49, 9, 65, 15, SH); g.rect(50, 8, 64, 8, light(SH, 0.15));
            shell(g, 68, 27, 74, 35, MOTOR);
            shell(g, 75, 29, 96, 32, SH);
            heaters(g, [78, 83, 88, 93], 28, 33);
            shell(g, 97, 25, 103, 35, MOTOR);
            vessel(g, 106, 8, 115, 24);
            for (let k = 0; k < 6; k++) g.rect(106 + k, 25 + k, 115 - k, 25 + k, k % 2 ? SH_D : SH);
            for (const x of [106, 115]) g.rect(x, 24, x, 35, FR);
        },
        flows: [
            [[[2, 33], [8, 33]], FEED],
            [[[6, 31], [6, 8], [11, 8], [11, 31], [16, 31], [16, 8], [21, 8], [21, 31]], FEED],
            [[[22, 20], [26, 20]], PROD],
            [[[30, 14], [30, 3], [41, 3], [41, 4]], STEAM],
            [[[35, 28], [37, 28]], PROD],
            [[[45, 30], [51, 30]], PROD],
            [[[57, 7], [57, 3], [66, 3], [66, 26]], STEAM],
            [[[63, 31], [67, 31]], PROD],
            [[[100, 24], [100, 4], [110, 4], [110, 6]], PROD],
            [[[116, 33], [117, 33]], PROD],
        ],
        over(g) { for (const x of [6, 11, 16, 21]) for (const y of [13, 19, 25]) g.rect(x - 1, y, x + 2, y, COPPER[2]); },
        anim(g, f) {
            heaters(g, [78, 83, 88, 93], 28, 33, f);
            for (let n = 0; n < 6; n++) g.px(54 + (n * 3 + f) % 7, 33 - (n * 5 + f * 3) % 15, light(PROD, 0.4));
        },
    };

    PANELS.chlor_alkali_vcm_complex = {
        seed: 315,
        draw(g) {
            shell(g, 3, 6, 13, 16, [150, 160, 168]);
            for (const y of [9, 12]) g.rect(5, y, 11, y, SH_D);
            g.rect(8, 17, 9, 19, COPPER[2]);
            shell(g, 3, 20, 29, 34, SH_D);
            for (let x = 5; x <= 27; x += 2) g.rect(x, 22, x, 32, x % 4 === 1 ? [70, 110, 160] : [200, 206, 210]);
            vessel(g, 33, 16, 39, 35, [120, 150, 120]);
            column(g, 44, 6, 50, 35);
            shell(g, 55, 17, 73, 35, BRICK);
            g.rect(57, 24, 71, 33, FIRE);
            g.rect(63, 4, 64, 16, SH); g.rect(65, 4, 65, 16, SH_D);
            column(g, 79, 8, 85, 35);
            for (const y0 of [20, 29]) {
                shell(g, 91, y0, 114, y0 + 5, SH);
                g.px(91, y0, SCREEN); g.px(114, y0, SCREEN); g.px(91, y0 + 5, SCREEN); g.px(114, y0 + 5, SCREEN);
            }
            for (const x of [95, 110]) g.rect(x, 26, x + 1, 28, FR);
        },
        flows: [
            [[[16, 3], [16, 19]], FEED],
            [[[24, 19], [24, 12], [36, 12], [36, 15]], STEAM],
            [[[40, 26], [43, 26]], FEED],
            [[[51, 30], [54, 30]], FEED],
            [[[58, 26], [70, 26], [70, 30], [58, 30]], HEAT],
            [[[74, 22], [78, 22]], HEAT],
            [[[82, 7], [82, 3], [102, 3], [102, 19]], PROD],
            [[[86, 31], [90, 31]], STEAM],
            [[[115, 22], [117, 22]], PROD],
        ],
        anim(g, f) {
            flame(g, 57, 71, 33, f);
            for (let x = 6; x <= 26; x += 4) g.px(x, 31 - (x + f * 3) % 9, STEAM);
        },
    };

    function panel(def, f) {
        if (f < 0) {
            const g = base(def.seed);
            def.draw(g);
            for (const [pts, c] of def.flows) pipe(g, pts, c);
            if (def.over) def.over(g);
            if (def.idle) def.idle(g);
            return g;
        }
        const g = new G(120, 42);
        for (const [pts, c] of def.flows) flow(g, pts, c, f);
        if (def.anim) def.anim(g, f);
        return g;
    }

    // ---- 16x16 controller fronts
    const FRONTS = {};
    const win = [24, 38, 46];
    FRONTS.ethylene_cracker = g => {
        A.casing(g, 161); A.recess(g, 2, 2, 13, 12, win);
        g.rect(3, 6, 6, 11, BRICK); g.rect(4, 8, 5, 10, FIRE); g.px(4, 10, HOT[2]); g.px(5, 9, HOT[1]);
        g.rect(4, 4, 5, 5, SH);
        for (const [x, y] of [[8, 4], [11, 3]]) { g.rect(x, y, x + 1, 11, STEEL[3]); g.rect(x + 1, y, x + 1, 11, STEEL[1]); for (let r = y + 2; r < 11; r += 2) g.px(x, r, STEEL[1]); }
        g.rect(8, 3, 11, 3, PROD); A.lamp(g, 11, 13, false); g.rect(3, 14, 8, 14, FEED);
    };
    FRONTS.blown_film_tower = g => {
        A.casing(g, 631); A.recess(g, 2, 2, 13, 12, win);
        for (let y = 4; y <= 10; y++) { const r = Math.round(1 + 3 * Math.sin((y - 4) * Math.PI / 7)); g.rect(8 - r, y, 7 + r, y, mix(FILM, win, 0.45)); g.px(8 - r, y, FILM); g.px(7 + r, y, dark(FILM, 0.2)); }
        g.rect(6, 3, 9, 3, STEEL[3]); g.rect(5, 11, 10, 11, STEEL[2]);
        A.lamp(g, 11, 13, false); g.rect(3, 14, 8, 14, PROD);
    };
    FRONTS.extrusion_line = g => {
        A.casing(g, 632); A.recess(g, 2, 3, 13, 11, win);
        g.rect(3, 6, 10, 8, STEEL[3]); g.rect(3, 8, 10, 8, STEEL[1]);
        for (const x of [4, 6, 8]) g.rect(x, 5, x, 9, dark(HEAT, 0.2));
        g.rect(4, 4, 5, 4, STEEL[2]); g.rect(11, 7, 12, 7, PROD);
        A.lamp(g, 11, 13, false); g.rect(3, 14, 8, 14, FEED);
    };
    FRONTS.injection_island = g => {
        A.casing(g, 633); A.recess(g, 2, 3, 13, 11, win);
        g.rect(4, 4, 4, 10, STEEL[3]); g.rect(9, 4, 9, 10, STEEL[3]);
        g.rect(5, 5, 8, 9, BRASS); g.rect(6, 6, 7, 8, FIRE);
        g.rect(10, 7, 12, 7, STEEL[2]); g.px(12, 7, dark(HEAT, 0.1));
        A.lamp(g, 11, 13, false); g.rect(3, 14, 8, 14, PROD);
    };
    FRONTS.polyolefin_complex = g => {
        A.casing(g, 314); A.recess(g, 2, 2, 13, 12, win);
        for (const x of [3, 5, 7]) g.rect(x, 4, x, 10, FEED);
        g.rect(3, 4, 5, 4, FEED); g.rect(5, 10, 7, 10, FEED);
        g.rect(9, 5, 12, 10, STEEL[3]); g.rect(12, 5, 12, 10, STEEL[1]); g.rect(10, 4, 11, 4, STEEL[3]);
        for (const [x, y] of [[10, 7], [11, 9]]) g.px(x, y, PROD);
        A.lamp(g, 11, 13, false); g.rect(3, 14, 8, 14, PROD);
    };
    FRONTS.chlor_alkali_vcm_complex = g => {
        A.casing(g, 315); A.recess(g, 2, 2, 13, 12, win);
        for (let x = 3; x <= 8; x++) g.rect(x, 6, x, 11, x % 2 ? [200, 206, 210] : [70, 110, 160]);
        g.rect(3, 4, 8, 4, COPPER[2]);
        g.rect(10, 3, 11, 11, STEEL[3]); g.rect(11, 3, 11, 11, STEEL[1]);
        for (let y = 5; y < 11; y += 2) g.px(10, y, STEEL[1]);
        A.lamp(g, 11, 13, false); g.rect(3, 14, 8, 14, STEAM);
    };
    FRONTS.silo_tower = g => {
        A.casing(g, 759); A.recess(g, 2, 2, 13, 13, win);
        g.rect(5, 4, 10, 8, STEEL[3]); g.rect(10, 4, 10, 8, STEEL[1]); g.rect(5, 4, 5, 8, STEEL[4]);
        g.rect(6, 3, 9, 3, STEEL[2]);
        g.rect(6, 9, 9, 9, STEEL[2]); g.rect(7, 10, 8, 10, STEEL[1]);
        g.rect(4, 4, 4, 12, [214, 124, 40]);
        g.rect(5, 11, 10, 11, FR); g.px(7, 12, FEED);
        A.lamp(g, 11, 11, false);
    };
    FRONTS.tank_farm = g => {
        A.casing(g, 761); A.recess(g, 2, 2, 13, 12, win);
        for (const [x0, x1, y0] of [[3, 7, 5], [8, 12, 4]]) {
            g.rect(x0, y0, x1, 10, STEEL[3]); g.rect(x1, y0, x1, 10, STEEL[1]); g.rect(x0, y0, x0, 10, STEEL[4]);
            g.rect(x0 + 1, y0 - 1, x1 - 1, y0 - 1, STEEL[2]);
        }
        g.rect(3, 8, 7, 8, FEED); g.rect(8, 7, 12, 7, PROD);
        g.rect(3, 11, 12, 11, FR);
        A.lamp(g, 11, 13, false); g.rect(3, 14, 8, 14, FEED);
    };
    const indigo = [30, 36, 74], amber = [238, 186, 92];
    function clockFront(g, on) {
        A.casing(g, 108); A.recess(g, 2, 2, 13, 13, [22, 26, 44]);
        for (let y = 2; y <= 13; y++) for (let x = 2; x <= 13; x++) {
            const d = Math.hypot(x - 7.5, y - 7.5);
            if (d <= 5.6) g.px(x, y, d >= 4.6 ? (y < 7 ? light(BRASS, 0.2) : dark(BRASS, 0.2)) : indigo);
        }
        for (const [x, y] of [[7, 4], [11, 7], [7, 11], [4, 7]]) g.px(x, y, on ? amber : dark(amber, 0.45));
        g.rect(7, 5, 7, 7, STEAM); g.rect(8, 7, 9, 7, STEAM);
        g.px(7, 7, BRASS);
        if (on) { g.px(8, 8, [140, 120, 220]); g.px(6, 6, [120, 238, 162]); }
    }

    // ---- 160x78 panels with screen areas for the GUI's text
    function wide(seed) {
        const g = new G(160, 78);
        g.rect(0, 0, 159, 77, BG);
        g.bevel(0, 0, 159, 77, RIM_L, RIM_D);
        g.grain(1, 1, 158, 76, [40, 56, 62], seed, 0.1);
        g.bevel(1, 1, 158, 76, [64, 80, 86], RIM_D);
        for (const [x, y] of [[3, 3], [156, 3], [3, 74], [156, 74]]) { g.px(x, y, SH); g.px(x + 1, y + 1, SH_D); }
        return g;
    }
    function screen(g, x0, y0, x1, y1) {
        g.rect(x0, y0, x1, y1, SCREEN);
        for (let y = y0 + 1; y < y1; y += 2) g.rect(x0 + 1, y, x1 - 1, y, mix(SCREEN, GRID, 0.6));
        g.bevel(x0, y0, x1, y1, RIM_D, [72, 88, 94]);
    }

    function silo() {
        const g = wide(759);
        screen(g, 3, 3, 130, 74);
        g.rect(4, 4, 129, 15, [22, 35, 42]);
        g.rect(4, 16, 129, 16, FR);
        screen(g, 132, 3, 156, 74);
        g.rect(134, 8, 135, 64, [214, 124, 40]); g.rect(133, 6, 136, 8, [214, 124, 40]);
        shell(g, 142, 6, 148, 10, SH); g.px(145, 5, light(PROD, 0.4));
        vessel(g, 138, 13, 153, 44);
        for (let y = 20; y < 44; y += 6) g.rect(139, y, 152, y, SH_D);
        for (let k = 0; k < 8; k++) g.rect(138 + k, 45 + k, 153 - k, 45 + k, k % 2 ? SH_D : SH);
        for (const x of [138, 153]) g.rect(x, 44, x, 66, FR);
        shell(g, 142, 54, 149, 58, SH_D);
        g.rect(137, 63, 155, 64, SH);
        pipe(g, [[136, 12], [140, 12]], PROD);
        g.rect(4, 70, 129, 70, FEED);
        return g;
    }
    function tankFarm() {
        const g = wide(761);
        screen(g, 3, 3, 156, 74);
        g.rect(4, 4, 155, 15, [22, 35, 42]);
        g.rect(4, 16, 155, 16, FR);
        g.rect(77, 18, 78, 73, FR);
        g.rect(4, 47, 155, 48, FR);
        for (const [x, y, c] of [[5, 18, STEAM], [81, 18, STEAM], [5, 50, FEED], [81, 50, FEED]]) g.rect(x - 1, y, x - 1, y + 26, c);
        for (const [x, c] of [[140, STEAM], [147, FEED]]) { g.rect(x, 7, x + 4, 12, SH); g.rect(x, 7, x + 4, 7, light(SH, 0.3)); g.rect(x + 1, 10, x + 3, 11, c); }
        return g;
    }
    function clock() {
        const g = wide(108);
        screen(g, 4, 4, 155, 62);
        g.rect(49, 5, 50, 61, BRASS); g.rect(132, 19, 133, 61, BRASS);
        g.rect(51, 18, 154, 18, dark(BRASS, 0.3));
        for (let y = -19; y <= 19; y++) for (let x = -19; x <= 19; x++) {
            const d = Math.hypot(x, y);
            if (d > 19.4) continue;
            let c = indigo;
            if (d >= 17) c = y < 0 ? light(BRASS, 0.15) : dark(BRASS, 0.25);
            else if (d >= 12.5 && d < 14) c = (Math.floor((Math.atan2(y, x) + Math.PI) / (Math.PI / 6)) % 2) ? [52, 58, 110] : [70, 62, 120];
            g.px(26 + x, 30 + y, c);
        }
        for (let h = 0; h < 12; h++) {
            const a = h * Math.PI / 6, x = 26 + Math.round(Math.sin(a) * 15.5), y = 30 - Math.round(Math.cos(a) * 15.5);
            g.px(x, y, h % 3 === 0 ? amber : STEAM);
            if (h % 3 === 0) g.px(26 + Math.round(Math.sin(a) * 14.5), 30 - Math.round(Math.cos(a) * 14.5), dark(amber, 0.2));
        }
        g.px(26, 30, BRASS);
        g.rect(6, 65, 153, 74, [30, 40, 46]);
        g.bevel(6, 65, 153, 74, RIM_D, [72, 88, 94]);
        for (let x = 10; x < 152; x += 12) g.px(x, 69, dark(BRASS, 0.2));
        return g;
    }

    function all() {
        const out = [];
        for (const id in PANELS) {
            const def = PANELS[id], path = 'gui/machine/schematic/' + id;
            out.push(save(panel(def, -1), path + '.png'));
            out.push(save(sheet(rowsOf(6, f => panel(def, f))), path + '_progress.png'));
        }
        out.push(save(silo(), 'gui/machine/schematic/silo_tower.png'));
        out.push(save(tankFarm(), 'gui/machine/schematic/tank_farm.png'));
        out.push(save(clock(), 'gui/machine/schematic/astronomical_clock_tower.png'));
        for (const id in FRONTS) out.push(A.save(A.paint(FRONTS[id]), 'block/' + id + '.png'));
        out.push(A.save(A.paint(g => clockFront(g, false)), 'block/astronomical_clock_tower.png'));
        out.push(A.save(A.paint(g => clockFront(g, true)), 'block/astronomical_clock_tower_on.png'));
        return out.length + ' textures';
    }

    window.IUCEPlantPanels = { PANELS, FRONTS, all };
    return 'plant panels loaded';
})();
