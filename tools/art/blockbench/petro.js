// Stage 3 petrochemical textures (N1 onward), painted inside Blockbench after core.js and items.js:
//   IUCEPetro.all()
// retort_furnace  column-shell front: shale hopper, a sight window on the descending shale bed
//                 (glowing retort zone, vapour above it), the firebox, and the shale-oil receiver.
// oil_shale       tileable laminated kerogen shale, dark grey-brown with oily partings.
// spent_shale     item: a heap of burnt, reddish-tan shale flakes.
(function () {
    const A = window.IUCEArt, I = window.IUCEItems;
    const { rng, mix, light, dark, STEEL, FRAME, HOT } = A;

    const SHALE = [[34, 30, 28], [52, 46, 40], [72, 64, 56], [96, 86, 74], [124, 112, 96]];
    const OIL = [150, 92, 34];

    // ---- retort furnace

    function bed(g, f, on, x0, y0, x1, y1) {
        // shale lumps in a staggered 2x2 lattice that sinks one row every other frame while running
        const drop = on ? (f >> 1) : 0;
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
            const wy = y - drop;
            const row = Math.floor(wy / 2);
            const sx = x + (((row % 2) + 2) % 2 ? 1 : 0);
            const cx = Math.floor(sx / 2);
            const r = rng(cx * 131 + row * 977 + 7)();
            const ly = ((wy % 2) + 2) % 2, lx = sx % 2;
            let c = SHALE[1 + Math.floor(r * 3)];
            if (lx === 1 && ly === 1) c = SHALE[0];
            else if (lx === 0 && ly === 0) c = light(c, 0.12);
            if (on) {
                // the retort zone at the bottom glows; heat fades upward
                const t = (y - y0) / Math.max(1, y1 - y0);
                const heat = Math.max(0, t - 0.35) / 0.65;
                const flick = 0.12 * Math.sin(x * 1.9 + f * 0.8 + y);
                if (heat > 0) c = mix(c, lx === 1 && ly === 1 ? HOT[3] : HOT[2], Math.min(0.9, heat * 0.85 + flick));
            }
            g.px(x, y, c);
        }
    }

    function retortFront(g, f, on) {
        A.columnBase(g);
        // feed hopper with a charge of raw shale
        g.rect(3, 2, 10, 2, FRAME[1]);
        for (let x = 4; x <= 9; x++) g.px(x, 2, SHALE[2 + (x % 2)]);
        g.rect(4, 3, 9, 3, STEEL[2]); g.px(4, 3, STEEL[4]); g.px(9, 3, FRAME[0]);
        g.rect(5, 4, 8, 4, STEEL[1]); g.px(5, 4, STEEL[3]);
        // sight window on the bed: vapour space on top, sinking shale below
        A.recess(g, 2, 5, 9, 12);
        for (let x = 3; x <= 8; x++) g.px(x, 6, on ? mix([46, 40, 34], [120, 96, 64], 0.3 + 0.3 * Math.sin(x * 1.3 + f * 0.9)) : [30, 32, 34]);
        if (on) { g.px(3 + (f % 6), 6, [176, 150, 108]); g.px(3 + ((f + 3) % 6), 6, [140, 118, 86]); }
        bed(g, f, on, 3, 7, 8, 11);
        A.glare(g, 3, 6);
        // firebox port with a grate
        A.recess(g, 2, 13, 9, 14, [26, 20, 18]);
        for (let x = 3; x <= 8; x++) {
            if (on) g.px(x, 13, HOT[(x + f) % 3 + 1]);
            else g.px(x, 13, x % 2 ? [56, 40, 32] : [40, 30, 26]);
        }
        // vapour offtake from the top of the window to the condenser and receiver
        A.pipeH(g, 10, 12, 5);
        A.pipeV(g, 12, 6, 7);
        // the receiver fills while the drips fall and drains back to the stock tank over the loop
        const level = on ? 0.3 + 0.08 * (f < 4 ? f : 8 - f) : 0.4;
        A.sightGlass(g, 11, 8, 14, 13, OIL, level, f, false, 5);
        if (on && f % 4 < 2) g.px(12, 9 + (f % 4), [196, 140, 64]);
        A.lamp(g, 12, 2, on);
        A.tier(g, 'MV', 15, 2, 9);
        // the outer frame columns are drawn last so nothing paints over them
        g.rect(0, 0, 0, 15, FRAME[1]); g.rect(15, 0, 15, 15, FRAME[0]);
    }

    // ---- oil shale (tileable)

    function oilShale(g) {
        const r = rng(4417);
        // beds of uneven thickness, top to bottom; rows wrap at 16 so the block tiles vertically
        const BEDS = [2, 3, 1, 2, 2, 1, 3, 2, 1, 2, 3, 1, 2, 1, 3, 2, 1, 2];
        const rowTone = [];
        for (let i = 0, y = 0; y < 16; i++) {
            const t = BEDS[i % BEDS.length] === 1 ? 1 : BEDS[(i + 3) % BEDS.length];
            for (let k = 0; k < BEDS[i % BEDS.length] && y < 16; k++, y++) rowTone.push(t);
        }
        // a gentle sag across the block plus a small step in a few columns, both periodic in 16
        const STEP = [0, 0, 0, 1, 1, 1, 1, 0, 0, 0, 0, 0, -1, -1, 0, 0];
        const shift = x => Math.round(Math.sin(x * Math.PI / 8) * 0.6) + STEP[x];
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
            const sy = ((y + shift(x)) % 16 + 16) % 16;
            let c = SHALE[rowTone[sy]];
            const v = r();
            if (v < 0.1) c = dark(c, 0.12); else if (v > 0.92) c = light(c, 0.08);
            g.px(x, y, c);
        }
        // short kerogen lenses instead of continuous lines, with an occasional oily glint
        const LENSES = [[1, 3, 5], [9, 4, 4], [12, 10, 6], [3, 11, 4], [6, 7, 3]];
        for (const [x0, y0, len] of LENSES) for (let k = 0; k < len; k++) {
            const x = (x0 + k) % 16;
            const y = ((y0 - shift(x)) % 16 + 16) % 16;
            g.px(x, y, SHALE[0]);
            if (k === 1) g.px(x, y, [74, 54, 30]);
        }
        // sparse calcite flecks and a single dull pyrite grain
        for (const [x, y] of [[2, 7], [13, 14]]) g.px(x, y, [150, 142, 126]);
        g.px(10, 1, [150, 132, 78]);
    }

    // ---- spent shale item

    function spentShale(g) {
        I.pile(g, 23, [164, 128, 102], [[[120, 92, 74], 0.18], [[200, 170, 140], 0.1], [[96, 92, 88], 0.08]], { height: 7, lumpy: true });
        // flat flakes lying on the heap
        const flake = (x0, y0, w, c) => {
            g.rect(x0, y0, x0 + w - 1, y0, light(c, 0.25));
            g.rect(x0 + 1, y0 + 1, x0 + w, y0 + 1, dark(c, 0.25));
        };
        flake(4, 8, 3, [176, 138, 108]);
        flake(9, 7, 3, [150, 116, 92]);
        flake(7, 10, 4, [186, 150, 118]);
        g.px(11, 10, [80, 76, 72]); g.px(5, 11, [80, 76, 72]);
        I.outline(g);
    }

    function all() {
        const idle = A.paint(g => retortFront(g, 0, false));
        const active = A.paint((g, f) => retortFront(g, f, true), 8);
        A.save(idle, 'block/machine/process/retort_furnace_front.png');
        A.save(active, 'block/machine/process/retort_furnace_front_active.png', 2);
        const sh = A.paint(oilShale); A.save(sh, 'block/oil_shale.png');
        const ss = A.paint(spentShale); A.save(ss, 'item/component/spent_shale.png');
        return 'petro: 4 textures';
    }

    window.IUCEPetro = { retortFront, oilShale, spentShale, all };
    return 'petro loaded';
})();
