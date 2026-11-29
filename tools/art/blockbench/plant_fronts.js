// Fronts of the five industrial plant controllers, painted inside Blockbench in the look of the
// process machine fronts (machines.js): the casing or column shell of core.js, recessed windows,
// a status lamp, and a picture of what the plant does. The blocks are not animated, so each front
// is one 16x16 idle texture at textures/block/<id>.png.
// Load core.js first, then this file; run IUCEPlantFronts.all() to write every front.
(function () {
    const A = window.IUCEArt;
    const { mix, light, dark, STEEL, FRAME, GLASS, HOT, MV } = A;
    const GRAPHITE = [52, 54, 60], BRICK = [128, 70, 52], BROTH = [104, 138, 60];

    const FRONTS = {};

    // waste heat boiler and turbine: a turbine wheel behind glass, the hot tube bank under it and a
    // power bar beside it
    FRONTS.waste_heat_power_plant = g => {
        A.casing(g, 71);
        A.recess(g, 3, 3, 9, 8);
        const hub = [6, 5];
        for (const [dx, dy] of [[-2, -1], [-1, -2], [2, 1], [1, 2], [1, -2], [2, -1], [-1, 2], [-2, 1]]) g.px(hub[0] + dx, hub[1] + dy, STEEL[3]);
        g.rect(5, 4, 7, 6, STEEL[2]); g.px(6, 5, STEEL[4]);
        A.glare(g, 8, 4);
        A.recess(g, 11, 3, 12, 8);
        g.rect(11, 6, 12, 7, MV); g.rect(11, 5, 12, 5, light(MV, 0.4));
        A.recess(g, 3, 10, 9, 11, HOT[4]);
        for (let x = 4; x <= 8; x += 2) { g.px(x, 10, HOT[2]); g.px(x, 11, HOT[3]); }
        A.lamp(g, 11, 10, false);
    };

    // twin screw extruder: a feed hopper over the barrel window with the two screws side by side
    FRONTS.twin_screw_extruder = g => {
        A.casing(g, 73);
        g.rect(5, 3, 9, 3, STEEL[1]); g.rect(6, 4, 8, 4, STEEL[2]); g.px(7, 4, FRAME[0]);
        A.recess(g, 3, 5, 12, 10);
        for (let x = 4; x <= 11; x++) {
            g.px(x, 6 + (x & 1), STEEL[(x & 1) ? 2 : 4]);
            g.px(x, 8 + ((x + 1) & 1), STEEL[((x + 1) & 1) ? 2 : 4]);
        }
        g.rect(12, 6, 12, 9, mix(HOT[3], STEEL[1], 0.4));
        A.glare(g, 4, 6);
        g.rect(4, 12, 9, 12, FRAME[1]); g.rect(4, 13, 9, 13, STEEL[3]);
        A.lamp(g, 10, 11, false);
    };

    // bio-ethylene plant: a fermenter column with the broth behind its sight glass and a product line
    FRONTS.bio_ethylene_plant = g => {
        A.columnBase(g);
        A.recess(g, 4, 2, 9, 5, mix(BROTH, GLASS, 0.35));
        g.rect(5, 3, 8, 3, light(BROTH, 0.25)); g.px(6, 4, light(BROTH, 0.5)); g.px(8, 4, light(BROTH, 0.5));
        A.glare(g, 5, 2);
        A.recess(g, 4, 8, 9, 10, mix(BROTH, GLASS, 0.6));
        g.rect(5, 10, 8, 10, BROTH);
        A.pipeV(g, 11, 2, 13);
        g.rect(10, 4, 10, 4, STEEL[4]); g.rect(10, 12, 10, 12, STEEL[4]);
        A.lamp(g, 5, 12, false);
    };

    // carbide furnace: three graphite electrodes reaching into the glowing hearth
    FRONTS.carbide_furnace_plant = g => {
        A.casing(g, 79);
        for (const x of [4, 7, 10]) {
            g.rect(x, 3, x + 1, 8, GRAPHITE);
            g.rect(x, 3, x, 8, light(GRAPHITE, 0.25));
            g.rect(x, 3, x + 1, 3, STEEL[3]);
        }
        A.recess(g, 3, 9, 12, 12, HOT[4]);
        g.rect(4, 11, 11, 11, HOT[2]); g.rect(5, 10, 10, 10, HOT[3]);
        for (const x of [4, 7, 10]) { g.px(x, 10, HOT[1]); g.px(x + 1, 10, HOT[2]); }
        g.rect(13, 5, 13, 6, MV);
    };

    // coke oven battery: a row of oven doors in the refractory, glowing at the seams, with standpipes
    FRONTS.coke_oven_battery = g => {
        A.casing(g, 83);
        A.recess(g, 3, 4, 12, 12, dark(BRICK, 0.35));
        for (let y = 5; y <= 11; y++) for (let x = 4; x <= 11; x++) {
            if (y % 3 === 1 || (x + (y % 6 < 3 ? 0 : 2)) % 4 === 0) g.px(x, y, dark(BRICK, 0.55));
        }
        for (const x0 of [4, 8]) {
            g.rect(x0, 5, x0 + 2, 11, FRAME[2]);
            g.bevel(x0, 5, x0 + 2, 11, FRAME[3], FRAME[0]);
            g.px(x0 + 1, 8, STEEL[4]);
            g.rect(x0, 12, x0 + 2, 12, HOT[2]);
        }
        g.px(7, 12, HOT[3]); g.px(11, 12, HOT[3]);
        for (const x of [5, 9]) { g.rect(x, 2, x, 3, STEEL[3]); g.px(x + 1, 3, STEEL[1]); }
    };

    // pumpjack: the beam nodding on its samson post over the wellhead, crank and counterweight behind,
    // and the well fluid line under it
    FRONTS.pumpjack = g => {
        const ORANGE = [196, 110, 42], OIL = [38, 34, 26];
        A.casing(g, 89);
        A.recess(g, 3, 3, 12, 10);
        g.rect(5, 5, 11, 5, FRAME[1]); g.rect(5, 4, 11, 4, light(FRAME[1], 0.25));
        g.rect(4, 4, 5, 7, ORANGE); g.rect(4, 4, 4, 7, light(ORANGE, 0.3)); g.px(5, 7, dark(ORANGE, 0.3));
        g.rect(5, 8, 5, 10, GRAPHITE);
        g.px(8, 6, STEEL[3]);
        for (let y = 7; y <= 10; y++) { g.px(8 - (y - 6), y, STEEL[2]); g.px(8 + (y - 6) - 1, y, STEEL[3]); }
        g.rect(10, 8, 12, 10, dark(ORANGE, 0.25)); g.px(11, 9, STEEL[4]);
        g.rect(11, 6, 11, 7, STEEL[2]);
        A.glare(g, 10, 3);
        A.recess(g, 3, 12, 9, 12, OIL);
        g.rect(4, 12, 8, 12, light(OIL, 0.2)); g.px(6, 12, light(OIL, 0.45));
        A.lamp(g, 11, 12, false);
    };

    // atmospheric distillation tower: the column with its trays behind glass, three side draws carrying
    // naphtha, kerosene and diesel off to the right, and the heater burning under the column
    FRONTS.atmospheric_distillation_tower = g => {
        A.casing(g, 97);
        A.recess(g, 3, 2, 8, 11);
        g.rect(4, 3, 7, 10, STEEL[2]); g.rect(4, 3, 4, 10, light(STEEL[2], 0.3)); g.rect(7, 3, 7, 10, dark(STEEL[2], 0.25));
        for (const y of [4, 6, 8, 10]) g.rect(4, y, 7, y, FRAME[1]);
        g.rect(5, 2, 6, 2, STEEL[3]);
        const CUTS = [[232, 220, 160], [217, 194, 122], [201, 154, 58]];
        [3, 5, 7].forEach((y, k) => { g.rect(9, y, 11, y, FRAME[1]); g.rect(9, y - 1, 11, y - 1, light(FRAME[1], 0.35)); g.px(12, y, CUTS[k]); g.px(12, y - 1, light(CUTS[k], 0.3)); });
        A.recess(g, 3, 12, 8, 13, HOT[4]);
        g.rect(4, 13, 7, 13, HOT[3]); g.px(5, 12, HOT[2]); g.px(6, 12, HOT[1]); g.px(6, 13, HOT[2]);
        A.lamp(g, 11, 11, false);
    };

    FRONTS.ethylene_cracker = g => {
        A.casing(g, 161);
        A.recess(g, 2, 3, 13, 12, [37, 50, 61]);
        const outlets = [[184, 207, 218], [220, 194, 120], [192, 214, 171]];
        for (const [n, x, h] of [[0, 6, 7], [1, 9, 5], [2, 12, 6]]) {
            g.rect(x, 10 - h, x + 1, 10, STEEL[2]);
            g.rect(x, 10 - h, x, 10, outlets[n]);
            g.px(x + 1, 11 - h, FRAME[1]);
            g.px(x + 1, 9, FRAME[1]);
        }
        g.rect(3, 9, 4, 11, BRICK);
        g.px(4, 10, HOT[2]); g.px(3, 11, HOT[3]);
        g.rect(5, 11, 11, 11, STEEL[1]);
        A.lamp(g, 11, 13, false);
    };

    function write(id) { return A.save(A.paint(FRONTS[id]), 'block/' + id + '.png'); }
    function all() { return Object.keys(FRONTS).map(write); }

    window.IUCEPlantFronts = { FRONTS, write, all };
    return 'plant fronts loaded';
})();
