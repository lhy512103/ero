(function () {
    const A = window.IUCEArt;
    const indigo = [25, 49, 60], rib = [69, 109, 115], shine = [116, 156, 154];
    const amber = [228, 163, 72], shadow = [15, 29, 35];
    const bronze = [121, 83, 47], silver = [193, 193, 171];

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

    function clock() {
        const {G, save} = window.IUCEGui;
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
        for (const active of [false, true]) {
            A.save(A.paint(g => {
                A.casing(g, 108);
                A.recess(g, 2, 2, 13, 12, indigo);
                g.rect(5, 3, 10, 11, bronze); g.rect(4, 4, 11, 10, bronze);
                g.rect(5, 5, 10, 9, indigo); g.rect(6, 4, 9, 10, indigo);
                g.rect(7, 5, 7, 7, silver); g.rect(7, 7, 9, 7, silver);
                g.px(6, 9, shine); g.px(9, 4, shine);
                g.rect(5, 13, 10, 13, shadow);
                g.px(4, 13, active ? [119, 238, 162] : bronze);
                g.px(11, 13, amber);
            }), 'block/astronomical_clock_tower' + (active ? '_on' : '') + '.png');
        }
        A.save(A.paint(g => {
            g.rect(2, 3, 13, 12, shadow); g.rect(3, 3, 12, 10, bronze);
            g.rect(4, 4, 11, 9, [201, 160, 99]); g.rect(4, 4, 11, 4, [242, 216, 152]);
            g.rect(3, 10, 12, 12, rib); g.rect(4, 11, 11, 11, shine);
            for (const x of [5, 7, 9, 11]) g.px(x, 7 - x % 3, [112, 77, 44]);
            g.px(2, 5, silver); g.px(13, 5, silver);
        }), 'item/component/music_roll.png');
        const g = new G(160, 78);
        g.rect(0, 0, 159, 77, shadow); g.rect(1, 1, 158, 76, rib);
        g.rect(2, 2, 157, 75, [37, 62, 66]); g.rect(4, 4, 155, 62, [20, 36, 41]);
        for (let y = 6; y < 62; y += 3) g.rect(5, y, 154, y, [23, 43, 48]);
        g.rect(49, 5, 50, 61, bronze); g.rect(132, 19, 133, 61, bronze);
        for (const x of [3, 156]) for (const y of [3, 74]) g.px(x, y, silver);
        for (let y = -19; y <= 19; y++) for (let x = -19; x <= 19; x++) {
            const dist = x * x + y * y;
            if (dist <= 19 * 19) g.px(26 + x, 30 + y, dist >= 17 * 17 ? bronze : shadow);
        }
        for (let h = 0; h < 12; h++) {
            const a = h * Math.PI / 6;
            g.px(26 + Math.round(Math.sin(a) * 16), 30 - Math.round(Math.cos(a) * 16), h % 3 === 0 ? amber : shine);
        }
        g.rect(6, 65, 153, 74, shadow);
        save(g, 'gui/machine/schematic/astronomical_clock_tower.png');
    }

    function meCoupler() {
        const {G, save} = window.IUCEGui;
        const violet = [137, 116, 199], light = [180, 239, 231];
        A.save(A.paint(g => {
            A.casing(g, 514);
            A.recess(g, 2, 2, 13, 13, indigo);
            g.rect(5, 3, 10, 12, rib);
            g.rect(3, 5, 12, 10, rib);
            g.rect(5, 5, 10, 10, shadow);
            g.rect(6, 6, 9, 9, violet);
            g.rect(7, 7, 8, 8, light);
            for (const [x, y] of [[3, 3], [12, 3], [3, 12], [12, 12]]) g.px(x, y, amber);
        }), 'block/me_coupler.png');
        const g = new G(176, 53);
        g.rect(6, 3, 169, 50, shadow); g.rect(7, 4, 168, 49, rib);
        g.rect(8, 5, 167, 48, indigo); g.rect(59, 7, 165, 46, [20, 36, 41]);
        for (let y = 9; y < 45; y += 3) g.rect(61, y, 163, y, [24, 44, 49]);
        g.rect(17, 20, 54, 47, rib); g.rect(18, 21, 53, 46, shadow);
        g.rect(22, 23, 49, 44, violet); g.rect(23, 24, 48, 43, indigo);
        g.rect(44, 34, 62, 35, amber); g.rect(27, 25, 46, 45, shadow);
        g.rect(70, 38, 142, 42, [40, 66, 71]);
        for (let x = 75; x < 140; x += 11) g.rect(x, 39, x + 2, 41, rib);
        save(g, 'gui/machine/schematic/me_coupler.png');
    }

    window.IUCELandmarks = {crate, clock, meCoupler};
})();
