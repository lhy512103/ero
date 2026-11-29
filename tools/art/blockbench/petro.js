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
// vacuum_column   column-shell front: packed beds over the residue pool, the steam ejector and vacuum gauge.
// delayed_coker   column-shell front: the coke drum filling, coker-gas and asphalt draws, the coke chute.
// carbon_black_reactor  box-casing front: burner and smoke in the reactor tube, the bag-filter hopper.
// petroleum_coke, carbon_black  item icons.
// gas_power_plant box-casing front: the combustor flames, the turbine turning behind a round window, the output bus.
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

    // ---- N2 residue upgrading: vacuum column, delayed coker, carbon black reactor

    const VGO = [176, 122, 46], VRES = [26, 20, 16], ASPHALT = [64, 60, 56], COKER_GAS = [191, 180, 154];
    const PETCOKE = [70, 68, 66], CBLACK = [24, 24, 26];

    // Input: frame f (0..7) and whether the machine runs. Draws the vacuum column front on the column
    // shell: two beds of structured packing behind the window over the vacuum residue pool; running, gas
    // oil trickles down the packing, vapour rises and the bottom glows. The steam ejector and its vacuum
    // gauge sit top right (needle near zero while running), the gas-oil and residue tags under them.
    function vacuumFront(g, f, on) {
        A.columnBase(g);
        A.recess(g, 2, 2, 8, 13);
        for (let y = 3; y <= 12; y++) for (let x = 3; x <= 7; x++) {
            const bed = (y >= 4 && y <= 6) || (y >= 8 && y <= 10);
            let c = mix(A.GLASS, [70, 86, 96], 0.12 + (12 - y) * 0.03);
            if (bed) c = (x + y) % 2 ? STEEL[2] : STEEL[1];
            if (on && bed && (x + y * 2 + f) % 5 === 0) c = light(VGO, 0.1);
            if (on && y === 11) c = mix(c, HOT[3], 0.3);
            if (y === 12) c = on && (x + f) % 3 === 0 ? mix(VRES, HOT[3], 0.45) : VRES;
            g.px(x, y, c);
        }
        if (on) { g.px(3 + (f * 2) % 5, 7, [200, 190, 160]); g.px(3 + (f * 3 + 2) % 5, 3, [170, 164, 140]); }
        A.glare(g, 3, 3);
        A.pipeH(g, 9, 11, 2);
        g.rect(12, 1, 13, 4, STEEL[3]); g.px(12, 1, STEEL[4]); g.px(13, 4, FRAME[0]);
        A.gauge(g, 11, 7, on ? 0.1 : 0.9);
        for (const [x, c] of [[10, VGO], [12, [70, 56, 44]]]) {
            g.px(x, 10, STEEL[4]); g.px(x, 11, c); g.px(x, 12, dark(c, 0.35));
        }
        A.lamp(g, 12, 13, on);
        g.rect(0, 0, 0, 15, FRAME[1]); g.rect(15, 0, 15, 15, FRAME[0]);
    }

    // Input: frame f (0..7) and whether the machine runs. Draws the delayed coker front on the column
    // shell: the coke drum behind a tall window, its coke bed growing one row every other frame under a
    // glowing residue foam while running; on the right the coker-gas and asphalt draws with their tags
    // and the petroleum-coke chute at the bottom.
    function cokerFront(g, f, on) {
        A.columnBase(g);
        A.recess(g, 2, 1, 8, 13);
        const top = on ? 10 - (f >> 1) : 9;
        for (let y = 2; y <= 12; y++) for (let x = 3; x <= 7; x++) {
            let c = mix(A.GLASS, [70, 86, 96], 0.12 + (12 - y) * 0.03);
            if (y > top) c = (x * 5 + y * 3) % 4 === 0 ? dark(PETCOKE, 0.3) : (x + y) % 3 === 0 ? light(PETCOKE, 0.15) : PETCOKE;
            else if (y === top) c = on ? mix(VRES, HOT[2], 0.45 + 0.2 * ((x + f) % 2)) : VRES;
            g.px(x, y, c);
        }
        if (on) { g.px(3 + (f * 3) % 5, top - 1 - (f % 2), [190, 180, 150]); g.px(3 + (f + 2) % 5, 2 + (f >> 2), [160, 154, 132]); }
        A.glare(g, 3, 2);
        for (const [y, c] of [[2, COKER_GAS], [6, ASPHALT]]) {
            A.pipeH(g, 9, 10, y);
            g.rect(11, y, 12, y + 1, c); g.px(11, y, light(c, 0.2)); g.px(12, y + 1, dark(c, 0.35));
        }
        A.recess(g, 9, 10, 13, 12, [30, 28, 26]);
        for (let x = 10; x <= 12; x++) g.px(x, 11, (x + (on ? f : 0)) % 2 ? PETCOKE : light(PETCOKE, 0.25));
        A.lamp(g, 12, 13, on);
        g.rect(0, 0, 0, 15, FRAME[1]); g.rect(15, 0, 15, 15, FRAME[0]);
    }

    // Input: frame f (0..7) and whether the machine runs. Draws the carbon black reactor front on the box
    // casing: the gas-oil feed over a horizontal reactor tube, the burner flame on its left and black smoke
    // streaming right while running, and the bag-filter hopper under it holding carbon black.
    function carbonBlackFront(g, f, on) {
        A.casing(g, 122);
        A.pipeH(g, 4, 9, 1);
        g.px(10, 1, VGO); g.px(10, 2, dark(VGO, 0.35));
        const BACK = [30, 26, 24];
        A.recess(g, 1, 3, 14, 7, BACK);
        for (let x = 2; x <= 13; x++) for (let y = 4; y <= 6; y++) {
            let c = x <= 3 ? [56, 40, 34] : [40, 38, 38];
            if (on) {
                if (x <= 4) c = HOT[Math.min(4, (x + y + f) % 3 + (x === 2 ? 0 : 1))];
                else c = ((x * 2 + y * 5 - f * 2) % 7 + 7) % 7 < 3 ? CBLACK : [62, 58, 56];
            }
            g.px(x, y, c);
        }
        A.recess(g, 4, 9, 11, 12, [40, 40, 42]);
        for (let x = 5; x <= 10; x++) for (let y = 10; y <= 11; y++) {
            g.px(x, y, y === 10 && (x + (on ? f : 0)) % 3 === 0 ? [60, 60, 64] : CBLACK);
        }
        g.rect(7, 13, 8, 13, STEEL[1]);
        A.lamp(g, 12, 13, on);
    }

    // Petroleum coke item: dark glossy lumps.
    function petroleumCoke(g) {
        const c = [62, 60, 60];
        I.lump(g, 5, 10, 4, 3.4, c, 31, { facets: 6, porous: 0.08, gloss: true });
        I.lump(g, 10.5, 9.5, 4.2, 3.8, c, 32, { facets: 6, porous: 0.08, gloss: true });
        I.lump(g, 8, 5.5, 3.4, 3, c, 33, { facets: 6, porous: 0.08, gloss: true });
        I.outline(g);
    }

    // Carbon black item: a heap of very fine sooty powder.
    function carbonBlack(g) {
        I.pile(g, 37, [40, 40, 44], [[[18, 18, 20], 0.2], [[78, 78, 84], 0.05]], { height: 6, grain: 0.06 });
        I.outline(g, 0.55);
    }

    // Writes only the three N2 residue machines' idle fronts and running strips and the two item icons.
    function residue() {
        for (const [id, draw] of [['vacuum_column', vacuumFront], ['delayed_coker', cokerFront],
                                  ['carbon_black_reactor', carbonBlackFront]]) {
            A.save(A.paint(g => draw(g, 0, false)), 'block/machine/process/' + id + '_front.png');
            A.save(A.paint((g, f) => draw(g, f, true), 8), 'block/machine/process/' + id + '_front_active.png', 2);
        }
        A.save(A.paint(petroleumCoke), 'item/component/petroleum_coke.png');
        A.save(A.paint(carbonBlack), 'item/component/carbon_black.png');
        return 'residue: 8 textures';
    }

    // ---- N2 gas power plant

    // Input: frame f (0..7) and whether the machine runs. Draws the gas power plant front on the box casing:
    // the fuel-gas inlet over the combustor window with flames in it while running, the turbine behind a
    // round window with its three blades turning 15 degrees every frame, and the copper output
    // bus sparking under it.
    function gasPowerFront(g, f, on) {
        A.casing(g, 124);
        A.pipeH(g, 2, 6, 1);
        g.px(7, 1, REFGAS); g.px(7, 2, dark(REFGAS, 0.35));
        const BACK = [36, 24, 20];
        A.recess(g, 2, 4, 5, 10, BACK);
        for (let x = 3; x <= 4; x++) for (let y = 5; y <= 9; y++) {
            g.px(x, y, on ? HOT[(x + y + f) % 3 + (y < 7 ? 1 : 0)] : mix(BACK, STEEL[0], 0.3));
        }
        A.pipeH(g, 6, 7, 7);
        A.roundWindow(g, 10, 7, 3.2, A.blades(3, on ? f * 15 : 0, [210, 214, 220], [44, 50, 58]));
        g.rect(6, 12, 10, 12, COPPER[1]); g.px(6, 12, COPPER[2]);
        if (on) g.px(7 + (f * 3) % 4, 11, SPARK);
        A.lamp(g, 12, 13, on);
    }

    // Writes only the gas power plant's idle front and running strip.
    function gasPower() {
        A.save(A.paint(g => gasPowerFront(g, 0, false)), 'block/machine/process/gas_power_plant_front.png');
        A.save(A.paint((g, f) => gasPowerFront(g, f, true), 8), 'block/machine/process/gas_power_plant_front_active.png', 2);
        return 'gas power: 2 textures';
    }

    function crackingFront(g, frame, active) {
        A.casing(g, 147);
        const brick = [83, 55, 48], firebox = [42, 30, 31];
        A.pipeH(g, 2, 12, 2);
        g.px(3, 2, [108, 177, 212]); g.px(12, 2, [206, 183, 137]);
        A.recess(g, 2, 4, 13, 12, firebox);
        g.rect(3, 5, 12, 11, brick);
        for (let y = 5; y <= 11; y++) {
            for (let x = 3 + (y % 2) * 2; x <= 12; x += 4) g.px(x, y, dark(brick, 0.28));
        }
        for (let x = 4; x <= 11; x += 2) {
            for (let y = 5; y <= 9; y++) {
                g.px(x, y, active ? HOT[(frame + x + y) % 2 + 1] : STEEL[2]);
            }
            g.px(x + 1, x % 4 === 0 ? 9 : 5, active ? HOT[2] : STEEL[3]);
            g.px(x, 11, active ? HOT[frame % 2 + 1] : firebox);
        }
        g.rect(3, 13, 10, 13, COPPER[1]); g.px(3, 13, COPPER[2]);
        A.lamp(g, 12, 13, active);
    }

    function crackingFurnace() {
        const path = 'block/machine/process/cracking_furnace_front';
        A.save(A.paint(g => crackingFront(g, 0, false)), path + '.png');
        A.save(A.paint((g, frame) => crackingFront(g, frame, true), 8), path + '_active.png', 3);
        return 'cracking furnace: 2 textures';
    }

    const SEPARATION_FRONTS = [
        ['quench_boiler', 'spray', [113, 174, 194], 150],
        ['cracked_gas_compressor', 'rotor', [202, 173, 109], 151],
        ['caustic_drying_tower', 'wash', [140, 184, 127], 152],
        ['cracker_cold_box', 'plates', [121, 193, 222], 153],
        ['demethanizer', 'trays', [131, 192, 219], 154],
        ['deethanizer', 'trays', [183, 199, 131], 155],
        ['depropanizer', 'trays', [226, 191, 111], 156],
        ['debutanizer', 'trays', [186, 130, 81], 157],
        ['butadiene_extractor', 'trays', [184, 144, 202], 158],
        ['aromatics_unit', 'trays', [206, 131, 105], 159],
        ['styrene_unit', 'beds', [214, 140, 101], 160],
    ];
    function separationFront(g, kind, color, seed, frame, active) {
        A.casing(g, seed);
        const wall = [39, 45, 50], trim = dark(color, 0.42);
        A.pipeH(g, 2, 12, 2);
        g.px(2, 2, color); g.px(12, 2, light(color, 0.22));
        if (kind === 'trays' || kind === 'wash') {
            A.recess(g, 4, 4, 10, 12, wall);
            g.rect(3, 4, 4, 4, color); g.rect(10, 4, 11, 4, trim);
            for (let y = 6; y < 12; y += 2) {
                const start = y % 4 ? 6 : 5;
                g.rect(start, y, start + 3, y, trim);
                if (active) g.px(5 + ((frame + y) % 5), y - 1, color);
            }
            if (kind === 'wash') g.rect(5, 5, 9, 5, light(color, 0.22));
            A.pipeV(g, 11, 6, 11);
            g.px(12, 7, color); g.px(12, 10, trim);
        } else if (kind === 'rotor') {
            A.roundWindow(g, 7, 8, 4.7, A.blades(4, active ? frame * 11.25 : 0, color, wall));
            g.rect(12, 6, 13, 9, trim);
            g.px(12, active ? 6 + frame % 4 : 9, color);
        } else {
            A.recess(g, 2, 4, 13, 12, wall);
            for (let x = 4; x < 13; x += 2) {
                if (kind === 'spray') {
                    g.px(x, 6, color);
                    g.px(x + 1, active ? 7 + (x + frame) % 4 : 10, active ? color : trim);
                } else if (kind === 'plates') {
                    g.rect(x, 5, x, 11, trim);
                    if (active) g.px(x, 5 + (frame + x) % 7, color);
                } else {
                    g.rect(x, 6, x, 10, trim);
                    g.px(x, active ? 6 + (frame + x) % 5 : 6, color);
                }
            }
        }
        g.rect(3, 13, 9, 13, trim); g.px(3, 13, color);
        A.lamp(g, 12, 13, active);
    }
    function crackerSeparation() {
        for (const [id, kind, color, seed] of SEPARATION_FRONTS) {
            const path = 'block/machine/process/' + id + '_front';
            A.save(A.paint(g => separationFront(g, kind, color, seed, 0, false)), path + '.png');
            A.save(A.paint((g, frame) => separationFront(g, kind, color, seed, frame, true), 8), path + '_active.png', 3);
        }
        return 'cracker separation: 22 textures';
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
        residue();
        gasPower();
        crackingFurnace();
        crackerSeparation();
        return 'petro textures';
    }

    window.IUCEPetro = { retortFront, oilShale, spentShale, separatorFront, separator, gasUnitFront, gasUnit,
                         desalterFront, heaterFront, atmColumnFront, refinery,
                         vacuumFront, cokerFront, carbonBlackFront, petroleumCoke, carbonBlack, residue,
                         gasPowerFront, gasPower, crackingFurnace, crackerSeparation, all };
    return 'petro loaded';
})();
