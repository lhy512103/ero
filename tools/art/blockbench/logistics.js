// EV logistics hardware and package sprites.
(function () {
    const A = window.IUCEArt;
    const steel = [142, 156, 162], edge = [195, 211, 212], dark = [37, 49, 55];
    const purple = [133, 117, 192], signal = [202, 182, 249];

    function paint() {
        A.save(A.paint(g => {
            for (let y = 0; y <= 11; y++) {
                g.rect(2, y, 13, y, y % 3 === 0 ? [74, 77, 81] : [49, 53, 57]);
                g.px(0, y, steel); g.px(1, y, purple); g.px(14, y, purple); g.px(15, y, dark);
                if (y % 4 === 2) {
                    g.px(1, y, signal); g.px(14, y, signal);
                    g.rect(4, y, 11, y, [91, 97, 104]);
                }
            }
            g.rect(0, 12, 15, 15, dark);
            g.rect(0, 12, 15, 12, steel);
            g.rect(0, 13, 15, 13, purple);
            for (const x of [2, 6, 10, 14]) g.px(x, 13, edge);
        }), 'block/conveyor_iii.png');
        A.save(A.paint(g => {
            A.casing(g, 732);
            A.recess(g, 3, 3, 12, 12, dark);
            g.rect(4, 5, 11, 10, purple);
            g.rect(5, 4, 10, 11, purple);
            g.rect(6, 6, 9, 9, [19, 29, 39]);
            g.rect(6, 5, 9, 5, signal);
            for (const x of [4, 7, 10]) g.px(x, 11, edge);
        }), 'block/logistics_port_iii.png');
        A.save(A.paint(g => {
            A.casing(g, 733);
            A.recess(g, 2, 3, 13, 12, dark);
            g.rect(4, 5, 11, 5, steel);
            g.rect(4, 6, 5, 10, purple);
            g.rect(10, 6, 11, 10, purple);
            g.rect(6, 8, 9, 10, [183, 155, 99]);
            g.rect(6, 8, 9, 8, [227, 188, 121]);
            A.lamp(g, 9, 13, true);
        }), 'block/machine/plant/builder_ii.png');
    }
    function packages() {
        for (const pallet of [false, true]) {
            A.save(A.paint(g => {
                const wood = [105, 80, 56], cardboard = [171, 131, 88], highlight = [213, 168, 107];
                const base = pallet ? 13 : 12;
                g.rect(2, 5, 13, base, dark);
                g.rect(3, 6, 12, base - 1, cardboard);
                g.rect(3, 5, 12, 6, highlight);
                g.rect(10, 7, 12, base - 1, wood);
                g.rect(7, 5, 8, base - 1, [229, 184, 126]);
                g.rect(4, 8, 6, 10, [231, 226, 201]);
                g.px(5, 9, wood);
                if (pallet) {
                    g.rect(3, 3, 12, 6, cardboard);
                    g.rect(3, 3, 12, 3, highlight);
                    g.rect(3, 7, 12, 7, purple);
                    g.rect(3, 10, 12, 10, purple);
                    g.rect(2, 12, 13, 12, steel);
                    for (const x of [3, 7, 11]) g.rect(x, 13, x + 1, 14, wood);
                }
            }), 'item/component/' + (pallet ? 'packed_pallet' : 'packed_case') + '.png');
        }
    }

    window.IUCELogistics = {paint, packages};
})();
