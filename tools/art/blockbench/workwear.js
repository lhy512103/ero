/* Inventory art and humanoid texture atlas for the factory workwear. */
(function () {
    const A = window.IUCEArt;
    const {G, save} = window.IUCEGui;
    const amber = [235, 171, 55], sunny = [255, 220, 111];
    const rubber = [60, 66, 65], ochre = [172, 112, 28];
    const teal = [58, 143, 149], light = [104, 200, 192], dark = [35, 79, 89];

    function coat(g, left, top, width, height) {
        g.rect(left, top, left + width - 1, top + height - 1, teal);
        g.rect(left, top, left + width - 1, top, light);
        g.rect(left, top + height - 1, left + width - 1, top + height - 1, dark);
        g.rect(left, top + height - 4, left + width - 1, top + height - 4, [196, 215, 174]);
    }

    function paint() {
        A.save(A.paint(g => {
            g.rect(2, 10, 14, 12, rubber);
            g.rect(2, 9, 14, 10, ochre);
            g.rect(4, 6, 11, 9, amber);
            g.rect(5, 5, 10, 6, sunny);
            g.rect(7, 4, 8, 9, sunny);
            g.rect(11, 7, 12, 9, ochre);
            g.px(5, 8, [255, 242, 173]);
        }), 'item/component/hard_hat.png');
        A.save(A.paint(g => {
            coat(g, 5, 4, 6, 10);
            coat(g, 2, 5, 3, 7);
            coat(g, 11, 5, 3, 7);
            g.rect(6, 3, 9, 5, dark);
            g.rect(7, 5, 7, 12, light);
            g.px(8, 7, [213, 220, 177]);
        }), 'item/component/raincoat.png');
        const helmet = new G(64, 32);
        helmet.rect(8, 0, 15, 7, amber);
        helmet.rect(9, 0, 10, 7, sunny);
        helmet.rect(13, 0, 14, 7, sunny);
        for (let x = 0; x < 32; x += 8) {
            helmet.rect(x, 8, x + 7, 13, ochre);
            helmet.rect(x + 1, 8, x + 6, 11, amber);
            helmet.rect(x, 12, x + 7, 12, sunny);
            helmet.rect(x, 13, x + 7, 13, rubber);
        }
        helmet.rect(8, 10, 15, 10, sunny);
        save(helmet, 'entity/equipment/humanoid/hard_hat.png');
        const jacket = new G(64, 32);
        for (const [x, y, w, h] of [[16, 20, 24, 12], [20, 16, 16, 4], [40, 20, 16, 12], [44, 16, 8, 4]]) {
            coat(jacket, x, y, w, h);
        }
        jacket.rect(23, 21, 23, 30, dark);
        jacket.rect(24, 21, 24, 25, light);
        jacket.rect(21, 23, 22, 24, [196, 215, 174]);
        save(jacket, 'entity/equipment/humanoid/raincoat.png');
    }
    window.IUCEWorkwear = {paint};
})();
