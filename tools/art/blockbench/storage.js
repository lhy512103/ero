(function () {
    const A = window.IUCEArt;
    const {G, save} = window.IUCEGui;
    const blue = [85, 171, 184], gold = [213, 161, 78], edge = [158, 181, 184];
    const dark = [20, 33, 40], steel = [83, 102, 108];

    function write() {
        for (const name of ['silo_tower', 'tank_farm']) {
            const silo = name === 'silo_tower';
            A.save(A.paint(g => {
                A.casing(g, silo ? 759 : 761);
                A.recess(g, 2, 2, 13, 11, dark);
                if (silo) {
                    g.rect(5, 3, 10, 7, edge); g.rect(6, 8, 9, 8, steel);
                    g.rect(7, 9, 8, 9, blue); g.px(6, 4, [209, 222, 224]);
                    g.rect(4, 4, 4, 9, steel); g.rect(11, 4, 11, 9, steel);
                } else {
                    g.rect(4, 4, 7, 8, gold); g.rect(5, 3, 6, 9, gold);
                    g.rect(9, 3, 11, 9, blue);
                    g.px(5, 4, [247, 216, 144]); g.rect(9, 4, 10, 4, edge);
                }
                g.rect(3, 12, 12, 12, steel); g.rect(4, 13, 9, 13, dark);
                g.px(10, 13, blue); g.px(12, 13, gold);
            }), 'block/' + name + '.png');
            const g = new G(160, 78);
            g.rect(0, 0, 159, 77, dark);
            g.rect(1, 1, 158, 1, edge);
            g.rect(2, 2, 157, 76, [41, 65, 69]);
            g.rect(3, 3, 156, 14, [24, 41, 46]);
            for (let y = 16; y < 74; y += 2) g.rect(3, y, 156, y, [38, 59, 64]);
            g.rect(143, 7, 153, 9, silo ? blue : gold);
            if (silo) {
                g.rect(6, 17, 26, 38, dark); g.rect(7, 18, 25, 18, steel);
                g.rect(134, 23, 151, 48, edge); g.rect(136, 24, 149, 47, steel);
                g.rect(136, 49, 149, 51, edge); g.rect(141, 52, 144, 60, blue);
                g.rect(134, 25, 134, 63, dark); g.rect(151, 25, 151, 63, dark);
                g.rect(134, 62, 151, 63, dark);
            } else {
                g.rect(5, 18, 154, 18, edge);
                g.rect(77, 19, 78, 73, dark);
                g.rect(5, 44, 153, 44, steel);
            }
            save(g, 'gui/machine/schematic/' + name + '.png');
        }
    }

    window.IUCEStorage = {write};
})();
