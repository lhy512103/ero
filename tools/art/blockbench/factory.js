(function () {
    const A = window.IUCEArt;
    const steel = [99, 119, 126], light = [181, 201, 201], dark = [29, 43, 48];
    const teal = [70, 163, 154], gold = [221, 172, 89], paper = [220, 209, 180];

    function orders() {
        A.save(A.paint(g => {
            A.casing(g, 795);
            A.recess(g, 2, 2, 13, 10, dark);
            g.rect(4, 3, 7, 8, paper); g.rect(8, 4, 11, 9, [181, 181, 144]);
            for (const y of [5, 7]) {
                g.rect(5, y, 6, y, steel); g.rect(9, y + 1, 10, y + 1, dark);
            }
            g.rect(3, 11, 12, 11, steel); g.rect(3, 12, 12, 13, dark);
            g.rect(4, 12, 8, 12, teal); g.px(10, 12, gold); g.px(11, 12, light);
        }), 'block/machine/plant/order_board.png');
        A.save(A.paint(g => {
            g.rect(4, 2, 11, 13, dark); g.rect(5, 3, 10, 12, paper);
            g.rect(3, 6, 7, 14, dark); g.rect(4, 7, 6, 13, [142, 169, 142]);
            g.rect(8, 5, 12, 12, dark); g.rect(9, 6, 11, 11, [165, 175, 188]);
            g.rect(5, 3, 10, 3, light); g.px(5, 8, light); g.px(10, 7, light);
            g.px(5, 11, teal); g.px(9, 10, gold);
        }), 'item/component/waste_packaging.png');
        const {G, save} = window.IUCEGui;
        const g = new G(196, 81);
        {
            g.rect(5, 2, 190, 77, steel);
            g.rect(6, 3, 189, 76, light);
            g.rect(8, 4, 187, 74, [153, 169, 172]);
            g.rect(9, 5, 186, 33, [16, 33, 37]);
            g.rect(10, 6, 185, 8, dark);
            for (let y = 10; y <= 32; y += 3) g.rect(11, y, 184, y, [22, 42, 45]);
            g.rect(11, 7, 35, 31, [24, 53, 54]);
            g.rect(36, 7, 37, 31, teal);
            g.rect(9, 43, 186, 45, dark);
            g.rect(34, 54, 52, 55, teal); g.rect(143, 54, 159, 55, gold);
            g.rect(11, 64, 185, 65, steel);
            for (const x of [7, 188]) for (const y of [4, 73]) {
                g.px(x, y, dark); g.px(x + 1, y - 1, light);
            }
        }
        save(g, 'gui/machine/schematic/order_board.png');
    }

    window.IUCEFactory = {orders};
})();
