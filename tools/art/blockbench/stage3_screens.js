// The ME coupler, order board and process design table screens, painted inside Blockbench after core.js,
// gui.js and process_schematics.js, in the flat metal of the process machines' pictures: outlined grey
// plates, a blue-grey body, dark readouts for the light text and pale strips for the dark text.
// The positions follow MeCouplerScreen, OrderBoardScreen and DesignScreen. IUCEStage3Screens.all() writes them.
(function () {
    const A = window.IUCEArt, Gui = window.IUCEGui;
    const {G} = Gui;
    const {dark, light} = A;
    const {plate, pipeH, tray, IRON, RIM, SHELL, SHADE, MARK, BODY, GLASS, WALL, FEED, PRODUCT, HEAT, KRAFT} = window.IUCEProcessSchematics.parts;
    const LIP = [234, 234, 234], VIOLET = [150, 128, 214], TEAL = [70, 163, 154], CARD = [226, 228, 226];
    const DIR = 'gui/machine/schematic/';

    // a dark readout let into a plate
    function screen(g, x0, y0, x1, y1) {
        g.rect(x0, y0, x1, y1, GLASS);
        g.rect(x0 - 1, y0 - 1, x1 + 1, y0 - 1, MARK); g.rect(x0 - 1, y0 - 1, x0 - 1, y1 + 1, MARK);
        g.rect(x0 - 1, y1 + 1, x1 + 1, y1 + 1, LIP); g.rect(x1 + 1, y0 - 1, x1 + 1, y1 + 1, LIP);
    }
    // the plate a slot at x, y sits in, with a coloured strip over it
    function seat(g, x, y, c) {
        plate(g, x - 4, y - 5, x + 19, y + 19);
        g.rect(x - 1, y - 3, x + 16, y - 3, c);
    }
    const rivets = (g, list) => { for (const [x, y] of list) g.px(x, y, RIM); };

    // The coupler on the left with the sample in its socket, cabled to the link console.
    function coupler() {
        const g = new G(176, 53);
        pipeH(g, 3, 12, 35);
        for (const x of [5, 9]) g.rect(x, 35, x, 36, VIOLET);
        plate(g, 12, 16, 53, 50);
        plate(g, 16, 13, 49, 17, dark(VIOLET, 0.35));
        g.rect(17, 14, 48, 14, VIOLET); g.rect(17, 16, 48, 16, SHADE);
        plate(g, 25, 23, 50, 48, BODY);
        for (const [y, c] of [[24, VIOLET], [30, PRODUCT], [36, HEAT]]) {
            g.rect(16, y, 21, y + 3, IRON);
            g.rect(17, y + 1, 20, y + 2, dark(c, 0.3)); g.px(17, y + 1, c);
        }
        tray(g, 16, 21, 43); tray(g, 16, 21, 46);
        pipeH(g, 54, 59, 30);
        plate(g, 60, 2, 169, 51, BODY);
        screen(g, 65, 6, 165, 18);
        screen(g, 65, 23, 165, 34);
        screen(g, 67, 38, 162, 48);
        rivets(g, [[62, 4], [167, 4], [62, 49], [167, 49]]);
        g.rect(62, 20, 63, 21, VIOLET); g.rect(62, 36, 63, 37, PRODUCT);
        return Gui.save(g, DIR + 'me_coupler.png');
    }

    // The order readout on the dock's body plate: the product in its seat, the case count and the points
    // below a divider; the conveyor runs from the cases going out to the packaging coming back under the
    // deliver key, and the notice sits on a dark strip at the foot.
    function orders() {
        const g = new G(196, 81);
        plate(g, 4, 0, 191, 80, BODY);
        plate(g, 14, 0, 181, 2, dark(KRAFT, 0.35)); g.rect(15, 1, 180, 1, KRAFT);
        screen(g, 9, 5, 186, 43);
        g.rect(13, 8, 34, 29, WALL);
        g.rect(13, 8, 34, 8, MARK); g.rect(13, 8, 13, 29, MARK);
        g.rect(10, 32, 185, 32, WALL);
        for (const x of [13, 19, 25]) {
            g.rect(x, 35, x + 4, 40, KRAFT);
            g.rect(x, 35, x + 4, 35, light(KRAFT, 0.3)); g.rect(x, 40, x + 4, 40, dark(KRAFT, 0.3));
            g.rect(x + 2, 35, x + 2, 40, dark(KRAFT, 0.2));
        }
        pipeH(g, 38, 52, 57); pipeH(g, 144, 158, 57);
        for (const x of [42, 148]) { g.px(x, 57, MARK); g.px(x + 1, 57, MARK); g.px(x + 2, 57, MARK); g.px(x + 3, 57, MARK); g.px(x + 2, 56, MARK); g.px(x + 2, 58, MARK); }
        screen(g, 9, 67, 186, 77);
        rivets(g, [[6, 3], [189, 3], [6, 64], [189, 64]]);
        return Gui.save(g, DIR + 'order_board.png');
    }

    // The flow sheet the plotter draws on the card, as [x, y, colour] points inside the 35x37 bed.
    const SHEET = (() => {
        const pts = [];
        const h = (x0, x1, y, c) => { for (let x = x0; x <= x1; x++) pts.push([x, y, c || MARK]); };
        const v = (x, y0, y1, c) => { for (let y = y0; y <= y1; y++) pts.push([x, y, c || MARK]); };
        const frame = (x0, y0, x1, y1) => { h(x0, x1, y0); h(x0, x1, y1); v(x0, y0, y1); v(x1, y0, y1); };
        frame(8, 10, 12, 15);
        h(13, 15, 12);
        frame(16, 8, 19, 26);
        for (const y of [12, 16, 20]) h(17, 18, y, SHADE);
        h(20, 23, 10); v(23, 10, 13);
        frame(22, 14, 27, 18);
        h(20, 24, 24); v(24, 24, 27);
        h(7, 7, 12, FEED); h(6, 6, 12, FEED);
        h(24, 25, 28, PRODUCT); h(25, 26, 16, HEAT);
        return pts;
    })();
    function bed() {
        const g = new G(35, 37);
        g.rect(0, 0, 34, 36, GLASS);
        tray(g, 0, 34, 2); tray(g, 0, 34, 33);
        g.rect(5, 6, 29, 30, CARD);
        g.rect(5, 30, 29, 30, [176, 180, 180]); g.rect(29, 6, 29, 30, [176, 180, 180]);
        g.rect(27, 6, 29, 8, GLASS); g.px(27, 8, [176, 180, 180]); g.px(26, 7, [176, 180, 180]);
        return g;
    }
    function plot(frame) {
        const g = new G(35, 37), head = 5 + frame * 3;
        for (const [x, y, c] of SHEET) if (frame < 0 || x < head) g.px(x, y, c);
        if (frame < 0) return g;
        g.rect(head, 1, head, 35, RIM); g.rect(head + 1, 1, head + 1, 35, SHADE);
        const y = 8 + (frame * 7) % 19;
        g.rect(head - 1, y, head + 2, y + 3, IRON);
        g.rect(head, y + 1, head + 1, y + 2, SHELL);
        g.px(head, y + 4, HEAT);
        return g;
    }
    // The plotter as a machine: the selector readout between the arrow keys on the top plate, the blank and
    // template cards fed by pipe into the plotter's window, and the recipe readout beside it.
    function designTable() {
        const g = new G(176, 89);
        plate(g, 4, 1, 171, 21, BODY);
        screen(g, 30, 5, 145, 17);
        plate(g, 4, 23, 171, 73, BODY);
        plate(g, 42, 20, 82, 24, dark(TEAL, 0.35)); g.rect(43, 21, 81, 21, TEAL);
        pipeH(g, 36, 42, 36); pipeH(g, 36, 42, 61);
        screen(g, 45, 30, 79, 66);
        g.draw(bed(), 45, 30);
        pipeH(g, 81, 86, 47);
        screen(g, 89, 27, 164, 70);
        g.rect(89, 47, 164, 47, WALL); g.rect(89, 59, 164, 59, WALL);
        rivets(g, [[6, 25], [169, 25], [6, 71], [169, 71], [6, 3], [169, 3]]);
        const sheet = new G(35, 37 * 9);
        sheet.draw(plot(-1), 0, 0);
        for (let f = 0; f < 8; f++) sheet.draw(plot(f), 0, 37 * (f + 1));
        return [Gui.save(g, DIR + 'process_design_table.png'), Gui.save(sheet, DIR + 'process_design_table_progress.png')];
    }

    function all() { return [coupler(), orders(), ...designTable()]; }
    window.IUCEStage3Screens = {coupler, orders, designTable, all};
})();
