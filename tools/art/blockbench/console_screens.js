// The multiblock controller screens in the look of the process machines: a 176x66 picture from row 16 of the
// panel, the plant as a cutaway machine (tinted cap, blue-grey body, dark window) built from the same interiors
// as the single-block machines, two units side by side where the plant has two stages. The window's run sheet
// has the fill row and eight overlay rows, like a process schematic. The silo tower, the tank farm and the
// clock tower get their own pictures with dark gauges and readouts the screen fills in.
// Load core.js, gui.js and process_schematics.js first; run IUCEConsoleScreens.all().
(function () {
    const A = window.IUCEArt, Gui = window.IUCEGui, S = window.IUCEProcessSchematics;
    const {G, save} = Gui;
    const {mix, light, dark} = A;
    const P = S.parts;
    const {plate, pipeH, pipeV, tray, box, disc, ring, chamber, FITTINGS, TOP_W, IRON, RIM, SHELL, SHADE, MARK, BODY,
        GLASS, DEEP, FEED, PRODUCT, HEAT, STEAM, COPPER, BRICK, WHITE} = P;
    const DIR = 'gui/machine/schematic/';
    const W = 176, H = 66, DY = 4;
    // the window, in picture coordinates: geo() of a process machine with no drums
    const L = 24, R = 160, WX = L + 4, WY = 24 + DY, WW = R - L - 7, WH = 28;
    const LIP = [234, 234, 234], BRASS = [205, 160, 82], INDIGO = [30, 36, 74];

    // plant: one or two units [interior, tint, fitting]
    const PLANTS = {
        plant_controller: [['mill', 'B7A1D4', 'motor'], ['spray', '88C5D9', 'relief']],
        mill_controller: [['calender', 'D0A485', 'motor'], ['tunnel', 'E39A6A', 'stack']],
        twin_screw_extruder: [['screw', '85B6C6', 'hopper']],
        bio_ethylene_plant: [['slurry', 'A5C999', 'motor'], ['column', 'CDDAA8', 'condenser']],
        carbide_furnace_plant: [['furnace', 'DE916A', 'stack'], ['bin', 'C2B0D5', 'hopper']],
        coke_oven_battery: [['furnace', 'C98E6A', 'stack'], ['spray', '99B2CA', 'relief']],
        waste_heat_power_plant: [['furnace', 'E39A6A', 'stack'], ['rotor', 'E8C440', 'motor']],
        pumpjack: [['piston', 'B8A08A', 'motor'], ['separator', 'C9B58C', 'relief']],
        atmospheric_distillation_tower: [['furnace', 'E39A6A', 'stack'], ['column', 'CDB98A', 'condenser']],
        ethylene_cracker: [['furnace', 'DE916A', 'stack'], ['column', 'A8C8DA', 'condenser']],
        polyolefin_complex: [['loop', 'D9AB72', 'motor'], ['bin', 'C2B0D5', 'hopper']],
        chlor_alkali_vcm_complex: [['bubble', 'B2C995', 'relief'], ['column', 'C6B6D3', 'condenser']],
        blown_film_tower: [['screw', '94C0D4', 'hopper'], ['rollers', 'CADFE5', 'fins']],
        extrusion_line: [['screw', 'DAAC78', 'hopper'], ['spray', '88C5D9', 'relief']],
        injection_island: [['molder', 'DAAC78', 'hopper'], ['arm', 'AEA0DF', 'lamp']],
    };
    // the mill controller keeps its mould slot at the top right
    const KEEP_CLEAR = {mill_controller: [143, 175]};

    const units = id => {
        const list = PLANTS[id], n = list.length, gap = 3, w = Math.floor((WW - gap * (n - 1)) / n);
        return list.map(([inner, tint, fit], i) => ({inner, tint: A.hex(tint), fit, x: i * (w + gap), w}));
    };

    function body(g, tint) {
        plate(g, L + 2, 54 + DY, L + 8, 58 + DY);
        plate(g, R - 8, 54 + DY, R - 2, 58 + DY);
        plate(g, L - 2, 22 + DY, R + 2, 55 + DY, BODY);
        plate(g, L + 5, 19 + DY, R - 5, 23 + DY, dark(tint, 0.35));
        g.rect(L + 6, 20 + DY, R - 6, 20 + DY, tint);
        g.rect(L + 6, 22 + DY, R - 6, 22 + DY, SHADE);
        g.rect(WX - 1, WY - 1, WX + WW, WY - 1, MARK);
        g.rect(WX - 1, WY - 1, WX - 1, WY + WH, MARK);
        g.rect(WX - 1, WY + WH, WX + WW, WY + WH, LIP);
        g.rect(WX + WW, WY - 1, WX + WW, WY + WH, LIP);
        for (const x of [L, R]) for (const y of [24 + DY, 53 + DY]) g.px(x, y, RIM);
        const mid = (L + R) >> 1;
        g.rect(mid - 14, 53 + DY, mid + 14, 53 + DY, SHADE);
        g.rect(mid - 6, 53 + DY, mid + 6, 53 + DY, dark(tint, 0.2));
    }

    function plant(id) {
        const g = new G(W, H), list = units(id), clear = KEEP_CLEAR[id];
        body(g, list[0].tint);
        const win = new G(WW, WH);
        for (const u of list) {
            const b = new G(u.w, WH);
            S.INNER[u.inner].bg(b, u.w, WH, u.tint);
            win.draw(b, u.x, 0);
            if (u.x > 0) {
                win.rect(u.x - 3, 0, u.x - 1, WH - 1, SHELL);
                win.rect(u.x - 3, 0, u.x - 3, WH - 1, RIM);
                win.rect(u.x - 1, 0, u.x - 1, WH - 1, SHADE);
            }
            let x = WX + u.x + (u.w >> 1);
            const half = TOP_W[u.fit] / 2 + 2;
            if (clear && x + half > clear[0]) x = clear[0] - half;
            const top = new G(W, 24);
            FITTINGS[u.fit](top, x, u.tint);
            g.draw(top, 0, DY);
        }
        g.draw(win, WX, WY);
        // feed pipe in on the left, product out on the right
        pipeH(g, 17, L - 3, 36 + DY);
        pipeH(g, R + 3, 173, 42 + DY);
        g.rect(18, 36 + DY, 20, 36 + DY, FEED); g.rect(169, 42 + DY, 171, 42 + DY, PRODUCT);
        return g;
    }

    function plantSheet(id) {
        const list = units(id), s = new G(WW, WH * 9);
        const fill = new G(WW, WH);
        for (const u of list) {
            const b = new G(u.w, WH), r = new G(u.w, WH);
            S.INNER[u.inner].bg(b, u.w, WH, u.tint);
            S.INNER[u.inner].fill(r, u.w, WH, u.tint, b);
            fill.draw(r, u.x, 0);
        }
        s.draw(fill, 0, 0);
        for (let f = 0; f < 8; f++) {
            const row = new G(WW, WH);
            for (const u of list) {
                const r = new G(u.w, WH);
                S.INNER[u.inner].move(r, u.w, WH, u.tint, f);
                row.draw(r, u.x, 0);
            }
            s.draw(row, 0, WH * (f + 1));
        }
        return s;
    }

    // a dark readout let into the metal, as on the console screens
    function screen(g, x0, y0, x1, y1) {
        g.rect(x0, y0, x1, y1, GLASS);
        g.rect(x0 - 1, y0 - 1, x1 + 1, y0 - 1, MARK); g.rect(x0 - 1, y0 - 1, x0 - 1, y1 + 1, MARK);
        g.rect(x0 - 1, y1 + 1, x1 + 1, y1 + 1, LIP); g.rect(x1 + 1, y0 - 1, x1 + 1, y1 + 1, LIP);
    }
    const rivets = (g, list) => { for (const [x, y] of list) g.px(x, y, RIM); };

    // Bucket elevator on the left, the silo with its level window, the readout on the right.
    function silo() {
        const g = new G(W, H), tint = A.hex('D9AB72');
        plate(g, 8, 4, 18, 64, SHELL);
        for (let y = 8; y < 60; y += 5) g.rect(11, y, 15, y + 1, [214, 124, 40]);
        plate(g, 6, 1, 22, 7, dark(tint, 0.3)); g.rect(7, 2, 21, 2, tint);
        pipeH(g, 23, 30, 4);
        plate(g, 24, 6, 64, 50, BODY);
        plate(g, 26, 3, 62, 7, dark(tint, 0.35)); g.rect(27, 4, 61, 4, tint);
        for (let y = 50; y <= 58; y++) {
            const k = 20 - Math.round((y - 50) * 1.6);
            g.rect(44 - k, y, 44 + k, y, IRON);
            g.rect(45 - k, y, 43 + k, y, y === 50 ? SHADE : SHELL);
        }
        plate(g, 39, 58, 49, 62);
        for (const x of [26, 60]) g.rect(x, 51, x + 1, 64, IRON);
        g.rect(24, 64, 64, 65, IRON);
        screen(g, 31, 11, 53, 47);
        for (let y = 19; y < 47; y += 9) g.rect(31, y, 33, y, SHADE);
        pipeH(g, 65, 69, 28);
        plate(g, 70, 2, 171, 62, BODY);
        screen(g, 74, 6, 167, 58);
        rivets(g, [[72, 4], [169, 4], [72, 60], [169, 60]]);
        return g;
    }

    // Two spheres for gas and two upright tanks for liquids on a manifold, each with its level window.
    const TANK_X = [6, 49, 92, 135];
    function tankFarm() {
        const g = new G(W, H);
        pipeH(g, 2, 173, 4);
        TANK_X.forEach((x0, i) => {
            const cx = x0 + 17;
            pipeV(g, cx - 1, 6, 10);
            if (i < 2) {
                for (const lx of [cx - 12, cx + 11]) g.rect(lx, 38, lx + 1, 56, IRON);
                g.rect(cx - 14, 56, cx + 14, 56, IRON);
                disc(g, cx, 31, 17, IRON);
                disc(g, cx, 31, 16, SHELL);
                ring(g, cx, 31, 15, RIM, Math.PI * 0.9, Math.PI * 1.6);
                ring(g, cx, 31, 15, SHADE, -0.4, Math.PI * 0.6);
                g.rect(cx - 16, 31, cx + 16, 31, SHADE);
            } else {
                plate(g, x0, 12, x0 + 34, 54, SHELL);
                g.rect(x0 + 2, 11, x0 + 32, 11, IRON); g.rect(x0 + 3, 10, x0 + 31, 10, RIM);
                for (const y of [24, 38]) g.rect(x0 + 1, y, x0 + 33, y, SHADE);
                g.rect(x0, 55, x0 + 34, 56, IRON);
            }
            screen(g, cx - 6, 17, cx + 6, 47);
            for (let y = 25; y < 47; y += 8) g.rect(cx - 6, y, cx - 4, y, SHADE);
            g.rect(cx - 5, 15, cx + 5, 15, i < 2 ? STEAM : FEED);
        });
        return g;
    }

    // The clock face on the left, the shift settings on a body plate, the music roll beside them and the
    // day's hours along the bottom. 176x78: the clock panel has no status strip.
    function clock() {
        const g = new G(W, 78), tint = BRASS;
        plate(g, 4, 2, 64, 66, BODY);
        plate(g, 8, 0, 60, 4, dark(tint, 0.35)); g.rect(9, 1, 59, 1, tint);
        disc(g, 34, 34, 22, IRON);
        disc(g, 34, 34, 21, dark(tint, 0.2));
        ring(g, 34, 34, 20, light(tint, 0.2), Math.PI * 0.9, Math.PI * 1.7);
        disc(g, 34, 34, 18, INDIGO);
        for (let h = 0; h < 12; h++) {
            const a = h * Math.PI / 6, x = 34 + Math.round(Math.sin(a) * 16), y = 34 - Math.round(Math.cos(a) * 16);
            g.px(x, y, h % 3 === 0 ? [238, 186, 92] : STEAM);
        }
        screen(g, 11, 55, 57, 64);
        plate(g, 60, 5, 172, 66, BODY);
        screen(g, 64, 9, 168, 20);
        screen(g, 76, 27, 102, 41); screen(g, 76, 47, 102, 61);
        plate(g, 140, 24, 168, 64, SHELL);
        rivets(g, [[62, 7], [170, 7], [62, 64], [170, 64]]);
        plate(g, 10, 66, 166, 77, SHELL);
        screen(g, 15, 69, 161, 75);
        return g;
    }

    function all() {
        const out = [];
        for (const id in PLANTS) {
            out.push(save(plant(id), DIR + id + '.png'));
            out.push(save(plantSheet(id), DIR + id + '_progress.png'));
        }
        out.push(save(silo(), DIR + 'silo_tower.png'));
        out.push(save(tankFarm(), DIR + 'tank_farm.png'));
        out.push(save(clock(), DIR + 'astronomical_clock_tower.png'));
        return out;
    }

    // a contact sheet at k times on the panel grey
    function preview(path, k) {
        k = k || 3;
        const pics = Object.keys(PLANTS).map(id => {
            const g = plant(id), s = plantSheet(id), q = new G(WW, WH);
            for (let y = 0; y < WH; y++) for (let x = 0; x < WW; x++) { const p = s.get(x, y + WH * 4); if (p[3]) q.px(x, y, p); }
            const run = plant(id); const f = new G(WW, WH);
            for (let y = 0; y < WH; y++) for (let x = 0; x < WW; x++) { const p = s.get(x, y); if (p[3]) f.px(x, y, p); }
            run.draw(f, WX, WY); run.draw(q, WX, WY);
            return [g, run];
        });
        pics.push([silo(), tankFarm()], [clock(), new G(1, 1)]);
        const rowH = 82 * k, out = new G(W * k * 2 + 4 * k, pics.length * rowH);
        out.rect(0, 0, out.w - 1, out.h - 1, [198, 198, 198]);
        pics.forEach(([a, b], i) => [a, b].forEach((src, j) => {
            for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) {
                const p = src.get(x, y);
                if (p[3]) out.rect(j * (W * k + 4 * k) + x * k, i * rowH + y * k, j * (W * k + 4 * k) + x * k + k - 1, i * rowH + y * k + k - 1, p, 255);
            }
        }));
        A.fs.writeFileSync(path, Buffer.from(out.dataURL().split(',')[1], 'base64'));
        return [out.w, out.h];
    }

    window.IUCEConsoleScreens = {PLANTS, units, plant, plantSheet, silo, tankFarm, clock, all, preview,
        WINDOW: {x: WX, y: WY + 16, w: WW, h: WH}, TANK_X};
    return 'console screens loaded';
})();
