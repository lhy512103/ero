// EV transformer textures, painted inside Blockbench.
// Load core.js first, then this file; run IUCETransformers.all() to write every face.
// The front shows two copper coils on a laminated core; the active strip arcs between the
// bushings and pulses the tier band. EV uses the GregTech purple.
(function () {
    const A = window.IUCEArt;
    const { mix, light, dark, STEEL, FRAME, GLASS, COPPER } = A;
    let EV = [150, 72, 196];
    let ARC = [[250, 246, 255], [196, 170, 255], [120, 96, 230]];
    const PORCELAIN = [[120, 112, 104], [178, 170, 160], [222, 216, 206], [246, 242, 234]];
    const DIR = 'block/machine/transformer/';

    function evBand(g, y, x0, x1, pulse) {
        for (let x = x0; x <= x1; x++) {
            const on = (x >> 1) % 2 === 0;
            g.px(x, y, on ? (pulse ? light(EV, 0.35) : EV) : FRAME[0]);
        }
    }

    function core(g) {
        A.recess(g, 2, 3, 13, 12, [26, 28, 34]);
        for (let y = 4; y <= 11; y++) for (let x = 3; x <= 12; x++) {
            const lam = (y % 2 === 0) ? 0.55 : 0.4;
            g.px(x, y, mix(FRAME[1], FRAME[3], lam));
        }
    }

    function coil(g, x0, x1, y0, y1, glow) {
        for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
            const t = (x - x0) / Math.max(1, x1 - x0);
            const s = 0.25 + 0.6 * Math.sin(Math.PI * t);
            const wind = (y - y0) % 2 === 0 ? 0.15 : -0.1;
            let c = mix(COPPER[0], COPPER[3], s + wind);
            if (glow) c = mix(c, [255, 170, 110], glow);
            g.px(x, y, c);
        }
        g.rect(x0, y0 - 1, x1, y0 - 1, FRAME[0]);
        g.rect(x0, y1 + 1, x1, y1 + 1, FRAME[0]);
    }

    function bushing(g, x, y) {
        g.px(x, y, PORCELAIN[3]);
        g.px(x + 1, y, PORCELAIN[1]);
        g.px(x, y + 1, PORCELAIN[2]);
        g.px(x + 1, y + 1, PORCELAIN[0]);
    }

    function front(g, f, on) {
        A.casing(g, 701);
        core(g);
        const glow = on ? 0.12 + 0.1 * Math.sin(f * Math.PI / 4) : 0;
        coil(g, 3, 6, 5, 10, glow);
        coil(g, 9, 12, 5, 10, glow);
        g.rect(7, 4, 8, 11, mix(FRAME[2], FRAME[4], 0.4));
        bushing(g, 4, 1);
        bushing(g, 10, 1);
        if (on) {
            const shapes = [
                [1, 2, 1, 2], [2, 1, 2, 1], [1, 1, 2, 2], [2, 2, 1, 1],
                [1, 2, 2, 1], [2, 1, 1, 2], [1, 2, 1, 1], [2, 1, 2, 2]];
            const ys = shapes[f];
            for (let i = 0; i < 4; i++) {
                const x = 6 + i;
                g.px(x, ys[i], ARC[0]);
                g.tint(x, ys[i] === 1 ? 2 : 1, ARC[2], 0.55);
            }
            g.px(5, 1, ARC[1]);
            g.px(10, 1, ARC[1]);
            g.tint(4, 2, ARC[2], 0.35);
            g.tint(11, 2, ARC[2], 0.35);
            if (f % 4 < 2) { g.px(7, 6 + (f % 2) * 2, ARC[1]); g.px(8, 7 + (f % 2) * 2, ARC[0]); }
        }
        evBand(g, 13, 2, 9, on && f % 2 === 0);
        A.lamp(g, 11, 13, on);
    }

    function side(g) {
        A.casing(g, 702);
        A.recess(g, 2, 3, 13, 12, [34, 36, 42]);
        for (let y = 4; y <= 11; y++) {
            const fin = y % 2 === 0;
            for (let x = 3; x <= 12; x++) {
                const s = A.vcol(x, 3, 12);
                g.px(x, y, fin ? mix(STEEL[1], STEEL[4], s) : mix(FRAME[0], STEEL[1], s * 0.6));
            }
        }
        evBand(g, 13, 4, 11, false);
    }

    function top(g) {
        A.casing(g, 703);
        A.recess(g, 2, 4, 13, 11, [30, 32, 38]);
        for (let y = 5; y <= 10; y++) for (let x = 3; x <= 12; x++) {
            const s = A.vcol(x, 3, 12);
            g.px(x, y, x % 2 === 1 ? mix(STEEL[1], STEEL[4], s) : mix(FRAME[0], STEEL[1], s * 0.5));
        }
        for (const bx of [4, 10]) {
            g.rect(bx, 5, bx + 1, 10, PORCELAIN[1]);
            for (let y = 5; y <= 10; y++) {
                g.px(bx, y, PORCELAIN[y % 2 === 0 ? 3 : 2]);
                g.px(bx + 1, y, PORCELAIN[y % 2 === 0 ? 1 : 0]);
            }
            g.px(bx, 7, COPPER[3]); g.px(bx + 1, 7, COPPER[1]);
            g.px(bx, 8, COPPER[2]); g.px(bx + 1, 8, COPPER[0]);
        }
        g.rect(6, 7, 9, 8, COPPER[1]);
        g.rect(6, 7, 9, 7, COPPER[2]);
        for (let x = 4; x <= 11; x++) g.px(x, 13, (x >> 1) % 2 === 0 ? EV : FRAME[0]);
    }

    // all('iv', colour, arc) repaints the same faces in another tier's colour
    function all(id, colour, arc) {
        id = id || 'ev';
        const keep = [EV, ARC];
        if (colour) EV = colour;
        if (arc) ARC = arc;
        const out = [];
        out.push(A.save(A.paint(g => front(g, 0, false)), DIR + id + '_transformer_front.png'));
        out.push(A.save(A.paint((g, f) => front(g, f, true), 8), DIR + id + '_transformer_front_active.png', 2));
        out.push(A.save(A.paint(side), DIR + id + '_transformer_side.png'));
        out.push(A.save(A.paint(top), DIR + id + '_transformer_top.png'));
        return out.join('\n');
    }

    window.IUCETransformers = { all, EV };
    return 'transformers loaded';
})();
