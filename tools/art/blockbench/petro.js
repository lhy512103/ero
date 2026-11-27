// Stage 3 petrochemical textures (N1 onward), painted inside Blockbench after core.js and items.js:
//   IUCEPetro.all()
// retort_furnace  column-shell front: shale hopper, a sight window on the descending shale bed
//                 (glowing retort zone, vapour above it), the firebox, and the shale-oil receiver.
// oil_shale       tileable laminated kerogen shale, dark grey-brown with oily partings.
// spent_shale     item: a heap of burnt, reddish-tan shale flakes.
// three_phase_separator  tank-shell front: gas, crude and water in layers behind a sight window,
//                 the weir into the oil bay, the inlet and three colour-tagged outlets.
// gas_processing_unit  column-shell front: a tray column behind a tall window, the frosted cold box
//                 and the methane, ethane and propane outlets.
// desalter        tank-shell front: copper bushings over an electrode grid in the crude, brine below,
//                 a voltmeter and the desalted-crude and brine outlets.
// fired_heater    box-casing front: convection tubes under the stack, radiant tubes before the burner
//                 flames, and the fuel-gas header.
// atmospheric_column_small  column-shell front: trays over the residue pool behind a narrow window and
//                 four colour-tagged side draws (refinery gas, naphtha, diesel, residue).
(function () {
    const A = window.IUCEArt, I = window.IUCEItems;
    const { rng, mix, light, dark, STEEL, FRAME, HOT, COPPER } = A;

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

    // ---- three-phase separator

    const CRUDE = [70, 54, 30], WATER = [86, 112, 84], GAS = [196, 190, 164];

    // Input: frame f (0..7) and whether the machine runs. Draws the separator front: left of the weir
    // gas over two rows of crude over water, right of it the oil bay with its level one row lower;
    // running, a gas wisp drifts, the oil-water interface ripples, crude spills over the weir and feed
    // enters on the left. The dial sits under the window, clear of the bottom seam.
    function separatorFront(g, f, on) {
        A.vessel(g, 92, [1, 14]);
        A.recess(g, 2, 3, 13, 8);
        for (let x = 3; x <= 12; x++) for (let y = 4; y <= 7; y++) {
            let c = null;
            if (x === 9 && y >= 5) c = y === 5 ? STEEL[4] : STEEL[2];
            else if (x > 9) c = y === 6 ? light(CRUDE, 0.22) : y === 7 ? CRUDE : null;
            else if (x < 9) c = y === 5 ? light(CRUDE, 0.22) : y === 6 ? CRUDE : y === 7 ? WATER : null;
            g.px(x, y, c || mix(GAS, A.GLASS, 0.45 + (y - 4) * 0.08));
        }
        A.pipeH(g, 0, 1, 5);
        if (on) {
            g.px(3 + f % 6, 4, light(GAS, 0.15));
            g.px(10 + (f >> 1) % 3, 4 + (f >> 2), light(GAS, 0.15));
            for (let x = 3; x <= 8; x++) if ((x + f) % 4 === 0) g.px(x, 7, mix(CRUDE, WATER, 0.5));
            if (f % 2 === 0) g.px(9, 4, light(CRUDE, 0.22)); else g.px(10, 5, light(CRUDE, 0.4));
            g.px(3, 5 + f % 3, mix(CRUDE, WATER, 0.5));
        }
        A.glare(g, 12, 4);
        A.gauge(g, 4, 11, on ? 0.55 : 0.1);
        for (const [x, c] of [[8, light(GAS, 0.1)], [9, light(CRUDE, 0.15)], [10, WATER]]) {
            g.px(x, 10, STEEL[4]); g.px(x, 11, c); g.px(x, 12, dark(c, 0.35));
        }
        A.lamp(g, 12, 11, on);
    }

    // Writes only the separator's idle front and its 8-frame running strip.
    function separator() {
        A.save(A.paint(g => separatorFront(g, 0, false)), 'block/machine/process/three_phase_separator_front.png');
        A.save(A.paint((g, f) => separatorFront(g, f, true), 8), 'block/machine/process/three_phase_separator_front_active.png', 2);
        return 'separator: 2 textures';
    }

    // ---- gas processing unit

    const METHANE = [150, 188, 214], ETHANE = [206, 196, 150], PROPANE = [226, 166, 82], FROST = [176, 214, 232];

    // Input: frame f (0..7) and whether the machine runs. Draws the gas unit front on the column shell:
    // a tray column behind a tall window on the left, gas bubbling up between its trays while running;
    // the frosted cold box on the right fed from the column top, sparkling while running; and the
    // methane, ethane and propane outlets tagged in their colours under it.
    function gasUnitFront(g, f, on) {
        A.columnBase(g);
        A.recess(g, 2, 2, 7, 13);
        for (let y = 3; y <= 12; y++) for (let x = 3; x <= 6; x++) {
            const tray = y % 3 === 1;
            const downcomer = x === (((y - 4) / 3) % 2 === 0 ? 6 : 3);
            g.px(x, y, tray && !downcomer ? STEEL[3] : mix(A.GLASS, [70, 86, 96], 0.15 + (12 - y) * 0.03));
        }
        if (on) for (const [k, top] of [[0, 3], [1, 5], [2, 8], [3, 11]]) {
            const span = top === 3 ? 1 : 2;
            g.px(3 + (f + k * 2) % 4, top + span - 1 - ((f >> 1) + k) % span, light(METHANE, 0.4));
        }
        A.glare(g, 3, 3);
        A.pipeH(g, 8, 8, 3);
        A.recess(g, 9, 2, 13, 7, dark(FROST, 0.5));
        for (let y = 3; y <= 6; y++) for (let x = 10; x <= 12; x++) g.px(x, y, dark(FROST, (x + y) % 2 ? 0.3 : 0.5));
        if (on) g.px(10 + f % 3, 3 + (f >> 1) % 4, light(FROST, 0.3));
        for (const [x, c] of [[9, METHANE], [11, ETHANE], [13, PROPANE]]) {
            g.px(x, 9, STEEL[4]); g.px(x, 10, c); g.px(x, 11, dark(c, 0.35));
        }
        A.lamp(g, 10, 13, on);
        g.rect(0, 0, 0, 15, FRAME[1]); g.rect(15, 0, 15, 15, FRAME[0]);
    }

    // Writes only the gas unit's idle front and its 8-frame running strip.
    function gasUnit() {
        A.save(A.paint(g => gasUnitFront(g, 0, false)), 'block/machine/process/gas_processing_unit_front.png');
        A.save(A.paint((g, f) => gasUnitFront(g, f, true), 8), 'block/machine/process/gas_processing_unit_front_active.png', 2);
        return 'gas unit: 2 textures';
    }

    // ---- N2 refinery: desalter, fired heater, small atmospheric column

    const SALTY = [138, 154, 136], SPARK = [196, 226, 255];
    const REFGAS = [216, 207, 180], NAPHTHA = [230, 210, 138], DIESEL = [201, 154, 58], RESIDUE = [52, 40, 30];

    // Input: frame f (0..7) and whether the machine runs. Draws the desalter front on the tank shell:
    // two copper bushings on top feed an electrode grid hanging in the crude behind the sight window,
    // with brine settling under it; running, sparks jump below the grid and water drops sink. The
    // voltmeter, the desalted-crude and brine outlet tags and the lamp sit under the window.
    function desalterFront(g, f, on) {
        A.vessel(g, 93, [1, 14]);
        for (const x of [5, 10]) { g.px(x, 0, COPPER[3]); g.px(x, 1, COPPER[2]); g.px(x, 2, COPPER[1]); }
        A.recess(g, 2, 3, 13, 8);
        for (let x = 3; x <= 12; x++) for (let y = 4; y <= 7; y++) {
            let c = y === 4 ? light(CRUDE, 0.22) : y === 7 ? SALTY : CRUDE;
            if (y === 5 && x % 2 === 1) c = STEEL[3];
            if (y === 7 && (x + (on ? f : 0)) % 4 === 0) c = mix(CRUDE, SALTY, 0.5);
            g.px(x, y, c);
        }
        A.pipeH(g, 0, 1, 5);
        if (on) {
            g.px(3 + (f * 3) % 10, 6, SPARK);
            if (f % 2) g.px(3 + (f * 7 + 4) % 10, 6, light(SPARK, 0.4));
            for (let k = 0; k < 3; k++) if ((f + k * 3) % 4 === 0) g.px(4 + k * 3, 6, light(SALTY, 0.25));
        }
        A.glare(g, 12, 4);
        A.gauge(g, 4, 11, on ? 0.7 : 0.05);
        for (const [x, c] of [[8, light(CRUDE, 0.15)], [10, SALTY]]) {
            g.px(x, 10, STEEL[4]); g.px(x, 11, c); g.px(x, 12, dark(c, 0.35));
        }
        A.lamp(g, 12, 11, on);
    }

    // Input: frame f (0..7) and whether the machine runs. Draws the fired heater front on the box
    // casing: the finned convection tubes under the stack at the top, the firebox with three radiant
    // tubes standing in front of the burner flames, and the fuel-gas header under it; running, the
    // flames flicker at different heights and the tubes glow.
    function heaterFront(g, f, on) {
        A.casing(g, 121);
        A.recess(g, 4, 1, 11, 3, [40, 36, 34]);
        for (let x = 5; x <= 10; x++) g.px(x, 2, x % 2 ? STEEL[3] : STEEL[1]);
        const BACK = [36, 24, 20];
        A.recess(g, 2, 4, 13, 11, BACK);
        for (let x = 3; x <= 12; x++) {
            const h = on ? 2 + (x * 7 + f * 3) % 4 : 0;
            for (let y = 5; y <= 10; y++) {
                const d = 10 - y;
                let c = on ? mix(BACK, HOT[4], 0.6) : BACK;
                if (d < h) c = HOT[d < 1 ? 0 : d < 2 ? 1 : d < h - 1 ? 2 : 3];
                g.px(x, y, c);
            }
        }
        for (let x = 3; x <= 12; x++) g.px(x, 5, x % 2 ? STEEL[2] : STEEL[1]);
        for (const x of [4, 7, 10]) for (let y = 6; y <= 10; y++) {
            g.px(x, y, on ? mix(STEEL[2], HOT[2], 0.3 + 0.15 * ((y + f) % 2)) : STEEL[2]);
        }
        A.pipeH(g, 4, 10, 12);
        for (const x of [5, 8]) g.px(x, 11, on ? HOT[1] : FRAME[0]);
        A.lamp(g, 12, 13, on);
    }

    // Input: frame f (0..7) and whether the machine runs. Draws the small atmospheric column on the
    // column shell: trays behind a narrow window with the residue pool at the bottom, the lower trays
    // glowing and vapour rising while running; four side draws on the right, top to bottom refinery
    // gas, naphtha, diesel and atmospheric residue, each tagged in its colour.
    function atmColumnFront(g, f, on) {
        A.columnBase(g);
        A.recess(g, 2, 2, 7, 13);
        for (let y = 3; y <= 12; y++) for (let x = 3; x <= 6; x++) {
            const tray = y % 2 === 0 && y <= 10;
            const downcomer = x === ((y / 2) % 2 ? 6 : 3);
            let c = mix(A.GLASS, [70, 86, 96], 0.15 + (12 - y) * 0.03);
            if (on) c = mix(c, HOT[3], Math.max(0, (y - 6) / 6) * 0.5);
            if (tray && !downcomer) c = STEEL[3];
            if (y === 12) c = on && (x + f) % 3 === 0 ? mix(RESIDUE, HOT[3], 0.4) : RESIDUE;
            g.px(x, y, c);
        }
        if (on) for (const [k, y] of [[0, 3], [1, 5], [2, 7], [3, 9], [0, 11]]) {
            g.px(3 + (f + k * 2 + y) % 4, y, light(REFGAS, 0.3));
        }
        A.glare(g, 3, 3);
        for (const [y, c] of [[2, REFGAS], [5, NAPHTHA], [8, DIESEL], [11, [96, 74, 56]]]) {
            A.pipeH(g, 8, 10, y);
            g.rect(11, y, 12, y + 1, c); g.px(11, y, light(c, 0.2)); g.px(12, y + 1, dark(c, 0.35));
        }
        A.lamp(g, 9, 13, on);
        g.rect(0, 0, 0, 15, FRAME[1]); g.rect(15, 0, 15, 15, FRAME[0]);
    }

    // Writes only the three N2 refinery machines' idle fronts and their 8-frame running strips.
    function refinery() {
        for (const [id, draw] of [['desalter', desalterFront], ['fired_heater', heaterFront],
                                  ['atmospheric_column_small', atmColumnFront]]) {
            A.save(A.paint(g => draw(g, 0, false)), 'block/machine/process/' + id + '_front.png');
            A.save(A.paint((g, f) => draw(g, f, true), 8), 'block/machine/process/' + id + '_front_active.png', 2);
        }
        return 'refinery: 6 textures';
    }

    function all() {
        const idle = A.paint(g => retortFront(g, 0, false));
        const active = A.paint((g, f) => retortFront(g, f, true), 8);
        A.save(idle, 'block/machine/process/retort_furnace_front.png');
        A.save(active, 'block/machine/process/retort_furnace_front_active.png', 2);
        const sh = A.paint(oilShale); A.save(sh, 'block/oil_shale.png');
        const ss = A.paint(spentShale); A.save(ss, 'item/component/spent_shale.png');
        separator();
        gasUnit();
        refinery();
        return 'petro: 14 textures';
    }

    window.IUCEPetro = { retortFront, oilShale, spentShale, separatorFront, separator, gasUnitFront, gasUnit,
                         desalterFront, heaterFront, atmColumnFront, refinery, all };
    return 'petro loaded';
})();
