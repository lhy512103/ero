// The ME coupler, order board and process design table screens, painted inside Blockbench after core.js,
// gui.js and process_schematics.js, in the flat metal of the process machines' pictures: outlined grey
// plates, a blue-grey body, dark readouts for the light text and pale strips for the dark text.
// The positions follow MeCouplerScreen, OrderBoardScreen and DesignScreen. IUCEStage3Screens.all() writes them.
(function () {
    const A = window.IUCEArt, Gui = window.IUCEGui;
    const {G} = Gui;
    const {dark, light} = A;
    const {plate, pipeH, tray, IRON, RIM, SHELL, SHADE, MARK, BODY, GLASS, WALL, FEED, PRODUCT, HEAT} = window.IUCEProcessSchematics.parts;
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

    // Today's order on the readout, the points and the notice on pale strips, and a hatch each for the
    // cases going out and the packaging coming back.
    function orders() {
        const g = new G(196, 81);
        plate(g, 5, 1, 190, 80, BODY);
        screen(g, 9, 4, 186, 30);
        g.rect(13, 8, 34, 29, WALL);
        g.rect(13, 8, 34, 8, MARK); g.rect(13, 8, 13, 29, MARK);
        g.rect(36, 6, 36, 28, WALL);
        plate(g, 8, 32, 187, 44);
        for (const [x, c] of [[12, PRODUCT], [22, PRODUCT], [32, HEAT]]) {
            g.rect(x, 35, x + 6, 42, [246, 244, 236]);
            g.rect(x, 42, x + 6, 42, [196, 194, 184]);
            g.rect(x + 1, 37, x + 4, 37, MARK); g.rect(x + 1, 39, x + 3, 39, [150, 154, 160]);
            g.rect(x + 4, 40, x + 5, 41, c);
            g.rect(x + 2, 34, x + 4, 35, IRON);
        }
        plate(g, 8, 67, 187, 79);
        seat(g, 20, 49, FEED);
        seat(g, 160, 49, HEAT);
        pipeH(g, 40, 51, 56); pipeH(g, 144, 155, 56);
        for (const x of [44, 148]) { g.px(x, 56, MARK); g.px(x + 1, 57, MARK); g.px(x + 1, 56, MARK); g.px(x + 2, 56, MARK); }
        rivets(g, [[7, 3], [188, 3], [7, 65], [188, 65]]);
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
    // Blank and template cards on the left, the plotter between them and the recipe readout.
    function designTable() {
        const g = new G(176, 89);
        plate(g, 27, 2, 148, 20, BODY);
        screen(g, 30, 5, 145, 17);
        plate(g, 6, 22, 169, 73, BODY);
        seat(g, 16, 28, [246, 248, 250]);
        seat(g, 16, 53, PRODUCT);
        pipeH(g, 36, 43, 36); pipeH(g, 36, 43, 61);
        g.rect(45, 25, 79, 26, dark(TEAL, 0.35)); g.rect(45, 25, 79, 25, TEAL);
        screen(g, 45, 30, 79, 66);
        g.draw(bed(), 45, 30);
        tray(g, 46, 78, 69);
        pipeH(g, 81, 85, 47);
        screen(g, 87, 26, 164, 70);
        g.rect(89, 47, 162, 47, WALL); g.rect(89, 59, 162, 59, WALL);
        rivets(g, [[8, 24], [167, 24], [8, 71], [167, 71]]);
        const sheet = new G(35, 37 * 9);
        sheet.draw(plot(-1), 0, 0);
        for (let f = 0; f < 8; f++) sheet.draw(plot(f), 0, 37 * (f + 1));
        return [Gui.save(g, DIR + 'process_design_table.png'), Gui.save(sheet, DIR + 'process_design_table_progress.png')];
    }

    function all() { return [coupler(), orders(), ...designTable()]; }
    window.IUCEStage3Screens = {coupler, orders, designTable, all};
})();
