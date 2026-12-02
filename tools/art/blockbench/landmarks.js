(function () {
    const A = window.IUCEArt;
    const indigo = [25, 49, 60], rib = [69, 109, 115], shine = [116, 156, 154];
    const amber = [228, 163, 72], shadow = [15, 29, 35];
    const bronze = [121, 83, 47], silver = [193, 193, 171];

    function clock() {
        A.save(A.paint(g => {
            g.rect(0, 0, 15, 15, [54, 62, 65]);
            for (let y = 0; y < 16; y += 8) {
                let joint = y === 0 ? 5 : 10;
                g.rect(0, y + 1, joint - 1, y + 6, [77, 85, 83]);
                g.rect(joint + 1, y + 1, 15, y + 6, [82, 92, 89]);
                g.rect(0, y + 1, joint - 1, y + 1, [112, 122, 116]);
                g.rect(joint + 1, y + 1, 15, y + 1, [124, 130, 120]);
                g.rect(0, y + 7, 15, y + 7, [36, 43, 46]);
                g.px(joint - 2, y + 5, [59, 69, 68]);
            }
        }), 'block/clock_masonry.png');
        A.save(A.paint(g => {
            g.rect(0, 0, 15, 15, [71, 49, 34]);
            g.rect(0, 2, 15, 13, bronze);
            g.rect(0, 1, 15, 1, amber); g.rect(0, 14, 15, 14, amber);
            g.rect(0, 5, 15, 5, [159, 111, 63]); g.rect(0, 10, 15, 10, [97, 60, 37]);
            for (const x of [2, 13]) { g.px(x, 3, silver); g.px(x, 12, silver); }
        }), 'block/clock_brass.png');
        A.save(A.paint(g => {
            g.rect(0, 0, 15, 15, [29, 66, 72]);
            g.rect(1, 1, 14, 14, [48, 116, 118]);
            for (let i = 2; i <= 12; i++) {
                g.px(i, 15 - i, [66, 145, 144]);
                g.px(i + 1, 16 - i, [57, 130, 130]);
            }
            g.rect(2, 1, 13, 1, shine);
            g.rect(1, 3, 1, 12, rib);
            g.rect(2, 14, 13, 14, indigo);
        }), 'block/clock_glass.png');
    }

    window.IUCELandmarks = {clock};
})();
