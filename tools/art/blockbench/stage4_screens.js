// Stage 4 large-machine screens (docs/STAGE4_ART_PLAN.md sections 3 and 7): the nine plants join
// IUCEConsoleScreens.PLANTS and get the standard cutaway picture and run sheet, and the sorting station, the
// fission power plant and the container dock get their own panels, in the flat metal of stage3_screens.js.
// Load core.js, gui.js, process_schematics.js, stage4_schematics.js and console_screens.js first;
// run IUCEStage4Screens.all().
(function () {
    const A = window.IUCEArt, Gui = window.IUCEGui, C = window.IUCEConsoleScreens;
    const {G} = Gui;
    const {dark, light, mix} = A;
    const {plate, pipeH, pipeV, tray, disc, ring, IRON, RIM, SHELL, SHADE, MARK, BODY, GLASS, WALL, FEED, PRODUCT, HEAT,
        STEAM, KRAFT} = window.IUCEProcessSchematics.parts;
    const LIP = [234, 234, 234], IV = [72, 156, 226], CORE = [80, 150, 255], HAZARD = [222, 176, 40];
    const RUST = [196, 92, 58];
    const DIR = 'gui/machine/schematic/';

    const PLANTS = {
        polyester_complex: [['bubble', 'D9AB72', 'motor'], ['devol', 'C6B6D3', 'condenser']],
        ssp_tower: [['bin', 'C2B0D5', 'hopper'], ['bed', 'D9C38A', 'relief']],
        biaxial_orientation_line: [['rollers', '94C0D4', 'motor'], ['tenter', 'E39A6A', 'stack']],
        spinning_tower: [['spinneret', 'DAAC78', 'hopper'], ['rollers', 'CADFE5', 'motor']],
        coating_line: [['booth', '88C5D9', 'relief'], ['tunnel', 'E39A6A', 'stack']],
        recycling_center: [['scanner', 'A5C999', 'lamp'], ['float', '99B2CA', 'motor']],
        fission_power_plant: [['hotcell', '99B2CA', 'relief'], ['tubes', 'A8C8DA', 'condenser']],
        aurora_tower: [['coil', 'AEA0DF', 'lamp'], ['arc', '88C5D9', 'relief']],
        container_dock: [['belt', 'D0A485', 'motor'], ['arm', 'C98E6A', 'lamp']],
    };
    Object.assign(C.PLANTS, PLANTS);

    function screen(g, x0, y0, x1, y1) {
        g.rect(x0, y0, x1, y1, GLASS);
        g.rect(x0 - 1, y0 - 1, x1 + 1, y0 - 1, MARK); g.rect(x0 - 1, y0 - 1, x0 - 1, y1 + 1, MARK);
        g.rect(x0 - 1, y1 + 1, x1 + 1, y1 + 1, LIP); g.rect(x1 + 1, y0 - 1, x1 + 1, y1 + 1, LIP);
    }
    // a slot well at x, y (the slot's top left), as the machine screens draw them
    function well(g, x, y) {
        g.rect(x - 1, y - 1, x + 16, y + 16, MARK);
        g.rect(x, y, x + 16, y + 16, LIP);
        g.rect(x, y, x + 15, y + 15, [139, 139, 139]);
    }
    const rivets = (g, list) => { for (const [x, y] of list) g.px(x, y, RIM); };
    const cap = (g, x0, x1, y, c) => { plate(g, x0, y, x1, y + 4, dark(c, 0.35)); g.rect(x0 + 1, y + 1, x1 - 1, y + 1, c); };
    function arrow(g, x, y, c) {
        g.rect(x, y, x + 6, y, c);
        g.px(x + 5, y - 1, c); g.px(x + 4, y - 2, c); g.px(x + 5, y + 1, c); g.px(x + 4, y + 2, c);
    }

    // Sorting station, 176x100: five rule rows down the left, each a filter well, an arrow and the lamp of its
    // outlet; the two outlet bins on the right with the reject chute below.
    function sorting() {
        const g = new G(176, 100);
        plate(g, 4, 2, 112, 97, BODY);
        cap(g, 14, 102, 0, IV);
        for (let i = 0; i < 5; i++) {
            const y = 8 + i * 18;
            well(g, 10, y - 1);
            arrow(g, 32, y + 7, MARK);
            screen(g, 44, y + 2, 106, y + 13);
            g.rect(98, y + 5, 102, y + 10, i % 2 ? FEED : PRODUCT);
        }
        rivets(g, [[6, 4], [110, 4], [6, 95], [110, 95]]);
        pipeH(g, 113, 120, 24); pipeH(g, 113, 120, 74);
        for (const [y, c] of [[2, PRODUCT], [51, FEED]]) {
            plate(g, 121, y, 171, y + 46, BODY);
            g.rect(124, y + 2, 168, y + 2, c);
            for (let r = 0; r < 2; r++) for (let k = 0; k < 2; k++) well(g, 128 + k * 18, y + 7 + r * 18);
        }
        return g;
    }

    // Fission power plant panel, 176x84: the core from above as a 9x9 grid of rod holes the screen lights by
    // size and load, the temperature bar beside it, the coolant and steam tanks and the power readout.
    // Nothing on it suggests an explosion.
    function fission() {
        const g = new G(176, 84);
        plate(g, 4, 2, 80, 81, BODY);
        cap(g, 14, 70, 0, IV);
        screen(g, 10, 8, 66, 64);
        for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) {
            const x = 12 + c * 6, y = 10 + r * 6;
            g.rect(x, y, x + 4, y + 4, WALL);
            g.rect(x + 1, y + 1, x + 3, y + 3, dark(CORE, 0.65));
        }
        screen(g, 71, 8, 75, 64);
        for (let y = 9; y < 64; y += 6) g.px(71, y, SHADE);
        screen(g, 10, 69, 74, 76);
        rivets(g, [[6, 4], [78, 4], [6, 79], [78, 79]]);
        pipeH(g, 81, 88, 30); pipeH(g, 81, 88, 54);
        plate(g, 89, 2, 171, 81, BODY);
        for (const [x, c, label] of [[95, FEED, 0], [131, STEAM, 1]]) {
            plate(g, x, 8, x + 30, 52, SHELL);
            g.rect(x + 2, 7, x + 28, 7, IRON); g.rect(x + 3, 6, x + 27, 6, RIM);
            screen(g, x + 9, 13, x + 21, 47);
            g.rect(x + 10, 11, x + 20, 11, c);
        }
        screen(g, 95, 58, 165, 75);
        g.rect(97, 60, 99, 73, IV);
        rivets(g, [[91, 4], [169, 4], [91, 79], [169, 79]]);
        // the lit rods, one sheet row per lit fraction (1/8 .. 8/8), first row the empty grid
        const sheet = new G(55, 55 * 9);
        for (let f = 0; f <= 8; f++) {
            const lit = Math.round(81 * f / 8);
            let n = 0;
            for (let r = 0; r < 9; r++) for (let c = 0; c < 9; c++) {
                const d = Math.max(Math.abs(r - 4), Math.abs(c - 4));
                if (f === 0 || n >= lit) continue;
                const x = 2 + c * 6, y = 2 + r * 6 + 55 * f;
                const k = 1 - d / 6;
                sheet.rect(x, y, x + 2, y + 2, mix(dark(CORE, 0.2), light(CORE, 0.5), k));
                sheet.px(x, y, light(CORE, 0.7));
                n++;
            }
        }
        return {fission_power_plant_panel: g, fission_power_plant_panel_rods: sheet};
    }

    // Container dock panel, 176x84: the pallet feed wells on the left, the container cut open with its 64 cells
    // (8x8) the screen fills, and the gantry rail with its trolley track along the top.
    function dock() {
        const g = new G(176, 84);
        plate(g, 4, 2, 48, 81, BODY);
        cap(g, 10, 42, 0, KRAFT);
        for (let r = 0; r < 3; r++) for (let c = 0; c < 2; c++) well(g, 9 + c * 18, 10 + r * 18);
        screen(g, 9, 67, 43, 76);
        pipeH(g, 49, 56, 40);
        plate(g, 57, 2, 171, 81, BODY);
        // gantry: hazard rail and the trolley track the screen slides the trolley along
        for (let x = 61; x <= 167; x++) g.rect(x, 6, x, 8, ((x >> 2) % 2) ? HAZARD : IRON);
        screen(g, 61, 11, 167, 14);
        // the container, corrugated, opened to its 8x8 load grid
        plate(g, 74, 19, 156, 77, RUST);
        for (let x = 76; x < 155; x += 3) g.rect(x, 21, x, 75, dark(RUST, 0.25));
        screen(g, 79, 24, 151, 72);
        for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
            const x = 80 + c * 9, y = 25 + r * 6;
            g.rect(x, y, x + 7, y + 4, WALL);
        }
        screen(g, 61, 19, 69, 77);
        rivets(g, [[59, 4], [169, 4], [59, 79], [169, 79], [6, 4], [46, 4]]);
        const crate = new G(8, 5);
        crate.rect(0, 0, 7, 4, KRAFT); crate.rect(0, 0, 7, 0, light(KRAFT, 0.3)); crate.rect(0, 4, 7, 4, dark(KRAFT, 0.3));
        crate.rect(3, 0, 4, 4, dark(KRAFT, 0.2));
        const trolley = new G(12, 10);
        trolley.rect(0, 0, 11, 3, IRON); trolley.rect(1, 1, 10, 2, HAZARD);
        trolley.rect(5, 4, 6, 9, IRON); trolley.rect(3, 9, 8, 9, SHELL);
        return {container_dock_panel: g, container_dock_crate: crate, container_dock_trolley: trolley};
    }

    function all() {
        const out = [];
        for (const id in PLANTS) {
            out.push(Gui.save(C.plant(id), DIR + id + '.png'));
            out.push(Gui.save(C.plantSheet(id), DIR + id + '_progress.png'));
        }
        const panels = {sorting_station: sorting(), ...fission(), ...dock()};
        for (const n in panels) out.push(Gui.save(panels[n], DIR + n + '.png'));
        return out;
    }

    // contact sheet: each plant idle and running, then the three panels, at k times
    function preview(path, k) {
        k = k || 2;
        const pics = [];
        for (const id in PLANTS) {
            const s = C.plantSheet(id), run = C.plant(id), f = new G(C.WINDOW.w, C.WINDOW.h), q = new G(C.WINDOW.w, C.WINDOW.h);
            for (let y = 0; y < q.h; y++) for (let x = 0; x < q.w; x++) {
                const a = s.get(x, y), b = s.get(x, y + q.h * 4);
                if (a[3]) f.px(x, y, a); if (b[3]) q.px(x, y, b);
            }
            run.draw(f, C.WINDOW.x, C.WINDOW.y - 16); run.draw(q, C.WINDOW.x, C.WINDOW.y - 16);
            pics.push([C.plant(id), run]);
        }
        const d = dock();
        pics.push([sorting(), fission().fission_power_plant_panel], [d.container_dock_panel, fission().fission_power_plant_panel_rods]);
        const out = new G(176 * 2 * k + 6 * k, pics.length * 104 * k);
        out.rect(0, 0, out.w - 1, out.h - 1, [198, 198, 198]);
        pics.forEach(([a, b], i) => [a, b].forEach((src, j) => {
            for (let y = 0; y < src.h; y++) for (let x = 0; x < src.w; x++) {
                const p = src.get(x, y);
                if (p[3]) out.rect(j * (176 * k + 6 * k) + x * k, i * 104 * k + y * k, j * (176 * k + 6 * k) + x * k + k - 1, i * 104 * k + y * k + k - 1, p, 255);
            }
        }));
        A.fs.writeFileSync(path, Buffer.from(out.dataURL().split(',')[1], 'base64'));
        return [out.w, out.h];
    }

    window.IUCEStage4Screens = {PLANTS, sorting, fission, dock, all, preview};
    return 'stage 4 screens loaded';
})();
