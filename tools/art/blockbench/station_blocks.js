// Structure blocks of the fission stations, painted to match the materials of fission_sites.js so the
// unformed station already looks like the finished site. Each block gets a seamless panel (tiles across
// neighbours), a framed item icon and a two-row trim drawn only on faces with no matching neighbour.
// Load core.js first; IUCEStationBlocks.all() writes block/structure/<name>{,_item,_trim}.png.
(function () {
    const A = window.IUCEArt;
    const {paint, save, mix, light, dark, rng} = A;
    const DIR = 'block/structure/';
    const noise = (t, seed, lo, hi) => { const r = rng(seed); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) t.px(x, y, mix(lo, hi, 0.3 + r() * 0.4)); };
    const PANELS = {
        containment_concrete: t => { noise(t, 31, [214, 212, 204], [232, 230, 222]); for (let x = 0; x < 16; x++) t.px(x, 15, [190, 188, 180]); t.px(4, 4, [196, 194, 186]); t.px(12, 10, [196, 194, 186]); },
        station_concrete: t => { noise(t, 32, [188, 184, 172], [210, 206, 194]); for (let x = 0; x < 16; x++) t.px(x, 0, [168, 164, 152]); for (const [x, y] of [[4, 4], [12, 4], [4, 12], [12, 12]]) t.px(x, y, [158, 154, 144]); },
        turbine_cladding: t => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const k = x % 4; t.px(x, y, k === 0 ? [242, 243, 244] : k === 1 ? [226, 228, 230] : k === 2 ? [214, 216, 219] : [186, 190, 194]); } },
        fascia_panel: t => { const b = [30, 62, 112]; for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const k = x % 4; t.px(x, y, k === 0 ? light(b, 0.22) : k === 3 ? dark(b, 0.28) : b); } },
        curtain_glazing: t => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { let c = mix([58, 102, 140], [138, 186, 210], 1 - y / 16); if ((x + y * 2) % 13 < 2) c = light(c, 0.3); if (x % 8 === 0 || y % 8 === 0) c = [70, 78, 86]; t.px(x, y, c); } },
        seam_roof: t => { noise(t, 33, [118, 124, 130], [134, 140, 146]); for (let y = 0; y < 16; y++) for (const x of [0, 8]) { t.px(x, y, [162, 168, 172]); t.px(x + 1, y, [96, 100, 106]); } },
        station_road: t => { const r = rng(34); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const v = r(); t.px(x, y, v > 0.92 ? [96, 98, 100] : mix([50, 52, 55], [66, 68, 71], v)); } },
        station_paving: t => { noise(t, 35, [170, 170, 164], [188, 188, 182]); for (let i = 0; i < 16; i++) { t.px(i, 0, [140, 140, 134]); t.px(0, i, [140, 140, 134]); } },
        landscape_turf: t => { const r = rng(36); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const v = r(); t.px(x, y, v > 0.88 ? [124, 170, 86] : mix([78, 122, 58], [98, 144, 70], v)); } },
        hedge: t => { const r = rng(37); for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) { const v = r(); t.px(x, y, v > 0.85 ? [92, 150, 70] : v < 0.14 ? [34, 66, 32] : mix([46, 92, 44], [66, 118, 56], v)); } },
        vent_stack_segment: t => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) t.px(x, y, y < 8 ? (x % 8 === 0 ? [176, 44, 36] : [204, 54, 44]) : (x % 8 === 0 ? [208, 208, 204] : [236, 236, 232])); },
        power_transformer: t => { for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) t.px(x, y, x % 4 === 0 ? [66, 82, 74] : x % 4 === 3 ? [48, 60, 54] : [88, 106, 96]); for (let x = 0; x < 16; x++) t.px(x, 1, [140, 146, 150]); },
        cooling_tower_shell: t => { noise(t, 38, [168, 166, 158], [186, 184, 176]); for (let x = 0; x < 16; x++) t.px(x, 0, [150, 148, 140]); t.tint(5, 6, [90, 90, 84], 0.25); t.tint(11, 12, [90, 90, 84], 0.25); },
    };
    // trim: an outer dark line and a lit line just inside, darker for light materials
    const EDGE = {
        containment_concrete: [[168, 166, 158], [244, 242, 236]], station_concrete: [[140, 136, 126], [222, 218, 206]],
        turbine_cladding: [[120, 126, 132], [250, 250, 250]], fascia_panel: [[18, 34, 64], [90, 124, 176]],
        curtain_glazing: [[60, 66, 72], [150, 156, 162]], seam_roof: [[86, 90, 96], [170, 176, 180]],
        station_road: [[236, 236, 232], [70, 72, 75]], station_paving: [[130, 130, 124], [204, 204, 198]],
        landscape_turf: [[60, 98, 44], [122, 168, 84]], hedge: [[28, 56, 28], [96, 150, 72]],
        vent_stack_segment: [[120, 120, 116], [250, 250, 248]], power_transformer: [[38, 46, 42], [140, 146, 150]],
        cooling_tower_shell: [[136, 134, 126], [204, 202, 194]],
    };
    function all() {
        const out = [];
        for (const name in PANELS) {
            const [d, l] = EDGE[name];
            out.push(save(paint(PANELS[name]), DIR + name + '.png'));
            out.push(save(paint(t => { PANELS[name](t); t.bevel(0, 0, 15, 15, l, d); t.bevel(1, 1, 14, 14, light(l, 0.1), dark(d, 0.1)); }), DIR + name + '_item.png'));
            out.push(save(paint(t => { for (let x = 0; x < 16; x++) { t.px(x, 0, d); t.px(x, 1, l); } }), DIR + name + '_trim.png'));
        }
        return out.length;
    }
    window.IUCEStationBlocks = {PANELS, all};
    return 'station blocks loaded';
})();
