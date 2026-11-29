(function () {
    const A = window.IUCEArt;
    const indigo = [25, 49, 60], rib = [69, 109, 115], shine = [116, 156, 154];
    const amber = [228, 163, 72], shadow = [15, 29, 35];

    function crate() {
        A.save(A.paint(g => {
            g.rect(0, 0, 15, 15, indigo);
            g.rect(0, 0, 15, 1, rib);
            g.rect(0, 14, 15, 15, rib);
            g.rect(0, 2, 1, 13, shadow); g.rect(14, 2, 15, 13, shadow);
            for (const x of [2, 5, 10, 13]) {
                g.rect(x, 2, x, 13, rib);
                g.rect(x + 1, 2, x + 1, 13, shadow);
            }
            g.rect(5, 5, 10, 10, shadow); g.rect(6, 6, 9, 8, amber);
            g.rect(7, 9, 8, 9, shine);
            for (const x of [2, 13]) { g.px(x, 0, shine); g.px(x, 14, shine); }
        }), 'block/packing_crate.png');
        A.save(A.paint(g => {
            g.rect(0, 0, 15, 15, shadow);
            g.rect(1, 1, 14, 14, rib); g.rect(2, 2, 13, 13, indigo);
            g.rect(3, 3, 12, 3, shine); g.rect(3, 12, 12, 12, shadow);
            g.rect(4, 5, 11, 10, rib); g.rect(5, 6, 10, 9, shadow);
            g.rect(6, 7, 9, 8, amber);
            for (const x of [1, 14]) for (const y of [1, 14]) g.px(x, y, shine);
        }), 'block/packing_crate_top.png');
        A.save(A.paint(g => {
            g.rect(0, 0, 15, 15, shadow);
            g.rect(1, 1, 14, 14, indigo);
            for (const y of [3, 6, 9, 12]) g.rect(2, y, 13, y, rib);
            for (const x of [2, 13]) g.rect(x, 2, x, 13, shine);
        }), 'block/packing_crate_inner.png');
    }

    window.IUCELandmarks = {crate};
})();
