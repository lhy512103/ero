// Formed large-machine models in the steel chemical-plant style, built inside Blockbench:
//   eval(requireNativeModule('fs').readFileSync('D:/Code/java/IUCE/tools/art/blockbench/core.js', 'utf8'))
//   eval(requireNativeModule('fs').readFileSync('D:/Code/java/IUCE/tools/art/blockbench/plants.js', 'utf8'))
//   IUCEPlants.build('carbide_furnace_plant')
// Opens the model as a Blockbench project, then writes tools/models/<name>.bbmodel and its textures
// to tools/models/<name>_textures; run tools/export_plant_model.py <name> afterwards.
// Units are Blockbench pixels: the controller block spans 0..16 on every axis and the machine
// runs towards +z, across x. Everything is a mesh: flat surfaces are cut on a world-aligned grid
// the size of their texture, so seamless textures run on across neighbouring parts at one texel
// per pixel; round parts are swept along their centre line with smooth normals.
(function () {
    const A = window.IUCEArt;
    const { mix, light, dark, rng, HOT, COPPER } = A;
    const MODELS = A.ROOT + 'tools/models/';

    // ---- Textures of any size; drawing wraps around the edges so seamless patterns are easy.
    class Tex {
        constructor(w, h) { this.w = w; this.h = h; this.d = new Uint8ClampedArray(w * h * 4); }
        i(x, y) { x = ((Math.round(x) % this.w) + this.w) % this.w; y = ((Math.round(y) % this.h) + this.h) % this.h; return (y * this.w + x) * 4; }
        px(x, y, c, a) {
            if (!c) return;
            const i = this.i(x, y);
            this.d[i] = c[0]; this.d[i + 1] = c[1]; this.d[i + 2] = c[2];
            this.d[i + 3] = a === undefined ? (c[3] === undefined ? 255 : c[3]) : a;
        }
        get(x, y) { const i = this.i(x, y); return [this.d[i], this.d[i + 1], this.d[i + 2], this.d[i + 3]]; }
        rect(x0, y0, x1, y1, c, a) { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) this.px(x, y, c, a); }
        tint(x, y, c, t) { const p = this.get(x, y); if (p[3]) this.px(x, y, mix(p, c, t)); }
        each(f) { for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) f(x, y); }
        dataURL() {
            const c = document.createElement('canvas'); c.width = this.w; c.height = this.h;
            const ctx = c.getContext('2d'); const id = ctx.createImageData(this.w, this.h);
            id.data.set(this.d); ctx.putImageData(id, 0, 0); return c.toDataURL('image/png');
        }
    }

    // Tileable value noise: lattice cells must divide the texture size.
    function lattice(w, h, cx, cy, seed) {
        const r = rng(seed), nx = Math.max(1, w / cx), ny = Math.max(1, h / cy), g = [];
        for (let i = 0; i < nx * ny; i++) g.push(r());
        const G = (i, j) => g[(((j % ny) + ny) % ny) * nx + (((i % nx) + nx) % nx)];
        return (x, y) => {
            const fx = x / cx, fy = y / cy, x0 = Math.floor(fx), y0 = Math.floor(fy);
            const tx = fx - x0, ty = fy - y0, sx = tx * tx * (3 - 2 * tx), sy = ty * ty * (3 - 2 * ty);
            const a = G(x0, y0) + (G(x0 + 1, y0) - G(x0, y0)) * sx;
            const b = G(x0, y0 + 1) + (G(x0 + 1, y0 + 1) - G(x0, y0 + 1)) * sx;
            return a + (b - a) * sy;
        };
    }
    function fbm(w, h, seed, cells) {
        const ls = cells.map((c, i) => [lattice(w, h, Math.min(c[0], w), Math.min(c[1], h), seed + i * 31), 1 / (i + 1)]);
        const total = ls.reduce((a, l) => a + l[1], 0);
        return (x, y) => ls.reduce((a, l) => a + l[0](x, y) * l[1], 0) / total;
    }

    const C = {
        steel: [[44, 48, 54], [68, 72, 78], [112, 117, 123], [152, 157, 162], [184, 189, 194], [206, 210, 214]],
        frame: [[40, 46, 54], [62, 70, 80], [86, 96, 108], [112, 122, 134], [140, 150, 162]],
        blue: [56, 78, 106], orange: [204, 116, 40], yellow: [198, 162, 54], water: [58, 104, 168],
        green: [96, 210, 120], red: [214, 64, 52], dark: [22, 24, 28],
    };

    // Brushed steel: soft blotches plus fine streaks along one axis.
    function steel(t, seed, lo, hi, streakVertical) {
        const blot = fbm(t.w, t.h, seed, [[16, 16], [8, 8], [4, 4]]);
        const streak = streakVertical ? lattice(t.w, t.h, 1, Math.min(16, t.h), seed + 5) : lattice(t.w, t.h, Math.min(16, t.w), 1, seed + 5);
        t.each((x, y) => t.px(x, y, mix(lo, hi, 0.15 + 0.7 * blot(x, y) + 0.25 * (streak(x, y) - 0.5))));
    }
    // A weld seam: raised bead with a light top edge and a dark shadow, horizontal or vertical.
    function weldH(t, y, x0, x1) { for (let x = x0; x <= x1; x++) { t.tint(x, y - 1, [255, 255, 255], 0.18); t.px(x, y, mix(C.steel[1], C.steel[2], (x * 7 % 5) / 5)); t.tint(x, y + 1, [0, 0, 0], 0.3); } }
    function weldV(t, x, y0, y1) { for (let y = y0; y <= y1; y++) { t.tint(x - 1, y, [255, 255, 255], 0.18); t.px(x, y, mix(C.steel[1], C.steel[2], (y * 7 % 5) / 5)); t.tint(x + 1, y, [0, 0, 0], 0.3); } }
    function rivet(t, x, y) { t.px(x, y, C.steel[5]); t.px(x + 1, y, C.steel[2]); t.px(x, y + 1, C.steel[2]); t.px(x + 1, y + 1, C.steel[0]); }
    function grime(t, seed, c, amount, fromBottom) {
        const n = fbm(t.w, t.h, seed, [[8, 8], [4, 4], [2, 2]]);
        t.each((x, y) => { const g = n(x, y) * amount * (fromBottom ? 0.4 + 0.6 * y / t.h : 1); t.tint(x, y, c, Math.max(0, g - 0.1)); });
    }
    function icon(t, rows, x0, y0, c) { rows.forEach((row, y) => [...row].forEach((ch, x) => { if (ch === '#') t.px(x0 + x, y0 + y, c); else if (ch === '+') t.px(x0 + x, y0 + y, dark(c, 0.45)); })); }

    const ARROW_IN = ['..#..', '..#..', '#.#.#', '.###.', '..#..'];
    const ARROW_OUT = ['..#..', '.###.', '#.#.#', '..#..', '..#..'];

    const TEXTURES = {
        // Checker plate for the skid top: subtle low-contrast industrial anti-slip chevron plate.
        deck: [64, 64, t => {
            steel(t, 3, C.steel[2], C.steel[3], false);
            for (let y = 0; y < 64; y += 8) for (let x = 0; x < 64; x += 8) {
                const alt = ((x >> 3) + (y >> 3)) & 1;
                for (let k = 0; k < 3; k++) {
                    const lx = x + 2 + k, ly = y + (alt ? 2 + k : 4 - k);
                    t.px(lx, ly, mix(C.steel[3], C.steel[4], 0.48));
                    t.px(lx, ly + 1, mix(C.steel[2], C.steel[1], 0.32));
                }
            }
            weldH(t, 0, 0, 63); weldV(t, 0, 0, 63);
            grime(t, 4, [56, 50, 44], 0.22, false);
        }],
        // Skid side: a rolled channel beam with top and bottom flanges.
        skid: [64, 16, t => {
            steel(t, 5, C.frame[2], C.frame[3], false);
            t.rect(0, 0, 63, 0, C.frame[4]); t.rect(0, 1, 63, 1, C.frame[3]); t.rect(0, 2, 63, 2, C.frame[1]);
            t.rect(0, 13, 63, 13, C.frame[3]); t.rect(0, 14, 63, 14, C.frame[1]); t.rect(0, 15, 63, 15, C.frame[0]);
            for (const x of [0, 32]) { weldV(t, x + 31, 3, 12); rivet(t, x + 3, 7); }
            grime(t, 6, [46, 42, 38], 0.35, true);
        }],
        // Furnace shell: rolled plates, vertical and horizontal butt welds, heat tint near the top.
        shell: [64, 80, t => {
            steel(t, 7, C.steel[2], C.steel[5], true);
            for (const x of [0, 32]) weldV(t, x, 0, 79);
            for (const y of [26, 53]) weldH(t, y, 0, 63);
            t.each((x, y) => { if (y < 14) t.tint(x, y, [150, 112, 84], (14 - y) / 40); });
            for (let x = 4; x < 64; x += 8) { rivet(t, x, 2); rivet(t, x, 76); }
            grime(t, 8, [70, 60, 50], 0.3, true);
        }],
        // Hood: darker heat-treated plate with radial ribs.
        hood: [64, 48, t => {
            steel(t, 9, C.steel[1], C.steel[3], true);
            for (let x = 0; x < 64; x += 16) { t.rect(x, 0, x, 47, C.steel[4]); t.rect(x + 1, 0, x + 1, 47, C.steel[3]); t.rect(x + 2, 0, x + 2, 47, C.steel[0]); }
            t.each((x, y) => t.tint(x, y, [130, 96, 70], 0.12 + 0.12 * Math.sin(x / 64 * Math.PI * 4) ** 2));
            weldH(t, 24, 0, 63);
        }],
        // Roof lid seen from above, projected straight down onto the round cap.
        roof: [80, 80, t => {
            const n = fbm(80, 80, 11, [[16, 16], [8, 8], [4, 4]]);
            t.each((x, y) => {
                const r = Math.hypot(x - 39.5, y - 39.5);
                let c = mix(C.steel[2], C.steel[4], 0.2 + 0.6 * n(x, y));
                if (Math.abs(r - 30) < 0.8 || Math.abs(r - 15) < 0.8) c = C.steel[1];
                if (Math.abs(r - 31) < 0.6 || Math.abs(r - 16) < 0.6) c = C.steel[5];
                if (r > 37) c = mix(c, C.steel[1], 0.4);
                t.px(x, y, c);
            });
            for (let i = 0; i < 24; i++) { const a = i / 24 * Math.PI * 2; rivet(t, 39.5 + Math.cos(a) * 34, 39.5 + Math.sin(a) * 34); }
        }],
        // Painted structural steel for the frame, decks' beams and stairs.
        frame: [64, 64, t => { steel(t, 13, C.frame[2], C.frame[4], false); grime(t, 14, [40, 36, 32], 0.3, false); }],
        grating: [32, 32, t => {
            t.each((x, y) => {
                const bar = x % 4 === 0, rung = y % 8 === 0;
                if (bar) t.px(x, y, rung ? C.frame[4] : C.frame[3]);
                else if (rung) t.px(x, y, C.frame[2]);
                else if (x % 4 === 1) t.px(x, y, C.frame[1]);
                else t.px(x, y, [0, 0, 0], 0);
            });
        }],
        pipe: [32, 32, t => { steel(t, 15, C.steel[2], C.steel[4], false); weldH(t, 0, 0, 31); }],
        water: [32, 32, t => { steel(t, 16, dark(C.water, 0.25), light(C.water, 0.25), false); weldH(t, 0, 0, 31); grime(t, 17, [30, 40, 50], 0.25, false); }],
        gas: [32, 32, t => { steel(t, 18, dark(C.yellow, 0.22), light(C.yellow, 0.2), false); weldH(t, 0, 0, 31); grime(t, 19, [60, 50, 30], 0.3, false); }],
        // Aluminium cladding over flue insulation: overlapping sheets with screw rows.
        orange: [32, 32, t => { steel(t, 33, dark(C.orange, 0.2), light(C.orange, 0.15), false); grime(t, 34, [60, 40, 20], 0.3, false); }],
        blue: [32, 32, t => { steel(t, 35, dark(C.blue, 0.18), light(C.blue, 0.14), false); grime(t, 36, [20, 26, 36], 0.3, false); }],
        cast: [64, 64, t => {
            steel(t, 47, [48, 52, 58], [78, 84, 92], true);
            weldH(t, 0, 0, 63); weldV(t, 0, 0, 63);
            for (const x of [4, 58]) for (const y of [4, 24, 44, 58]) rivet(t, x, y);
            grime(t, 48, [30, 28, 26], 0.35, true);
        }],
        insul: [32, 32, t => {
            steel(t, 20, [170, 176, 182], [222, 226, 230], true);
            t.rect(0, 0, 31, 0, [236, 238, 240]); t.rect(0, 1, 31, 1, [128, 134, 140]);
            for (let x = 2; x < 32; x += 8) t.px(x, 3, [110, 114, 120]);
        }],
        brick: [32, 32, t => {
            const n = fbm(32, 32, 21, [[8, 8], [4, 4], [2, 2]]);
            t.each((x, y) => {
                const row = y >> 3, joint = y % 8 === 0 || (x + (row & 1 ? 8 : 0)) % 16 === 0;
                t.px(x, y, joint ? [96, 84, 76] : mix([150, 118, 92], [196, 160, 124], n(x, y)));
            });
        }],
        graphite: [32, 32, t => {
            const n = fbm(32, 32, 22, [[8, 16], [4, 8], [2, 2]]);
            t.each((x, y) => t.px(x, y, mix([34, 36, 40], [84, 86, 92], n(x, y))));
            for (let x = 0; x < 32; x++) { t.px(x, 0, [24, 24, 28]); t.px(x, 1, [102, 104, 110]); }
        }],
        copper: [32, 32, t => {
            const n = fbm(32, 32, 23, [[16, 16], [8, 8], [2, 2]]);
            t.each((x, y) => t.px(x, y, mix(COPPER[1], COPPER[3], 0.1 + 0.8 * n(x, y))));
            grime(t, 24, [70, 120, 100], 0.3, false);
        }],
        glow: [32, 32, t => {
            const n = fbm(32, 32, 25, [[8, 8], [4, 4], [2, 2]]);
            t.each((x, y) => { const v = n(x, y); t.px(x, y, v > 0.62 ? HOT[0] : v > 0.48 ? HOT[1] : v > 0.36 ? HOT[2] : HOT[3]); });
        }],
        // Transformer tank paint and its radiator panels.
        tank: [64, 64, t => { steel(t, 26, [92, 104, 98], [132, 146, 138], false); weldH(t, 0, 0, 63); weldV(t, 0, 0, 63); grime(t, 27, [40, 40, 36], 0.3, true); }],
        ceramic: [32, 16, t => { const n = fbm(32, 16, 28, [[8, 8], [4, 4]]); t.each((x, y) => t.px(x, y, mix([132, 72, 44], [188, 112, 70], n(x, y) + (y < 4 ? 0.3 : 0)))); }],
        rubber: [32, 32, t => { const n = fbm(32, 32, 29, [[16, 4], [4, 2]]); t.each((x, y) => t.px(x, y, mix([24, 24, 28], [56, 56, 62], n(x, y)))); }],
        // ---- Clock tower: the same stone, brass, verdigris and glass as its building blocks.
        masonry: [32, 32, t => {
            const n = fbm(32, 32, 61, [[8, 8], [4, 4]]);
            t.each((x, y) => {
                const row = y >> 3, sx = (x + (row & 1 ? 10 : 5) + (row & 2 ? 3 : 0)) % 16, sy = y % 8;
                let c = mix([74, 82, 80], [86, 96, 93], n(x, y));
                if (sy === 1) c = mix([108, 118, 112], [126, 132, 122], n(x, y));
                if (sy === 7) c = [36, 43, 46];
                if (sy === 0 || sx === 0) c = [54, 62, 65];
                t.px(x, y, c);
            });
        }],
        limestone: [32, 32, t => {
            const n = fbm(32, 32, 62, [[16, 8], [4, 4]]);
            t.each((x, y) => {
                const sy = y % 16;
                let c = mix([170, 158, 130], [190, 176, 146], n(x, y));
                if (sy < 2) c = [214, 202, 172];
                else if (sy > 13) c = [112, 102, 82];
                else if (sy === 8) c = [147, 136, 113];
                if (x % 16 === 0 && sy > 1 && sy < 14) c = [147, 136, 113];
                t.px(x, y, c);
            });
        }],
        brass: [32, 32, t => {
            const n = fbm(32, 32, 63, [[16, 4], [8, 2]]);
            t.each((x, y) => {
                const sy = y % 16;
                let c = mix([112, 76, 43], [132, 91, 52], n(x, y));
                if (sy === 0 || sy === 15) c = [71, 49, 34];
                else if (sy === 1 || sy === 14) c = [228, 163, 72];
                else if (sy === 5) c = [159, 111, 63];
                else if (sy === 10) c = [97, 60, 37];
                t.px(x, y, c);
            });
            for (const x of [2, 13, 18, 29]) for (const y of [3, 12, 19, 28]) t.px(x, y, [193, 193, 171]);
        }],
        verdigris: [64, 64, t => {
            const n = fbm(64, 64, 64, [[8, 16], [4, 4], [2, 2]]);
            t.each((x, y) => {
                const sx = x % 8, v = n(x, y);
                let c = mix([53, 121, 102], [138, 203, 180], v);
                if (sx === 0) c = [28, 78, 67];
                else if (sx === 1) c = [156, 214, 192];
                if (y % 16 === 15) c = mix(c, [28, 78, 67], 0.6);
                if (v > 0.78 && sx > 1) c = [170, 96, 52];
                t.px(x, y, c);
            });
        }],
        dial: [32, 32, t => {
            const n = fbm(32, 32, 65, [[16, 16], [8, 8]]);
            t.each((x, y) => t.px(x, y, mix([212, 203, 180], [226, 217, 194], n(x, y))));
        }],
        leaded: [32, 32, t => {
            t.each((x, y) => {
                const sx = x % 8, sy = y % 8;
                let c = mix([44, 108, 112], [58, 132, 132], ((x + y) % 16) / 15);
                if (sx === 0 || sy === 0) c = [25, 49, 60];
                else if (sx === 1 && sy === 1) c = [116, 156, 154];
                t.px(x, y, c);
            });
        }],
        cavity: [16, 16, t => t.each((x, y) => t.px(x, y, mix([14, 15, 18], [34, 36, 40], y / 15)))],

        // ---- Ports. Item ports are square hatches with chevrons, fluid ports round flanges with a drop;
        // blue means "goes in", orange means "comes out", and the arrows point that way.
        item_in: [16, 16, t => {
            t.rect(0, 0, 15, 15, C.steel[2]); t.rect(0, 0, 15, 0, C.steel[4]); t.rect(0, 15, 15, 15, C.steel[0]);
            t.rect(2, 2, 13, 13, C.blue); t.rect(4, 4, 11, 11, C.dark);
            for (const [x, y, dx, dy] of [[7, 2, 0, 1], [7, 12, 0, -1], [2, 7, 1, 0], [12, 7, -1, 0]]) {
                const w = dx ? [0, 1] : [0, 1];
                for (let i = 0; i < 2; i++) { t.px(x + dx * i + (dy ? w[0] : 0), y + dy * i + (dx ? w[0] : 0), [235, 242, 250]); t.px(x + dx * i + (dy ? w[1] : 0), y + dy * i + (dx ? w[1] : 0), [235, 242, 250]); }
            }
            icon(t, ['.####.', '#+..+#', '#....#', '#+..+#', '.####.'], 5, 5, C.steel[3]);
        }],
        item_out: [16, 16, t => {
            t.rect(0, 0, 15, 15, C.steel[2]); t.rect(0, 0, 15, 0, C.steel[4]); t.rect(0, 15, 15, 15, C.steel[0]);
            t.rect(2, 2, 13, 13, C.orange); t.rect(4, 4, 11, 11, C.dark);
            for (const [x, y] of [[7, 0], [7, 14], [0, 7], [14, 7]]) t.rect(x, y, x + 1, y + 1, [255, 236, 200]);
            icon(t, ARROW_OUT, 5, 5, [255, 214, 160]);
        }],
        // Labels above the ports, so even from a distance it is clear which hatch is which.
        tag_item_in: [16, 8, t => { t.rect(0, 0, 15, 7, C.blue); t.rect(0, 7, 15, 7, dark(C.blue, 0.4)); icon(t, ['##.....#', '#+#...#.', '###..##.', '#+#.####', '##.....#'].map(r => r), 1, 1, [240, 244, 250]); }],
        tag_item_out: [16, 8, t => { t.rect(0, 0, 15, 7, C.orange); t.rect(0, 7, 15, 7, dark(C.orange, 0.4)); icon(t, ['##..#...', '#+#.##..', '###.###.', '#+#.##..', '##..#...'], 1, 1, [255, 246, 232]); }],
        tag_fluid_in: [16, 8, t => { t.rect(0, 0, 15, 7, C.blue); t.rect(0, 7, 15, 7, dark(C.blue, 0.4)); icon(t, ['..#....#', '.###...#', '#####.##', '#####..#', '.###...#'], 1, 1, [240, 244, 250]); }],
        tag_fluid_out: [16, 8, t => { t.rect(0, 0, 15, 7, C.orange); t.rect(0, 7, 15, 7, dark(C.orange, 0.4)); icon(t, ['..#.#...', '.###.#..', '#####.#.', '#####.#.', '.###.#..'], 1, 1, [255, 246, 232]); }],
        flange_in: [16, 16, t => {
            t.each((x, y) => { const r = Math.hypot(x - 7.5, y - 7.5); t.px(x, y, r > 7.6 ? C.steel[1] : r > 5.2 ? C.steel[3] : r > 3.8 ? C.blue : C.dark); });
            for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; t.px(7.5 + Math.cos(a) * 6.4, 7.5 + Math.sin(a) * 6.4, C.steel[5]); }
            icon(t, ['.#.', '###', '.#.'], 6, 6, [120, 170, 240]);
        }],
        flange_out: [16, 16, t => {
            t.each((x, y) => { const r = Math.hypot(x - 7.5, y - 7.5); t.px(x, y, r > 7.6 ? C.steel[1] : r > 5.2 ? C.steel[3] : r > 3.8 ? C.orange : C.dark); });
            for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; t.px(7.5 + Math.cos(a) * 6.4, 7.5 + Math.sin(a) * 6.4, C.steel[5]); }
        }],
        // Control desk: screen, lamps and push buttons on a dark bezel.
        panel: [16, 16, t => {
            t.rect(0, 0, 15, 15, C.frame[1]); t.rect(0, 0, 15, 0, C.frame[3]);
            t.rect(1, 1, 14, 8, C.dark); t.rect(2, 2, 13, 7, [16, 44, 32]);
            for (let x = 2; x <= 13; x++) t.px(x, Math.round(5 - 2 * Math.sin(x * 0.9)), C.green);
            t.rect(2, 7, 6, 7, [70, 160, 100]);
            t.rect(2, 10, 3, 11, C.green); t.rect(5, 10, 6, 11, C.red); t.rect(8, 10, 9, 11, C.yellow);
            t.rect(11, 10, 13, 13, C.steel[1]); t.rect(12, 11, 12, 12, C.steel[4]);
            t.rect(2, 13, 9, 13, C.steel[2]);
        }],
        desk: [16, 16, t => { steel(t, 31, C.frame[2], C.frame[3], false); t.rect(0, 0, 15, 0, C.frame[4]); }],
        // Maintenance cabinet door: tool outline, hinges, a latch and louvres; nothing like the desk.
        maint: [16, 16, t => {
            t.rect(0, 0, 15, 15, C.steel[3]); t.rect(0, 0, 15, 0, C.steel[5]); t.rect(0, 0, 0, 15, C.steel[4]);
            t.rect(15, 0, 15, 15, C.steel[1]); t.rect(0, 15, 15, 15, C.steel[0]);
            t.rect(1, 2, 1, 4, C.steel[1]); t.rect(1, 11, 1, 13, C.steel[1]);
            t.rect(13, 6, 14, 9, C.steel[1]); t.px(13, 7, C.steel[5]);
            for (const y of [11, 13]) t.rect(4, y, 11, y, C.steel[1]);
            icon(t, ['.#..##', '##...#', '.#..#.', '..##..', '.#..#.', '#...##', '##..#.'], 5, 2, [240, 240, 236]);
            icon(t, ['.#..##', '##...#', '.#..#.', '..##..', '.#..#.', '#...##', '##..#.'].map(r => r.replace(/#/g, '.')), 5, 2, C.dark);
        }],
        socket: [16, 16, t => {
            t.rect(0, 0, 15, 15, C.frame[2]); t.rect(0, 0, 15, 0, C.frame[4]); t.rect(0, 15, 15, 15, C.frame[0]);
            t.rect(2, 2, 13, 13, C.dark);
            icon(t, ['...##', '..##.', '.####', '..##.', '.##..', '##...'], 5, 4, [250, 210, 70]);
            for (const [x, y] of [[1, 1], [13, 1], [1, 13], [13, 13]]) rivet(t, x, y);
        }],
        // Enclosure plate: same brushed steel as before, without the baked inner frame so 2-block cabinets stay one panel.
        cabinet: [32, 32, t => {
            steel(t, 32, C.steel[2], C.steel[4], false);
            t.rect(0, 0, 31, 0, C.steel[4]); t.rect(0, 31, 31, 31, C.steel[1]);
        }],
        cabinet_top: [32, 32, t => {
            steel(t, 33, C.steel[3], C.steel[4], false);
            grime(t, 34, [56, 50, 44], 0.15, false);
        }],
        gauge: [8, 8, t => { t.each((x, y) => { const r = Math.hypot(x - 3.5, y - 3.5); t.px(x, y, r > 3.6 ? C.steel[1] : [236, 236, 228]); }); t.px(3, 3, C.red); t.px(4, 2, C.red); t.px(5, 1, C.red); }],
        flange_gas: [16, 16, t => {
            t.each((x, y) => { const r = Math.hypot(x - 7.5, y - 7.5); t.px(x, y, r > 7.6 ? C.steel[1] : r > 5.2 ? C.steel[3] : r > 3.8 ? C.yellow : C.dark); });
            for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; t.px(7.5 + Math.cos(a) * 6.4, 7.5 + Math.sin(a) * 6.4, C.steel[5]); }
        }],
        // Stainless vessel shell: bright plate, circumferential and long seams.
        vessel: [64, 64, t => {
            steel(t, 41, [168, 174, 178], [216, 220, 222], true);
            weldH(t, 0, 0, 63); weldH(t, 32, 0, 63); weldV(t, 0, 0, 63);
            grime(t, 42, [90, 80, 70], 0.2, true);
        }],
        // Coke oven door: heavy dark plate in a frame, heat-browned towards the middle.
        door: [32, 32, t => {
            steel(t, 43, C.frame[0], C.frame[2], true);
            t.each((x, y) => t.tint(x, y, [110, 70, 40], 0.25 * Math.sin(y / 32 * Math.PI)));
            t.rect(0, 0, 31, 0, C.frame[3]); t.rect(0, 0, 0, 31, C.frame[3]);
            for (let y = 4; y < 32; y += 8) rivet(t, 3, y);
        }],
        // Polished roll and strip surfaces: bright with streaks along the roll axis.
        roll: [32, 32, t => { steel(t, 45, C.steel[3], C.steel[5], false); t.rect(0, 0, 31, 0, C.steel[2]); }],
        coil: [32, 32, t => {
            steel(t, 46, C.steel[2], C.steel[4], false);
            for (let y = 0; y < 32; y += 4) t.rect(0, y, 31, y, C.steel[1]);
        }],
        coil_end: [32, 32, t => t.each((x, y) => {
            const r = Math.hypot(x - 15.5, y - 15.5);
            t.px(x, y, r < 5 ? C.dark : Math.floor(r) % 2 ? C.steel[4] : C.steel[2]);
        })],
        // Perforated trommel screen plate.
        screen: [32, 32, t => {
            steel(t, 47, C.steel[1], C.steel[3], false);
            for (let y = 1; y < 32; y += 4) for (let x = (y >> 2) % 2 ? 3 : 1; x < 32; x += 4) { t.px(x, y, C.dark); t.px(x + 1, y, C.dark); t.px(x, y + 1, C.dark); t.px(x + 1, y + 1, [40, 42, 46]); }
        }],
    };

    // ---- Geometry. Each mesh collects vertices (deduplicated by position) and faces.
    const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
    const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const mul = (a, s) => [a[0] * s, a[1] * s, a[2] * s];
    const dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
    const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const norm = a => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; };

    const scene = [];
    // Outliner groups the shapes being drawn belong to: stretch sections (bay, stand, tail) and
    // spinners, whose group origin is the pivot they turn about.
    const groupPath = [];
    const pathKey = () => groupPath.map(g => g.name).join('/');

    class Shape {
        constructor(name, smooth) {
            this.name = name; this.smooth = smooth; this.verts = {}; this.faces = []; this.n = 0;
            this.path = groupPath.slice(); this.pathKey = pathKey(); this.byPath = { [this.pathKey]: this };
        }
        v(p) {
            const key = p.map(c => Math.round(c * 1000)).join(',');
            if (!this.verts[key]) this.verts[key] = { id: 'v' + (this.n++), p: p.map(c => Math.round(c * 1000) / 1000) };
            return this.verts[key].id;
        }
        face(points, tex, uvs) {
            const cur = pathKey();
            if (this.pathKey !== cur) {
                if (!this.byPath[cur]) {
                    const sub = new Shape(this.name, this.smooth);
                    scene.push(sub);
                    this.byPath[cur] = sub;
                }
                return this.byPath[cur].face(points, tex, uvs);
            }
            const ids = [], keep = [];
            points.forEach((p, i) => { const id = this.v(p); if (!ids.includes(id)) { ids.push(id); keep.push(uvs[i]); } });
            if (ids.length >= 3) this.faces.push({ ids, tex, uvs: keep });
            return this;
        }
    }

    function shape(name, smooth) { const s = new Shape(name, smooth); scene.push(s); return s; }
    function within(name, origin, draw) { groupPath.push({ name, origin: origin || [0, 0, 0] }); try { draw(); } finally { groupPath.pop(); } }

    // A flat rectangle p + U*a + V*b (a in 0..la, b in 0..lb), normal U x V. Cut on the world grid of
    // the texture size along world axes so the pattern continues across faces.
    function plane(s, p, U, la, V, lb, tex, fixed) {
        const [W, H] = TEXTURES[tex];
        if (fixed) {
            const q = [p, add(p, mul(U, la)), add(add(p, mul(U, la)), mul(V, lb)), add(p, mul(V, lb))];
            const [u0, v0, u1, v1] = fixed === true ? [0, 0, W, H] : fixed;
            return s.face(q, tex, [[u0, v1], [u1, v1], [u1, v0], [u0, v0]]);
        }
        const su = dot(p, U), sv = dot(p, V);
        const cuts = (start, len, period) => {
            const out = [0];
            for (let k = Math.floor(start / period) + 1; k * period < start + len - 1e-6; k++) if (k * period > start + 1e-6) out.push(k * period - start);
            out.push(len);
            return out;
        };
        const ca = cuts(su, la, W), cb = cuts(sv, lb, H);
        for (let i = 0; i + 1 < ca.length; i++) for (let j = 0; j + 1 < cb.length; j++) {
            const a0 = ca[i], a1 = ca[i + 1], b0 = cb[j], b1 = cb[j + 1];
            const ku = Math.floor((su + a0 + 1e-6) / W) * W, kv = Math.floor((sv + b0 + 1e-6) / H) * H;
            const u0 = su + a0 - ku, u1 = su + a1 - ku, w0 = H - (sv + b0 - kv), w1 = H - (sv + b1 - kv);
            const q = [add(add(p, mul(U, a0)), mul(V, b0)), add(add(p, mul(U, a1)), mul(V, b0)), add(add(p, mul(U, a1)), mul(V, b1)), add(add(p, mul(U, a0)), mul(V, b1))];
            s.face(q, tex, [[u0, w0], [u1, w0], [u1, w1], [u0, w1]]);
        }
        return s;
    }

    const FACE = {
        north: { n: [0, 0, -1], U: [-1, 0, 0], V: [0, 1, 0] }, south: { n: [0, 0, 1], U: [1, 0, 0], V: [0, 1, 0] },
        east: { n: [1, 0, 0], U: [0, 0, -1], V: [0, 1, 0] }, west: { n: [-1, 0, 0], U: [0, 0, 1], V: [0, 1, 0] },
        up: { n: [0, 1, 0], U: [1, 0, 0], V: [0, 0, -1] }, down: { n: [0, -1, 0], U: [1, 0, 0], V: [0, 0, 1] },
    };
    // Axis-aligned box. tex is a texture name or {all, up, north, ...}; skip lists faces left out.
    function box(s, a, b, tex, skip, fixed) {
        const lo = [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.min(a[2], b[2])], hi = [Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.max(a[2], b[2])];
        const size = sub(hi, lo);
        for (const name in FACE) {
            if (skip && skip.includes(name)) continue;
            const f = FACE[name], t = typeof tex === 'string' ? tex : (tex[name] || tex.all);
            if (!t) continue;
            const la = Math.abs(dot(size, f.U)), lb = Math.abs(dot(size, f.V));
            let p = [0, 1, 2].map(i => f.n[i] > 0 ? hi[i] : lo[i]);
            for (let i = 0; i < 3; i++) if (f.n[i] === 0) p[i] = (f.U[i] < 0 || f.V[i] < 0) ? hi[i] : lo[i];
            plane(s, p, f.U, la, f.V, lb, t, fixed && fixed[name]);
        }
        return s;
    }

    // Centre line with rounded corners: each interior corner becomes an arc of the given radius.
    function fillet(points, radius, steps) {
        if (!radius || points.length < 3) return points.slice();
        const out = [points[0]];
        for (let i = 1; i + 1 < points.length; i++) {
            const a = points[i - 1], b = points[i], c = points[i + 1];
            const d0 = norm(sub(a, b)), d1 = norm(sub(c, b));
            const ang = Math.acos(Math.max(-1, Math.min(1, dot(d0, d1))));
            if (ang > Math.PI - 1e-3) { out.push(b); continue; }
            const r = Math.min(radius, Math.hypot(...sub(a, b)) * 0.5 / Math.tan(ang / 2) * 0.999, Math.hypot(...sub(c, b)) * 0.5 / Math.tan(ang / 2) * 0.999);
            const t = r / Math.tan(ang / 2);
            const p0 = add(b, mul(d0, t)), p1 = add(b, mul(d1, t));
            const center = add(b, mul(norm(add(d0, d1)), r / Math.sin(ang / 2)));
            const e0 = sub(p0, center), e1 = sub(p1, center);
            const sweep = Math.PI - ang, n = steps || Math.max(3, Math.ceil(sweep / (Math.PI / 12)));
            const axis = norm(cross(e0, e1));
            for (let k = 0; k <= n; k++) {
                const th = sweep * k / n, cs = Math.cos(th), sn = Math.sin(th);
                out.push(add(center, add(mul(e0, cs), mul(cross(axis, e0), sn))));
            }
        }
        out.push(points[points.length - 1]);
        return out;
    }

    // Sweeps a circle along a centre line. radius may be a number or a function of the distance
    // travelled. The texture wraps a whole number of times around and repeats along the length.
    function sweep(name, points, radius, tex, opt) {
        opt = opt || {};
        const s = shape(name, true);
        const [W, H] = TEXTURES[tex];
        const rf = typeof radius === 'function' ? radius : () => radius;
        const seg0 = opt.seg || 16;
        const lens = [0];
        for (let i = 1; i < points.length; i++) lens.push(lens[i - 1] + Math.hypot(...sub(points[i], points[i - 1])));
        const total = lens[lens.length - 1];
        const ds = new Set(lens.map(l => Math.round(l * 1000) / 1000));
        if (!opt.noTile) for (let k = 1; k * H < total; k++) ds.add(k * H);
        (opt.extra || []).forEach(d => ds.add(d));
        const dist = [...ds].sort((a, b) => a - b);
        const at = d => {
            let i = 1; while (i < lens.length - 1 && lens[i] < d) i++;
            const t = (d - lens[i - 1]) / ((lens[i] - lens[i - 1]) || 1);
            return { p: add(points[i - 1], mul(sub(points[i], points[i - 1]), t)), i };
        };
        const tangent = i => norm(sub(points[Math.min(i + 1, points.length - 1)], points[Math.max(i - 1, 0)]));
        // Tangents at original vertices average both neighbours, so bends stay round.
        const samples = dist.map(d => {
            const { p, i } = at(d);
            const exact = lens.findIndex(l => Math.abs(l - d) < 1e-3);
            const tan = exact >= 0 ? tangent(exact) : norm(sub(points[i], points[i - 1]));
            return { p, d, tan };
        });
        const maxR = Math.max(...samples.map(q => rf(q.d)));
        const reps = Math.max(1, Math.round(2 * Math.PI * maxR / W));
        const per = Math.max(2, Math.ceil(seg0 / reps)), seg = per * reps;
        let nrm = opt.up ? norm(cross(cross(samples[0].tan, opt.up), samples[0].tan)) : null;
        if (!nrm || isNaN(nrm[0])) nrm = norm(cross(samples[0].tan, Math.abs(samples[0].tan[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0]));
        const rings = [];
        let prev = samples[0].tan;
        for (const q of samples) {
            const axis = cross(prev, q.tan);
            if (Math.hypot(...axis) > 1e-6) {
                const ang = Math.acos(Math.max(-1, Math.min(1, dot(prev, q.tan)))), k = norm(axis);
                nrm = add(add(mul(nrm, Math.cos(ang)), mul(cross(k, nrm), Math.sin(ang))), mul(k, dot(k, nrm) * (1 - Math.cos(ang))));
            }
            nrm = norm(sub(nrm, mul(q.tan, dot(nrm, q.tan))));
            const bin = cross(q.tan, nrm), r = rf(q.d), ring = [];
            for (let j = 0; j < seg; j++) {
                const a = j / seg * Math.PI * 2;
                ring.push(add(q.p, add(mul(nrm, Math.cos(a) * r), mul(bin, Math.sin(a) * r))));
            }
            rings.push({ ring, d: q.d });
            prev = q.tan;
        }
        for (let i = 0; i + 1 < rings.length; i++) {
            const d0 = rings[i].d, d1 = rings[i + 1].d;
            if (d1 - d0 < 1e-4) continue;
            const kv = opt.noTile ? 0 : Math.floor((d0 + 1e-4) / H) * H;
            const scale = opt.noTile ? H / total : 1;
            const w0 = H - (d0 - kv) * scale, w1 = H - (d1 - kv) * scale;
            for (let j = 0; j < seg; j++) {
                const j1 = (j + 1) % seg, u0 = (j % per) / per * W, u1 = u0 + W / per;
                s.face([rings[i].ring[j], rings[i].ring[j1], rings[i + 1].ring[j1], rings[i + 1].ring[j]], tex, [[u0, w0], [u1, w0], [u1, w1], [u0, w1]]);
            }
        }
        const closed = Math.hypot(...sub(points[0], points[points.length - 1])) < 1e-3;
        const capTex = closed || opt.cap === false ? null : (opt.cap || tex);
        if (capTex) {
            const c = shape(name, false);
            const [CW, CH] = TEXTURES[capTex];
            for (const [end, flip] of [[0, true], [rings.length - 1, false]]) {
                if (opt.capEnds && !opt.capEnds.includes(end === 0 ? 'start' : 'end')) continue;
                const ring = rings[end].ring, center = samples[end].p, r = rf(samples[end].d);
                if (r < 1e-3) continue;
                const tan = samples[end].tan, ax = norm(sub(ring[0], center)), ay = cross(tan, ax);
                const uv = p => { const d = sub(p, center); return [CW / 2 + dot(d, ax) / (2 * r) * CW, CH / 2 - dot(d, ay) / (2 * r) * CH]; };
                for (let j = 0; j < seg; j++) {
                    const a = ring[j], b = ring[(j + 1) % seg];
                    const tri = flip ? [center, b, a] : [center, a, b];
                    c.face(tri, capTex, tri.map(uv));
                }
            }
        }
        return s;
    }
    const tube = (name, x, z, r, y0, y1, tex, opt) => sweep(name, [[x, y0, z], [x, y1, z]], r, tex, opt);
    // A flat ring (annulus) facing up or down at height y.
    function annulus(name, x, z, r0, r1, y, up, tex, seg) {
        const s = shape(name, false), [W, H] = TEXTURES[tex];
        seg = seg || 48;
        const reps = Math.max(1, Math.round(2 * Math.PI * r1 / W)), per = Math.max(1, Math.round(seg / reps));
        seg = per * reps;
        const dv = Math.min(H, r1 - r0);
        for (let j = 0; j < seg; j++) {
            const a0 = j / seg * Math.PI * 2, a1 = (j + 1) / seg * Math.PI * 2;
            const P = (r, a) => [x + Math.cos(a) * r, y, z + Math.sin(a) * r];
            const u0 = (j % per) / per * W, u1 = u0 + W / per;
            let q = [P(r0, a0), P(r1, a0), P(r1, a1), P(r0, a1)], uv = [[u0, dv], [u0, 0], [u1, 0], [u1, dv]];
            if (r0 < 1e-6) { q = [q[0], q[1], q[2]]; uv = [[(u0 + u1) / 2, dv], uv[1], uv[2]]; }
            if (up) { q.reverse(); uv.reverse(); }
            s.face(q, tex, uv);
        }
        return s;
    }
    // A solid ring band around a cylinder: outer wall plus top and bottom annuli.
    function band(name, x, z, rIn, rOut, y0, y1, tex, seg) {
        // The annuli close the band; a full end cap here would lie on the same plane as them.
        tube(name, x, z, rOut, y0, y1, tex, { seg: seg || 48, cap: false });
        annulus(name, x, z, rIn, rOut, y1, true, tex, seg || 48);
        annulus(name, x, z, rIn, rOut, y0, false, tex, seg || 48);
    }
    // H-section column or beam between two points along one world axis.
    function hbeam(s, a, b, size, flange) {
        const axis = [0, 1, 2].find(i => Math.abs(b[i] - a[i]) > 1e-6);
        const lo = Math.min(a[axis], b[axis]), hi = Math.max(a[axis], b[axis]);
        const others = [0, 1, 2].filter(i => i !== axis), h = size / 2, f = flange || 2, w = 1;
        const mk = (o0, o1, p0, p1) => {
            const from = [0, 0, 0], to = [0, 0, 0];
            from[axis] = lo; to[axis] = hi;
            from[others[0]] = a[others[0]] + o0; to[others[0]] = a[others[0]] + o1;
            from[others[1]] = a[others[1]] + p0; to[others[1]] = a[others[1]] + p1;
            box(s, from, to, 'frame');
        };
        mk(-h, -h + f, -h, h); mk(h - f, h, -h, h); mk(-h + f, h - f, -w, w);
    }
    // A slanted strut between two points: a square tube swept straight.
    const strut = (name, a, b, r) => sweep(name, [a, b], r || 1.6, 'frame', { seg: 4 });
    const rail = (pts, r) => sweep('rail', fillet(pts, 3, 4), r || 0.9, 'pipe', { seg: 8 });

    // Steel ladder on the north (z0) face of a block column: two stringers and rungs every 4 px.
    function ladder(x0, z, y0, y1) {
        const s = shape('ladder', false);
        for (const x of [x0 + 2.5, x0 + 12.5]) box(s, [x, y0, z], [x + 1, y1, z + 1], 'frame');
        for (let y = y0 + 2; y < y1; y += 4) box(s, [x0 + 3.5, y, z + 0.2], [x0 + 12.5, y + 1, z + 0.9], 'pipe');
    }

    const BUILD = {};

    BUILD.carbide_furnace_plant = function () {
        const X0 = -80, X1 = 96, Z0 = 0, Z1 = 176;
        const cx = 8, cz = 88;
        const base = shape('base', false);
        // Skid: one plinth over the whole footprint; the front is stepped back where the ports sit.
        box(base, [X0, 0, Z0], [X1, 16, Z1], { up: 'deck', all: 'skid' }, ['down']);

        // ---- Front: item hatches either side of the control desk, fluid nozzles and the maintenance
        // cabinet on a service frame above.
        const front = shape('front', false);
        box(front, [-16, 0, -1], [0, 16, 0], { north: 'item_in', all: 'skid' }, ['south', 'down'], { north: true });
        box(front, [16, 0, -1], [32, 16, 0], { north: 'item_out', all: 'skid' }, ['south', 'down'], { north: true });
        // Input hopper lip: four sloped blue plates flaring out from the hatch.
        const lip = shape('front', false);
        const flare = (x0, x1, y0, y1, out) => {
            const inner = [[x0 + 2, y0 + 2], [x1 - 2, y0 + 2], [x1 - 2, y1 - 2], [x0 + 2, y1 - 2]], outer = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
            for (let i = 0; i < 4; i++) {
                const a = inner[i], b = inner[(i + 1) % 4], c = outer[(i + 1) % 4], d = outer[i];
                lip.face([[a[0], a[1], -1], [b[0], b[1], -1], [c[0], c[1], -1 - out], [d[0], d[1], -1 - out]], 'cavity', [[0, 0], [16, 0], [16, 16], [0, 16]]);
                lip.face([[d[0], d[1], -1 - out], [c[0], c[1], -1 - out], [c[0], c[1], -1.6 - out], [d[0], d[1], -1.6 - out]].reverse(), 'blue', [[0, 0], [16, 0], [16, 1], [0, 1]]);
            }
        };
        flare(-16, 0, 0.5, 16, 4);
        // Output chute: a sloped orange-rimmed trough below the hatch opening.
        const chute = shape('front', false);
        box(chute, [19, 2, -7], [29, 3, -1], 'orange');
        box(chute, [19, 3, -7], [20, 7, -1], 'orange'); box(chute, [28, 3, -7], [29, 7, -1], 'orange');
        box(front, [-15, 17, -1], [-1, 21, 2], { north: 'tag_item_in', all: 'pipe' }, null, { north: true });
        box(front, [17, 17, -1], [31, 21, 2], { north: 'tag_item_out', all: 'pipe' }, null, { north: true });
        // Control desk in front of the controller block.
        const desk = shape('desk', false);
        box(desk, [1, 0, -6], [15, 8, 0], { all: 'desk' }, ['south', 'down']);
        desk.face([[15, 8, -6], [1, 8, -6], [1, 14, -1], [15, 14, -1]], 'panel', [[0, 16], [16, 16], [16, 0], [0, 0]]);
        box(desk, [1, 14, -1], [15, 16, 0], 'desk', ['south']);
        desk.face([[1, 8, -6], [1, 8, 0], [1, 14, 0], [1, 14, -1]], 'desk', [[0, 8], [6, 8], [6, 2], [5, 2]]);
        desk.face([[15, 8, 0], [15, 8, -6], [15, 14, -1], [15, 14, 0]], 'desk', [[0, 8], [6, 8], [5, 2], [6, 2]]);
        // Service frame above the front row carrying the cabinet and both fluid nozzles.
        const svc = shape('front', false);
        box(svc, [-18, 16, 2], [34, 34, 16], { all: 'cabinet', up: 'deck' });
        box(svc, [0.5, 17, 0], [15.5, 32, 2], { north: 'maint', all: 'cabinet' }, ['south'], { north: true });
        box(svc, [3, 32.5, -0.5], [13, 34, 2], 'cabinet');
        box(svc, [-15, 33, 1.4], [-1, 37, 2], { north: 'tag_fluid_in', all: 'pipe' }, null, { north: true });
        box(svc, [17, 33, 1.4], [31, 37, 2], { north: 'tag_fluid_out', all: 'pipe' }, null, { north: true });
        // Faces are on the hatch block boundary so a pipe in the next cell meets the flange.
        box(shape('flush_port', false), [-16, 16, 0], [0, 32, 2],
            { north: 'flange_in', all: 'cabinet' }, ['south'], { north: true });
        box(shape('flush_port', false), [16, 16, 0], [32, 32, 2],
            { north: 'flange_out', all: 'cabinet' }, ['south'], { north: true });

        // ---- Furnace: brick foot, welded shell with stiffener bands and a cooling-water ring,
        // conical hood and round roof lid.
        band('foot', cx, cz, 56, 64, 16, 22, 'brick', 64);
        tube('shell', cx, cz, 60, 22, 102, 'shell', { seg: 64, noTile: true });
        band('band', cx, cz, 59, 62, 44, 47, 'pipe', 64);
        band('band', cx, cz, 59, 62, 74, 77, 'pipe', 64);
        band('flange', cx, cz, 58, 64, 100, 104, 'pipe', 64);
        const ringPts = [];
        for (let i = 0; i <= 48; i++) { const a = i / 48 * Math.PI * 2; ringPts.push([cx + Math.cos(a) * 64, 60, cz + Math.sin(a) * 64]); }
        sweep('water_ring', ringPts, 2.6, 'water', { seg: 10 });
        for (let i = 0; i < 12; i++) {
            const a = (i + 0.5) / 12 * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
            if (Math.abs(a - Math.PI * 1.5) < 0.4) continue;
            sweep('water_drop', fillet([[cx + c * 64, 60, cz + s * 64], [cx + c * 64, 54, cz + s * 64], [cx + c * 61, 50, cz + s * 61]], 2, 3), 1.1, 'water', { seg: 6 });
        }
        sweep('hood', [[cx, 104, cz], [cx, 128, cz]], d => 60 - d * (24 / 24), 'hood', { seg: 64, noTile: true, cap: false });
        sweep('roof', [[cx, 128, cz], [cx, 134, cz]], 37, 'pipe', { seg: 48, noTile: true, cap: 'roof', capEnds: ['end'] });

        // ---- Tap hole on the +x side: tapping spout, glowing stream and the carbide pot on a bogie.
        const tap = shape('tap', false);
        box(tap, [66, 22, 80], [72, 36, 96], 'brick');
        box(shape('glow_tap', false), [72, 26, 84], [72.5, 32, 92], 'glow', ['west']);
        const launder = shape('tap', false);
        box(launder, [72, 24, 82], [86, 26, 94], 'brick');
        box(launder, [72, 26, 82], [86, 30, 83], 'brick'); box(launder, [72, 26, 93], [86, 30, 94], 'brick');
        box(shape('glow_stream', false), [72, 26.5, 83], [86, 27.2, 93], 'glow', ['down', 'north', 'south']);
        box(shape('glow_stream', false), [83.6, 18, 86], [85.6, 24, 90], 'glow', ['up']);
        band('pot', 85, 88, 8, 10, 16, 18.5, 'pipe', 24);
        tube('pot', 85, 88, 10.5, 16, 17, 'frame', { seg: 24 });
        annulus('glow_pot', 85, 88, 0, 8, 18, true, 'glow', 24);
        tube('pot', 85, 88, 9.5, 18.5, 23, 'hood', { seg: 24, noTile: true });
        annulus('pot', 85, 88, 8, 9.5, 23, true, 'hood', 24);

        // ---- Gas off-take: insulated duct from the hood side bending up into a tall flue with a rain cap.
        sweep('duct', fillet([[-22, 118, 118], [-54, 118, 150], [-54, 302, 150]], 14, 8), 8, 'insul', { seg: 20 });
        sweep('duct', [[-54, 302, 150], [-54, 306, 150]], 11, 'pipe', { seg: 20, noTile: true });
        sweep('duct', [[-54, 310, 150], [-54, 316, 150]], d => 13 - d * 2, 'hood', { seg: 20, noTile: true, cap: 'roof', capEnds: ['end'] });
        for (const a of [0, 1, 2, 3]) {
            const c = Math.cos(a * Math.PI / 2 + 0.78), s = Math.sin(a * Math.PI / 2 + 0.78);
            strut('duct', [-54 + c * 9, 305, 150 + s * 9], [-54 + c * 9, 311, 150 + s * 9], 0.7);
        }
        for (const y of [160, 220, 280]) band('duct', -54, 150, 7.5, 9.5, y, y + 3, 'pipe', 20);
        // CO gas line (yellow) from the hood front round two bends down to the gas outlet nozzle.
        sweep('gas_line', fillet([[24, 112, 44], [24, 112, 10], [24, 60, 10], [24, 40, 6], [24, 27, 6], [24, 27, 2]], 6, 6), 3, 'gas', { seg: 12 });
        // Cooling water from the water inlet up into the ring header.
        sweep('water_line', fillet([[-8, 27, 2], [-8, 27, 10], [-8, 60, 10], [-8, 60, 26]], 6, 6), 2.6, 'water', { seg: 12 });

        // ---- Electrodes: three graphite columns in a triangle with copper contact clamps,
        // hydraulic slipping rams and a crosshead each.
        const electrodes = [0, 1, 2].map(i => { const a = -Math.PI / 2 + i * Math.PI * 2 / 3; return [cx + Math.cos(a) * 20, cz + Math.sin(a) * 20]; });
        electrodes.forEach(([ex, ez], i) => {
            tube('electrode', ex, ez, 8, 120, 262, 'graphite', { seg: 16, cap: 'graphite', capEnds: ['end'] });
            band('glow_seal', ex, ez, 8, 11, 134.1, 135.5, 'glow', 16);
            band('clamp', ex, ez, 8, 11, 150, 164, 'copper', 16);
            band('clamp', ex, ez, 8, 12, 166, 169, 'pipe', 16);
            band('slip', ex, ez, 8, 12, 222, 226, 'pipe', 16);
            band('slip', ex, ez, 8, 12, 244, 248, 'pipe', 16);
            for (const s of [-1, 1]) {
                tube('ram', ex + s * 14, ez, 2.2, 226, 244, 'pipe', { seg: 8 });
                tube('ram', ex + s * 14, ez, 1.2, 244, 252, 'pipe', { seg: 6 });
            }
            const head = shape('crosshead', false);
            box(head, [ex - 17, 252, ez - 3], [ex + 17, 257, ez + 3], 'frame');
        });
        // Copper bus tubes from the transformer bushings to the clamps, rounded where they bend.
        const bush = [[-24, 150], [8, 150], [40, 150]];
        bush.forEach(([bx, bz], i) => {
            const [ex, ez] = electrodes[[1, 0, 2][i]];
            sweep('bus', fillet([[bx, 76, bz], [bx, 157, bz], [ex + (ex - cx) * 0.6, 157, ez + (ez - cz) * 0.6], [ex + (ex - cx) * 0.14, 157, ez + (ez - cz) * 0.14]], 10, 6), 2.2, 'copper', { seg: 10 });
        });

        // ---- Transformer at the back with radiator banks, bushings and the HV terminal box.
        const tf = shape('transformer', false);
        box(tf, [-40, 16, 140], [56, 56, 166], 'tank', ['down']);
        box(tf, [-42, 56, 138], [58, 60, 168], 'tank');
        for (let x = -36; x < 54; x += 6) box(tf, [x, 20, 166], [x + 2, 52, 172], 'tank');
        box(tf, [-38, 52, 166], [54, 54, 172], 'tank'); box(tf, [-38, 18, 166], [54, 20, 172], 'tank');
        bush.forEach(([bx, bz]) => {
            const shed = d => 4.5 + ((Math.floor(d / 2) % 2) ? 0 : 2.2);
            sweep('bushing', [[bx, 60, bz], [bx, 76, bz]], shed, 'ceramic', { seg: 12, extra: [2, 4, 6, 8, 10, 12, 14], noTile: true });
            tube('bushing', bx, bz, 3, 76, 80, 'copper', { seg: 10, cap: 'copper', capEnds: ['end'] });
        });
        sweep('conservator', [[-30, 72, 160], [46, 72, 160]], 7, 'tank', { seg: 16, cap: 'tank' });
        for (const x of [-22, 38]) box(shape('conservator', false), [x - 1.5, 60, 158.5], [x + 1.5, 66, 161.5], 'tank');
        // HV terminal box and the three energy sockets with their cables, on the back face.
        const back = shape('back', false);
        box(back, [1, 1, 176], [15, 15, 178], { south: 'socket', all: 'skid' }, ['north'], { south: true });
        for (let i = 0; i < 3; i++) {
            const x0 = -47 + i * 16;
            box(back, [x0, 1, 176], [x0 + 14, 15, 178], { south: 'socket', all: 'skid' }, ['north'], { south: true });
            sweep('cable', fillet([[x0 + 7, 8, 177], [x0 + 7, 8, 182], [x0 + 7, 14, 182]], 3, 4), 2, 'rubber', { seg: 8 });
            sweep('cable', fillet([[x0 + 7, 14, 182], [x0 + 7, 22, 176], [x0 + 7, 30, 172]], 4, 4), 2, 'rubber', { seg: 8 });
        }

        // ---- Charging bins for lime and coke on the upper deck, feeding the roof through bent chutes.
        for (const [bx, bz] of [[-40, 62], [56, 62]]) {
            sweep('bin', [[bx, 212, bz], [bx, 228, bz]], d => 4 + d * (10 / 16), 'pipe', { seg: 16, noTile: true, cap: false });
            tube('bin', bx, bz, 14, 228, 248, 'cabinet', { seg: 16, noTile: true, cap: 'roof', capEnds: ['end'] });
            band('bin', bx, bz, 13.5, 15, 246, 248, 'pipe', 16);
            const toward = bx < cx ? 1 : -1;
            sweep('chute', fillet([[bx, 212, bz], [bx, 190, bz], [cx + toward * -26, 150, cz - 22], [cx + toward * -26, 133, cz - 22]], 10, 6), 3, 'pipe', { seg: 10 });
            for (const sx of [-1, 1]) for (const sz of [-1, 1]) strut('bin_leg', [bx + sx * 10, 228, bz + sz * 10], [bx + sx * 10, 200, bz + sz * 10], 1.2);
        }

        // ---- Steel frame: H-section corner columns, ring beams, bracing, two decks and a crane girder.
        const fr = shape('frame', false);
        const cols = [[-72, 8], [88, 8], [-72, 168], [88, 168]];
        for (const [x, z] of cols) { hbeam(fr, [x, 18, z], [x, 280, z], 12); box(fr, [x - 8, 16, z - 8], [x + 8, 18, z + 8], 'frame', ['down']); }
        for (const y of [128, 200, 280]) {
            hbeam(fr, [-66, y - 6, 8], [82, y - 6, 8], 12); hbeam(fr, [-66, y - 6, 168], [82, y - 6, 168], 12);
            hbeam(fr, [-72, y - 6, 14], [-72, y - 6, 162], 12); hbeam(fr, [88, y - 6, 14], [88, y - 6, 162], 12);
        }
        for (const [a, b] of [[[-72, 8], [-72, 168]], [[88, 8], [88, 168]], [[-72, 168], [88, 168]]]) {
            const m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
            for (const [y0, y1] of [[16, 122], [128, 194]]) {
                strut('brace', [a[0], y0 + 4, a[1]], [m[0], y1 - 2, m[1]], 1.6);
                strut('brace', [b[0], y0 + 4, b[1]], [m[0], y1 - 2, m[1]], 1.6);
            }
        }
        // Main deck at the hood shoulder, open around the roof, with a grating floor and pipe railings.
        const deck = shape('deck', false);
        const hole = [-36, 52, 44, 132];
        const gr = (x0, z0, x1, z1) => box(deck, [x0, 128, z0], [x1, 129, z1], 'grating');
        gr(-66, 14, 82, hole[2]); gr(-66, hole[3], 82, 162); gr(-66, hole[2], hole[0], hole[3]); gr(hole[1], hole[2], 82, hole[3]);
        // Beams framing the opening: the long pair lands on the front and back ring beams, the short
        // trimmers on the long pair.
        hbeam(fr, [hole[0], 122, 14], [hole[0], 122, 162], 10); hbeam(fr, [hole[1], 122, 14], [hole[1], 122, 162], 10);
        for (const z of [hole[2], hole[3]]) hbeam(fr, [hole[0] + 5, 122, z], [hole[1] - 5, 122, z], 10);
        for (const z of [14, 162]) rail([[-66, 129, z], [-66, 146, z], [82, 146, z], [82, 129, z]]);
        for (const x of [-66, 82]) rail([[x, 146, 15.2], [x, 146, 160.8]]);
        for (const x of [-30, 0, 30, 60]) { rail([[x, 129, 14], [x, 145, 14]], 0.75); rail([[x, 129, 162], [x, 145, 162]], 0.75); }
        for (const z of [40, 88, 136]) { rail([[-66, 129, z], [-66, 145, z]], 0.75); rail([[82, 129, z], [82, 145, z]], 0.75); }
        rail([[-65, 137, 14], [81, 137, 14]], 0.65); rail([[-65, 137, 162], [81, 137, 162]], 0.65);
        rail([[-66, 137, 15], [-66, 137, 161]], 0.65); rail([[82, 137, 15], [82, 137, 161]], 0.65);
        // Electrode deck higher up with a round opening rail around the columns.
        gr2(deck, -66, 14, 82, 162, 200);
        function gr2(s, x0, z0, x1, z1, y) {
            box(s, [x0, y, z0], [x1, y + 1, 44], 'grating'); box(s, [x0, y, 132], [x1, y + 1, z1], 'grating');
            box(s, [x0, y, 44], [-24, y + 1, 132], 'grating'); box(s, [40, y, 44], [x1, y + 1, 132], 'grating');
        }
        hbeam(fr, [-24, 194, 14], [-24, 194, 162], 10); hbeam(fr, [40, 194, 14], [40, 194, 162], 10);
        for (const z of [44, 132]) hbeam(fr, [-19, 194, z], [35, 194, z], 10);
        for (const z of [14, 162]) rail([[-66, 218, z], [82, 218, z]]);
        for (const x of [-66, 82]) rail([[x, 218, 15.2], [x, 218, 160.8]]);
        for (const [x, z] of [[-66, 14], [82, 14], [-66, 162], [82, 162], [8, 14], [8, 162], [-66, 88], [82, 88]]) rail([[x, 201, z], [x, 217, z]], 0.75);
        // Crane girder across the top, sitting on the side ring beams with a bearing plate at each end.
        hbeam(fr, [-78, 287, cz], [94, 287, cz], 12);
        for (const x of [-72, 88]) box(fr, [x - 6, 280, cz - 8], [x + 6, 281, cz + 8], 'frame', ['down', 'up']);
        const hoist = shape('hoist', false);
        box(hoist, [-2, 270, cz - 10], [18, 281, cz + 10], 'cabinet');
        tube('hoist', 8, cz, 0.6, 252, 270, 'pipe', { seg: 4 });
        // Caged ladder up the front-left corner to the main deck and on to the electrode deck.
        const ladder = shape('ladder', false);
        for (const [y0, y1, z] of [[16, 146, 4], [146, 218, 4]]) {
            for (const x of [-62, -52]) box(ladder, [x - 1, y0, z - 1], [x + 1, y1, z + 1], 'frame');
            for (let y = y0 + 6; y < Math.min(y1, y0 === 16 ? 128 : 200); y += 6) box(ladder, [-61, y, z - 0.5], [-53, y + 1, z + 0.5], 'pipe', ['east', 'west']);
            for (let y = y0 + 36; y < y1 - 4; y += 14) sweep('cage', fillet([[-63, y, z], [-63, y, z - 8], [-51, y, z - 8], [-51, y, z]], 4, 4), 0.6, 'frame', { seg: 6 });
            for (const x of [-63, -57, -51]) strut('cage', [x, y0 + 36, z - 8 + (x === -57 ? 0 : 3)], [x, y1 - 6, z - 8 + (x === -57 ? 0 : 3)], 0.5);
        }
    };

    // ---- Shared pieces for plants drawn straight over their block layout (tools/gen_plant_layouts.py):
    // cell i of a plant w cells wide spans x cellX(w, i) .. +16, depth d spans z d*16 .. +16.
    const cellX = (w, i) => (i - (w >> 1)) * 16;
    const PORT_FACE = { I: 'item_in', O: 'item_out', L: 'flange_in', R: 'flange_out', Q: 'flange_gas', M: 'maint', '@': 'panel', S: 'socket', H: 'socket', E: 'socket', J: 'socket' };
        // Hatch boxes on one face of row d; rows maps a layer to its row text, as in the layout.
        // Internal vertical faces between adjacent ports in the same row are skipped so they merge without Z-fighting!
        function ports(w, side, d, rows, baseY, insideSkid = false) {
            for (const layer in rows) {
                const line = [...rows[layer]];
                line.forEach((ch, i) => {
                    const face = PORT_FACE[ch];
                    if (!face) return;
                    const x0 = cellX(w, i), y0 = layer * 16 + (baseY || 0), z0 = d * 16;
                    const skip = ['down'];
                    if (insideSkid) skip.push(side === 'north' ? 'south' : 'north', 'east', 'west');
                    if (i > 0 && PORT_FACE[line[i - 1]]) skip.push('west');
                    if (i + 1 < line.length && PORT_FACE[line[i + 1]]) skip.push('east');
                    box(shape('port', false), [x0, y0, z0], [x0 + 16, y0 + 16, z0 + 16], { [side]: face, up: 'cabinet_top', all: 'cabinet' }, skip, { [side]: true });
                });
            }
        }
    // Checker-plate skid over cells [i0, i1) x [d0, d1).
    const skid = (w, i0, i1, d0, d1, y0, y1) => box(shape('base', false), [cellX(w, i0), y0 || 0, d0 * 16], [cellX(w, i1), y1 || 16, d1 * 16], { up: 'deck', all: 'skid' }, ['down']);
    // Square tapered hopper with an open top, lined inside.
    function hopper(name, cx, cz, top, bot, y0, y1, tex) {
        const s = shape(name, false);
        const P = (h, y) => [[cx - h[0], y, cz - h[1]], [cx + h[0], y, cz - h[1]], [cx + h[0], y, cz + h[1]], [cx - h[0], y, cz + h[1]]];
        const lo = P(bot, y0), hi = P(top, y1);
        const [W, H] = TEXTURES[tex];
        for (let k = 0; k < 4; k++) {
            const a = lo[k], b = lo[(k + 1) % 4], c = hi[(k + 1) % 4], d = hi[k];
            s.face([b, a, d, c], tex, [[0, H], [W, H], [W, 0], [0, 0]]);
            s.face([a, b, c, d], 'cavity', [[0, 16], [16, 16], [16, 0], [0, 0]]);
        }
        return s;
    }
    // Vertical vessel: shell, stiffening bands and a dished head.
    function vessel(name, x, z, r, y0, y1, tex, head, onDeck = false) {
        tube(name, x, z, r, y0, y1, tex, { seg: 24, noTile: true, cap: onDeck ? false : tex });
        const h = head || r * 0.5;
        sweep(name, [[x, y1, z], [x, y1 + h, z]], d => r * Math.sqrt(Math.max(0, 1 - (d / h) ** 2)), tex,
            { seg: 24, noTile: true, cap: onDeck ? false : tex, extra: [h * 0.3, h * 0.55, h * 0.75, h * 0.9] });
        band(name, x, z, r - 0.5, r + 1, y0, y0 + 4, 'frame', 24);
    }
    // Horizontal drum along x or z with flat ends.
    const drum = (name, a, b, r, tex) => sweep(name, [a, b], r, tex, { seg: 20, noTile: true, cap: tex });
    // Parallelepiped from o along edges a, b and c in any orientation; each face takes its texture
    // stretched over its own size, up to one tile.
    function para(s, o, a, b, c, tex) {
        if (dot(a, cross(b, c)) < 0) [b, c] = [c, b];
        const [W, H] = TEXTURES[tex];
        const quad = (q, U, V) => {
            const la = Math.min(W, Math.hypot(...U)), lb = Math.min(H, Math.hypot(...V));
            s.face([q, add(q, U), add(add(q, U), V), add(q, V)], tex, [[0, H], [la, H], [la, H - lb], [0, H - lb]]);
        };
        quad(o, b, a); quad(add(o, c), a, b);
        quad(o, c, b); quad(add(o, a), b, c);
        quad(o, a, c); quad(add(o, b), c, a);
        return s;
    }

    BUILD.coke_oven_battery = function () {
        const w = 9, X = i => cellX(w, i);
        const fr = shape('frame', false);
        // One oven: brick body on its regenerator, doors at both ends, charging deck with the car rails,
        // ascension pipe into the gas collecting main.
        const oven = (z0, stand, ends) => {
            const skip = ['north', 'south'].filter(f => !(ends || []).includes(f));
            const s = shape('oven', false);
            box(s, [X(1), 0, z0], [X(8), 80, z0 + 16], 'brick', skip);
            box(s, [X(1), 80, z0], [X(8), 96, z0 + 16], { up: 'deck', all: 'skid' }, skip);
            box(shape('base', false), [X(0), 0, z0], [X(1), 16, z0 + 16], { up: 'deck', all: 'skid' }, ['down', ...skip]);
            box(shape('base', false), [X(8), 0, z0], [X(9), 16, z0 + 16], { up: 'deck', all: 'skid' }, ['down', ...skip]);
            for (const [x, out] of [[X(1), -1], [X(8), 1]]) {
                const door = shape('door', false), skipIn = [out < 0 ? 'east' : 'west'];
                box(shape('glow_door', false), [x, 10, z0 + 1.5], [x + out * 0.6, 76, z0 + 14.5], 'glow', skipIn);
                sweep('door_spindle', [[x + out * 3.5, 21, z0 + 8], [x + out * 3.5, 67, z0 + 8]], 0.8, 'pipe', { seg: 8, cap: 'cast' });
                box(door, [x + out * 0.6, 12, z0 + 2.5], [x + out * 2.2, 74, z0 + 13.5], 'door', skipIn);
                for (const y of [24, 46, 64]) box(door, [x + out * 2.2, y, z0 + 1.5], [x + out * 2.9, y + 3, z0 + 14.5], 'frame', skipIn);
            }
            for (const rx of [X(0) + 1.5, X(9) - 1.5]) {
                rail([[rx, 32, z0], [rx, 32, z0 + 16]], 0.8);
                rail([[rx, 24, z0], [rx, 24, z0 + 16]], 0.6);
                if (stand) rail([[rx, 16, z0 + 8], [rx, 31.1, z0 + 8]], 0.7);
            }
            const rails = shape('rail', false);
            for (const x of [-24, 8]) { box(rails, [x - 3, 96, z0], [x + 3, 97.5, z0 + 16], 'frame', ['north', 'south']); box(rails, [x - 1, 97.5, z0], [x + 1, 101, z0 + 16], 'pipe', ['north', 'south']); }
            tube('lid', -8, z0 + 8, 4, 96, 97.5, 'pipe', { seg: 12, cap: 'pipe', capEnds: ['end'] });
            tube('ascension', 40, z0 + 8, 4, 96, 116, 'insul', { seg: 12 });
            band('ascension', 40, z0 + 8, 4, 5.5, 104, 106, 'pipe', 12);
            sweep('main', [[40, 120, z0], [40, 120, z0 + 16]], 6, 'gas', { seg: 16 });
            if (!stand) return;
            // Buckstays either side of the oven wall, tied together over the top.
            for (const x of [X(0) + 8, X(8) + 8]) { hbeam(fr, [x, 16, z0 + 8], [x, 130, z0 + 8], 12); box(fr, [x - 7, 16, z0 + 1], [x + 7, 18, z0 + 15], 'frame', ['down']); }
            hbeam(fr, [X(0) + 2, 136, z0 + 8], [X(9) - 2, 136, z0 + 8], 12);
            box(fr, [36, 126, z0 + 4], [44, 130, z0 + 12], 'frame');
        };
        // Head: ports, the gas offtake from the main down to the gas hatch, ladder to the deck, first stand.
        skid(w, 0, 3, 0, 1); skid(w, 6, 9, 0, 1);
        ports(w, 'north', 0, { 0: '...I@O...', 1: '...LMRQ..' });
        sweep('main', fillet([[40, 32, 8], [40, 120, 8], [40, 120, 16]], 6, 6), 6, 'gas', { seg: 16 });
        ladder(X(0), 15, 16, 96);
        oven(16, true, ['north']);
        within('bay', null, () => oven(32, false));
        within('stand', null, () => oven(48, true));
        // Tail: last stand, brick end buttress with the waste-gas stack, sockets at the back.
        within('tail', null, () => {
            oven(240, true, ['south']);
            skid(w, 0, 3, 16, 17); skid(w, 6, 9, 16, 17);
            ports(w, 'south', 16, { 0: '...SHS...' });
            box(shape('oven', false), [X(1), 16, 256], [X(8), 64, 272], 'brick');
            tube('stack', -40, 264, 7.5, 64, 150, 'brick', { seg: 16 });
            band('stack', -40, 264, 7.5, 9, 146, 150, 'pipe', 16);
            sweep('main', [[40, 120, 256], [40, 120, 262]], 6, 'gas', { seg: 16, cap: 'pipe', capEnds: ['end'] });
        });
    };

    BUILD.twin_screw_extruder = function () {
        const w = 5, X = i => cellX(w, i);
        const fr = shape('frame', false);
        // Low-slung industrial bedplate + side rail guides + cable tray + twin-lobe barrel at y=25.
        const railPair = d => {
            const z0 = d * 16;
            for (const x of [-14, 30]) {
                box(fr, [x - 2, 16, z0], [x + 2, 22, z0 + 16], 'frame', ['down']);
                box(fr, [x - 3, 22, z0], [x + 3, 24, z0 + 16], 'frame');
            }
            // Side cable tray along +x rail and cooling water return along -x rail.
            box(fr, [22, 24, z0], [26, 25.5, z0 + 16], 'cabinet');
        };
        const barrel = d => {
            const z0 = d * 16;
            skid(w, 0, 5, d, d + 1);
            railPair(d);
            box(shape('pedestal', false), [1, 16, z0 + 3], [15, 20.5, z0 + 13], 'cast', ['down']);
            box(fr, [-12, 18, z0 + 5], [28, 20, z0 + 11], 'frame');
            // Twin-lobe barrel: figure-8 clam-shell barrel block + bolted side flanges + ceramic heater bands.
            for (const bx of [5, 11]) sweep('barrel', [[bx, 25, z0], [bx, 25, z0 + 16]], 4.2, 'pipe', { seg: 12 });
            for (const bx of [5, 11]) sweep('heater', [[bx, 25, z0 + 2], [bx, 25, z0 + 14]], 5.1, 'ceramic', { seg: 12, noTile: true });
            box(fr, [-0.5, 23.5, z0 + 1], [16.5, 26.5, z0 + 2], 'pipe');
            box(fr, [-0.5, 23.5, z0 + 14], [16.5, 26.5, z0 + 15], 'pipe');
            box(shape('terminal', false), [4, 30.2, z0 + 5], [12, 32, z0 + 11], 'cabinet');
            tube('thermo', 10, z0 + 9, 0.7, 32, 34.5, 'copper', { seg: 6 });
            sweep('cooling', [[-4, 26, z0], [-4, 26, z0 + 16]], 1.1, 'water', { seg: 8 });
            box(fr, [-4, 24, z0 + 7], [0.5, 26, z0 + 9], 'frame');
        };
        const bay = d => barrel(d);
        const stand = d => {
            barrel(d);
            const zc = d * 16 + 8;
            // Devolatilization vacuum vent dome, sight-port condenser pot and vacuum header riser.
            tube('vent', 8, zc, 3.2, 29.5, 36, 'cast', { seg: 12, cap: 'pipe', capEnds: ['end'] });
            band('vent', 8, zc, 3.0, 4.2, 35, 36.5, 'pipe', 12);
            sweep('vent_line', fillet([[8, 36.5, zc], [8, 44, zc], [-10, 44, zc], [-10, 36, zc]], 3, 4), 1.5, 'pipe', { seg: 8 });
            tube('condenser_pot', -10, zc, 3.2, 24, 36, 'vessel', { seg: 12, cap: 'pipe' });
        };
        // Head: bedplate, front ports + control desk, finned AC drive motor + twin-shaft gearbox, feed hopper.
        skid(w, 0, 1, 0, 1); skid(w, 4, 5, 0, 1);
        ports(w, 'north', 0, { 0: '.I@O.', 1: '.LMR.' });
        skid(w, 0, 5, 1, 2);
        railPair(1);
        // Finned AC motor on cast pedestal + coupling guard + heavy twin-shaft reduction gearbox.
        box(shape('pedestal', false), [2, 16, 16.5], [14, 19.5, 24.5], 'cast', ['down']);
        sweep('motor', [[8, 25, 16.2], [8, 25, 24.5]], 5.8, 'blue', { seg: 16, noTile: true, cap: 'pipe' });
        for (let z = 17.4; z < 24.0; z += 1.6) sweep('motor', [[8, 25, z], [8, 25, z + 0.6]], 6.6, 'blue', { seg: 16, noTile: true });
        box(shape('motor', false), [5, 30.8, 18], [11, 33.5, 23], 'cabinet');
        box(shape('gearbox', false), [-6, 16, 24.8], [22, 34, 31.8], 'cast', ['down']);
        box(shape('gearbox', false), [-4, 34, 25.8], [20, 35.5, 30.8], 'cabinet', ['down']);
        for (const x of [-4, 20]) box(fr, [x - 1, 16, 24.6], [x + 1, 33, 31.9], 'frame', ['down']);
        // Feed segment (d=2) with gravimetric feeder throat and stainless conical feed hopper.
        barrel(2);
        box(shape('feeder', false), [3, 29.5, 35], [13, 33, 45], 'cast');
        hopper('hopper', 8, 40, [7.5, 7.5], [3.8, 3.8], 33, 47, 'vessel');
        for (const [a, b] of [[[0.5, 32.5], [15.5, 34]], [[0.5, 46], [15.5, 47.5]], [[0.5, 34], [2, 46]], [[14, 34], [15.5, 46]]])
            box(shape('hopper', false), [a[0], 46.5, a[1]], [b[0], 48, b[1]], 'pipe');
        within('bay', null, () => bay(3));
        within('stand', null, () => stand(3));
        // Tail: last barrel, hinged screen-changer & tapered die head, stainless water cooling bath, strand pelletiser.
        within('tail', null, () => {
            bay(10);
            skid(w, 0, 5, 11, 12);
            railPair(11);
            box(shape('die', false), [1, 16, 178], [15, 21.5, 189], 'cast', ['down']);
            box(shape('die', false), [-1, 20.5, 176.2], [17, 30.5, 180], 'cast');
            sweep('die', [[8, 25, 180], [8, 25, 189]], d => 5.6 - d * 0.14, 'cast', { seg: 16, noTile: true, cap: 'pipe' });
            box(shape('die', false), [3, 21.5, 189], [13, 28.5, 191.8], 'pipe');
            // d=12: non-overlapping skids around the rear HV port at cell i=2.
            skid(w, 0, 2, 12, 13); skid(w, 3, 5, 12, 13);
            ports(w, 'south', 12, { 0: '..H..' });
            // Stainless cooling trough on legs with water bath, guide rollers, air-knife dryer and strand pelletiser.
            for (const z of [194, 201]) for (const x of [-8, 22]) box(fr, [x, 16, z], [x + 2, 20, z + 2], 'frame', ['down']);
            for (const [a, b] of [[[-10, 192], [26, 193.5]], [[-10, 201.5], [26, 203]], [[-10, 193.5], [-8.5, 201.5]], [[24.5, 193.5], [26, 201.5]]])
                box(shape('bath', false), [a[0], 20, a[1]], [b[0], 26.5, b[1]], 'vessel');
            box(shape('bath', false), [-8.5, 20, 193.5], [24.5, 24.8, 201.5], { up: 'water', all: 'vessel' });
            for (const z of [195.5, 199.5]) sweep('guide_roll', [[-8, 25.5, z], [24, 25.5, z]], 0.9, 'roll', { seg: 8 });
            for (const x of [4, 8, 12]) sweep('strand', [[x, 25.5, 191.8], [x, 25.0, 197.5], [x, 26.0, 203.2]], 0.5, 'orange', { seg: 6 });
            box(shape('pelletiser', false), [-3, 16, 203.2], [19, 25, 207.8], 'cast', ['down']);
            box(shape('pelletiser', false), [0, 25, 203.2], [16, 32, 207.8], { all: 'orange', up: 'cabinet' }, ['down']);
            box(shape('pelletiser', false), [16, 20, 204.2], [21, 24, 206.8], 'pipe');
        });
    };

    BUILD.bio_ethylene_plant = function () {
        const w = 9, X = i => cellX(w, i);
        const fr = shape('frame', false);
        skid(w, 0, 9, 1, 16); skid(w, 0, 3, 0, 1); skid(w, 6, 9, 0, 1); skid(w, 0, 3, 16, 17); skid(w, 6, 9, 16, 17);
        ports(w, 'north', 0, { 0: '...I@O...', 1: '...LMRQ..' });
        ports(w, 'south', 16, { 0: '...SHS...' });
        // Four fermenters with agitator drives, each piped up to the rack.
        for (const [x, z] of [[-40, 56], [56, 56], [-40, 120], [56, 120]]) {
            vessel('fermenter', x, z, 22, 16, 96, 'vessel', 14);
            for (const y of [44, 72]) band('fermenter', x, z, 21.5, 23, y, y + 3, 'pipe', 24);
            tube('agitator', x, z, 4, 106, 116, 'blue', { seg: 12, cap: 'pipe', capEnds: ['end'] });
            const rx = x < 0 ? -8 : 24;
            sweep('line', fillet([[x + (rx - x) * 0.3, 104, z], [x + (rx - x) * 0.3, 112, z], [rx, 112, z], [rx, 106, z]], 3, 4), 2, 'pipe', { seg: 8 });
        }
        // Pipe rack down the middle: bents every four blocks, longitudinal beams, three lines on top.
        for (const z of [40, 104, 168, 232]) {
            for (const x of [-8, 24]) { hbeam(fr, [x, 16, z], [x, 82, z], 12); box(fr, [x - 7, 16, z - 7], [x + 7, 18, z + 7], 'frame', ['down']); }
            hbeam(fr, [-14, 88, z], [30, 88, z], 12);
        }
        for (const [z0, z1] of [[46, 98], [110, 162], [174, 226]]) for (const x of [-8, 24]) hbeam(fr, [x, 88, z0], [x, 88, z1], 10);
        for (const [x, tex] of [[-8, 'water'], [8, 'pipe'], [24, 'gas']]) sweep('rack_pipe', [[x, 101, 32], [x, 101, 240]], 4.5, tex, { seg: 12, cap: 'pipe' });
        // Gas line from the rack down to the gas hatch.
        sweep('gas_line', fillet([[24, 101, 36], [24, 101, 24], [40, 101, 24], [40, 24, 24], [40, 24, 16]], 6, 6), 3.5, 'gas', { seg: 12 });
        // Ethanol column with its ring platform, overhead line and reflux drum.
        vessel('column', -40, 200, 7, 16, 136, 'vessel', 5);
        for (const y of [48, 112]) band('column', -40, 200, 7, 8.5, y, y + 2, 'pipe', 16);
        const deck = shape('deck', false);
        for (const [a, b] of [[[-64, 176], [-16, 192]], [[-64, 208], [-16, 224]], [[-64, 192], [-48, 208]], [[-32, 192], [-16, 208]]]) box(deck, [a[0], 80, a[1]], [b[0], 81, b[1]], 'grating');
        for (const [x, z] of [[-62, 178], [-18, 178], [-62, 222], [-18, 222]]) strut('bracket', [-40 + Math.sign(x + 40) * 6, 56, 200 + Math.sign(z - 200) * 6], [x, 79, z], 1.2);
        rail([[-64, 81, 176], [-64, 98, 176], [-16, 98, 176], [-16, 98, 224], [-64, 98, 224], [-64, 98, 177]]);
        for (const [x, z] of [[-16, 176], [-16, 224], [-64, 224], [-40, 176], [-40, 224], [-16, 200], [-64, 200]]) rail([[x, 81, z], [x, 97, z]], 0.75);
        ladder(X(0), 175, 16, 80);
        drum('reflux', [-56, 24, 226], [-56, 24, 254], 7, 'vessel');
        for (const z of [230, 250]) box(fr, [-62, 16, z - 2], [-50, 19, z + 2], 'frame', ['down']);
        sweep('overhead', fillet([[-40, 141, 200], [-40, 142, 200], [-58, 142, 200], [-58, 142, 240], [-58, 31, 240]], 5, 5), 2.5, 'insul', { seg: 10 });
        // Dehydration reactor, cabin-style fired heater with buckstays, convection breeching, peep holes and stack.
        vessel('reactor', 56, 200, 7, 16, 92, 'vessel', 4);
        const heater = shape('heater', false);
        box(heater, [34, 16, 225], [78, 54, 255], 'hood', ['down']);
        box(heater, [40, 54, 228], [72, 66, 252], 'insul', ['down']);
        for (const x of [33, 77]) for (const z of [224, 240, 254]) box(fr, [x, 16, z], [x + 2, 55, z + 2], 'frame', ['down']);
        box(fr, [32.6, 36, 223.6], [79.4, 38.5, 256.4], 'frame');
        for (const z of [231, 243]) {
            box(fr, [78, 25, z - 1], [79.5, 33, z + 7], 'cast', ['west']);
            box(shape('glow_heater', false), [79.5, 26.5, z + 0.5], [80.2, 31.5, z + 5.5], 'glow', ['west']);
        }
        tube('stack', 56, 240, 5, 66, 144, 'pipe', { seg: 16, cap: 'cavity', capEnds: ['end'] });
        band('stack', 56, 240, 5, 6.5, 100, 103, 'frame', 16);
        sweep('transfer', fillet([[46, 66, 234], [46, 104, 234], [56, 104, 234], [56, 104, 207]], 5, 5), 2.5, 'insul', { seg: 10 });
    };

    BUILD.waste_heat_power_plant = function () {
        const w = 9, X = i => cellX(w, i);
        const fr = shape('frame', false);
        skid(w, 0, 9, 1, 16); skid(w, 0, 3, 0, 1); skid(w, 6, 9, 0, 1); skid(w, 0, 4, 16, 17); skid(w, 5, 9, 16, 17);
        ports(w, 'north', 0, { 0: '...I@O...', 1: '...LMR...' });
        ports(w, 'south', 16, { 0: '....J....' });
        // Boiler: plate casing with horizontal & vertical buckstay ribs, steam drum on saddles with downcomers.
        const blr = shape('boiler', false);
        box(blr, [X(2), 16, 32], [X(7), 112, 128], { all: 'shell', up: 'deck' }, ['down']);
        for (const y of [44, 76]) box(fr, [X(2) - 1.5, y, 30.5], [X(7) + 1.5, y + 3.5, 129.5], 'frame');
        for (const z of [34, 64, 94, 124]) for (const [x0, x1] of [[X(2) - 2, X(2)], [X(7), X(7) + 2]])
            box(fr, [x0, 16, z], [x1, 112, z + 2.5], 'frame', ['down']);
        drum('drum', [X(2) + 2, 121, 88], [X(7) - 2, 121, 88], 7, 'vessel');
        for (const x of [-24, 40]) {
            box(fr, [x - 4, 112, 82], [x + 4, 115, 94], 'frame', ['down']);
            tube('downcomer', x, 76, 2.0, 112, 120, 'insul', { seg: 8 });
        }
        for (const x of [-8, 24]) tube('valve', x, 88, 1.6, 127, 134, 'pipe', { seg: 8, cap: 'pipe', capEnds: ['end'] });
        // Stair up the +x side to the landing behind the boiler.
        const stair = shape('stair', false);
        for (let k = 0; k < 6; k++) {
            box(stair, [X(8) + 1, 16 + 16 * k + 7, 32 + 16 * k], [X(9) - 1, 16 + 16 * k + 8, 40 + 16 * k], 'grating');
            box(stair, [X(8) + 1, 16 + 16 * k + 15, 40 + 16 * k], [X(9) - 1, 16 + 16 * k + 16, 48 + 16 * k], 'grating');
        }
        for (const x of [X(8) + 1, X(9) - 1]) { strut('stringer', [x, 16, 32], [x, 112, 128], 1.2); rail([[x, 34, 34], [x, 130, 128]]); }
        box(stair, [X(7), 112, 128], [X(9), 114, 144], 'grating');
        for (const x of [56, 72]) hbeam(fr, [x, 16, 136], [x, 112, 136], 10);
        rail([[X(7), 114, 144], [X(7), 130, 144], [X(9), 130, 144], [X(9), 130, 128]]);
        // Flue duct from the back of the boiler into the brick stack.
        box(shape('flue', false), [X(4), 80, 128], [X(5), 96, 144], 'insul', ['north']);
        tube('stack', 8, 152, 8, 16, 150, 'brick', { seg: 16, cap: 'cavity', capEnds: ['end'] });
        band('stack', 8, 152, 8, 9.5, 146, 150, 'pipe', 16);
        // Feedwater up the front of the boiler into the drum; steam line over its support into the turbine.
        sweep('feed', fillet([[-8, 24, 16], [-8, 24, 24], [-8, 121, 24], [-8, 121, 81]], 6, 6), 2.5, 'water', { seg: 10 });
        sweep('steam', fillet([[40, 121, 95], [40, 121, 184], [40, 70, 184], [30, 62, 186]], 8, 6), 3, 'insul', { seg: 12 });
        hbeam(fr, [40, 16, 152], [40, 114, 152], 10);
        // Turbine table: columns, deck and condenser below; multi-stage steam turbine, coupling and finned generator on top.
        for (const z of [184, 216, 248]) for (const x of [-8, 56]) hbeam(fr, [x, 16, z], [x, 32, z], 10);
        box(shape('table', false), [X(3), 32, 176], [X(8), 48, 256], { up: 'deck', all: 'skid' });
        drum('condenser', [24, 24, 194], [24, 24, 222], 7, 'vessel');
        box(fr, [4, 48, 177], [44, 52, 207], 'cast', ['down']);
        sweep('turbine', [[24, 58, 178], [24, 58, 206]], d => 6 + d * 0.12, 'blue', { seg: 20, noTile: true, cap: 'pipe' });
        for (const z of [184, 196]) sweep('turbine', [[24, 58, z], [24, 58, z + 2]], 9.6, 'pipe', { seg: 20, noTile: true });
        sweep('shaft', [[24, 58, 206], [24, 58, 226]], 2.2, 'pipe', { seg: 10 });
        box(fr, [6, 48, 225], [42, 52, 255], 'cast', ['down']);
        sweep('generator', [[24, 58, 226], [24, 58, 254]], 9.2, 'blue', { seg: 20, noTile: true, cap: 'cast' });
        box(shape('generator', false), [14, 66.5, 231], [34, 71, 249], 'cabinet');
        for (const x of [4, 12]) sweep('cable', fillet([[x + 8, 52, 254], [x + 8, 52, 262], [x + 8, 16, 262]], 4, 4), 1.8, 'rubber', { seg: 8 });
    };

    // Pumpjack over the well at the front: the walking beam rocks on the Samson post, driven from the
    // gearbox cranks through the pitman arms, and the horse head lifts the polished rod on its bridle.
    // Crank (spin), beam (rocker), pitman (rod), carrier bar (hanger) and the straight bridle wires
    // (rope) follow one four-bar linkage in the y-z plane: crank shaft K, beam pivot O and tail pin T,
    // drawn at mid-stroke with the crank pin at acos(12 / 132) from straight up.
    BUILD.pumpjack = function () {
        const w = 5;
        const K = [44, 120], O = [110, 72], T = [110, 120], R = 12, PH = Math.acos(12 / 132), RW = 48.6;
        const P = [K[0] + R * Math.cos(PH), K[1] + R * Math.sin(PH)];
        const at = (x, yz) => [x, yz[0], yz[1]];
        const lerp = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
        const fr = shape('frame', false);
        // Skid; water injection in, controller and well fluid out at the front, maintenance and power behind.
        skid(w, 0, 1, 0, 1); skid(w, 4, 5, 0, 1); skid(w, 0, 5, 1, 8); skid(w, 0, 1, 8, 9); skid(w, 3, 5, 8, 9);
        ports(w, 'north', 0, { 0: '.L@R.' });
        ports(w, 'south', 8, { 0: '.ME..' });
        // Wellhead: casing head with its flanges and the stuffing box; flow line out, injection line in.
        tube('wellhead', 8, 24, 4.5, 16, 28, 'pipe', { seg: 16, cap: 'pipe', capEnds: ['end'] });
        band('wellhead', 8, 24, 4.5, 6, 16, 18, 'frame', 16);
        band('wellhead', 8, 24, 4.5, 6, 25, 27, 'frame', 16);
        tube('stuffing_box', 8, 24, 2.6, 28, 38, 'cast', { seg: 12, cap: 'cast', capEnds: ['end'] });
        sweep('flowline', fillet([[10, 22, 24], [24, 22, 24], [24, 22, 8], [24, 16, 8]], 3, 4), 1.8, 'pipe', { seg: 10 });
        band('flowline', 24, 8, 1.8, 2.8, 17.5, 19, 'frame', 10);
        sweep('injection', fillet([[-8, 16, 8], [-8, 21, 8], [-8, 21, 24], [6, 21, 24]], 3, 4), 1.6, 'water', { seg: 10 });
        // Samson post: two A-frame legs with ties, a rear brace, the bearing deck and pillow blocks.
        const leg = (side, zf, zt) => [side < 0 ? [-12, 16, zf] : [28, 16, zf], side < 0 ? [1, 102, zt] : [15, 102, zt]];
        for (const side of [-1, 1]) {
            const front = leg(side, 60, 69), back = leg(side, 84, 75);
            strut('samson', front[0], front[1], 1.6); strut('samson', back[0], back[1], 1.6);
            strut('samson', lerp(front[0], front[1], 0.45), lerp(back[0], back[1], 0.45), 1.1);
            const x = front[0][0];
            box(fr, [x - 3, 16, 56], [x + 3, 18, 88], 'frame', ['down']);
        }
        for (const [zf, zt] of [[60, 69], [84, 75]]) strut('samson', lerp(leg(-1, zf, zt)[0], leg(-1, zf, zt)[1], 0.5), lerp(leg(1, zf, zt)[0], leg(1, zf, zt)[1], 0.5), 1.1);
        strut('samson', [8, 102, 78], [8, 16, 98], 1.6);
        box(fr, [4, 16, 94], [12, 18, 102], 'frame', ['down']);
        box(fr, [-2, 100, 64], [18, 104, 80], 'frame');
        for (const x of [-2, 14]) box(shape('bearing', false), [x, 104, 66], [x + 4, 113, 78], 'cast', ['down']);
        sweep('beam_shaft', [[-3.5, O[0], O[1]], [19.5, O[0], O[1]]], 2, 'pipe', { seg: 12 });
        // Walking beam: I-section, saddle over the shaft, tail bearing for the equaliser and the horse head,
        // whose face is an arc about the pivot so the bridle always leaves it straight over the well.
        within('walking_beam', at(8, O), () => {
            const b = shape('beam', false);
            box(b, [3, 112, 40], [13, 114, 126], 'frame', ['north']);
            box(b, [3, 120, 40], [13, 122, 126], 'frame', ['north']);
            box(b, [7, 114, 40], [9, 120, 126], 'frame', ['north']);
            box(b, [3, 107, 68], [13, 112, 76], 'cast');
            box(b, [3, 107, 116], [13, 112, 124], 'cast');
            const h = shape('horse_head', false), [W, H] = TEXTURES.orange, ZB = 46, X0 = 1, X1 = 15, N = 13;
            const arc = [];
            for (let k = 0; k <= N; k++) { const f = (-30 + 65 * k / N) * Math.PI / 180; arc.push([O[0] + 48 * Math.sin(f), O[1] - 48 * Math.cos(f)]); }
            const side = (y, z) => [(z - 22) * W / 26, H - (y - 84) * H / 56];
            for (let k = 0; k < N; k++) {
                const [y0, z0] = arc[k], [y1, z1] = arc[k + 1], v0 = H - k * H / N, v1 = H - (k + 1) * H / N;
                h.face([[X1, y0, z0], [X0, y0, z0], [X0, y1, z1], [X1, y1, z1]], 'orange', [[0, v0], [14, v0], [14, v1], [0, v1]]);
                const q = [[y0, z0], [y0, ZB], [y1, ZB], [y1, z1]];
                h.face(q.map(([y, z]) => [X0, y, z]), 'orange', q.map(([y, z]) => side(y, z)));
                const r = [q[0], q[3], q[2], q[1]];
                h.face(r.map(([y, z]) => [X1, y, z]), 'orange', r.map(([y, z]) => side(y, z)));
            }
            const [yb, zb] = arc[0], [yt, zt] = arc[N];
            h.face([[X0, yt, zt], [X0, yt, ZB], [X1, yt, ZB], [X1, yt, zt]], 'orange', [[0, H], [ZB - zt, H], [ZB - zt, H - 14], [0, H - 14]]);
            h.face([[X0, yb, zb], [X1, yb, zb], [X1, yb, ZB], [X0, yb, ZB]], 'orange', [[0, H], [14, H], [14, H - (ZB - zb)], [0, H - (ZB - zb)]]);
            h.face([[X0, yb, ZB], [X1, yb, ZB], [X1, yt, ZB], [X0, yt, ZB]], 'orange', [[0, H], [14, H], [14, 0], [0, 0]]);
            // The bridle where it lies in the head's groove; it always lies on the same circle.
            for (const x of [5.5, 10.5]) {
                const pts = [];
                for (let k = 0; k <= 12; k++) { const f = (-24 + 57 * k / 12) * Math.PI / 180; pts.push([x, O[0] + RW * Math.sin(f), O[1] - RW * Math.cos(f)]); }
                sweep('bridle_wrap', pts, 0.5, 'graphite', { seg: 6 });
            }
        });
        // Pitman arms from the crank wrist pins up to the equaliser under the beam tail.
        within('pitman', at(8, T), () => {
            for (const x of [-5.5, 21.5]) {
                strut('pitman', at(x, P), at(x, T), 1.2);
                sweep('pitman', [at(x - 1.3, P), at(x + 1.3, P)], 2.4, 'cast', { seg: 12 });
            }
            drum('equalizer', at(-7, T), at(23, T), 2, 'frame');
        });
        // Cranks on the gearbox output shaft: arm plates with the counterweights on the wrist pin side.
        within('crank', at(8, K), () => {
            const e = [0, Math.cos(PH), Math.sin(PH)], f = [0, -Math.sin(PH), Math.cos(PH)];
            const o = (x, de, df) => add(add(at(x, K), mul(e, de)), mul(f, df));
            for (const [x0, x1, c0, c1, p0, p1] of [[-4, -1, -1, 1.5, -7.5, -4], [17, 20, 14.5, 17, 20, 23.5]]) {
                para(shape('crank_arm', false), o(x0, -8, -5), [x1 - x0, 0, 0], mul(e, 30), mul(f, 10), 'cast');
                para(shape('counterweight', false), o(c0, 9, -7), [c1 - c0, 0, 0], mul(e, 12), mul(f, 14), 'orange');
                sweep('wrist_pin', [at(p0, P), at(p1, P)], 1.2, 'pipe', { seg: 8 });
            }
            sweep('crankshaft', [at(-5, K), at(21, K)], 2.5, 'pipe', { seg: 12 });
        });
        // Reduction gearbox on its pedestal, bearing caps either side; motor coupled to its back.
        box(shape('pedestal', false), [1, 16, 104], [15, 20, 134], 'cast', ['down']);
        box(shape('gearbox', false), [2, 20, 108], [14, 46, 132], 'blue', ['down']);
        drum('gearbox', [2.5, 46, 120], [13.5, 46, 120], 11, 'blue');
        for (const [x0, x1] of [[0.5, 2], [14, 15.5]]) sweep('gearbox', [at(x0, K), at(x1, K)], 4, 'cast', { seg: 12 });
        tube('breather', 8, 120, 1, 57, 61, 'pipe', { seg: 8, cap: 'pipe', capEnds: ['end'] });
        box(shape('motor_base', false), [3, 16, 133], [13, 23, 144], 'frame', ['down']);
        sweep('motor', [[8, 30, 131], [8, 30, 135]], 3, 'pipe', { seg: 12 });
        sweep('motor', [[8, 30, 135], [8, 30, 143]], 5.5, 'blue', { seg: 16, cap: 'cast' });
        for (const z of [137, 140]) sweep('motor', [[8, 30, z], [8, 30, z + 1]], 6.2, 'frame', { seg: 16 });
        box(shape('motor', false), [6, 35, 137], [10, 38.5, 141], 'cabinet', ['down']);
        // Carrier bar with the polished rod clamp, and the straight bridle wires from the head down to it.
        within('hanger', [8, 56, 24], () => {
            box(shape('carrier', false), [3, 54, 21], [13, 57, 27], 'frame');
            box(shape('clamp', false), [6, 57, 22], [10, 60, 26], 'cast', ['down']);
            tube('polished_rod', 8, 24, 1.2, 20, 66, 'pipe', { seg: 8 });
        });
        within('bridle', [8, O[0], O[1] - RW], () => {
            for (const x of [5.5, 10.5]) tube('bridle', x, O[1] - RW, 0.5, 56, O[0], 'graphite', { seg: 6 });
        });
    };

    BUILD.ore_processing_plant = function () {
        const w = 5, X = i => cellX(w, i);
        const fr = shape('frame', false);
        skid(w, 0, 5, 1, 6); skid(w, 0, 1, 0, 1); skid(w, 4, 5, 0, 1); skid(w, 0, 2, 6, 7); skid(w, 3, 5, 6, 7);
        ports(w, 'north', 0, { 0: '.I@O.' });
        ports(w, 'south', 6, { 0: '..E..' });
        // Frame over the crusher and the trommel.
        for (const z of [8, 40, 72]) {
            for (const x of [-24, 40]) { hbeam(fr, [x, 16, z], [x, 50, z], 12); box(fr, [x - 7, 16, z - 7], [x + 7, 18, z + 7], 'frame', ['down']); }
            hbeam(fr, [-32, 56, z], [48, 56, z], 12);
        }
        for (const [z0, z1] of [[14, 34], [46, 66]]) for (const x of [-24, 40]) hbeam(fr, [x, 56, z0], [x, 56, z1], 12);
        // Roll crusher: heavy cast-steel housing with stiffening ribs, two counter-rotating rolls, thick-walled feed hopper.
        const housing = shape('crusher', false);
        box(housing, [X(1), 16, 0.5], [X(4), 32, 32], 'cast', ['down']);
        box(housing, [X(1), 32, 0.5], [X(4), 48, 16], 'cast', ['down']);
        for (const x of [X(1), X(4) - 3]) box(housing, [x, 32, 16], [x + 3, 48, 32], 'cast', ['down']);
        for (const x of [X(1) + 4, X(4) - 6]) box(fr, [x, 16, -0.5], [x + 2, 48, 0.5], 'frame', ['south']);
        box(housing, [X(1) + 12, 20, -1], [X(4) - 12, 36, 0.5], 'cabinet', ['south']);
        within('roller_front', [8, 42, 20], () => sweep('roll', [[-13, 42, 20], [29, 42, 20]], 3.8, 'roll', { seg: 12, cap: 'pipe' }));
        within('roller_back', [8, 42, 28], () => sweep('roll', [[-13, 42, 28], [29, 42, 28]], 3.8, 'roll', { seg: 12, cap: 'pipe' }));
        hopper('hopper', 8, 24, [22, 8], [12, 4], 48, 64, 'vessel');
        const hp = shape('hopper', false);
        for (const [a, b] of [[[X(1), 0], [X(4), 2]], [[X(1), 30], [X(4), 32]], [[X(1), 2], [X(1) + 2, 30]], [[X(4) - 2, 2], [X(4), 30]]])
            box(hp, [a[0], 64, a[1]], [b[0], 80, b[1]], 'vessel');
        box(hp, [X(1) + 2, 64, 2], [X(4) - 2, 73, 30], { up: 'cavity', all: 'vessel' });
        // Washing trommel on its drive cradle, spray header resting on the cross beams.
        box(shape('drive', false), [X(1) + 2, 16, 32], [X(4) - 2, 28, 48], 'cabinet', ['down']);
        within('washing_drum', [8, 34, 64], () => {
            sweep('trommel', [[8, 34, 48], [8, 34, 80]], 14.5, 'screen', { seg: 20, cap: 'pipe' });
            for (const z of [49.5, 63, 76.5]) sweep('trommel', [[8, 34, z], [8, 34, z + 2.5]], 15.6, 'pipe', { seg: 20, noTile: true });
        });
        sweep('spray', [[8, 72, 34], [8, 72, 80]], 3, 'water', { seg: 10, cap: 'pipe' });
        for (const z of [40, 72]) box(fr, [5, 62, z - 3], [11, 69, z + 3], 'frame');
        for (const z of [52, 64]) tube('spray', 8, z, 1, 50, 69, 'water', { seg: 6 });
        // Cylindrical rotary roasting kiln on riding tyres + brick-lined firing hood with glowing sight port and exhaust stack.
        const kiln = shape('kiln', false);
        for (const z of [83, 94]) {
            box(fr, [-14, 16, z - 2], [30, 23, z + 2], 'cast', ['down']);
            sweep('kiln_tyre', [[8, 36, z - 1.5], [8, 36, z + 1.5]], 16.2, 'pipe', { seg: 24, noTile: true });
        }
        sweep('kiln_shell', [[8, 36, 80.2], [8, 36, 100]], 14.8, 'hood', { seg: 24, noTile: true, cap: 'cast' });
        box(kiln, [X(1) + 2, 16, 99], [X(4) - 2, 60, 111.5], 'brick', ['down']);
        box(fr, [X(1) + 1, 58, 98.5], [X(4) - 1, 61, 112], 'frame');
        box(fr, [X(4) - 2, 31, 102], [X(4) - 0.5, 43, 109], 'cast', ['west']);
        box(shape('glow_kiln', false), [X(4) - 0.5, 33, 103.5], [X(4) + 0.2, 41, 107.5], 'glow', ['west']);
        tube('stack', 8, 105, 5.2, 61, 98, 'pipe', { seg: 16, cap: 'cavity', capEnds: ['end'] });
        band('stack', 8, 105, 5.0, 6.5, 80, 83, 'frame', 16);
    };

    BUILD.rolling_mill = function () {
        const w = 9, X = i => cellX(w, i);
        const fr = shape('frame', false);
        // Solid scale-flume foundation slice along z0..z1: operator walkway on -x, recessed dark pit in middle, drive bedplate on +x.
        const millBed = (z0, z1, fullCorners) => {
            const base = shape('base', false);
            if (!fullCorners) {
                // Run the headers below the rear edge of the drive bed, clear of motor pedestals.
                sweep('lube_hdr', [[49, 4.5, z0], [49, 4.5, z1]], 1.4, 'orange', { seg: 8 });
                sweep('cool_hdr', [[51.9, 4.5, z0], [51.9, 4.5, z1]], 1.0, 'water', { seg: 8 });
                box(fr, [47, 0, z0 + 1], [54, 3.2, z0 + 3], 'frame', ['down']);
            }
            box(base, [fullCorners ? X(0) : X(1), -16, z0], [-20, 0, z1], { up: 'deck', all: 'skid' }, ['down']);
            box(base, [-20, -16, z0], [36, -12, z1], { up: 'cavity', all: 'skid' }, ['down']);
            box(base, [36, -16, z0], [X(9), 0, z1], { up: 'deck', all: 'skid' }, ['down']);
        };
        // Roller-table bay furniture at row d: side frames, bearing blocks, side guides, table roll and hot strip.
        const rollerTable = (d, spinner, walkway) => {
            const z0 = d * 16, z1 = z0 + 16;
            const tbl = shape('table', false);
            for (const [x0, x1] of [[-26, -20], [36, 42]]) {
                box(tbl, [x0, 0, z0], [x1, 13, z1], 'frame', ['down']);
                box(tbl, [x0 - 0.5, 5, z0 + 5], [x1 + 0.5, 11, z0 + 11], 'cast');
            }
            for (const [x0, x1] of [[-15, -13], [29, 31]]) box(tbl, [x0, 12, z0], [x1, 15.2, z1], 'pipe');
            within(spinner, [8, 8, z0 + 8], () => sweep('roll', [[-20, 8, z0 + 8], [36, 8, z0 + 8]], 4.4, 'roll', { seg: 14, cap: 'pipe' }));
            box(shape('strip', false), [-12, 12.6, z0], [28, 13.3, z1], 'roll');
            if (walkway) {
                box(shape('walkway', false), [X(1) + 1, 0, z0], [X(2) - 1, 1.5, z1], 'grating', ['down']);
                rail([[X(1) + 1.5, 14, z0], [X(1) + 1.5, 14, z1]], 0.8);
                rail([[X(1) + 1.5, 7.5, z0], [X(1) + 1.5, 7.5, z1]], 0.6);

            }
        };

        // Helper for a clean framed corner electrical cabinet spanning [x0..x1, 0..16, z0..z1] with a unified top bevel rim (no split L-seams!).
        const cornerCabinet = (x0, z0, x1, z1) => {
            const cab = shape('cabinet', false);
            box(cab, [x0, 0, z0], [x1, 15, z1], { up: 'cabinet_top', all: 'cabinet' }, ['down']);
            // Unified 1px raised steel bezel cap around all 4 edges of the 1x2 corner cabinet!
            box(cab, [x0, 15, z0], [x1, 16, z0 + 2], 'frame', ['down']);
            box(cab, [x0, 15, z1 - 2], [x1, 16, z1], 'frame', ['down']);
            box(cab, [x0, 15, z0 + 2], [x0 + 2, 16, z1 - 2], 'frame', ['down']);
            box(cab, [x1 - 2, 15, z0 + 2], [x1, 16, z1 - 2], 'frame', ['down']);
            box(cab, [x0 + 2, 15, z0 + 2], [x1 - 2, 15.8, z1 - 2], { up: 'cabinet_top', all: 'cabinet' }, ['down']);
        };

        // Head (d = 0..1): entry foundation, continuous front console bank (C-I-@-O-C), unified 2-block corner cabinets and entry guide table.
        box(shape('base', false), [X(0), -16, 0], [X(9), 0, 16], { up: 'deck', all: 'skid' }, ['down']);
        millBed(16, 32, true);
        for (const i of [0, 8]) cornerCabinet(X(i), 0, X(i) + 16, 32);
        // Continuous front console bank across i=2..6 (x = X(2)..X(7), z = 0..16) with a single unbroken top canopy!
        const frontBank = shape('port', false);
        box(frontBank, [X(2), 0, 0], [X(3), 15.5, 16], { up: 'cabinet_top', all: 'cabinet' }, ['down', 'east']);
        box(frontBank, [X(6), 0, 0], [X(7), 15.5, 16], { up: 'cabinet_top', all: 'cabinet' }, ['down', 'west']);
        for (const [i, face] of [[3, 'item_in'], [4, 'panel'], [5, 'item_out']]) {
            box(frontBank, [X(i), 0, 0], [X(i) + 16, 15.5, 16], { north: face, up: 'cabinet_top', all: 'cabinet' }, ['down', 'west', 'east'], { north: true });
        }
        // Single continuous steel console coping across all 5 front blocks (X(2)..X(7)) so there are zero seam breaks!
        box(frontBank, [X(2) - 0.5, 15.5, -0.5], [X(7) + 0.5, 16.5, 16.2], { up: 'cabinet_top', all: 'frame' }, ['down']);
        rollerTable(1, 'entry_roll', false);

        // Bay (modelled at d = 2): continuous pit, roller table, operator walkway and drive-side headers.
        within('bay', null, () => {
            millBed(32, 48, false);
            rollerTable(2, 'bay_roll', true);
            rail([[X(1) + 1.5, 1.5, 40], [X(1) + 1.5, 13.1, 40]], 0.7);
        });

        // Four-high stand (modelled at d = 2): twin sculpted closed-top cast-steel housings with open bearing windows,
        // individual hydraulic AGC cylinders, top tie-bridge, four rolls, pinion stand, twin spindles and finned mill motor.
        within('stand', null, () => {
            millBed(32, 48, false);
            box(shape('walkway', false), [X(1) + 1, 0, 32], [X(2) - 1, 1.5, 48], 'grating', ['down']);
            rail([[X(1) + 1.5, 14, 32], [X(1) + 1.5, 14, 48]], 0.8);
            rail([[X(1) + 1.5, 1.5, 40], [X(1) + 1.5, 13.1, 40]], 0.7);
            const cast = shape('housing', false);
            for (const x0 of [-31, 35]) {
                // Soleplate, front & rear window posts (inset to z=33..47 so adjacent stands never Z-fight), arched crown and bearing chocks.
                box(cast, [x0 - 1, 0, 32.5], [x0 + 13, 3, 47.5], 'cast', ['down']);
                box(cast, [x0, 3, 33], [x0 + 12, 36, 37.2], 'cast', ['down', 'up']);
                box(cast, [x0, 3, 42.8], [x0 + 12, 36, 47], 'cast', ['down', 'up']);
                box(cast, [x0, 36, 33], [x0 + 12, 44, 47], 'cast');
                box(cast, [x0 + 1.5, 44, 34.5], [x0 + 10.5, 47, 45.5], 'frame', ['down']);
                // Bearing chocks seated inside the housing window around the roll necks.
                for (const [yLo, yHi] of [[0.2, 4.8], [8.0, 12.2], [13.8, 18.0], [21.0, 28.0]])
                    box(fr, [x0 + 1.4, yLo, 37.2], [x0 + 10.6, yHi, 42.8], 'pipe', ['north', 'south']);
                // Hydraulic AGC screw-down cylinder and servo cap atop each housing post.
                const cx = x0 + 6;
                tube('agc_cyl', cx, 40, 4.0, 47, 55, 'cast', { seg: 14, cap: 'pipe' });
                tube('agc_rod', cx, 40, 2.0, 55, 60, 'pipe', { seg: 10, cap: 'cabinet' });
            }
            // Top structural tie-beams, tie rods and descaling header spanning between the twin housings.
            hbeam(fr, [-19, 40, 40], [35, 40, 40], 8);
            for (const zt of [34.8, 45.2]) sweep('tie_rod', [[-19, 41, zt], [35, 41, zt]], 1.4, 'pipe', { seg: 8 });
            box(shape('bridge', false), [-19, 44.2, 36], [35, 45.5, 44], 'grating');
            sweep('descale', [[-19, 20.5, 33.5], [35, 20.5, 33.5]], 1.5, 'water', { seg: 8 });

            // Four-high roll stack seated right into the twin housing windows (x = -26..42).
            for (const [name, y, r] of [
                ['stand_backup_bottom', 1.5, 6.0],
                ['stand_roll_bottom', 10.2, 2.5],
                ['stand_roll_top', 15.8, 2.5],
                ['stand_backup_top', 24.5, 6.0],
            ]) {
                within(name, [8, y, 40], () => {
                    sweep('roll_body', [[-19.2, y, 40], [35.2, y, 40]], r, 'roll', { seg: 16, cap: 'pipe' });
                    sweep('roll_neck_l', [[-26, y, 40], [-19.2, y, 40]], r * 0.52, 'pipe', { seg: 12 });
                    sweep('roll_neck_r', [[35.2, y, 40], [42, y, 40]], r * 0.52, 'pipe', { seg: 12 });
                });
            }
            box(shape('strip', false), [-12, 12.6, 32], [28, 13.3, 48], 'roll');

            // Drive side (+x): twin universal drive spindles -> pinion stand gearbox -> finned DC mill motor.
            for (const ys of [10.2, 15.8]) sweep('spindle', [[47, ys, 40], [53, ys, 40]], 1.8, 'pipe', { seg: 10 });
            box(cast, [53, 0, 34], [63, 22, 46], 'cast', ['down']);
            box(fr, [54, 22, 35], [62, 23.5, 45], 'cabinet', ['down']);
            sweep('coupling', [[63, 12, 40], [66, 12, 40]], 2.4, 'pipe', { seg: 10 });
            box(cast, [66, 0, 34.5], [78.5, 6, 45.5], 'cast', ['down']);
            sweep('motor', [[66, 12.5, 40], [78.5, 12.5, 40]], 6.2, 'blue', { seg: 16, noTile: true, cap: 'pipe' });
            for (let x = 67.5; x < 77.5; x += 2.0) sweep('motor_fin', [[x, 12.5, 40], [x + 0.7, 12.5, 40]], 6.9, 'blue', { seg: 16, noTile: true });
            box(fr, [70, 18.8, 37.5], [75.5, 21.5, 42.5], 'cabinet');
        });

        // Tail (modelled at d = 7..8): exit roller table with pinch-roll portal, unified 2-block rear corner cabinets and heavy down-coiler.
        within('tail', null, () => {
            millBed(112, 128, true);
            rollerTable(7, 'exit_roll', false);
            // Pinch-roll portal guiding the finished strip into the coiler throat.
            const coilerCast = shape('housing', false);
            for (const x0 of [-27, 37]) box(coilerCast, [x0, 0, 122], [x0 + 6, 22, 127.5], 'cast', ['down']);
            box(fr, [-27, 22, 122.5], [43, 25, 127], 'frame');

            box(shape('base', false), [X(0), -16, 128], [X(9), 0, 144], { up: 'deck', all: 'skid' }, ['down']);
            for (const i of [0, 8]) cornerCabinet(X(i), 112, X(i) + 16, 144);
            ports(w, 'south', 8, { 1: '.E.......' }, -16);
            for (const x0 of [-30, 34]) {
                box(coilerCast, [x0, 0, 129], [x0 + 12, 30, 143], 'cast', ['down']);
                box(fr, [x0 + 2, 30, 131], [x0 + 10, 33, 141], 'pipe', ['down']);
            }
            sweep('mandrel', [[-31, 16, 136], [47, 16, 136]], 3.2, 'pipe', { seg: 12 });
            within('coiler', [8, 16, 136], () => sweep('coil', [[-16, 16, 136], [32, 16, 136]], 12.2, 'coil', { seg: 24, noTile: true, cap: 'coil_end' }));
            // Pneumatic wrapper roll hold-down bridge over the coil.
            sweep('wrapper_roll', [[-16, 29.5, 131.5], [32, 29.5, 131.5]], 2.2, 'roll', { seg: 10 });
            for (const x of [-17, 32]) strut('wrapper_arm', [x + 0.5, 31, 136], [x + 0.5, 29.5, 131.5], 1.2);
        });
    };

    // Each movable bay is 16 pixels long. Use a matching material period so arbitrary
    // repetitions of a bay meet at the same point in the grain.
    const bayMaterials = {
        // The ore plant's chevron tread (TEXTURES.deck) on a 16-pixel period: the same 8-pixel cells,
        // the same low-contrast ridges and grime, so a stretched floor reads like the ore plant's.
        deck(t) {
            steel(t, 3, C.steel[2], C.steel[3], false);
            for (let y = 0; y < 16; y += 8) for (let x = 0; x < 16; x += 8) {
                const alt = ((x >> 3) + (y >> 3)) & 1;
                for (let k = 0; k < 3; k++) {
                    const lx = x + 2 + k, ly = y + (alt ? 2 + k : 4 - k);
                    t.px(lx, ly, mix(C.steel[3], C.steel[4], 0.48));
                    t.px(lx, ly + 1, mix(C.steel[2], C.steel[1], 0.32));
                }
            }
            grime(t, 4, [56, 50, 44], 0.22, false);
        },
        cast(t) { steel(t, 47, [50, 56, 64], [82, 88, 98], true); },
        frame(t) { steel(t, 13, C.frame[2], C.frame[3], false); },
        roll(t) { steel(t, 45, C.steel[3], C.steel[5], false); },
        skid(t) {
            steel(t, 5, C.frame[2], C.frame[3], false);
            t.rect(0, 0, 15, 0, C.frame[4]);
            t.rect(0, 1, 15, 1, C.frame[3]);
            t.rect(0, 2, 15, 2, C.frame[0]);
            t.rect(0, 13, 15, 13, C.frame[3]);
            t.rect(0, 14, 15, 14, C.frame[1]);
            t.rect(0, 15, 15, 15, C.frame[0]);
            // the ore plant's channel beam: a rivet per bay and the same grime
            rivet(t, 3, 7);
            grime(t, 6, [46, 42, 38], 0.35, true);
        }
    };

    // Atmospheric distillation tower, one model per tier height over the layout in tools/gen_plant_layouts.py:
    // the insulated column with a tray band every four blocks and a ring platform every eight, its dished
    // head with the gas outlet and the overhead line down to the reflux drum, the fired heater with its
    // stack and transfer line into the column foot, and a side draw down each flank to the fluid outputs.
    for (const [height, w, r] of [[17, 9, 2], [25, 11, 3], [33, 11, 3], [49, 13, 4]]) BUILD['atmospheric_distillation_tower_' + height] = function () {
        const c = w >> 1, X = i => cellX(w, i), cz = c * 16 + 8, R = r * 16 + 6, top = (height - 1) * 16;
        const fr = shape('frame', false);
        skid(w, 0, c - 1, 0, 1); skid(w, c + 2, w, 0, 1); skid(w, 0, w, 1, w);
        ports(w, 'north', 0, { 0: ' '.repeat(c - 1) + 'L@E' });
        tube('column', 8, cz, R, 16, top, 'insul', { seg: 48, cap: false });
        band('skirt', 8, cz, R - 1, R + 1.5, 16, 26, 'frame', 48);
        for (let y = 80; y < top - 8; y += 64) band('tray', 8, cz, R - 0.5, R + 1, y, y + 2, 'pipe', 48);
        sweep('head', [[8, top, cz], [8, top + 14, cz]], d => R * Math.sqrt(Math.max(0, 1 - (d / 14) ** 2)), 'insul',
            { seg: 48, noTile: true, extra: [4, 8, 11, 13], capEnds: [] });
        box(shape('flush_port', false), [0, top + 12, cz - 8], [16, top + 16, cz + 8],
            { up: 'flange_gas', all: 'cabinet' }, ['down'], { up: true });
        // Ring platforms with railing posts and brackets, and the ladder up the front to the top one.
        const platforms = [];
        for (let p = 5; p < height - 3; p += 8) platforms.push(p);
        for (const p of platforms) {
            const y = p * 16, RR = R + 28;
            band('platform', 8, cz, R, R + 30, y + 13, y + 15, 'grating', 48);
            const ring = [];
            for (let k = 0; k <= 24; k++) ring.push([8 + Math.cos(k * Math.PI / 12) * RR, y + 27, cz + Math.sin(k * Math.PI / 12) * RR]);
            rail(ring);
            for (let k = 0; k < 8; k++) {
                const a = k * Math.PI / 4 + Math.PI / 8, cs = Math.cos(a), sn = Math.sin(a);
                strut('post', [8 + cs * RR, y + 15, cz + sn * RR], [8 + cs * RR, y + 27, cz + sn * RR], 0.8);
                strut('bracket', [8 + cs * R, y - 10, cz + sn * R], [8 + cs * (R + 26), y + 13, cz + sn * (R + 26)], 1.2);
            }
        }
        ladder(X(c), cz - R - 5, 16, platforms[platforms.length - 1] * 16 + 28);
        // Reflux drum on two supports at the back left, fed by the overhead line from the head.
        const dx = X(1) + 8, dz = (w - 3) * 16 + 8;
        drum('reflux', [dx, 40, (w - 4) * 16 + 3], [dx, 40, (w - 1) * 16 - 3], 7, 'vessel');
        for (const d of [w - 4, w - 2]) hbeam(fr, [dx, 16, d * 16 + 8], [dx, 33, d * 16 + 8], 10);
        sweep('overhead', fillet([[8 - R * 0.5, top + 8, cz], [dx, top + 8, cz], [dx, 60, cz], [dx, 60, dz], [dx, 46, dz]], 8, 6), 3, 'insul', { seg: 12 });
        // Fired heater at the back right: brick firebox, burner glow, stack, transfer line into the column foot.
        const hx0 = X(w - 3), hz0 = (w - 3) * 16;
        box(shape('heater', false), [hx0, 16, hz0], [X(w - 1), 64, (w - 1) * 16], { all: 'brick', up: 'deck' }, ['down']);
        for (const [x, z] of [[hx0, hz0], [X(w - 1), hz0], [hx0, (w - 1) * 16], [X(w - 1), (w - 1) * 16]]) hbeam(fr, [x, 16, z], [x, 66, z], 4);
        box(shape('glow', false), [hx0 + 4, 24, hz0 - 0.5], [hx0 + 12, 30, hz0], 'glow');
        tube('stack', X(w - 2) + 8, (w - 2) * 16 + 8, 5, 64, 128, 'pipe', { seg: 16, cap: 'cavity', capEnds: ['end'] });
        band('stack', X(w - 2) + 8, (w - 2) * 16 + 8, 5, 6.5, 124, 128, 'frame', 16);
        const ax = hx0 + 2, az = hz0 + 2, len = Math.hypot(ax - 8, az - cz), ux = (8 - ax) / len, uz = (cz - az) / len;
        sweep('transfer', [[ax, 44, az], [8 - ux * (R - 2), 44, cz - uz * (R - 2)]], 3, 'insul', { seg: 12 });
        // Side draws: a cut leaves the column half way up on each flank and runs down into its fluid output hatch.
        const mid = (height >> 1) * 16;
        for (const [i, side, dir] of [[c - r, 'west', -1], [c + r, 'east', 1]]) {
            const x0 = X(i);
            box(shape('port', false), [x0, 16, c * 16], [x0 + 16, 32, c * 16 + 16], { [side]: 'flange_out', up: 'cabinet_top', all: 'cabinet' }, ['down'], { [side]: true });
            sweep('draw', fillet([[8 + dir * (R - 3), mid, cz - 10], [8 + dir * (R + 3), mid, cz - 10], [8 + dir * (R + 3), 40, cz - 10],
                [8 + dir * (R - 2), 40, cz - 4], [8 + dir * (R - 2), 31, cz - 4]], 4, 4), 2.2, 'pipe', { seg: 10 });
        }
    };

    BUILD.ethylene_cracker = function () {
        const w = 17, X = i => cellX(w, i), x = i => X(i) + 8, z = d => d * 16 + 8;
        const fr = shape('frame', false);
        const deck = (i0, i1, d0, d1, skip) => box(shape('base', false),
            [X(i0), 0, d0 * 16], [X(i1), 16, d1 * 16], {up: 'deck', all: 'skid'}, ['down', ...skip]);
        deck(0, 5, 0, 1, ['south', 'east']); deck(10, 17, 0, 1, ['south', 'west']);
        deck(0, 17, 1, 17, ['north']);
        ports(w, 'north', 0, {0: '     LLE@E       '}, 0, true);
        for (const i of [3, 8, 13]) {
            const a = X(i - 1), b = X(i + 2), front = 32, back = 112;
            box(shape('firebox', false), [a, 16, front], [b, 64, back],
                {all: 'brick', up: 'skid'}, ['down', 'up']);
            box(shape('convection_deck', false), [a, 64, front], [b, 80, back],
                {all: 'insul', up: 'deck'}, ['down']);
            for (let d = 2; d <= 6; d += 2) for (const side of [a + 2, b - 2]) {
                hbeam(fr, [side, 16, z(d)], [side, 80, z(d)], 3.5);
            }
            for (let part = 0; part < 3; part++) {
                const ox = a + 7 + part * 12;
                box(shape('burner', false), [ox, 23, front - 0.6], [ox + 9, 34, front],
                    {all: 'cast', north: 'cavity'}, ['south']);
                box(shape('glow_burner', false), [ox + 2, 25, front - 0.9], [ox + 7, 31, front - 0.6],
                    {all: 'cast', north: 'glow'}, ['south']);
            }
            for (const sx of [a, b]) for (const pz of [52, 76, 100]) {
                const west = sx === a;
                box(shape('furnace_peephole', false), west ? [a - 1, 44, pz - 3] : [b, 44, pz - 3],
                    west ? [a, 50, pz + 3] : [b + 1, 50, pz + 3], 'cast');
                box(shape('glow_peephole', false), west ? [a - 1.3, 45.5, pz - 1.5] : [b + 1, 45.5, pz - 1.5],
                    west ? [a - 1, 48.5, pz + 1.5] : [b + 1.3, 48.5, pz + 1.5], 'glow');
            }
            box(shape('convection', false), [a + 6, 80, front + 12], [b - 6, 104, back - 12], {all: 'insul', up: 'skid'}, ['down']);
            for (let y = 84; y < 104; y += 6) for (const cx of [a + 5, b - 5])
                sweep('coil_header', [[cx, y, front + 16], [cx, y, back - 16]], 1.3, 'pipe', {seg: 8});
            for (const sx of [a + 12, b - 16]) box(shape('steam_drum_saddle', false), [sx, 104, 68], [sx + 4, 108, 76], 'cast');
            drum('steam_drum', [a + 8, 113, 72], [b - 8, 113, 72], 6, 'vessel');
            for (const sx of [a + 10, b - 10]) sweep('steam_drum_downcomer', fillet([[sx, 108, 72], [sx, 100, 72], [sx, 100, front + 10]], 2, 3), 1.2, 'pipe', {seg: 6});
            const hr = shape('handrail', false);
            for (const [p0, p1] of [[[a, 92, front], [b, 93, front + 1]], [[a, 92, back - 1], [b, 93, back]],
                [[a, 92, front], [a + 1, 93, back]], [[b - 1, 92, front], [b, 93, back]]]) box(hr, p0, p1, 'frame');
            for (let px = a; px < b; px += 16) for (const pz of [front, back - 1]) box(hr, [px, 80, pz], [px + 1, 92, pz + 1], 'frame');
            for (let pz = front + 16; pz < back - 1; pz += 16) for (const px of [a, b - 1]) box(hr, [px, 80, pz], [px + 1, 92, pz + 1], 'frame');
            const ld = shape('ladder', false);
            for (const lx of [a + 1, a + 5]) box(ld, [lx, 16, front - 2], [lx + 1, 92, front - 1], 'frame');
            for (let y = 19; y < 90; y += 6) box(ld, [a + 2, y, front - 2], [a + 5, y + 1, front - 1.1], 'pipe', ['east', 'west']);
            tube('flue', x(i), z(5), 5.5, 80, 142, 'pipe', {seg: 14, cap: 'cavity', capEnds: ['end']});
            band('flue', x(i), z(5), 5.5, 7, 137, 142, 'frame', 14);
            sweep('transfer_line', [[x(i), 39, 112], [x(i), 39, 145]], 3.5, 'insul', {seg: 12});
        }
        // Quench drum bank, twin compressor casings, the caustic tower and insulated cold box.
        for (const i of [2, 3, 4]) {
            for (const d of [9, 11]) hbeam(fr, [x(i), 16, z(d)], [x(i), 33, z(d)], 7);
            drum('quench_drum', [x(i), 39, 144], [x(i), 39, 192], 7, 'vessel');
        }
        box(shape('compressor_bed', false), [X(7), 16, 145], [X(10), 24, 207], 'cast', ['down']);
        for (const i of [7, 9]) {
            drum('compressor', [x(i), 34, 149], [x(i), 34, 203], 6.9, 'blue');
            drum('drive', [x(i), 34, 145], [x(i), 34, 148], 6, 'cast');
            for (let d = 151; d <= 195; d += 6) drum('compressor_rib', [x(i), 34, d], [x(i), 34, d + 1.2], 7.5, 'pipe');
        }
        // Compressor house: steel portal frame, crane runway, roof and part-height louvred cladding.
        for (const hx of [X(6) + 4, X(11) - 4]) {
            for (const hz of [147, 176, 205]) hbeam(fr, [hx, 16, hz], [hx, 96, hz], 5);
            hbeam(shape('crane_runway', false), [hx, 88, 147], [hx, 88, 205], 3.5);
            box(shape('house_wall', false), hx < 0 ? [hx - 3, 60, 144] : [hx + 1, 60, 144], hx < 0 ? [hx - 1, 92, 208] : [hx + 3, 92, 208], 'shell');
        }
        hbeam(shape('crane', false), [X(6) + 6, 84, 176], [X(11) - 6, 84, 176], 4);
        box(shape('crane', false), [x(8) - 5, 76, 172], [x(8) + 5, 82, 180], {all: 'orange', up: 'cabinet'});
        box(shape('house_roof', false), [X(6), 96, 144], [X(11), 100, 208], {all: 'frame', up: 'roof', down: 'roof'});
        box(shape('glow_lamp', false), [x(8) - 4, 92, 160], [x(8) + 4, 96, 164], 'glow');
        box(shape('glow_lamp', false), [x(8) - 4, 92, 188], [x(8) + 4, 96, 192], 'glow');
        for (const i of [12, 14]) for (const d of [9, 11]) hbeam(fr, [x(i), 16, z(d)], [x(i), 35, z(d)], 6);
        vessel('caustic_wash', x(13), z(10), 21.5, 32, 101, 'vessel', 9, true);
        band('wash_ring', x(13), z(10), 21.3, 22.6, 61, 64, 'copper', 24);
        box(shape('cold_box', false), [X(12), 16, 208], [X(15), 64, 256], 'insul', ['down']);
        for (let i = 0; i < 7; i++) {
            const bx = X(12) + 4 + i * 6;
            box(shape('exchanger_fins', false), [bx, 25, 255.8], [bx + 2, 54, 256.5], 'blue', ['north']);
        }
        sweep('cross_header', [[x(3), 72, z(12)], [x(13), 72, z(12)]], 3.2, 'water', {seg: 12});
        for (const i of [3, 8, 13]) sweep('riser',
            [[x(i), 45, 187], [x(i), 72, 187], [x(i), 72, z(12) - 2]], 2, 'pipe', {seg: 8});

        const rack = (d, isStand, deck) => {
            const z0 = d * 16;
            if (deck) box(shape('rack_deck', false), [X(6), 0, z0], [X(11), 16, z0 + 16],
                {up: 'deck', all: 'skid'}, ['down', 'north', 'south']);
            const frame = shape('pipe_rack', false);
            for (const [i, material] of [[7, 'gas'], [8, 'water'], [9, 'pipe']]) {
                sweep('pipe_rack', [[x(i), 73, z0], [x(i), 73, z0 + 16]], 3.4, material, {seg: 8, cap: false});
            }
            if (!isStand) return;
            hbeam(frame, [x(6), 16, z(d)], [x(6), 78, z(d)], 8);
            hbeam(frame, [x(10), 16, z(d)], [x(10), 78, z(d)], 8);
            hbeam(frame, [x(6) + 4, 60, z(d)], [x(10) - 4, 60, z(d)], 7);
            for (const i of [7, 8, 9]) {
                box(frame, [x(i) - 2.4, 63.8, z(d) - 2], [x(i) + 2.4, 70, z(d) + 2], 'cast');
            }
        };
        for (let d = 13; d < 17; d++) rack(d, d === 15, false);
        within('bay', null, () => rack(17, false, true));
        within('stand', null, () => rack(17, true, true));
        within('tail', null, () => {
            deck(0, 17, 23, 32, ['south']);
            for (const [a, b] of [[0, 3], [4, 5], [6, 7], [8, 9], [10, 11], [12, 17]]) {
                const skip = ['north'];
                if (a > 0) skip.push('west');
                if (b < 17) skip.push('east');
                deck(a, b, 32, 33, skip);
            }
            ports(w, 'south', 32, {0: '   R R Q Q Q     '}, 0, true);
            rack(23, false, false); rack(24, false, false);
            const columns = [[3, 25, 13, 'water', 3], [8, 25, 16, 'pipe', 7], [13, 25, 15, 'copper', 11],
                [5, 29, 12, 'blue', 5], [11, 29, 10, 'gas', 9]];
            for (const [i, d, height, accent, outlet] of columns) {
                const cx = x(i), cz = z(d), top = (height - 1) * 16;
                vessel('fractionator', cx, cz, 21.3, 16, top, 'insul', 13, true);
                for (let y = 42; y < top; y += 34) band('tray_band', cx, cz, 21, 22.3, y, y + 1.5, accent, 12);
                for (let p = 4; p < height - 2; p += 5) {
                    const y = p * 16;
                    band('service_walkway', cx, cz, 21.4, 31.5, y + 13, y + 15, 'grating', 24);
                    band('walkway_rail', cx, cz, 29.8, 30.8, y + 24, y + 25.2, 'pipe', 16);
                    for (let n = 0; n < 8; n++) {
                        const a = n * Math.PI / 4;
                        const edgeX = cx + 30 * Math.cos(a), edgeZ = cz + 30 * Math.sin(a);
                        sweep('handrail_post', [[edgeX, y + 15, edgeZ], [edgeX, y + 24, edgeZ]], 0.58,
                            'frame', {seg: 4, cap: false});
                    }
                }
                const lz = (d - 1) * 16 - 1;
                const access = shape('ladder', false);
                for (const railX of [cx - 5, cx + 4]) box(access, [railX, 16, lz], [railX + 1, top, lz + 1], 'frame');
                for (let y = 18; y < top; y += 6) box(access, [cx - 4, y, lz], [cx + 4, y + 1, lz + 0.9],
                    'pipe', ['east', 'west']);
                sweep('draw_riser', fillet([[cx + 4, 72, cz - 31], [cx + 5, 72, cz - 28],
                    [cx + 5, top - 18, cz - 28], [cx + 5, top - 12, cz - 19]], 3, 4), 1.65, accent, {seg: 8});
                const line = [[cx, 23, cz + 19], [cx, 23, z(31) + (outlet % 3 - 1) * 4]];
                if (i !== outlet) line.push([x(outlet), 23, line[1][2]]);
                line.push([x(outlet), 23, 520], [x(outlet), 13, 520]);
                sweep('product_line', fillet(line, 3, 3), 1.5, accent, {seg: 8, cap: false});
            }
            for (const [i, d, height] of columns) {
                const top = (height - 1) * 16 + 13;
                box(shape('glow_beacon', false), [x(i) - 2, top, z(d) - 2], [x(i) + 2, top + 5, z(d) + 2], 'glow');
                box(shape('beacon_cap', false), [x(i) - 2.5, top + 5, z(d) - 2.5], [x(i) + 2.5, top + 6, z(d) + 2.5], 'cast');
            }
            for (const rx of [-12, 28]) hbeam(fr, [rx, 16, z(29)], [rx, 94, z(29)], 5);
            hbeam(fr, [-12, 92, z(29)], [28, 92, z(29)], 4);
            drum('reflux_drum', [-16, 103, z(29)], [32, 103, z(29)], 7, 'vessel');
            for (const rx of [-8, 24]) box(shape('reflux_saddle', false), [rx - 4, 94, z(29) - 5], [rx + 4, 98, z(29) + 5], 'cast');
            sweep('reflux_line', fillet([[8, 96, z(29)], [8, 60, z(29)], [8, 60, z(25) + 22]], 3, 3), 1.4, 'pipe', {seg: 8});
            const fx = x(15), fz = z(31);
            tube('flare_stack', fx, fz, 5.4, 16, 271, 'pipe', {seg: 16, cap: 'cavity', capEnds: ['end']});
            band('burner_head', fx, fz, 5.3, 7.3, 264, 271.5, 'cast', 16);
            band('glow_flare', fx, fz, 4.9, 5.4, 268, 269.3, 'glow', 16);
            for (const i of [14, 16]) {
                hbeam(fr, [x(i), 16, fz], [x(i), 91, fz], 6);
                strut('flare_brace', [x(i), 20, fz], [fx, 91, fz], 1.6);
            }
            sweep('offgas_manifold', [[x(11), 39, fz], [fx, 39, fz]], 3.1, 'gas', {seg: 12});
        });
    };

    BUILD.extrusion_line = function () {
        const w = 5;
        const fr = shape('frame', false);
        const PY = 34;
        // Head d0..4: control cabinet + ports, AC drive and gearbox, hopper dryer over the feed throat, heated barrel, die.
        skid(w, 4, 5, 0, 1);
        ports(w, 'north', 0, { 0: 'HI@O.' });
        skid(w, 0, 5, 1, 5);
        box(shape('cabinet', false), [33, 16, 2], [47, 50, 14], { all: 'cabinet', north: 'panel' }, ['down']);
        box(shape('cabinet', false), [32, 50, 1], [48, 52, 15], 'frame');
        box(shape('drive_pedestal', false), [-6, 16, 17], [22, 21, 31], 'cast', ['down']);
        sweep('drive_motor', [[8, 31, 17.5], [8, 31, 26]], 8, 'blue', { seg: 16, noTile: true, cap: 'pipe' });
        for (let z = 18.5; z < 25.5; z += 1.8) sweep('drive_motor', [[8, 31, z], [8, 31, z + 0.6]], 9, 'blue', { seg: 16, noTile: true });
        box(shape('drive_motor', false), [4, 39, 19], [12, 42, 25], 'cabinet');
        box(shape('drive_gearbox', false), [-8, 21, 26], [24, 46, 33], 'cast');
        box(shape('drive_gearbox', false), [-6, 46, 27], [22, 48, 32], 'cabinet');
        box(shape('feed_throat', false), [1, 29, 33], [15, 40, 47], 'cast');
        hopper('hopper_cone', 8, 40, [7, 7], [3, 3], 40, 48, 'vessel');
        tube('hopper_dryer', 8, 40, 7.5, 48, 72, 'vessel', { seg: 16, cap: 'pipe' });
        band('hopper_dryer', 8, 40, 7.4, 8.6, 56, 57.5, 'pipe', 16);
        band('hopper_dryer', 8, 40, 7.4, 8.6, 66, 67.5, 'pipe', 16);
        tube('hopper_vent', 8, 40, 2, 72, 77, 'pipe', { seg: 8, cap: 'pipe' });
        box(shape('hopper_blower', false), [26, 16, 34], [42, 36, 46], { all: 'blue', up: 'cabinet' }, ['down']);
        sweep('hopper_duct', fillet([[34, 36, 40], [34, 62, 40], [16, 62, 40]], 3, 4), 1.8, 'insul', { seg: 8 });
        sweep('barrel', [[8, PY, 33], [8, PY, 74]], 3.6, 'pipe', { seg: 12 });
        for (let z = 48; z < 72; z += 6) {
            sweep('barrel_heater', [[8, PY, z], [8, PY, z + 4.6]], 5.4, 'ceramic', { seg: 12, noTile: true });
            box(shape('barrel_heater', false), [6.5, PY + 5, z + 1.5], [9.5, PY + 7.5, z + 3.1], 'copper');
        }
        box(shape('barrel_tray', false), [1, PY + 8.5, 47], [15, PY + 10, 73], 'cabinet');
        for (const z of [50, 68]) box(shape('barrel_stand', false), [2, 16, z], [14, PY - 4, z + 4], 'cast', ['down']);
        box(shape('die', false), [-1, 22, 72], [17, 46, 80], 'cast');
        // Repeating unit (4 cells, modelled at d5): spray cooling trough; the stand copy also carries a gantry and vacuum pump.
        const trough = d => {
            const z0 = d * 16;
            skid(w, 0, 5, d, d + 1);
            for (const x of [-7, 21]) box(fr, [x, 16, z0 + 2], [x + 2, 24, z0 + 4], 'frame', ['down']);
            for (const x of [-7, 21]) box(fr, [x, 16, z0 + 12], [x + 2, 24, z0 + 14], 'frame', ['down']);
            box(shape('cooling_trough', false), [-8, 24, z0], [24, 26, z0 + 16], 'vessel');
            box(shape('cooling_trough', false), [-8, 26, z0], [-6.5, 42, z0 + 16], 'vessel');
            box(shape('cooling_trough', false), [22.5, 26, z0], [24, 42, z0 + 16], 'vessel');
            box(shape('cooling_trough', false), [-6.5, 26, z0], [22.5, 38, z0 + 16], { up: 'water', all: 'vessel' }, ['down', 'north', 'south']);
            for (const x of [-8.5, 22]) box(shape('cooling_trough', false), [x, 41, z0], [x + 2.5, 43, z0 + 16], 'frame');
            sweep('product_profile', [[8, PY, z0], [8, PY, z0 + 16]], 4, 'orange', { seg: 12 });
            box(shape('cooling_trough', false), [-6.5, 39.5, z0 + 7], [22.5, 41, z0 + 9], 'pipe');
            sweep('trough_spray', [[8, 47, z0], [8, 47, z0 + 16]], 1.1, 'pipe', { seg: 8 });
            for (let z = z0 + 3; z < z0 + 16; z += 5) box(shape('trough_spray', false), [7, 43.5, z], [9, 46, z + 1.4], 'copper');
        };
        within('bay', null, () => trough(5));
        within('stand', null, () => {
            trough(5);
            const z0 = 80;
            for (const x of [-30, 40]) {
                box(shape('frame_post', false), [x, 16, z0 + 6], [x + 6, 60, z0 + 10], 'frame', ['down']);
                box(shape('frame_post', false), [x - 1, 16, z0 + 4.5], [x + 7, 17.5, z0 + 11.5], 'cast');
            }
            hbeam(fr, [-30, 58, z0 + 5.5], [46, 64, z0 + 10.5], 1.2, 1.2);
            sweep('trough_spray', [[8, 58, z0 + 8], [8, 47, z0 + 8]], 1.4, 'pipe', { seg: 8 });
            box(shape('glow_lamp', false), [-2, 54, z0 + 6], [6, 58, z0 + 10], 'glow');
            box(shape('glow_lamp', false), [10, 54, z0 + 6], [18, 58, z0 + 10], 'glow');
            box(shape('vacuum_pump', false), [27, 16, z0 + 2], [39, 30, z0 + 14], { all: 'blue', up: 'cabinet' }, ['down']);
            sweep('vacuum_line', fillet([[33, 30, z0 + 8], [33, 36, z0 + 8], [24, 36, z0 + 8]], 2, 3), 1.3, 'pipe', { seg: 8 });
        });
        // Tail d9..16: caterpillar haul-off, planetary saw, roller run-out table, output chute.
        within('tail', null, () => {
            skid(w, 0, 5, 9, 16);
            skid(w, 0, 2, 16, 17); skid(w, 3, 5, 16, 17);
            ports(w, 'south', 16, { 0: '..O..' });
            sweep('product_profile', [[8, PY, 144], [8, PY, 266]], 4, 'orange', { seg: 12 });
            box(shape('haul_off', false), [-10, 16, 146], [-4, 62, 174], 'cast', ['down']);
            box(shape('haul_off', false), [20, 16, 146], [26, 62, 174], 'cast', ['down']);
            box(shape('haul_off', false), [-10, 56, 146], [26, 62, 174], { all: 'blue', up: 'cabinet' });
            box(shape('haul_off', false), [-4, 16, 148], [20, 22, 172], 'cast', ['down']);
            for (const [y0, y1] of [[23, 29], [39, 45]]) {
                box(shape('haul_off_track', false), [1, y0, 149], [15, y1, 171], 'rubber');
                for (const z of [151, 169]) sweep('haul_off_track', [[0, (y0 + y1) / 2, z], [16, (y0 + y1) / 2, z]], 3.4, 'roll', { seg: 10 });
            }
            sweep('haul_off_ram', [[8, 45, 160], [8, 56, 160]], 2.2, 'pipe', { seg: 8 });
            box(shape('cabinet', false), [26, 16, 150], [38, 46, 170], { all: 'cabinet', east: 'panel' }, ['down']);
            box(shape('cutter', false), [-12, 16, 178], [28, 22, 206], 'cast', ['down']);
            box(shape('cutter', false), [-12, 22, 178], [-8, 54, 206], 'orange');
            box(shape('cutter', false), [24, 22, 178], [28, 54, 206], 'orange');
            box(shape('cutter', false), [-12, 54, 178], [28, 60, 206], { all: 'orange', up: 'cabinet' });
            box(shape('cutter', false), [-8, 48, 180], [24, 54, 204], 'cabinet');
            sweep('cutter_saw', [[8, PY, 189], [8, PY, 195]], 10, 'pipe', { seg: 20, noTile: true, cap: 'pipe' });
            sweep('cutter_hub', [[8, PY, 186], [8, PY, 198]], 5.5, 'cast', { seg: 16, noTile: true });
            for (const z of [212, 238, 262]) for (const x of [-8, 22]) box(shape('runout', false), [x, 16, z], [x + 2, 27, z + 2], 'frame', ['down']);
            for (const x of [-9, 22]) box(shape('runout', false), [x, 27, 210], [x + 3, 31, 266], 'frame');
            for (let z = 213; z < 266; z += 7) sweep('runout_roll', [[-6, 28.5, z], [22, 28.5, z]], 1.6, 'roll', { seg: 8 });
            for (const x of [-6, 22]) box(shape('runout', false), [x, 31, 214], [x + 1.5, 40, 216], 'frame');
            box(shape('output_chute', false), [0, 16, 256], [16, 26, 270], 'pipe');
        });
    };

    BUILD.polyolefin_complex = function () {
        const w = 13, X = i => cellX(w, i), x = i => X(i) + 8, z = d => d * 16 + 8;
        const fr = shape('frame', false);
        const deck = (i0, i1, d0, d1, skip) => box(shape('base', false),
            [X(i0), 0, d0 * 16], [X(i1), 16, d1 * 16], {up: 'deck', all: 'skid'}, ['down', ...skip]);
        deck(0, 13, 1, 32, ['north', 'south']);
        for (const [a, b] of [[0, 2], [4, 5], [9, 10], [12, 13]]) deck(a, b, 0, 1, ['south']);
        for (const [a, b] of [[0, 2], [3, 10], [11, 13]]) deck(a, b, 32, 33, ['north']);
        ports(w, 'north', 0, {0: 'cDLSCI@OMCLQc'}, 0, true);
        ports(w, 'south', 32, {0: 'ccQcccccccLcc'}, 0, true);
        const ladderZ = (lx, cz, y0, y1) => {
            const s = shape('ladder', false);
            for (const zz of [cz - 5, cz + 4]) box(s, [lx, y0, zz], [lx + 1, y1, zz + 1], 'frame');
            for (let y = y0 + 3; y < y1 - 1; y += 6) box(s, [lx, y, cz - 4], [lx + 0.9, y + 1, cz + 4], 'pipe', ['north', 'south']);
        };
        const ladderX = (cx, lz, y0, y1) => {
            const s = shape('ladder', false);
            for (const xx of [cx - 5, cx + 4]) box(s, [xx, y0, lz], [xx + 1, y1, lz + 1], 'frame');
            for (let y = y0 + 3; y < y1 - 1; y += 6) box(s, [cx - 4, y, lz], [cx + 4, y + 1, lz + 0.9], 'pipe', ['east', 'west']);
        };
        const rails = (x0, x1, z0, z1, y) => {
            const s = shape('handrail', false);
            box(s, [x0, y + 12, z0], [x1, y + 13, z0 + 1], 'frame');
            box(s, [x0, y + 12, z1 - 1], [x1, y + 13, z1], 'frame');
            box(s, [x0, y + 12, z0], [x0 + 1, y + 13, z1], 'frame');
            box(s, [x1 - 1, y + 12, z0], [x1, y + 13, z1], 'frame');
            for (let xx = x0; xx < x1; xx += 16) for (const zz of [z0, z1 - 1]) box(s, [xx, y + 2, zz], [xx + 1, y + 12, zz + 1], 'frame');
            for (let zz = z0 + 16; zz < z1 - 1; zz += 16) for (const xx of [x0, x1 - 1]) box(s, [xx, y + 2, zz], [xx + 1, y + 12, zz + 1], 'frame');
        };
        const ringWalk = (cx, cz, r, y, R) => {
            band('grating_walk', cx, cz, r + 0.4, R, y, y + 2, 'grating', 24);
            band('handrail', cx, cz, R - 1.5, R - 0.5, y + 12, y + 13, 'frame', 16);
            for (let n = 0; n < 8; n++) {
                const a = n * Math.PI / 4, ex = cx + (R - 1) * Math.cos(a), ez = cz + (R - 1) * Math.sin(a);
                sweep('handrail_post', [[ex, y + 2, ez], [ex, y + 12, ez]], 0.55, 'frame', {seg: 4, cap: false});
            }
        };
        const beacon = (cx, y, cz) => {
            box(shape('glow_beacon', false), [cx - 2, y, cz - 2], [cx + 2, y + 5, cz + 2], 'glow');
            box(shape('beacon_cap', false), [cx - 2.5, y + 5, cz - 2.5], [cx + 2.5, y + 6, cz + 2.5], 'cast');
        };

        // Slurry loop reactor (x1..3, d2..11): four jacketed legs, axial pump, two-deck steel frame.
        const lx = x(2), legs = [z(3), z(5), z(8), z(10)], mid = (z(6) + z(7)) / 2;
        const loop = [[lx, 28, mid], [lx, 28, legs[0]], [lx, 220, legs[0]], [lx, 220, legs[1]], [lx, 40, legs[1]],
            [lx, 40, legs[2]], [lx, 220, legs[2]], [lx, 220, legs[3]], [lx, 28, legs[3]], [lx, 28, mid]];
        sweep('loop_reactor', fillet(loop, 10, 5), 5.5, 'pipe', {seg: 14});
        for (const lz of legs) {
            tube('loop_jacket', lx, lz, 7.6, 58, 204, 'insul', {seg: 14, cap: 'frame'});
            for (let y = 70; y < 200; y += 32) band('loop_jacket_band', lx, lz, 7.5, 8.6, y, y + 2, 'copper', 14);
        }
        drum('loop_pump', [lx - 14, 28, mid], [lx + 14, 28, mid], 8.5, 'blue');
        drum('loop_pump_motor', [X(1) + 1, 28, mid], [lx - 14, 28, mid], 6.5, 'cast');
        box(shape('loop_pump', false), [X(1) + 1, 16, mid - 10], [X(4) - 3, 20, mid + 10], 'cast', ['down']);
        for (const cx of [X(1) + 2.5, X(4) - 2.5]) for (const cz of [34.5, 189.5]) hbeam(fr, [cx, 16, cz], [cx, 232, cz], 5);
        for (const y of [112, 196]) {
            for (const cz of [34.5, 189.5]) hbeam(fr, [X(1) + 2.5, y - 4, cz], [X(4) - 2.5, y - 4, cz], 4);
            box(shape('grating', false), [X(1), y - 2, 32], [X(4), y, 192], {all: 'frame', up: 'grating', down: 'grating'});
            rails(X(1), X(4), 32, 192, y - 2);
        }
        hbeam(fr, [X(1) + 2.5, 230, 34.5], [X(1) + 2.5, 230, 189.5], 4);
        hbeam(fr, [X(4) - 2.5, 230, 34.5], [X(4) - 2.5, 230, 189.5], 4);
        beacon(X(1) + 2.5, 234.5, 34.5); beacon(X(4) - 2.5, 234.5, 189.5);
        ladderZ(X(1) - 1.5, z(6), 16, 196);
        sweep('flash_line', fillet([[lx + 5, 150, legs[1]], [x(7), 150, legs[1]], [x(7), 150, z(4)], [x(10) - 21, 150, z(4)]], 4, 4), 2.4, 'pipe', {seg: 8});

        // High-pressure flash drum and product purge column (x9..11, d2..11).
        vessel('flash_drum', x(10), z(4), 22, 16, 150, 'vessel', 10, true);
        band('flash_band', x(10), z(4), 21.8, 23, 92, 95, 'blue', 24);
        ringWalk(x(10), z(4), 22, 120, 23.6);
        vessel('purge_column', x(10), z(9), 20, 16, 214, 'insul', 10, true);
        for (let y = 46; y < 210; y += 34) band('tray_band', x(10), z(9), 19.8, 21.2, y, y + 1.5, 'water', 16);
        ringWalk(x(10), z(9), 20, 110, 23.6);
        ringWalk(x(10), z(9), 20, 190, 23.6);
        ladderX(x(10), z(9) - 25, 16, 192);
        beacon(x(10), 224, z(9));
        sweep('purge_vent', fillet([[x(10), 222, z(9)], [x(10), 232, z(9)], [x(8), 232, z(9)], [x(8), 132, z(9)]], 4, 4), 2, 'gas', {seg: 8});

        // Central pipe rack (x5..7) running the full length with two tiers.
        for (const [i, y, m] of [[5, 131, 'gas'], [6, 131, 'water'], [7, 131, 'pipe'], [5.5, 102, 'pipe'], [6.5, 102, 'copper']]) {
            const px = X(5) + (i - 5) * 16 + 8;
            sweep('pipe_rack', [[px, y, 16], [px, y, 464]], 3.3, m, {seg: 8, cap: false});
        }
        for (let d = 1; d < 29; d += 4) {
            hbeam(fr, [X(5) + 3, 16, z(d)], [X(5) + 3, 132, z(d)], 6);
            hbeam(fr, [X(8) - 3, 16, z(d)], [X(8) - 3, 132, z(d)], 6);
            hbeam(fr, [X(5) + 6, 124.5, z(d)], [X(8) - 6, 124.5, z(d)], 5);
            hbeam(fr, [X(5) + 6, 95.5, z(d)], [X(8) - 6, 95.5, z(d)], 5);
            if (d + 4 < 29) for (const cx of [X(5) + 3, X(8) - 3]) strut('rack_brace', [cx, 20, z(d) + 4], [cx, 92, z(d + 4) - 4], 1.2);
        }

        // Twin gas-phase fluidised-bed reactors (d14..18) with expanded disengagement domes.
        for (const [i, bridge] of [[2, 5], [10, 7]]) {
            const cx = x(i), cz = z(16);
            band('gpr_skirt', cx, cz, 20, 22.6, 16, 40, 'cast', 24);
            tube('gas_phase_reactor', cx, cz, 22, 40, 150, 'vessel', {seg: 24, noTile: true, cap: 'vessel', capEnds: ['start']});
            sweep('gas_phase_reactor', [[cx, 150, cz], [cx, 190, cz]], d => 22 + 12 * d / 40, 'vessel', {seg: 24, noTile: true, cap: false, extra: [10, 20, 30]});
            vessel('gas_phase_dome', cx, cz, 34, 190, 232, 'vessel', 14, true);
            for (const y of [64, 96, 128]) band('gpr_band', cx, cz, 21.8, 23.2, y, y + 2, 'blue', 24);
            band('gpr_band', cx, cz, 33.8, 35, 210, 212, 'blue', 24);
            ringWalk(cx, cz, 22, 110, 33);
            ladderX(cx, cz - 37, 16, 112);
            beacon(cx, 246, cz);
            sweep('cycle_gas', fillet([[cx, 244, cz + 6], [cx, 254, cz + 6], [x(bridge), 254, cz + 6], [x(bridge), 136, cz + 6]], 5, 4), 3, 'gas', {seg: 10});
            drum('cycle_cooler', [x(bridge), 30, z(14)], [x(bridge), 30, z(18)], 7, 'water');
            for (const cz2 of [z(14) + 4, z(18) - 4]) box(shape('cycle_cooler', false), [x(bridge) - 6, 16, cz2 - 2], [x(bridge) + 6, 24, cz2 + 2], 'cast', ['down']);
        }

        // Compounding extruder and underwater pelletiser (d19..22) under the rack.
        const ez = z(20) + 8;
        box(shape('extruder_bed', false), [X(0) + 4, 16, ez - 12], [X(12), 20, ez + 12], 'cast', ['down']);
        drum('extruder_motor', [X(0) + 6, 36, ez], [X(1) + 14, 36, ez], 11, 'blue');
        for (let xx = X(0) + 9; xx < X(1) + 12; xx += 4) drum('extruder_motor', [xx, 36, ez], [xx + 1.2, 36, ez], 12, 'blue');
        box(shape('extruder_gearbox', false), [X(2), 20, ez - 13], [X(3) + 4, 54, ez + 13], {all: 'cast', up: 'cabinet'});
        drum('extruder_barrel', [X(3) + 4, 36, ez], [X(9), 36, ez], 5, 'pipe');
        for (let xx = X(3) + 8; xx < X(9) - 4; xx += 9) {
            drum('barrel_heater', [xx, 36, ez], [xx + 6, 36, ez], 8, 'ceramic');
            box(shape('barrel_heater', false), [xx + 2, 44, ez - 1.5], [xx + 4, 47, ez + 1.5], 'copper');
        }
        for (const xx of [X(4), X(6) + 8, X(8)]) box(shape('extruder_stand', false), [xx, 20, ez - 6], [xx + 6, 28, ez + 6], 'cast');
        tube('feed_hopper', x(3) + 6, ez, 9, 64, 92, 'vessel', {seg: 16, cap: 'pipe'});
        sweep('feed_hopper', [[x(3) + 6, 44, ez], [x(3) + 6, 64, ez]], d => 3 + 6 * d / 20, 'vessel', {seg: 16, noTile: true, cap: false});
        box(shape('pelletiser', false), [X(9), 18, ez - 14], [X(10) + 8, 56, ez + 14], {all: 'blue', up: 'cabinet', east: 'panel'});
        drum('die_plate', [X(9) - 3, 36, ez], [X(9), 36, ez], 10, 'cast');
        tube('pellet_dryer', x(11), ez, 10, 16, 92, 'vessel', {seg: 18, cap: 'pipe'});
        band('pellet_dryer', x(11), ez, 9.8, 11, 50, 53, 'orange', 18);
        sweep('pellet_water', fillet([[X(10) + 8, 30, ez], [x(11) - 10, 30, ez]], 2, 2), 2.5, 'water', {seg: 8});
        sweep('pellet_line', fillet([[x(11), 92, ez], [x(11), 214, ez], [x(11), 214, z(26)], [x(10), 214, z(26)], [x(10), 204, z(26)]], 5, 4), 2.2, 'pipe', {seg: 8});

        // Pellet purge bins (d24..28) on four-leg skirts with rotary valves.
        for (const i of [2, 10]) {
            const cx = x(i), cz = z(26);
            sweep('purge_bin', [[cx, 42, cz], [cx, 72, cz]], d => 6 + 24 * d / 30, 'vessel', {seg: 24, noTile: true, cap: 'vessel', capEnds: ['start']});
            vessel('purge_bin', cx, cz, 30, 72, 188, 'vessel', 12, true);
            band('purge_ring', cx, cz, 29.8, 31.5, 72, 78, 'frame', 24);
            band('purge_ring', cx, cz, 29.8, 31, 130, 132, 'orange', 24);
            for (let n = 0; n < 4; n++) {
                const a = Math.PI / 4 + n * Math.PI / 2, ex = cx + 26 * Math.cos(a), ez2 = cz + 26 * Math.sin(a);
                hbeam(fr, [ex, 16, ez2], [ex, 76, ez2], 5);
            }
            box(shape('rotary_valve', false), [cx - 6, 26, cz - 6], [cx + 6, 40, cz + 6], 'cast');
            sweep('rotary_valve', [[cx, 16, cz], [cx, 26, cz]], 3, 'pipe', {seg: 8, cap: false});
            ringWalk(cx, cz, 30, 156, 37);
            ladderX(cx, cz - 39, 16, 158);
            beacon(cx, 200, cz);
            sweep('purge_nitrogen', fillet([[cx + 24, 100, cz + 18], [cx + 24, 100, z(30)], [cx + 24, 30, z(30)]], 4, 3), 1.6, 'gas', {seg: 8});
        }

        // Tail (d29..31): flare knock-out drum, control house, cooling-water exchanger.
        drum('knockout_drum', [x(2), 36, z(29)], [x(2), 36, z(31) + 4], 16, 'vessel');
        for (const cz of [z(29) + 6, z(31) - 4]) box(shape('knockout_saddle', false), [x(2) - 14, 16, cz - 3], [x(2) + 14, 26, cz + 3], 'cast', ['down']);
        sweep('flare_header', fillet([[x(2), 52, z(30)], [x(2), 60, z(30)], [x(2), 60, 524], [x(2), 26, 524]], 4, 3), 3, 'gas', {seg: 10});
        box(shape('control_house', false), [X(5), 16, 466], [X(8), 70, 510], {all: 'cabinet', north: 'panel', up: 'cabinet_top'}, ['down']);
        box(shape('control_house', false), [X(5) - 1, 70, 465], [X(8) + 1, 73, 511], 'frame');
        beacon(x(6), 73, z(30));
        drum('cw_exchanger', [x(10), 34, z(29)], [x(10), 34, z(31) + 4], 13, 'water');
        for (const cz of [z(29), z(31)]) drum('cw_flange', [x(10), 34, cz], [x(10), 34, cz + 2], 14.5, 'cast');
        for (const cz of [z(29) + 6, z(31) - 4]) box(shape('cw_saddle', false), [x(10) - 11, 16, cz - 3], [x(10) + 11, 24, cz + 3], 'cast', ['down']);
        sweep('cw_return', fillet([[x(10), 47, z(30)], [x(10), 56, z(30)], [x(10), 56, 524], [x(10), 26, 524]], 4, 3), 2.6, 'water', {seg: 10});
    };

    BUILD.chlor_alkali_vcm_complex = function () {
        const w = 13, X = i => cellX(w, i), x = i => X(i) + 8, z = d => d * 16 + 8;
        const fr = shape('frame', false);
        const deck = (i0, i1, d0, d1, skip) => box(shape('base', false),
            [X(i0), 0, d0 * 16], [X(i1), 16, d1 * 16], {up: 'deck', all: 'skid'}, ['down', ...skip]);
        deck(0, 13, 1, 32, ['north', 'south']);
        for (const [a, b] of [[0, 2], [4, 5], [9, 10], [12, 13]]) deck(a, b, 0, 1, ['south']);
        for (const [a, b] of [[0, 2], [3, 10], [11, 13]]) deck(a, b, 32, 33, ['north']);
        ports(w, 'north', 0, {0: 'cDLSCI@OMCRQc'}, 0, true);
        ports(w, 'south', 32, {0: 'ccQcccccccLcc'}, 0, true);
        const ladderX = (cx, lz, y0, y1) => {
            const s = shape('ladder', false);
            for (const xx of [cx - 5, cx + 4]) box(s, [xx, y0, lz], [xx + 1, y1, lz + 1], 'frame');
            for (let y = y0 + 3; y < y1 - 1; y += 6) box(s, [cx - 4, y, lz], [cx + 4, y + 1, lz + 0.9], 'pipe', ['east', 'west']);
        };
        const rails = (x0, x1, z0, z1, y) => {
            const s = shape('handrail', false);
            box(s, [x0, y + 12, z0], [x1, y + 13, z0 + 1], 'frame');
            box(s, [x0, y + 12, z1 - 1], [x1, y + 13, z1], 'frame');
            box(s, [x0, y + 12, z0], [x0 + 1, y + 13, z1], 'frame');
            box(s, [x1 - 1, y + 12, z0], [x1, y + 13, z1], 'frame');
            for (let xx = x0; xx < x1; xx += 16) for (const zz of [z0, z1 - 1]) box(s, [xx, y + 2, zz], [xx + 1, y + 12, zz + 1], 'frame');
            for (let zz = z0 + 16; zz < z1 - 1; zz += 16) for (const xx of [x0, x1 - 1]) box(s, [xx, y + 2, zz], [xx + 1, y + 12, zz + 1], 'frame');
        };
        const ringWalk = (cx, cz, r, y, R) => {
            band('grating_walk', cx, cz, r + 0.4, R, y, y + 2, 'grating', 24);
            band('handrail', cx, cz, R - 1.5, R - 0.5, y + 12, y + 13, 'frame', 16);
            for (let n = 0; n < 8; n++) {
                const a = n * Math.PI / 4, ex = cx + (R - 1) * Math.cos(a), ez = cz + (R - 1) * Math.sin(a);
                sweep('handrail_post', [[ex, y + 2, ez], [ex, y + 12, ez]], 0.55, 'frame', {seg: 4, cap: false});
            }
        };
        const beacon = (cx, y, cz) => {
            box(shape('glow_beacon', false), [cx - 2, y, cz - 2], [cx + 2, y + 5, cz + 2], 'glow');
            box(shape('beacon_cap', false), [cx - 2.5, y + 5, cz - 2.5], [cx + 2.5, y + 6, cz + 2.5], 'cast');
        };

        // Membrane cell room (x1..3, d2..11): two filter-press electrolyser stacks, rectifier and a service crane.
        const hx0 = X(1), hx1 = X(4);
        for (const cx of [hx0 + 12, hx1 - 12]) {
            const out = cx < hx0 + 24 ? -1 : 1;
            box(shape('electrolyser_bed', false), [cx - 11, 16, 38], [cx + 11, 20, 174], 'cast', ['down']);
            for (const zz of [40, 168]) box(shape('electrolyser_end', false), [cx - 11, 20, zz], [cx + 11, 62, zz + 6], {all: 'cast', up: 'cabinet'});
            for (let zz = 47; zz < 166; zz += 4) box(shape('electrolyser_cell', false), [cx - 10, 21, zz], [cx + 10, 58, zz + 3], {all: 'blue', up: 'cabinet'});
            for (const dx of [-9, 9]) for (const y of [26, 54]) sweep('electrolyser_tie', [[cx + dx, y, 40], [cx + dx, y, 174]], 1, 'pipe', {seg: 6});
            sweep('electrolyser_header', [[cx - 5, 64, 36], [cx - 5, 64, 180]], 2.6, 'gas', {seg: 10});
            sweep('electrolyser_header', [[cx + 5, 64, 36], [cx + 5, 64, 180]], 2.6, 'pipe', {seg: 10});
            for (let zz = 49; zz < 166; zz += 8) for (const dx of [-5, 5]) sweep('electrolyser_hose', [[cx + dx, 58, zz], [cx + dx, 62, zz]], 0.8, 'rubber', {seg: 6, cap: false});
            box(shape('busbar', false), out < 0 ? [cx - 12, 22, 44] : [cx + 11, 22, 44], out < 0 ? [cx - 11, 30, 170] : [cx + 12, 30, 170], 'copper');
        }
        box(shape('rectifier', false), [hx0 + 2, 16, 179], [hx1 - 2, 50, 191], {all: 'cabinet', south: 'panel', up: 'cabinet_top'}, ['down']);
        for (const cx of [hx0 + 2, hx1 - 2]) {
            for (const cz of [34, 176]) hbeam(fr, [cx, 16, cz], [cx, 112, cz], 4);
            hbeam(fr, [cx, 110, 34], [cx, 110, 176], 4);
            beacon(cx, 112, 34);
        }
        hbeam(fr, [hx0 + 2, 114, 104], [hx1 - 2, 114, 104], 4.5);
        box(shape('crane_hoist', false), [x(2) - 5, 104, 100], [x(2) + 5, 112, 108], {all: 'orange', up: 'cabinet'});
        tube('crane_hoist', x(2), 104, 0.5, 72, 104, 'pipe', {seg: 4});

        // Direct chlorinator and EDC wash column (x9..11, d2..11).
        vessel('chlorinator', x(10), z(4), 21, 16, 132, 'vessel', 10, true);
        for (const y of [52, 92]) band('chlorinator_band', x(10), z(4), 20.8, 22.2, y, y + 2.5, 'copper', 24);
        ringWalk(x(10), z(4), 21, 100, 23.6);
        ladderX(x(10), z(4) - 25, 16, 102);
        vessel('edc_wash', x(10), z(9), 20, 16, 150, 'insul', 10, true);
        for (let y = 46; y < 146; y += 32) band('tray_band', x(10), z(9), 19.8, 21.2, y, y + 1.5, 'water', 16);
        ringWalk(x(10), z(9), 20, 120, 23.6);
        ladderX(x(10), z(9) - 25, 16, 122);
        beacon(x(10), 160, z(9));
        sweep('chlorine_line', fillet([[X(4) - 17, 64, 182], [X(4) - 17, 166, 182], [X(9) - 6, 166, 182],
            [X(9) - 6, 166, z(4)], [X(9) - 6, 120, z(4)], [x(10) - 20, 120, z(4)]], 5, 4), 2.4, 'gas', {seg: 8});

        // Central pipe rack (x5..7) running the full length with two tiers.
        for (const [i, y, m] of [[5, 131, 'gas'], [6, 131, 'water'], [7, 131, 'pipe'], [5.5, 102, 'pipe'], [6.5, 102, 'copper']]) {
            const px = X(5) + (i - 5) * 16 + 8;
            sweep('pipe_rack', [[px, y, 16], [px, y, 464]], 3.3, m, {seg: 8, cap: false});
        }
        for (let d = 1; d < 29; d += 4) {
            hbeam(fr, [X(5) + 3, 16, z(d)], [X(5) + 3, 132, z(d)], 6);
            hbeam(fr, [X(8) - 3, 16, z(d)], [X(8) - 3, 132, z(d)], 6);
            hbeam(fr, [X(5) + 6, 124.5, z(d)], [X(8) - 6, 124.5, z(d)], 5);
            hbeam(fr, [X(5) + 6, 95.5, z(d)], [X(8) - 6, 95.5, z(d)], 5);
            if (d + 4 < 29) for (const cx of [X(5) + 3, X(8) - 3]) strut('rack_brace', [cx, 20, z(d) + 4], [cx, 92, z(d + 4) - 4], 1.2);
        }

        // Oxychlorination fluid-bed reactor (left) and EDC purification column (right), d14..18.
        {
            const cx = x(2), cz = z(16);
            band('oxy_skirt', cx, cz, 22, 24.6, 16, 40, 'cast', 24);
            vessel('oxy_reactor', cx, cz, 24, 40, 150, 'vessel', 12, false);
            for (const y of [64, 96, 128]) band('oxy_band', cx, cz, 23.8, 25.2, y, y + 2, 'blue', 24);
            for (const dx of [-10, 10]) tube('oxy_cyclone', cx + dx, cz, 3, 154, 172, 'pipe', {seg: 8, cap: 'pipe', capEnds: ['end']});
            ringWalk(cx, cz, 24, 104, 33);
            ladderX(cx, cz - 36, 16, 106);
            beacon(cx, 162, cz);
            sweep('oxy_offgas', fillet([[cx, 160, cz + 8], [cx, 180, cz + 8], [x(5), 180, cz + 8], [x(5), 136, cz + 8]], 5, 4), 3, 'gas', {seg: 10});
        }
        {
            const cx = x(10), cz = z(16);
            vessel('edc_column', cx, cz, 20, 16, 186, 'insul', 10, true);
            for (let y = 42; y < 182; y += 30) band('tray_band', cx, cz, 19.8, 21.2, y, y + 1.5, 'copper', 16);
            ringWalk(cx, cz, 20, 100, 23.6);
            ringWalk(cx, cz, 20, 170, 23.6);
            ladderX(cx, cz - 25, 16, 172);
            beacon(cx, 196, cz);
            sweep('edc_overhead', fillet([[cx + 6, 192, cz], [cx + 6, 200, cz], [x(7), 200, cz], [x(7), 136, cz]], 5, 4), 2, 'pipe', {seg: 8});
        }

        // EDC cracking furnace (left) and VCM column (right), d24..28.
        {
            const a = X(0) + 4, b = X(5) - 4, f0 = 388, f1 = 460;
            box(shape('cracker_furnace', false), [a, 16, f0], [b, 112, f1], {all: 'brick', up: 'skid'}, ['down']);
            box(shape('cracker_convection', false), [X(1), 112, 400], [X(4), 136, 448], {all: 'insul', up: 'deck'});
            for (const cx of [a, b]) for (const cz of [f0, f1]) hbeam(fr, [cx, 16, cz], [cx, 114, cz], 3);
            for (const y of [30, 72]) for (let zz = 396; zz < 452; zz += 14) {
                box(shape('cracker_burner', false), [a - 0.6, y, zz], [a, y + 10, zz + 8], {all: 'cast', west: 'cavity'}, ['east']);
                box(shape('glow_burner', false), [a - 0.9, y + 2, zz + 2], [a - 0.6, y + 8, zz + 6], {all: 'cast', west: 'glow'}, ['east']);
            }
            tube('stack', x(2), z(26), 6, 136, 200, 'pipe', {seg: 16, cap: 'cavity', capEnds: ['end']});
            band('stack_band', x(2), z(26), 5.9, 7.2, 194, 200, 'cast', 16);
            rails(a, b, f0, f1, 112);
            ladderX(x(1), f0 - 2, 16, 124);
            sweep('transfer_line', fillet([[b, 60, z(27)], [x(5), 60, z(27)], [x(5), 100, z(27)]], 4, 3), 3.5, 'insul', {seg: 12});
        }
        {
            const cx = x(10), cz = z(26);
            vessel('vcm_column', cx, cz, 18, 16, 168, 'insul', 9, true);
            for (let y = 40; y < 164; y += 30) band('tray_band', cx, cz, 17.8, 19.2, y, y + 1.5, 'water', 16);
            ringWalk(cx, cz, 18, 90, 23.6);
            ringWalk(cx, cz, 18, 150, 23.6);
            ladderX(cx, cz - 25, 16, 152);
            beacon(cx, 177, cz);
            sweep('vcm_overhead', fillet([[cx + 5, 174, cz], [cx + 5, 186, cz], [x(7), 186, cz], [x(7), 136, cz]], 5, 4), 2, 'pipe', {seg: 8});
        }

        // Tail (d29..31): VCM and HCl bullets on saddles either side of the control house.
        for (const i of [2, 10]) {
            drum('vcm_bullet', [x(i), 34, z(29)], [x(i), 34, z(31) + 4], 13, 'vessel');
            for (const cz of [z(29) + 6, z(31) - 4]) box(shape('bullet_saddle', false), [x(i) - 11, 16, cz - 3], [x(i) + 11, 24, cz + 3], 'cast', ['down']);
            sweep(i === 2 ? 'hcl_line' : 'vcm_product', fillet([[x(i), 46, z(30)], [x(i), 56, z(30)], [x(i), 56, 524], [x(i), 26, 524]], 4, 3),
                2.4, i === 2 ? 'gas' : 'pipe', {seg: 10});
        }
        box(shape('control_house', false), [X(5), 16, 466], [X(8), 70, 510], {all: 'cabinet', north: 'panel', up: 'cabinet_top'}, ['down']);
        box(shape('control_house', false), [X(5) - 1, 70, 465], [X(8) + 1, 73, 511], 'frame');
        beacon(x(6), 73, z(30));
    };

    BUILD.tank_farm = function () {
        const w = 21, X = i => cellX(w, i), x = i => X(i) + 8, z = d => d * 16 + 8;
        const fr = shape('frame', false);
        const deck = (i0, i1, d0, d1, skip) => box(shape('base', false),
            [X(i0), 0, d0 * 16], [X(i1), 16, d1 * 16], {up: 'deck', all: 'skid'}, ['down', ...skip]);
        deck(0, 10, 0, 1, ['south', 'east']); deck(11, 21, 0, 1, ['south', 'west']);
        deck(0, 21, 1, 19, ['north']);
        ports(w, 'north', 0, {0: '..........@..........'}, 0, true);
        const beacon = (cx, y, cz) => {
            box(shape('glow_beacon', false), [cx - 2, y, cz - 2], [cx + 2, y + 5, cz + 2], 'glow');
            box(shape('beacon_cap', false), [cx - 2.5, y + 5, cz - 2.5], [cx + 2.5, y + 6, cz + 2.5], 'cast');
        };

        // Bund wall around the whole farm with a gap at the controller.
        const bund = (a, b) => box(shape('bund', false), a, b, {all: 'cast', up: 'skid'}, ['down']);
        bund([X(0), 16, 0], [X(10) - 2, 24, 3]); bund([X(11) + 2, 16, 0], [X(21), 24, 3]);
        bund([X(0), 16, 301], [X(21), 24, 304]);
        bund([X(0), 16, 3], [X(0) + 3, 24, 301]); bund([X(21) - 3, 16, 3], [X(21), 24, 301]);

        // Storage tanks: shell with bands, roof, wind girder, helical stair and roof handrail.
        const tank = (cx, cz, r, top, roofH, accent, phase) => {
            tube('tank_shell', cx, cz, r, 16, top, 'vessel', {seg: 32, noTile: true, cap: false});
            band('tank_footing', cx, cz, r - 0.5, r + 2.5, 16, 20, 'cast', 32);
            for (let y = 40; y < top - 8; y += 24) band('tank_band', cx, cz, r - 0.4, r + 0.9, y, y + 2, 'frame', 32);
            band('tank_stripe', cx, cz, r - 0.4, r + 0.6, top - 22, top - 16, accent, 32);
            band('tank_girder', cx, cz, r - 0.5, r + 2, top - 4, top, 'cast', 32);
            sweep('tank_roof', [[cx, top, cz], [cx, top + roofH, cz]], d => r - (r - 6) * (d / roofH) ** 1.6, 'roof',
                {seg: 32, noTile: true, cap: 'roof', capEnds: ['end'], extra: [roofH * 0.3, roofH * 0.6, roofH * 0.85]});
            band('handrail', cx, cz, r - 2.5, r - 1.5, top + 11, top + 12, 'frame', 24);
            for (let n = 0; n < 12; n++) {
                const a = n * Math.PI / 6, ex = cx + (r - 2) * Math.cos(a), ez = cz + (r - 2) * Math.sin(a);
                sweep('handrail_post', [[ex, top + 1, ez], [ex, top + 11, ez]], 0.55, 'frame', {seg: 4, cap: false});
            }
            const tread = [], rail = [], steps = 40, sweepA = Math.PI * 0.9;
            for (let k = 0; k <= steps; k++) {
                const a = phase + sweepA * k / steps, y = 20 + (top - 20) * k / steps;
                tread.push([cx + (r + 4) * Math.cos(a), y, cz + (r + 4) * Math.sin(a)]);
                rail.push([cx + (r + 7) * Math.cos(a), y + 10, cz + (r + 7) * Math.sin(a)]);
            }
            sweep('stair_tread', tread, 2.6, 'grating', {seg: 6});
            sweep('handrail_stair', rail, 0.6, 'frame', {seg: 4});
            for (let k = 4; k < steps; k += 6) {
                const [px, py, pz] = rail[k];
                sweep('handrail_post', [[px, py - 10, pz], [px, py, pz]], 0.5, 'frame', {seg: 4, cap: false});
            }
            for (const da of [0.4, 2.4, 4.4]) {
                const a = phase + da, nx = cx + (r + 1.5) * Math.cos(a), nz = cz + (r + 1.5) * Math.sin(a);
                drum('tank_nozzle', [nx, 30, nz], [cx + (r + 5) * Math.cos(a), 30, cz + (r + 5) * Math.sin(a)], 3, 'cast');
            }
            beacon(cx, top + roofH, cz);
        };
        // Two smaller fixed-roof tanks on the left (x2..8), two larger ones on the right (x11..19).
        tank(x(5), z(5), 52, 128, 12, 'blue', Math.PI * 1.1);
        tank(x(5), z(13), 52, 128, 12, 'orange', Math.PI * 0.1);
        tank(x(15), z(5), 62, 150, 16, 'water', Math.PI * 1.6);
        tank(x(15), z(13), 62, 150, 16, 'copper', Math.PI * 0.4);

        // Central pipe rack along the farm (x9..11) on sleepers, with branch lines to every tank.
        for (let d = 1; d < 19; d += 3) {
            box(shape('sleeper', false), [X(9) + 2, 16, z(d) - 3], [X(12) - 2, 22, z(d) + 3], 'cast', ['down']);
            for (const cx of [X(9) + 4, X(12) - 4]) hbeam(fr, [cx, 22, z(d)], [cx, 44, z(d)], 4);
            hbeam(fr, [X(9) + 4, 44, z(d)], [X(12) - 4, 44, z(d)], 4);
        }
        for (const [px, py, m] of [[x(9) + 4, 30, 'pipe'], [x(10), 30, 'gas'], [x(11) - 4, 30, 'water'], [x(10) - 6, 50, 'pipe'], [x(10) + 6, 50, 'copper']]) {
            sweep('pipe_rack', [[px, py, 16], [px, py, 288]], 3, m, {seg: 8, cap: false});
        }
        for (const d of [5, 13]) {
            sweep('branch_line', fillet([[x(10) - 6, 50, z(d)], [x(10) - 6, 56, z(d)], [x(5) + 54, 56, z(d)], [x(5) + 54, 30, z(d)], [x(5) + 52, 30, z(d)]], 3, 3), 2, 'pipe', {seg: 8});
            sweep('branch_line', fillet([[x(10) + 6, 50, z(d)], [x(10) + 6, 56, z(d)], [x(15) - 64, 56, z(d)], [x(15) - 64, 30, z(d)], [x(15) - 62, 30, z(d)]], 3, 3), 2, 'copper', {seg: 8});
            for (const vx of [x(5) + 56, x(15) - 66]) {
                box(shape('branch_valve', false), [vx - 3, 52, z(d) - 3], [vx + 3, 60, z(d) + 3], 'cast');
                drum('branch_valve', [vx, 60, z(d)], [vx, 66, z(d)], 4, 'orange');
            }
        }

        // Pump shed at the back of the rack (d15..18): three pumps under a light canopy.
        for (const [i, d] of [[9, 15], [11, 15], [9, 18], [11, 18]]) hbeam(fr, [X(i) + (i === 9 ? 3 : 13), 16, z(d)], [X(i) + (i === 9 ? 3 : 13), 76, z(d)], 4);
        box(shape('pump_canopy', false), [X(9), 76, z(15) - 6], [X(12), 80, z(18) + 6], {all: 'roof', down: 'frame'});
        for (const [k, dz] of [[0, z(15) + 8], [1, z(16) + 8], [2, z(17) + 8]]) {
            box(shape('pump_skid', false), [X(9) + 6, 16, dz - 6], [X(12) - 6, 20, dz + 6], 'cast', ['down']);
            drum('pump_motor', [X(9) + 8, 28, dz], [x(10) - 2, 28, dz], 6, 'blue');
            drum('pump_body', [x(10) - 2, 28, dz], [x(10) + 10, 28, dz], 7.5, 'cast');
            sweep('pump_suction', [[x(10) + 4, 35, dz], [x(10) + 4, 50, dz]], 1.6, 'pipe', {seg: 8});
        }
        box(shape('cabinet', false), [X(12) + 2, 16, 286], [X(12) + 16, 46, 298], {all: 'cabinet', south: 'panel'}, ['down']);
        beacon(x(10), 80, z(16));
    };

    BUILD.astronomical_clock_tower = function () {
        const w = 13, X = i => cellX(w, i), cx = 8, cz = 104, t = 12;
        const B = (name, p, q, tex, skip, fixed) => box(shape(name, false),
            [Math.min(p[0], q[0]), Math.min(p[1], q[1]), Math.min(p[2], q[2])],
            [Math.max(p[0], q[0]), Math.max(p[1], q[1]), Math.max(p[2], q[2])], tex, skip || [], fixed);
        const P = (f, u, v, d) => f.z ? [f.c + u, v, f.p + f.o * d] : [f.p + f.o * d, v, f.c + u];
        const FB = (f, name, u0, v0, d0, u1, v1, d1, tex) => B(name, P(f, u0, v0, d0), P(f, u1, v1, d1), tex);
        const ring = (name, y0, y1, ax0, ax1, az0, az1, out, tex) => {
            B(name, [ax0 - out, y0, az0 - out], [ax1 + out, y1, az0], tex);
            B(name, [ax0 - out, y0, az1], [ax1 + out, y1, az1 + out], tex);
            B(name, [ax0 - out, y0, az0], [ax0, y1, az1], tex);
            B(name, [ax1, y0, az0], [ax1 + out, y1, az1], tex);
        };

        // Stepped octagonal masonry plinth with the controller and energy hatch in its front row.
        const stone = {all: 'masonry', up: 'limestone'};
        B('masonry_plinth', [X(2), 0, 16], [X(11), 32, 192], stone, ['down']);
        B('masonry_plinth', [X(2), 0, 192], [X(11), 32, 208], stone, ['down', 'north']);
        B('masonry_plinth', [X(2), 0, 0], [X(5), 32, 16], stone, ['down', 'south', 'east']);
        B('masonry_plinth', [X(7), 0, 0], [X(11), 32, 16], stone, ['down', 'south', 'west']);
        B('brass_plinth', [X(5), 16, 0], [X(7), 32, 16], {all: 'brass', up: 'limestone'}, ['down', 'south']);
        for (const [a, b, z0, z1] of [[1, 2, 16, 192], [11, 12, 16, 192], [0, 1, 32, 176], [12, 13, 32, 176]])
            B('masonry_plinth', [X(a), 0, z0], [X(b), 32, z1], stone, ['down']);
        box(shape('port', false), [X(5), 0, 0], [X(6), 16, 16], {north: 'socket', up: 'cabinet_top', all: 'cabinet'}, ['down', 'south', 'east'], {north: true});
        ports(w, 'north', 0, {0: '......@......'}, 0, true);
        for (const [fx, fz] of [[X(1) + 8, 24], [X(11) + 8, 24], [X(1) + 8, 184], [X(11) + 8, 184]]) {
            B('flood_base', [fx - 4, 32, fz - 4], [fx + 4, 36, fz + 4], 'cast');
            B('flood_post', [fx - 1, 36, fz - 1], [fx + 1, 52, fz + 1], 'frame');
            B('glow_flood', [fx - 3, 52, fz - 3], [fx + 3, 57, fz + 3], 'glow');
        }

        // Square masonry shaft, hollow, with a doorway, corner pilasters, string courses and paired arched windows.
        const S0 = 32, S1 = 512, x0 = X(2), x1 = X(11), z0 = 32, z1 = 176;
        B('masonry_wall', [x0, S0, z0], [X(5), S1, z0 + t], 'masonry');
        B('masonry_wall', [X(8), S0, z0], [x1, S1, z0 + t], 'masonry');
        B('masonry_wall', [X(5), 96, z0], [X(8), S1, z0 + t], 'masonry');
        B('masonry_wall', [x0, S0, z1 - t], [x1, S1, z1], 'masonry');
        B('masonry_wall', [x0, S0, z0 + t], [x0 + t, S1, z1 - t], 'masonry');
        B('masonry_wall', [x1 - t, S0, z0 + t], [x1, S1, z1 - t], 'masonry');
        for (const [px, pz] of [[x0, z0], [x1, z0], [x0, z1], [x1, z1]]) B('pilaster', [px - 4, S0, pz - 4], [px + 4, S1, pz + 4], 'masonry');
        B('door_frame', [X(5) - 4, S0, z0 - 3], [X(5), 100, z0], 'limestone');
        B('door_frame', [X(8), S0, z0 - 3], [X(8) + 4, 100, z0], 'limestone');
        B('door_frame', [X(5) - 4, 100, z0 - 3], [X(8) + 4, 106, z0], 'limestone');
        B('door_frame', [X(5) - 4, 106, z0 - 2], [X(8) + 4, 109, z0], 'brass');
        for (const y of [128, 288, 448]) ring('cornice', y, y + 6, x0, x1, z0, z1, 3, 'limestone');
        const shaftFaces = [{z: true, p: z0, o: -1, c: cx}, {z: true, p: z1, o: 1, c: cx}, {z: false, p: x0, o: -1, c: cz}, {z: false, p: x1, o: 1, c: cz}];
        const arch = (f, uc, v0, wd, hg) => {
            FB(f, 'arched_window', uc - wd / 2, v0, 0, uc + wd / 2, v0 + hg, 1.5, 'leaded');
            FB(f, 'arched_window', uc - wd / 2 + 3, v0 + hg, 0, uc + wd / 2 - 3, v0 + hg + 5, 1.5, 'leaded');
            FB(f, 'arched_window', uc - wd / 2 + 7, v0 + hg + 5, 0, uc + wd / 2 - 7, v0 + hg + 8, 1.5, 'leaded');
            FB(f, 'arched_window_frame', uc - wd / 2 - 3, v0 - 4, 0, uc + wd / 2 + 3, v0, 3, 'limestone');
            FB(f, 'arched_window_frame', uc - wd / 2 - 3, v0, 0, uc - wd / 2, v0 + hg + 3, 2.5, 'limestone');
            FB(f, 'arched_window_frame', uc + wd / 2, v0, 0, uc + wd / 2 + 3, v0 + hg + 3, 2.5, 'limestone');
            FB(f, 'arched_window_frame', uc - wd / 2 + 2, v0 + hg + 8, 0, uc + wd / 2 - 2, v0 + hg + 11, 2.5, 'limestone');
        };
        for (const f of shaftFaces) for (const v0 of [160, 320]) for (const uc of [-30, 30]) arch(f, uc, v0, 24, 72);

        // Clock stage on a corbel course: four illuminated dials, movement, shafts, pendulum and weights.
        const C0 = 512, C1 = 636, cx0 = X(1), cx1 = X(12), cz0 = 16, cz1 = 192, V = 574;
        ring('cornice', 504, 512, x0, x1, z0, z1, 16, 'limestone');
        B('masonry_clock', [cx0, C0, cz0], [cx1, C1, cz0 + t], 'brass');
        B('masonry_clock', [cx0, C0, cz1 - t], [cx1, C1, cz1], 'brass');
        B('masonry_clock', [cx0, C0, cz0 + t], [cx0 + t, C1, cz1 - t], 'brass');
        B('masonry_clock', [cx1 - t, C0, cz0 + t], [cx1, C1, cz1 - t], 'brass');
        for (const [px, pz] of [[cx0, cz0], [cx1, cz0], [cx0, cz1], [cx1, cz1]]) B('pilaster', [px - 4, C0 - 8, pz - 4], [px + 4, C1, pz + 4], 'masonry');
        B('cornice', [cx0 - 4, C1, cz0 - 4], [cx1 + 4, 644, cz1 + 4], {all: 'limestone', up: 'limestone'});
        const clockFaces = [{z: true, p: cz0, o: -1, c: cx}, {z: true, p: cz1, o: 1, c: cx}, {z: false, p: cx0, o: -1, c: cz}, {z: false, p: cx1, o: 1, c: cz}];
        for (const f of clockFaces) {
            drum('clock_bezel', P(f, 0, V, 0), P(f, 0, V, 2.5), 54, 'brass');
            drum('clock_face', P(f, 0, V, 2.5), P(f, 0, V, 3.2), 49, 'dial');
            for (let k = 0; k < 12; k++) {
                const a = k * Math.PI / 6, mu = 42 * Math.sin(a), mv = V + 42 * Math.cos(a), s = k % 3 ? 1.5 : 3;
                FB(f, 'glow_marker', mu - s, mv - s, 3.2, mu + s, mv + s, 3.8, 'glow');
            }
            FB(f, 'clock_hand', -1.5, V, 3.8, 1.5, V + 38, 4.6, 'cast');
            FB(f, 'clock_hand', 0, V - 2, 4.6, 26, V + 2, 5.4, 'cast');
            drum('clock_hub', P(f, 0, V, 3.8), P(f, 0, V, 6.2), 4, 'brass');
            sweep('clock_shaft', [[cx, V, cz], P(f, 0, V, -t)], 1.2, 'cast', {seg: 6});
        }
        B('clock_movement', [cx - 14, 560, cz - 14], [cx + 14, 590, cz + 14], {all: 'cast', up: 'copper'});
        tube('pendulum', cx, cz, 1.2, 142, 560, 'copper', {seg: 6});
        tube('pendulum_bob', cx, cz, 9, 132, 142, 'copper', {seg: 16, cap: 'copper'});
        for (const dx of [-24, 24]) {
            tube('clock_chain', cx + dx, cz, 0.6, 330, 575, 'pipe', {seg: 4});
            tube('clock_weight', cx + dx, cz, 5, 300, 330, 'cast', {seg: 10, cap: 'cast'});
        }

        // Glazed bell lantern, copper pyramid roof, brass finial and aviation beacon.
        const L0 = 644, L1 = 700, lx0 = X(3), lx1 = X(10), lz0 = 48, lz1 = 160;
        for (const [px, pz] of [[lx0, lz0], [lx1 - 16, lz0], [lx0, lz1 - 16], [lx1 - 16, lz1 - 16]]) B('pier', [px, L0, pz], [px + 16, L1, pz + 16], 'masonry');
        B('glass_lantern', [lx0 + 16, L0, lz0 + 6], [lx1 - 16, L1, lz0 + 9], 'leaded');
        B('glass_lantern', [lx0 + 16, L0, lz1 - 9], [lx1 - 16, L1, lz1 - 6], 'leaded');
        B('glass_lantern', [lx0 + 6, L0, lz0 + 16], [lx0 + 9, L1, lz1 - 16], 'leaded');
        B('glass_lantern', [lx1 - 9, L0, lz0 + 16], [lx1 - 6, L1, lz1 - 16], 'leaded');
        sweep('bell', [[cx, 694, cz], [cx, 660, cz]], d => 5 + 16 * (d / 34) ** 2, 'copper', {seg: 16, noTile: true, cap: 'copper'});
        B('bell_yoke', [cx - 20, 694, cz - 2], [cx + 20, 698, cz + 2], 'cast');
        B('cornice', [lx0 - 6, L1, lz0 - 6], [lx1 + 6, 708, lz1 + 6], {all: 'limestone', up: 'limestone'});
        const roof = shape('copper_roof', false);
        const roofRing = (h, y) => [[cx - h, y, cz - h], [cx + h, y, cz - h], [cx + h, y, cz + h], [cx - h, y, cz + h]];
        const eave = roofRing(56, 708), peak = roofRing(3, 762);
        for (let k = 0; k < 4; k++) {
            roof.face([eave[(k + 1) % 4], eave[k], peak[k], peak[(k + 1) % 4]], 'verdigris', [[0, 64], [64, 64], [36, 0], [28, 0]]);
        }
        roof.face([peak[0], peak[3], peak[2], peak[1]], 'verdigris', [[28, 0], [36, 0], [36, 8], [28, 8]]);
        tube('finial', cx, cz, 2.5, 762, 772, 'brass', {seg: 8});
        tube('finial', cx, cz, 4.5, 766, 768, 'brass', {seg: 8, cap: 'brass'});
        box(shape('glow_beacon', false), [cx - 2, 772, cz - 2], [cx + 2, 777, cz + 2], 'glow');
        box(shape('beacon_cap', false), [cx - 2.5, 777, cz - 2.5], [cx + 2.5, 778, cz + 2.5], 'cast');
    };

    BUILD.injection_island = function () {
        const w = 9, X = i => cellX(w, i), x = i => X(i) + 8, z = d => d * 16 + 8;
        const fr = shape('frame', false);
        box(shape('base', false), [X(0), 0, 16], [X(9), 16, 144], {up: 'deck', all: 'skid'}, ['down']);
        for (const i of [0, 3, 7, 8]) box(shape('base', false), [X(i), 0, 0], [X(i + 1), 16, 16], {up: 'deck', all: 'skid'}, ['down', 'south']);
        ports(w, 'north', 0, {0: ' HI @OM  '}, 0, true);
        box(shape('bed', false), [X(2) + 2, 16, 18], [X(7) - 2, 30, 140], {all: 'cast', up: 'deck'}, ['down']);
        box(shape('carriage', false), [-14, 30, 20], [30, 40, 76], 'blue', ['down']);
        for (const zz of [26, 70]) box(fr, [2, 40, zz], [14, 43, zz + 4], 'frame');
        drum('drive', [8, 48, 18], [8, 48, 26], 9, 'blue');
        sweep('barrel', [[8, 48, 26], [8, 48, 84]], 5, 'pipe', {seg: 12});
        for (const zz of [32, 44, 56, 68]) drum('barrel_heater', [8, 48, zz], [8, 48, zz + 7], 6.6, 'copper');
        drum('barrel_nozzle', [8, 48, 84], [8, 48, 90], 3, 'cast');
        tube('hopper_throat', 8, 36, 3, 53, 57, 'cast', {seg: 10});
        vessel('hopper_dryer', 8, 36, 10, 57, 90, 'blue', 6);
        for (const [zz, z1] of [[90, 98], [128, 136]]) box(shape('platen', false), [-22, 30, zz], [38, 92, z1], 'cast');
        box(shape('platen', false), [-20, 32, 110], [36, 88, 116], 'cast');
        box(shape('mold', false), [-8, 44, 98], [24, 78, 104], 'copper');
        box(shape('mold', false), [-8, 44, 104], [24, 78, 110], 'orange');
        for (const xs of [-14, 30]) for (const ys of [40, 82]) drum('tie_bar', [xs, ys, 86], [xs, ys, 140], 2.6, 'roll');
        drum('clamp_ram', [8, 61, 136], [8, 61, 142], 8, 'blue');
        for (const i of [1, 7]) for (const d of [1, 7]) hbeam(fr, [x(i), 16, z(d)], [x(i), 104, z(d)], 8);
        for (const i of [1, 7]) hbeam(fr, [x(i), 100, z(1) + 4], [x(i), 100, z(7) - 4], 8);
        for (const d of [1, 6]) hbeam(fr, [x(1) + 4, 100, z(d)], [x(7) - 4, 100, z(d)], 8);
        box(shape('robot', false), [-2, 96, 98], [18, 104, 110], 'blue');
        box(shape('robot', false), [3, 70, 100], [13, 96, 108], 'cabinet');
        box(shape('robot', false), [-2, 62, 100], [18, 70, 108], 'orange');
        box(shape('belt', false), [50, 16, 34], [62, 26, 112], {up: 'rubber', all: 'frame'}, ['down']);
        for (const zz of [36, 110]) drum('belt_roller', [50, 24, zz], [62, 24, zz], 2.5, 'roll');
        box(shape('cabinet', false), [-46, 16, 34], [-34, 60, 62], {all: 'cabinet', up: 'cabinet_top', east: 'panel'}, ['down'], {east: true});
        tube('glow_beacon', x(7), z(7), 2.2, 104, 109, 'glow', {seg: 8});
    };

    TEXTURES.film = [64, 96, t => {
        t.each((x, y) => {
            const sheen = Math.pow(Math.max(0, Math.cos(x / 64 * Math.PI * 2)), 10);
            t.px(x, y, [158 + 64 * sheen, 209 + 32 * sheen, 219 + 29 * sheen], 56 + 87 * sheen);
        });
        for (let y = 0; y < 96; y += 12) for (let x = 0; x < 64; x++) {
            if ((x + y) % 11 < 6) t.px(x, y, [202, 235, 239], 112);
        }
    }];

    for (const height of [17, 33, 49, 65]) BUILD['silo_tower_' + height] = () => {
        const plan = JSON.parse(A.fs.readFileSync(A.ROOT + 'src/main/resources/iuce/plants/silo_tower.json', 'utf8'));
        const first = plan.layouts[String(height)][0][0];
        const w = first.length, D = w * 16, X = i => cellX(w, i);
        const portRow = [...first].map(ch => 'SIOELRMJHQ@'.includes(ch) ? ch : '.').join('');
        const cx = 8, cz = D / 2, r = (w - 3) * 8, H = height * 16;
        const fr = shape('frame', false);
        for (let i = 0; i < w; i++) if (portRow[i] === '.') skid(w, i, i + 1, 0, 1);
        skid(w, 0, w, 1, w);
        ports(w, 'north', 0, {0: portRow});
        const ringWalk = (y, R) => {
            band('grating_walk', cx, cz, r + 0.4, R, y, y + 2, 'grating', 32);
            band('handrail', cx, cz, R - 1.5, R - 0.5, y + 12, y + 13, 'frame', 24);
            band('handrail', cx, cz, R - 1.5, R - 0.5, y + 7, y + 8, 'frame', 24);
            for (let n = 0; n < 12; n++) {
                const a = n * Math.PI / 6, ex = cx + (R - 1) * Math.cos(a), ez = cz + (R - 1) * Math.sin(a);
                sweep('handrail_post', [[ex, y + 2, ez], [ex, y + 12, ez]], 0.55, 'frame', {seg: 4, cap: false});
            }
        };

        // Steel silo: discharge cone on a ring of H-beam legs, banded shell, conical roof.
        const coneY0 = 34, coneY1 = 34 + Math.round(r * 0.85), roofY = (height - 3) * 16, apex = roofY + Math.round(r * 0.25);
        sweep('silo_cone', [[cx, coneY0, cz], [cx, coneY1, cz]], d => 7 + (r - 7) * d / (coneY1 - coneY0), 'vessel',
            {seg: 32, noTile: true, cap: 'vessel', capEnds: ['start']});
        tube('silo_shell', cx, cz, r, coneY1, roofY, 'vessel', {seg: 32, noTile: true, cap: false});
        sweep('silo_roof', [[cx, roofY, cz], [cx, apex, cz]], d => r - (r - 10) * d / (apex - roofY), 'roof',
            {seg: 32, noTile: true, cap: 'roof', capEnds: ['end']});
        band('silo_ring', cx, cz, r - 0.5, r + 2, coneY1 - 3, coneY1 + 3, 'cast', 32);
        band('silo_ring', cx, cz, r - 0.5, r + 2, roofY - 3, roofY + 1, 'cast', 32);
        for (let y = coneY1 + 48; y < roofY - 24; y += 48) band('silo_band', cx, cz, r - 0.5, r + 1.2, y, y + 2.5, 'frame', 32);
        band('silo_stripe', cx, cz, r - 0.4, r + 0.6, roofY - 14, roofY - 8, 'orange', 32);
        const legs = w >= 13 ? 12 : 8, legAt = n => {
            const a = (n + 0.5) * 2 * Math.PI / legs;
            return [cx + (r - 4) * Math.cos(a), cz + (r - 4) * Math.sin(a)];
        };
        for (let n = 0; n < legs; n++) {
            const [lx, lz] = legAt(n), [nx, nz] = legAt(n + 1);
            hbeam(fr, [lx, 16, lz], [lx, coneY1, lz], 5);
            box(fr, [lx - 5, 16, lz - 5], [lx + 5, 18, lz + 5], 'cast', ['down']);
            strut('leg_brace', [lx, 22, lz], [nx, coneY1 - 6, nz], 1.2);
        }
        box(shape('rotary_valve', false), [cx - 7, 18, cz - 7], [cx + 7, 30, cz + 7], {all: 'cast', up: 'cabinet'});
        tube('rotary_valve', cx, cz, 3, 30, 34, 'pipe', {seg: 8, cap: false});
        drum('rotary_valve', [cx + 7, 24, cz], [cx + 14, 24, cz], 4.5, 'blue');

        // Bucket elevator up the front: boot, twin-leg casing, head pulley and drive, chute to the roof.
        const ex = cx - 24, eTop = Math.min(H - 10, apex + 18);
        box(shape('elevator_boot', false), [ex - 12, 16, 1], [ex + 12, 36, 17], {all: 'orange', up: 'cabinet'}, ['down']);
        for (const [a, b] of [[ex - 10, ex - 1], [ex + 1, ex + 10]]) box(shape('elevator_casing', false), [a, 36, 3], [b, eTop - 14, 13], 'orange');
        for (let y = 60; y < eTop - 20; y += 48) box(shape('elevator_casing', false), [ex - 11, y, 2], [ex + 11, y + 3, 14], 'cast');
        box(shape('elevator_head', false), [ex - 12, eTop - 14, 0], [ex + 12, eTop, 18], {all: 'orange', up: 'cabinet'});
        drum('elevator_drive', [ex + 12, eTop - 7, 9], [ex + 20, eTop - 7, 9], 5, 'blue');
        for (let y = 80; y < eTop - 30; y += 96) {
            const [lx, lz] = [ex, 14];
            strut('elevator_tie', [lx, y, lz], [cx - r * 0.6, y, cz - r * 0.8], 1.2);
        }
        sweep('chute', [[ex, eTop - 9, 18], [cx - 4, apex + 3, cz - 14]], 3, 'pipe', {seg: 10});
        sweep('screw_conveyor', fillet([[cx, 24, cz - 7], [cx, 24, 9], [ex + 12, 24, 9]], 4, 3), 4, 'pipe', {seg: 12});

        // Bag-filter dust collector on the roof with an aviation beacon.
        const colTop = Math.min(H - 8, apex + 30);
        tube('dust_collector', cx, cz, 9, apex - 2, colTop, 'cabinet', {seg: 16, cap: 'pipe', capEnds: ['end']});
        band('dust_collector', cx, cz, 8.9, 10, colTop - 6, colTop - 4, 'frame', 16);
        drum('dust_collector', [cx + 9, colTop - 8, cz], [cx + 16, colTop - 8, cz], 3.5, 'blue');
        box(shape('glow_beacon', false), [cx - 2, colTop, cz - 2], [cx + 2, colTop + 5, cz + 2], 'glow');
        box(shape('beacon_cap', false), [cx - 2.5, colTop + 5, cz - 2.5], [cx + 2.5, colTop + 6, cz + 2.5], 'cast');

        // Ring walkways every 16 blocks and at the eaves, caged ladder on the east side.
        for (let L = 10; L * 16 < roofY - 40; L += 16) ringWalk(L * 16, r + 14);
        ringWalk(roofY, r + 14);
        const lx = cx + r + 3, ld = shape('ladder', false);
        for (const zz of [cz - 5, cz + 4]) box(ld, [lx, 18, zz], [lx + 1, roofY + 12, zz + 1], 'frame');
        for (let y = 21; y < roofY + 10; y += 6) box(ld, [lx, y, cz - 4], [lx + 0.9, y + 1, cz + 4], 'pipe', ['north', 'south']);
        for (let y = 48; y < roofY; y += 16) sweep('cage', fillet([[lx, y, cz - 6], [lx + 8, y, cz - 6], [lx + 8, y, cz + 6], [lx, y, cz + 6]], 3, 3), 0.5, 'frame', {seg: 4});
        box(shape('cabinet', false), [X(w - 3), 16, 2], [X(w - 3) + 14, 46, 14], {all: 'cabinet', north: 'panel'}, ['down']);
    };

    for (const height of [17, 25, 33, 49]) BUILD['blown_film_tower_' + height] = () => {
        const w = height === 17 ? 7 : 9, X = i => cellX(w, i), e = (w - 7) * 8, D = w * 16;
        const plan = JSON.parse(A.fs.readFileSync(A.ROOT + 'src/main/resources/iuce/plants/blown_film_tower.json', 'utf8'));
        const portRow = [...plan.layouts[String(height)][0][0]].map(ch => 'SIOELRMJHQ@'.includes(ch) ? ch : '.').join('');
        const z = height === 17 ? 56 : 72, top = (height - 2) * 16 + 5;
        const lower = 47, length = top - lower, H = height * 16, yT = (height - 1) * 16;
        const col = shape('column', false);
        // Base deck, front ports, single-screw extruder with hopper dryer feeding the annular die and air ring.
        for (let i = 0; i < w; i++) if (portRow[i] === '.') skid(w, i, i + 1, 0, 1);
        skid(w, 0, w, 1, w);
        ports(w, 'north', 0, { 0: portRow });
        box(shape('drive_motor', false), [-46, 16, z - 9], [-32, 40, z + 9], { all: 'blue', up: 'cabinet' }, ['down']);
        for (let y = 19; y < 38; y += 3) box(shape('drive_motor', false), [-47, y, z - 9.5], [-31, y + 1, z + 9.5], 'blue');
        box(shape('drive_gearbox', false), [-32, 18, z - 7], [-28, 38, z + 7], 'cast', ['down']);
        sweep('barrel', [[-28, 30, z], [-10, 30, z]], 4, 'pipe', { seg: 12 });
        for (const x of [-26, -20, -14]) sweep('barrel_heater', [[x, 30, z], [x + 4, 30, z]], 5.4, 'ceramic', { seg: 12, noTile: true });
        box(shape('barrel_stand', false), [-24, 16, z - 4], [-18, 26, z + 4], 'cast', ['down']);
        hopper('hopper_cone', -22, z, [5, 5], [2.5, 2.5], 35, 44, 'vessel');
        tube('hopper_dryer', -22, z, 6, 44, 70, 'vessel', { seg: 16, cap: 'pipe' });
        band('hopper_dryer', -22, z, 5.9, 7, 52, 53.5, 'pipe', 16);
        band('hopper_dryer', -22, z, 5.9, 7, 62, 63.5, 'pipe', 16);
        box(shape('die', false), [-10, 16, z - 16], [26, 38, z + 16], 'cast', ['down']);
        tube('die', 8, z, 11, 38, lower - 4, 'cast', { seg: 20 });
        band('air_ring', 8, z, 7.2, 15, lower - 4, lower, 'pipe', 20);
        sweep('air_ring_duct', fillet([[40, 20, z], [40, 41, z], [22, 41, z]], 3, 4), 2, 'insul', { seg: 8 });
        box(shape('air_ring_blower', false), [34, 16, z - 8], [48, 28, z + 8], { all: 'blue', up: 'cabinet' }, ['down']);
        box(shape('cabinet', false), [50 + e, 16, D - 30], [62 + e, 46, D - 18], { all: 'cabinet', west: 'panel' }, ['down']);
        // Four corner columns carry the platforms, the collapsing frame and the nip-roll stand.
        for (const [i, d] of [[1, 1], [w - 2, 1], [1, w - 2], [w - 2, w - 2]]) {
            const x0 = X(i), z0 = d * 16;
            box(col, [x0 + 2, 16, z0 + 2], [x0 + 14, 18, z0 + 14], 'cast', ['down']);
            box(col, [x0 + 4, 18, z0 + 4], [x0 + 12, H - 2, z0 + 12], 'frame');
        }
        // Platforms every six blocks with a hole around the bubble, perimeter handrail.
        const levels = [];
        for (let L = 6; L < height - 2; L += 6) levels.push(L);
        for (const L of levels) {
            const y = L * 16, g = shape('grating', false);
            const h0 = Math.max(16, z - 30), h1 = Math.min(D - 16, z + 30);
            if (h0 > 16) box(g, [-32 - e, y, 16], [48 + e, y + 2, h0], 'grating');
            if (h1 < D - 16) box(g, [-32 - e, y, h1], [48 + e, y + 2, D - 16], 'grating');
            box(g, [-32 - e, y, h0], [-22, y + 2, h1], 'grating');
            box(g, [38, y, h0], [48 + e, y + 2, h1], 'grating');
            sweep('handrail', [[-31 - e, y + 10, 17], [47 + e, y + 10, 17], [47 + e, y + 10, D - 17], [-31 - e, y + 10, D - 17], [-31 - e, y + 10, 17]], 0.8, 'pipe', { seg: 6 });
            for (const [px, pz] of [[-31 - e, z], [47 + e, z], [8, 17], [8, D - 17]]) tube('handrail', px, pz, 0.6, y + 2, y + 10, 'pipe', { seg: 6 });
        }
        // Bubble cage: hoops and guide rods from the frost line up to the collapsing frame.
        const c0 = lower + 0.3 * length, c1 = lower + 0.72 * length;
        for (let y = c0; y <= c1; y += 24) band('bubble_cage', 8, z, 26.5, 28.5, y, y + 1.5, 'pipe', 20);
        for (let k = 0; k < 8; k++) {
            const a = k * Math.PI / 4;
            tube('bubble_cage', 8 + 27.5 * Math.cos(a), z + 27.5 * Math.sin(a), 0.7, c0, c1, 'roll', { seg: 6 });
        }
        // Collapsing frame: two curved slat boards closing the bubble down to the nip.
        for (const s of [-1, 1]) {
            for (const x of [-12, -4, 4, 12, 20, 28])
                sweep('collapsing_frame', fillet([[x, c1, z + s * 28], [x, (c1 + top) / 2, z + s * 23], [x, top - 2, z + s * 8]], 6, 4), 0.9, 'roll', { seg: 6 });
            for (const x of [-20, 36])
                sweep('collapsing_frame', fillet([[x, c1, z + s * 28], [x, (c1 + top) / 2, z + s * 23], [x, top - 2, z + s * 8]], 6, 4), 1.4, 'frame', { seg: 6 });
        }
        // Nip-roll stand, top deck, beacon and service ladder.
        for (const x of [-26, 36]) box(shape('nip_frame', false), [x, top - 8, z - 12], [x + 6, yT, z + 12], 'cast');
        box(shape('grating', false), [-32 - e, yT, 16], [48 + e, yT + 3, D - 16], 'grating');
        sweep('handrail', [[-31 - e, yT + 12, 17], [47 + e, yT + 12, 17], [47 + e, yT + 12, D - 17], [-31 - e, yT + 12, D - 17], [-31 - e, yT + 12, 17]], 0.8, 'pipe', { seg: 6 });
        box(shape('nip_drive', false), [40, yT + 3, z - 6], [46, yT + 11, z + 6], 'blue');
        tube('glow_beacon', X(w - 2) + 8, D - 24, 2, yT + 3, yT + 9, 'glow', { seg: 8 });
        for (const x of [X(w - 3) + 3, X(w - 3) + 13]) tube('ladder', x, D - 6, 0.8, 16, H - 2, 'frame', { seg: 6 });
        for (let y = 20; y < H - 4; y += 6) box(shape('ladder', false), [X(w - 3) + 3, y, D - 6.6], [X(w - 3) + 13, y + 0.8, D - 5.4], 'pipe');
        within('film_bubble', [8, lower, z], () => {
            const profile = [0, 0.03, 0.08, 0.22, 0.36, 0.72, 0.91, 0.97, 1];
            sweep('film_bubble', profile.map(f => [8, lower + f * length, z]), d => {
                const f = d / length;
                if (f < 0.36) return 7 + 18 * Math.sin(f / 0.36 * Math.PI / 2);
                if (f > 0.72) return 7 + 18 * Math.sin((1 - f) / 0.28 * Math.PI / 2);
                return 25;
            }, 'film', {seg: 20, cap: false, noTile: true});
        });
        for (const [name, offset] of [['winder_front', -5], ['winder_rear', 5]]) {
            const axle = [8, top + 7, z + offset];
            within(name, axle, () => {
                sweep('roller', [[-18, axle[1], axle[2]], [34, axle[1], axle[2]]], 4,
                    'pipe', {seg: 12, noTile: true});
                box(shape('key', false), [-14, axle[1] + 3.2, axle[2] - 1.3],
                    [30, axle[1] + 4.6, axle[2] + 1.3], 'copper');
            });
        }
    };

    function build(name) {
        const fs = A.fs;
        const texDir = MODELS + name + '_textures/';
        if (!fs.existsSync(texDir)) fs.mkdirSync(texDir);
        for (const f of fs.readdirSync(texDir)) fs.unlinkSync(texDir + f);
        scene.length = 0;
        BUILD[name]();
        const used = new Set();
        for (const s of scene) for (const f of s.faces) used.add(f.tex);
        newProject(Formats.free);
        Project.name = name;
        const tex = {};
        for (const key of Object.keys(TEXTURES)) {
            if (!used.has(key)) continue;
            const [w, h, draw] = TEXTURES[key];
            const t = new Tex(w, h);
            if (['rolling_mill', 'twin_screw_extruder', 'coke_oven_battery'].includes(name) && bayMaterials[key]) {
                const tile = new Tex(16, 16);
                bayMaterials[key](tile);
                t.each((x, y) => t.px(x, y, tile.get(x, y)));
            } else draw(t);
            const url = t.dataURL();
            fs.writeFileSync(texDir + key + '.png', Buffer.from(url.split(',')[1], 'base64'));
            tex[key] = new Texture({ name: key + '.png' }).fromDataURL(url).add(false);
            tex[key].uv_width = w; tex[key].uv_height = h;
        }
        let faces = 0;
        const groups = {};
        const groupFor = path => {
            if (!path.length) return null;
            const key = path.map(g => g.name).join('/');
            if (!groups[key]) {
                const parent = groupFor(path.slice(0, -1)), last = path[path.length - 1];
                const g = new Group({ name: last.name, origin: last.origin }).init();
                if (parent) g.addTo(parent);
                groups[key] = g;
            }
            return groups[key];
        };
        for (const s of scene) {
            if (!s.faces.length) continue;
            const mesh = new Mesh({ name: s.name, vertices: {}, origin: [0, 0, 0] });
            const ids = {};
            for (const key in s.verts) { const v = s.verts[key]; ids[v.id] = mesh.addVertices(v.p)[0]; }
            for (const f of s.faces) {
                const keys = f.ids.map(id => ids[id]);
                const uv = {}; keys.forEach((k, i) => uv[k] = f.uvs[i]);
                mesh.addFaces(new MeshFace(mesh, { vertices: keys, uv, texture: tex[f.tex].uuid }));
                faces++;
            }
            mesh.shading = s.smooth ? 'smooth' : 'flat';
            mesh.init();
            const g = groupFor(s.path);
            if (g) mesh.addTo(g);
        }
        Canvas.updateAll();
        const model = JSON.parse(Codecs.project.compile());
        for (const t of model.textures) { const k = t.name.replace(/\.png$/, ''); if (TEXTURES[k]) { t.uv_width = TEXTURES[k][0]; t.uv_height = TEXTURES[k][1]; } }
        fs.writeFileSync(MODELS + name + '.bbmodel', JSON.stringify(model));
        return scene.length + ' shapes, ' + faces + ' faces, ' + Object.keys(tex).length + ' textures';
    }

    // the drawing helpers, for builds kept in other files (stage4_plants.js)
    const helpers = { C, steel, weldH, weldV, rivet, grime, fbm, shape, within, plane, box, fillet, sweep, tube, annulus, band,
        hbeam, strut, rail, ladder, cellX, ports, skid, hopper, vessel, drum, para, scene };
    window.IUCEPlants = { TEXTURES, BUILD, build, Tex, helpers };
    return 'plants loaded';
})();
