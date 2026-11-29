// Paints the process design table with the same panel and cutaway palette as the machine screens.
(function () {
    const A = window.IUCEArt, Gui = window.IUCEGui;
    const { G } = Gui;
    const { save, sheet, rowsOf, VD, METAL, METAL_D, METAL_L } = Gui.parts;
    const { COPPER, dark, light } = A;
    const BOARD = [37, 68, 67], TRACE = [90, 126, 104], SIGNAL = [174, 233, 177];

    function consoleBack() {
        const g = new G(176, 89);
        const block = (x0, y0, x1, y1, color) => {
            g.rect(x0, y0, x1, y1, color);
            g.bevel(x0, y0, x1, y1, METAL_L, VD);
        };
        block(6, 2, 169, 20, METAL_D);
        block(28, 4, 147, 18, [32, 47, 51]);
        block(6, 23, 169, 74, METAL);
        block(11, 25, 35, 48, METAL_D);
        block(11, 50, 35, 72, METAL_D);
        g.rect(34, 35, 45, 36, COPPER[1]);
        g.rect(34, 60, 42, 61, COPPER[1]);
        block(42, 26, 82, 71, dark(BOARD, 0.15));
        g.grain(45, 30, 79, 66, BOARD, 412, 0.15);
        g.bevel(44, 29, 80, 67, VD, TRACE);
        for (const y of [35, 48, 57]) {
            g.rect(45, y, 51, y, TRACE);
            g.rect(73, y + 3, 79, y + 3, TRACE);
        }
        g.rect(51, 35, 51, 53, TRACE);
        g.rect(73, 38, 73, 60, TRACE);
        block(54, 39, 68, 53, [48, 60, 62]);
        for (let i = 55; i < 68; i += 3) {
            g.rect(i, 37, i, 39, COPPER[1]);
            g.rect(i, 53, i, 55, COPPER[1]);
        }
        g.rect(58, 43, 64, 49, [72, 91, 92]);
        g.rect(45, 63, 78, 64, METAL_D);
        g.rect(45, 63, 78, 63, METAL_L);
        block(86, 25, 165, 71, [25, 44, 49]);
        for (const x of [8, 166]) for (const y of [26, 71]) g.px(x, y, METAL_L);
        return g;
    }

    function plotter(frame) {
        const g = new G(35, 37);
        const head = 2 + (frame < 4 ? frame : 7 - frame) * 10;
        g.rect(head, 1, head + 1, 32, SIGNAL, 60);
        g.rect(head - 1, 1, head + 2, 3, METAL_L);
        g.rect(head - 1, 32, head + 2, 35, light(TRACE, 0.35));
        g.px(head, 30, SIGNAL);
        return g;
    }

    function paint() {
        const root = 'gui/machine/schematic/process_design_table';
        return [save(consoleBack(), root + '.png'),
            save(sheet([new G(35, 37), ...rowsOf(8, plotter)]), root + '_progress.png')];
    }

    window.IUCEDesignTable = { paint };
})();
