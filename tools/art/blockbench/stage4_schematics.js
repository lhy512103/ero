// Stage 4 process-page schematics: the 84 small machines of docs/STAGE4_ART_PLAN.md section 2. Adds the new
// interiors to IUCEProcessSchematics.INNER and the machines to its MACHINES table, then paints them with the same
// shell, cap fittings and progress sheet as the stage 3 pictures.
// Load core.js, gui.js and process_schematics.js first; run IUCEStage4Schematics.all().
(function () {
    const A = window.IUCEArt, S = window.IUCEProcessSchematics;
    const {mix, light, dark} = A;
    const P = S.parts;
    const {plate, pipeH, pipeV, tray, tubeV, box, disc, ring, wheel, line, chamber, IRON, RIM, SHELL, SHADE, MARK,
        GLASS, DEEP, WALL, FEED, PRODUCT, HEAT, WATER, GAS, STEAM, WARM, COLD, COPPER, COOL, PELLET, WHITE, BRICK} = P;
    const INNER = S.INNER;
    const sump = c => dark(c, 0.5);
    const speck = (x, y) => (Math.imul(x * 7 + 3, 73856093) ^ Math.imul(y * 13 + 5, 19349663)) >>> 8 & 255;
    const ARC = [190, 220, 255], LASER = [255, 70, 60], PLATINUM = [214, 214, 206], CHROME = [226, 232, 238];
    const FLAME = [[252, 226, 140], [242, 160, 70], [214, 96, 44]];

    // Ammonia burner: a stack of platinum gauzes the gas glows through.
    INNER.gauze = {
        bg(g, w, h, c) {
            chamber(g, w, h);
            const cx = w >> 1;
            for (let y = 1; y <= h - 2; y++) {
                const k = y < 8 ? 6 + y * 2 : 20;
                g.rect(cx - k, y, cx + k, y, DEEP); g.px(cx - k - 1, y, RIM); g.px(cx + k + 1, y, SHADE);
            }
            for (const y of [11, 13, 15]) for (let x = cx - 19; x <= cx + 19; x++) g.px(x, y, (x + y) % 2 ? PLATINUM : SHADE);
            g.rect(cx - 19, h - 5, cx + 19, h - 3, sump(c));
            tubeV(g, cx - 1, 0, 2);
            tray(g, cx + 22, w - 2, h - 6);
        },
        fill(g, w, h, c) {
            const cx = w >> 1;
            for (const y of [11, 13, 15]) for (let x = cx - 19; x <= cx + 19; x += 2) g.px(x + (y % 4 === 1 ? 1 : 0), y, [255, 184, 96]);
        },
        move(g, w, h, c, f) {
            const cx = w >> 1;
            for (let i = 0; i < 10; i++) g.px(cx - 16 + ((i * 7 + f * 3) % 33), 3 + ((i * 3 + f) % 7), i % 2 ? GAS : WHITE);
            for (let i = 0; i < 8; i++) g.px(cx - 17 + ((i * 9 + f * 4) % 35), 17 + ((i * 5 + f * 2) % 6), light(c, 0.3));
        },
    };

    // Catalytic cracker: the riser carries hot catalyst up into the disengager; the regenerator burns the coke off.
    INNER.riser = {
        bg(g, w, h, c) {
            chamber(g, w, h);
            const rx = Math.round(w * 0.3), gx = Math.round(w * 0.72);
            box(g, rx - 9, 1, rx + 9, 9, DEEP);
            box(g, rx - 2, 9, rx + 2, h - 2, DEEP);
            box(g, gx - 12, 6, gx + 12, h - 2, DEEP);
            g.rect(gx - 11, h - 9, gx + 11, h - 3, [86, 70, 56]);
            line(g, [[rx + 3, h - 5], [gx - 12, h - 5]], RIM);
            line(g, [[rx + 9, 5], [gx - 6, 5], [gx - 6, 6]], RIM);
            tray(g, 1, rx - 10, 4);
            tray(g, gx + 13, w - 2, 9);
        },
        fill(g, w, h, c) {
            const rx = Math.round(w * 0.3), gx = Math.round(w * 0.72);
            g.rect(rx - 1, 10, rx + 1, h - 3, mix(c, PELLET, 0.4));
            for (let x = gx - 10; x <= gx + 10; x += 2) g.px(x, h - 10, FLAME[1]);
        },
        move(g, w, h, c, f) {
            const rx = Math.round(w * 0.3), gx = Math.round(w * 0.72);
            for (let i = 0; i < 6; i++) g.px(rx - 1 + i % 3, h - 3 - ((i * 4 + f * 3) % (h - 13)), PELLET);
            for (let i = 0; i < 7; i++) {
                const x = gx - 10 + ((i * 6 + f * 2) % 21), t = (f + i) % 4;
                for (let k = 0; k < 2 + t; k++) g.px(x, h - 10 - k, FLAME[Math.min(2, k)]);
            }
            for (let i = 0; i < 5; i++) g.px(rx - 7 + ((i * 3 + f) % 15), 3 + i % 4, STEAM);
        },
    };

    // Submerged-arc furnace: three electrodes over a glowing bath; the metal is tapped at the bottom.
    INNER.arc = {
        bg(g, w, h, c) {
            chamber(g, w, h);
            const cx = w >> 1;
            g.rect(cx - 22, 10, cx + 22, h - 2, BRICK);
            g.rect(cx - 19, 12, cx + 19, h - 4, DEEP);
            for (const x of [cx - 12, cx - 1, cx + 10]) { box(g, x, 0, x + 3, 15); g.rect(x + 1, 1, x + 1, 14, RIM); }
            g.rect(cx - 18, h - 8, cx + 18, h - 5, [74, 70, 66]);
            tray(g, cx + 23, w - 2, h - 5);
            tray(g, 1, cx - 23, 5);
        },
        fill(g, w, h, c) {
            const cx = w >> 1;
            g.rect(cx - 18, h - 8, cx + 18, h - 5, mix(c, [200, 204, 212], 0.6));
            g.rect(cx - 18, h - 8, cx + 18, h - 8, light(c, 0.4));
        },
        move(g, w, h, c, f) {
            const cx = w >> 1;
            [cx - 11, cx, cx + 11].forEach((x, i) => {
                if ((f + i) % 3 === 0) return;
                line(g, [[x, 16], [x + ((f + i) % 2 ? 1 : -1), 18], [x, 20]], ARC);
                g.px(x, 16, WHITE);
            });
            for (let i = 0; i < 6; i++) g.px(cx - 16 + ((i * 7 + f * 3) % 33), h - 9 - (i % 2), [255, 210, 120]);
        },
    };

    // Horizontal disc finisher: a row of discs on one shaft lifts the melt into thin films under vacuum.
    INNER.disc = {
        bg(g, w, h, c) {
            chamber(g, w, h);
            box(g, 2, 3, w - 3, h - 3, DEEP);
            g.rect(3, h - 9, w - 4, h - 4, sump(c));
            g.rect(3, 13, w - 4, 13, RIM); g.rect(3, 14, w - 4, 14, SHADE);
            for (let x = 8; x < w - 7; x += 7) { g.rect(x, 5, x, h - 6, SHELL); g.rect(x + 1, 5, x + 1, h - 6, SHADE); }
            tubeV(g, w - 10, 0, 2);
        },
        fill(g, w, h, c) {
            for (let x = 8; x < w - 7; x += 7) g.rect(x, 7, x, h - 8, mix(c, WHITE, 0.25));
            g.rect(3, h - 7, w - 4, h - 4, c);
        },
        move(g, w, h, c, f) {
            for (let x = 8; x < w - 7; x += 7) {
                const y = 6 + ((f + x) % 8) * 2;
                if (y < h - 7) g.px(x, y, RIM);
                g.px(x + 3, h - 9 - ((f + x) % 3), light(c, 0.3));
            }
            for (let i = 0; i < 4; i++) g.px(w - 10 + (i % 2), 3 - ((f + i) % 3), STEAM);
        },
    };

    // Cell casting: syrup poured between two glass plates sealed with a gasket, cured in a warm water bath.
    INNER.cast = {
        bg(g, w, h, c) {
            chamber(g, w, h);
            g.rect(2, 6, w - 3, h - 2, dark(WATER, 0.45));
            g.rect(2, 6, w - 3, 6, light(WATER, 0.1));
            for (let x = 8; x < w - 8; x += 10) {
                g.rect(x, 2, x + 5, h - 4, [150, 186, 196]);
                g.rect(x + 1, 3, x + 4, h - 5, GLASS);
                g.rect(x, h - 4, x + 5, h - 4, IRON);
            }
            tubeV(g, 4, 0, 5);
        },
        fill(g, w, h, c) {
            for (let x = 8; x < w - 8; x += 10) g.rect(x + 1, 6, x + 4, h - 5, mix(c, WHITE, 0.5));
        },
        move(g, w, h, c, f) {
            for (let i = 0; i < 8; i++) g.px(3 + ((i * 13 + f * 3) % (w - 6)), h - 3 - ((i + f) % 4), COLD);
            const k = f % 4, x = 9 + 10 * (f >> 1) % Math.max(10, w - 18);
            if (x + 3 < w - 8) g.px(x + 2, 3 + k, light(c, 0.4));
        },
    };

    // Tenter frame: clip chains diverge so the film is pulled out sideways through the oven zones.
    INNER.tenter = {
        rail(w, h, x) { const t = x / (w - 1); return [4 + Math.round(t * -2), h - 5 + Math.round(t * 2)]; },
        bg(g, w, h, c) {
            chamber(g, w, h);
            box(g, 1, 1, w - 2, h - 2, [44, 34, 30]);
            for (let x = 6; x < w - 4; x += 12) g.rect(x, 2, x + 6, 2, [120, 60, 40]);
            for (let x = 1; x < w - 1; x++) {
                const top = 8 - Math.round(x / (w - 1) * 5), bot = h - 9 + Math.round(x / (w - 1) * 5);
                g.px(x, top, SHELL); g.px(x, top - 1, SHADE); g.px(x, bot, SHELL); g.px(x, bot + 1, SHADE);
            }
        },
        fill(g, w, h, c) {
            for (let x = 1; x < w - 1; x++) {
                const top = 9 - Math.round(x / (w - 1) * 5), bot = h - 10 + Math.round(x / (w - 1) * 5);
                for (let y = top; y <= bot; y++) g.px(x, y, (x + y) % 5 ? mix(c, WHITE, 0.55) : mix(c, WHITE, 0.75));
            }
        },
        move(g, w, h, c, f) {
            for (let x = (f * 2) % 6 + 1; x < w - 1; x += 6) {
                const top = 8 - Math.round(x / (w - 1) * 5), bot = h - 9 + Math.round(x / (w - 1) * 5);
                g.px(x, top, RIM); g.px(x, bot, RIM);
            }
            for (let x = 6; x < w - 4; x += 12) g.px(x + f % 7, 2, [250, 150, 70]);
        },
    };

    // Slitter: the mother roll unwinds through a row of knives onto several narrow rolls.
    INNER.slitter = {
        geo(w) { return {mx: 12, kx: Math.round(w * 0.5), rx: w - 12}; },
        bg(g, w, h, c) {
            chamber(g, w, h);
            const {mx, kx, rx} = this.geo(w);
            box(g, mx - 10, h - 4, mx + 10, h - 2);
            wheel(g, mx, 12, 9, 0, 2);
            for (const x of [Math.round(w * 0.28), Math.round(w * 0.72)]) wheel(g, x, 13, 2, 0, 2);
            box(g, kx - 4, 1, kx + 4, 3);
            for (let y = 5; y <= 21; y += 4) { g.rect(kx - 1, y, kx + 1, y + 1, CHROME); g.px(kx, y + 2, SHADE); }
            box(g, kx - 4, 23, kx + 4, h - 2);
            for (let i = 0; i < 3; i++) wheel(g, rx, 5 + i * 8, 4, 0, 2);
            line(g, [[mx + 9, 12], [kx - 2, 13]], SHADE);
            for (let i = 0; i < 3; i++) line(g, [[kx + 2, 13], [rx - 4, 5 + i * 8]], SHADE);
        },
        fill(g, w, h, c) {
            const {mx, kx, rx} = this.geo(w);
            disc(g, mx, 12, 7, mix(c, WHITE, 0.4));
            ring(g, mx, 12, 4, mix(c, WHITE, 0.2));
            line(g, [[mx + 9, 12], [kx - 2, 13]], mix(c, WHITE, 0.5));
            for (let i = 0; i < 3; i++) { disc(g, rx, 5 + i * 8, 3, mix(c, WHITE, 0.5)); line(g, [[kx + 2, 13], [rx - 4, 5 + i * 8]], mix(c, WHITE, 0.5)); }
        },
        move(g, w, h, c, f) {
            const {mx, kx, rx} = this.geo(w), a = f * Math.PI / 4;
            g.px(mx + Math.round(Math.cos(a) * 5), 12 + Math.round(Math.sin(a) * 5), RIM);
            for (let i = 0; i < 3; i++) {
                const y0 = 5 + i * 8;
                g.px(rx + Math.round(Math.cos(-a) * 2), y0 + Math.round(Math.sin(-a) * 2), RIM);
                for (let t = (f % 4) / 16; t < 1; t += 0.25) g.px(kx + 2 + (rx - 6 - kx) * t, 13 + (y0 - 13) * t, light(c, 0.35));
            }
            for (let y = 5; y <= 21; y += 4) if ((y + f) % 8 < 4) g.px(kx, y, WHITE);
        },
    };

    // Melt spinning: the spin pack extrudes filaments that fall through the quench air onto the winder.
    INNER.spinneret = {
        bg(g, w, h, c) {
            chamber(g, w, h);
            const cx = w >> 1;
            box(g, cx - 16, 0, cx + 16, 5, [70, 60, 56]);
            g.rect(cx - 14, 5, cx + 14, 5, IRON);
            box(g, cx + 18, 6, w - 3, h - 9);
            for (let y = 8; y < h - 10; y += 2) g.rect(cx + 20, y, w - 5, y, MARK);
            wheel(g, cx, h - 4, 3, 0, 2);
            tray(g, 1, cx - 17, 3);
        },
        fill(g, w, h, c) {
            const cx = w >> 1;
            for (let x = cx - 13; x <= cx + 13; x += 2) line(g, [[x, 6], [cx + Math.round((x - cx) * 0.2), h - 8]], mix(c, WHITE, 0.6));
        },
        move(g, w, h, c, f) {
            const cx = w >> 1;
            wheel(g, cx, h - 4, 3, f * Math.PI / 4, 2);
            for (let x = cx - 13; x <= cx + 13; x += 4) {
                const y = 7 + ((f * 2 + x) % (h - 16));
                g.px(cx + Math.round((x - cx) * (1 - (y - 6) / (h - 14) * 0.8)), y, WHITE);
            }
            for (let i = 0; i < 4; i++) g.px(cx + 17 - ((f + i * 2) % 6), 9 + i * 3, COLD);
        },
    };

    // Rotomoulding: a mould turning on two axes inside the oven, the powder coating its walls.
    INNER.roto = {
        parts(g, w, h, f, c) {
            const cx = w >> 1, cy = (h >> 1), a = f * Math.PI / 4;
            const rx = Math.round(10 * Math.abs(Math.cos(a))) + 3, ry = 8;
            for (let y = -ry; y <= ry; y++) for (let x = -rx; x <= rx; x++) {
                const d = (x * x) / (rx * rx) + (y * y) / (ry * ry);
                if (d <= 1) g.px(cx + x, cy + y, d > 0.65 ? SHELL : DEEP);
            }
            line(g, [[cx - 16, cy], [cx + 16, cy]], RIM);
            line(g, [[cx, cy - 11], [cx, cy + 11]], SHADE);
        },
        bg(g, w, h, c) {
            chamber(g, w, h);
            box(g, 1, 1, w - 2, h - 2, [48, 36, 32]);
            for (let x = 4; x < w - 3; x += 6) g.rect(x, h - 3, x + 2, h - 3, [120, 60, 40]);
            this.parts(g, w, h, 0, c);
        },
        fill(g, w, h, c) {
            const cx = w >> 1, cy = h >> 1;
            for (let y = -8; y <= 8; y++) for (let x = -13; x <= 13; x++) {
                const d = (x * x) / 169 + (y * y) / 64;
                if (d <= 1 && d > 0.6) g.px(cx + x, cy + y, mix(c, WHITE, 0.3));
            }
        },
        move(g, w, h, c, f) {
            this.parts(g, w, h, f, c);
            for (let x = 4; x < w - 3; x += 6) if ((x + f) % 3) g.px(x + 1, h - 3, [250, 150, 70]);
        },
    };

    // Loom: warp threads open into a shed, the shuttle runs across and the reed beats the weft in.
    INNER.loom = {
        bg(g, w, h, c) {
            chamber(g, w, h);
            box(g, 2, 2, w - 3, 5);
            box(g, 2, h - 6, w - 3, h - 3);
            for (let x = 4; x < w - 4; x += 2) line(g, [[x, 6], [x, h - 7]], SHADE);
            g.rect(2, 14, w - 3, 14, RIM);
        },
        fill(g, w, h, c) {
            for (let y = 15; y < h - 6; y++) for (let x = 3; x < w - 3; x++) g.px(x, y, (x + y) % 2 ? mix(c, WHITE, 0.4) : mix(c, WHITE, 0.2));
        },
        move(g, w, h, c, f) {
            const up = f % 2;
            for (let x = 4; x < w - 4; x += 2) {
                const lift = ((x >> 1) % 2 === up) ? -2 : 2;
                line(g, [[x, 6], [x, 13 + lift]], light(c, 0.2));
            }
            const sx = 3 + Math.round((w - 12) * (f < 4 ? f / 3 : (7 - f) / 3));
            g.rect(sx, 12, sx + 5, 13, [170, 130, 84]);
            g.rect(2, 14, w - 3, 14, f % 4 === 0 ? WHITE : RIM);
        },
    };

    // Flame treater: parts on the chain pass under a ribbon burner that oxidises their surface.
    INNER.flame = {
        bg(g, w, h, c) {
            chamber(g, w, h);
            box(g, 2, 2, w - 3, 6);
            for (let x = 4; x < w - 4; x += 3) g.px(x, 6, IRON);
            g.rect(1, h - 4, w - 2, h - 4, RIM); g.rect(1, h - 3, w - 2, h - 3, SHADE);
            for (let x = 6; x < w - 6; x += 14) box(g, x, h - 12, x + 8, h - 5);
        },
        fill(g, w, h, c) {
            for (let x = 6; x < w - 6; x += 14) g.rect(x + 1, h - 11, x + 7, h - 11, light(c, 0.3));
        },
        move(g, w, h, c, f) {
            for (let x = 4; x < w - 4; x += 3) {
                const t = 2 + ((x + f) % 3);
                for (let k = 0; k < t; k++) g.px(x, 7 + k, k ? [110, 160, 255] : WHITE);
            }
            for (let x = 6 + (f * 2) % 14; x < w - 6; x += 14) g.px(x, h - 5, WHITE);
        },
    };

    // Spray booth: a gun sweeping over the hanging part, overspray drawn down into the water curtain.
    INNER.booth = {
        bg(g, w, h, c) {
            chamber(g, w, h);
            box(g, 1, 1, w - 2, h - 2, [56, 64, 70]);
            g.rect(2, h - 5, w - 3, h - 3, dark(WATER, 0.4));
            g.rect(2, 3, w - 3, 3, RIM);
            box(g, (w >> 1) - 6, 5, (w >> 1) + 6, h - 8);
            for (let x = 4; x < w - 4; x += 4) g.px(x, h - 6, MARK);
        },
        fill(g, w, h, c) {
            g.rect((w >> 1) - 5, 6, (w >> 1) + 5, h - 9, c);
            g.rect((w >> 1) - 5, 6, (w >> 1) - 5, h - 9, light(c, 0.3));
        },
        move(g, w, h, c, f) {
            const gy = 6 + [0, 2, 4, 6, 8, 6, 4, 2][f], gx = 6;
            g.rect(gx - 4, gy, gx, gy + 1, SHELL); g.px(gx + 1, gy, IRON);
            for (let i = 0; i < 9; i++) g.px(gx + 2 + (i % 5) * 3, gy + ((i * 3 + f) % 5) - 2, light(c, 0.4));
            for (let i = 0; i < 8; i++) g.px((w >> 1) + 8 + ((i * 5 + f * 2) % ((w >> 1) - 12)), 7 + ((i * 7 + f * 3) % (h - 14)), mix(c, WHITE, 0.6));
        },
    };

    // Plating tank: parts on a flight bar hang in the bath between anode plates; the rectifier drives the current.
    INNER.plating = {
        bg(g, w, h, c) {
            chamber(g, w, h);
            g.rect(1, 2, w - 2, 3, SHELL); g.rect(1, 4, w - 2, 4, SHADE);
            box(g, 2, 8, w - 3, h - 2, DEEP);
            g.rect(3, 10, w - 4, h - 3, sump(c));
            for (const x of [5, w - 8]) { g.rect(x, 5, x + 2, h - 5, [150, 110, 90]); g.rect(x, 5, x, h - 5, light([150, 110, 90], 0.3)); }
            for (let x = 14; x < w - 14; x += 9) { line(g, [[x + 1, 5], [x + 1, 11]], SHADE); box(g, x, 12, x + 3, h - 6); }
        },
        fill(g, w, h, c) {
            for (let x = 14; x < w - 14; x += 9) g.rect(x + 1, 13, x + 2, h - 7, CHROME);
            g.rect(3, 10, w - 4, 10, light(c, 0.3));
        },
        move(g, w, h, c, f) {
            for (let i = 0; i < 12; i++) g.px(9 + ((i * 7 + f * 2) % (w - 18)), h - 4 - ((i * 3 + f) % (h - 15)), light(c, 0.45));
            if (f % 2) for (const x of [6, w - 7]) g.px(x, 6 + (f % 6) * 2, [255, 230, 140]);
        },
    };

    // Bag maker: the laminated web is folded, sealed by the hot jaw and cut into bags that drop out.
    INNER.sealer = {
        bg(g, w, h, c) {
            chamber(g, w, h);
            const jx = Math.round(w * 0.55);
            box(g, 2, h - 4, 22, h - 2);
            wheel(g, 12, 11, 8, 0, 2);
            for (let i = 0; i < 4; i++) wheel(g, 26 + i * Math.round((jx - 34) / 3), i % 2 ? 6 : 16, 2, 0, 2);
            line(g, [[20, 11], [jx - 6, 11]], SHADE);
            box(g, jx - 5, 1, jx + 5, 6);
            box(g, jx - 5, 14, jx + 5, 18);
            box(g, jx + 9, 9, jx + 12, 13);
            g.rect(jx + 16, h - 4, w - 3, h - 3, SHELL);
            g.rect(jx + 16, h - 4, w - 3, h - 4, RIM);
        },
        fill(g, w, h, c) {
            const jx = Math.round(w * 0.55);
            disc(g, 12, 11, 6, mix(c, WHITE, 0.4)); ring(g, 12, 11, 3, mix(c, WHITE, 0.2));
            for (let x = 21; x < jx - 5; x++) g.rect(x, 10, x, 12, mix(c, WHITE, 0.5));
            for (let x = jx + 18, k = 0; x + 8 < w - 3; x += 11, k++) {
                g.rect(x, h - 11 + (k % 2), x + 8, h - 5, mix(c, WHITE, 0.45));
                g.rect(x, h - 11 + (k % 2), x + 8, h - 11 + (k % 2), SHADE);
            }
        },
        move(g, w, h, c, f) {
            const jx = Math.round(w * 0.55), down = f % 4 < 2;
            box(g, jx - 5, down ? 6 : 1, jx + 5, down ? 9 : 6);
            if (down) g.rect(jx - 4, 9, jx + 4, 9, [255, 120, 60]);
            g.px(12 + Math.round(Math.cos(f * Math.PI / 4) * 4), 11 + Math.round(Math.sin(f * Math.PI / 4) * 4), RIM);
            const bx = jx + 6 + (f % 4) * 3;
            g.rect(bx, 10, bx + 7, 13, mix(c, WHITE, 0.45));
            for (let x = 22 + (f % 4); x < jx - 6; x += 4) g.px(x, 11, light(c, 0.3));
        },
    };

    // Laser marker: the galvo head on its gantry steers a beam across parts going by on the conveyor.
    INNER.laser = {
        bg(g, w, h, c) {
            chamber(g, w, h);
            const cx = w >> 1;
            g.rect(4, 2, w - 5, 3, SHELL); g.rect(4, 4, w - 5, 4, SHADE);
            box(g, cx - 7, 4, cx + 7, 9);
            g.rect(cx - 1, 9, cx + 1, 10, IRON);
            box(g, w - 18, 6, w - 6, 12);
            g.rect(w - 15, 8, w - 9, 10, GLASS);
            g.rect(1, h - 4, w - 2, h - 4, RIM); g.rect(1, h - 3, w - 2, h - 3, SHADE);
            for (let x = 8; x + 14 < w - 4; x += 22) box(g, x, h - 9, x + 14, h - 5);
        },
        fill(g, w, h, c) {
            for (let x = 8; x + 14 < w - 4; x += 22) for (let k = 2; k < 13; k += 2) g.px(x + k, h - 7, dark(c, 0.45));
        },
        move(g, w, h, c, f) {
            const cx = w >> 1, near = Math.round((cx - 8) / 22) * 22 + 8, tx = near + 2 + Math.round(f * 1.5);
            line(g, [[cx, 11], [tx, h - 10]], LASER);
            g.px(tx, h - 10, WHITE); g.px(tx + 1, h - 11, [255, 200, 120]);
            for (let x = 4 + (f % 4); x < w - 4; x += 4) g.px(x, h - 4, SHADE);
            g.px(w - 12 + (f % 3) - 1, 9, [120, 255, 140]);
        },
    };

    // Hot plate welder: two halves on slides are pressed onto the heated platen, then together.
    INNER.hotplate = {
        bg(g, w, h, c) {
            chamber(g, w, h);
            const cx = w >> 1;
            g.rect(2, 2, w - 3, 3, SHELL); g.rect(2, h - 4, w - 3, h - 3, SHELL);
            for (const x of [6, w - 8]) { g.rect(x, 4, x + 1, h - 5, RIM); g.rect(x + 1, 4, x + 1, h - 5, SHADE); }
            box(g, 9, 8, 15, h - 9); box(g, w - 16, 8, w - 10, h - 9);
            box(g, cx - 3, 4, cx + 3, h - 5, [96, 60, 44]);
        },
        fill(g, w, h, c) {
            const cx = w >> 1;
            g.rect(cx - 2, 5, cx + 2, h - 6, [236, 120, 60]);
            g.rect(cx - 2, 5, cx - 2, h - 6, [255, 190, 120]);
        },
        move(g, w, h, c, f) {
            const cx = w >> 1, gap = cx - 36, s = 5 + Math.round(gap * [1, 0.7, 0.35, 0.05, 0.05, 0.35, 0.7, 1][f]);
            box(g, cx - s - 14, 9, cx - s, h - 10, c);
            box(g, cx + s, 9, cx + s + 14, h - 10, c);
            g.rect(16, 13, cx - s - 15, 14, RIM); g.rect(cx + s + 15, 13, w - 17, 14, RIM);
            if (s <= 7) for (let y = 10; y < h - 10; y += 3) g.px(cx, y, [255, 230, 150]);
        },
    };

    // Bag opener: two counter-rotating knife shafts tear the bales; the flakes ride a belt away.
    INNER.shredder = {
        parts(g, w, h, f) {
            const cx = Math.round(w * 0.36);
            wheel(g, cx - 9, 12, 8, f * Math.PI / 4, 3);
            wheel(g, cx + 9, 12, 8, -f * Math.PI / 4, 3);
        },
        bg(g, w, h, c) {
            chamber(g, w, h);
            const cx = Math.round(w * 0.36);
            box(g, cx - 20, 2, cx + 20, 21, DEEP);
            this.parts(g, w, h, 0);
            line(g, [[cx - 14, h - 3], [w - 8, h - 9]], RIM);
            line(g, [[cx - 14, h - 2], [w - 8, h - 8]], SHADE);
            wheel(g, w - 8, h - 9, 3, 0, 2);
            box(g, w - 18, 1, w - 3, 8);
        },
        fill(g, w, h, c) {
            const cx = Math.round(w * 0.36), span = w - 8 - (cx - 14);
            for (let x = cx - 12; x < w - 10; x++) if (speck(x, 3) > 110) g.px(x, Math.round(h - 4 - (x - cx + 14) * 6 / span), light(c, 0.2));
            for (let x = w - 17; x < w - 3; x += 2) g.px(x, 6, light(c, 0.15));
        },
        move(g, w, h, c, f) {
            this.parts(g, w, h, f);
            const cx = Math.round(w * 0.36), span = w - 8 - (cx - 14);
            for (let i = 0; i < 6; i++) { const x = cx - 14 + ((i * 7 + f * 2) % 28), y = 3 + ((i * 3 + f) % 4); g.rect(x, y, x + 2, y + 1, c); g.px(x, y, light(c, 0.3)); }
            for (let i = 0; i < 4; i++) { const t = ((f + i * 2) % 8) / 8, x = cx - 12 + span * t; g.px(x, h - 5 - 6 * t, WHITE); }
        },
    };

    // Trommel: a perforated drum turning on its rollers; fines fall through the holes.
    INNER.trommel = {
        bg(g, w, h, c) {
            chamber(g, w, h);
            box(g, 4, 4, w - 5, h - 8, DEEP);
            for (let y = 6; y < h - 9; y += 3) for (let x = 6; x < w - 6; x += 3) g.px(x, y, WALL);
            for (const x of [Math.round(w * 0.3), Math.round(w * 0.7)]) { g.rect(x, 4, x, h - 8, SHELL); g.rect(x + 1, 4, x + 1, h - 8, SHADE); }
            wheel(g, 9, h - 4, 3, 0, 2); wheel(g, w - 10, h - 4, 3, 0, 2);
        },
        fill(g, w, h, c) {
            for (let x = 5; x < w - 5; x++) if (speck(x, 9) > 110) g.px(x, h - 10, light(c, 0.1));
        },
        move(g, w, h, c, f) {
            for (let y = 6; y < h - 9; y += 3) for (let x = 6 + (f % 3); x < w - 6; x += 3) g.px(x, y, SHADE);
            wheel(g, 9, h - 4, 3, f * Math.PI / 4, 2); wheel(g, w - 10, h - 4, 3, f * Math.PI / 4, 2);
            for (let i = 0; i < 6; i++) g.px(14 + ((i * 11 + f) % (w - 28)), h - 7 + ((f + i) % 2), [150, 130, 100]);
        },
    };

    // Belt separator: flakes from the feeder ride the belt to the head pulley, whose rotor throws one fraction away.
    INNER.belt = {
        bg(g, w, h, c) {
            chamber(g, w, h);
            for (let y = 1; y <= 4; y++) { const k = 9 - y; g.px(12 - k, y, RIM); g.px(12 + k, y, SHADE); }
            box(g, 4, 5, 20, 8);
            line(g, [[4, 12], [w - 14, 12]], RIM);
            line(g, [[4, 16], [w - 14, 16]], SHADE);
            wheel(g, 6, 14, 3, 0, 2);
            wheel(g, w - 14, 14, 5, 0, 3);
            for (let x = 16; x < w - 22; x += 12) wheel(g, x, 14, 1, 0, 1);
            g.rect(w - 6, 4, w - 6, h - 7, RIM); g.rect(w - 5, 4, w - 5, h - 7, SHADE);
            box(g, w - 30, h - 6, w - 9, h - 2); box(g, w - 4, h - 6, w - 2, h - 2);
        },
        fill(g, w, h, c) {
            for (let x = 8; x < w - 19; x++) if (speck(x, 1) > 110) g.px(x, 11, light(c, 0.1));
            for (let x = 8; x < w - 19; x += 9) g.px(x, 11, [196, 200, 206]);
            g.rect(w - 29, h - 5, w - 10, h - 5, light(c, 0.15));
            g.rect(w - 4, h - 5, w - 2, h - 5, [196, 200, 206]);
            for (let x = 6; x < 19; x += 2) g.px(x, 4, light(c, 0.1));
        },
        move(g, w, h, c, f) {
            for (let x = 4 + (f % 4); x < w - 15; x += 4) g.px(x, 12, SHADE);
            wheel(g, w - 14, 14, 5, f * Math.PI / 4, 3);
            for (let i = 0; i < 3; i++) {
                const t = (f + i * 3) % 8;
                g.px(w - 9 + Math.round(t * 0.5), 11 + t, [200, 204, 210]);
                g.px(w - 18 - Math.round(t * 0.4), 18 + Math.round(t * 0.6), light(c, 0.2));
            }
            for (let i = 0; i < 3; i++) g.px(8 + ((i * 5 + f * 2) % 10), 9 + (i % 2), light(c, 0.3));
        },
    };

    // Optical sorter: flakes leave the belt, fall past the scanning light curtain, and air jets kick the
    // chosen ones over the splitter into the far bin.
    INNER.scanner = {
        geo(w) { const sx = Math.round(w * 0.42); return {sx, a: sx - 6, b: w - 22}; },
        bg(g, w, h, c) {
            chamber(g, w, h);
            const {sx, a, b} = this.geo(w);
            for (let y = 1; y <= 4; y++) { const k = 9 - y; g.px(10 - k, y, RIM); g.px(10 + k, y, SHADE); }
            box(g, 2, 5, 18, 8);
            line(g, [[18, 8], [sx - 4, 8]], RIM); line(g, [[18, 9], [sx - 4, 9]], SHADE);
            wheel(g, sx - 4, 9, 2, 0, 2);
            box(g, sx - 2, 1, sx + 6, 5); g.rect(sx, 3, sx + 4, 3, [60, 120, 80]);
            for (let y = 11; y < h - 7; y += 3) { g.px(sx + 10, y, IRON); g.px(sx + 11, y, SHELL); }
            g.rect(sx + 12, 10, sx + 12, h - 7, SHADE);
            box(g, a - 10, h - 6, a + 10, h - 2); box(g, b - 16, h - 6, b + 16, h - 2);
        },
        fill(g, w, h, c) {
            const {a, b} = this.geo(w);
            g.rect(a - 9, h - 5, a + 9, h - 5, light(c, 0.15));
            g.rect(b - 15, h - 5, b + 15, h - 5, mix(c, WHITE, 0.4));
            for (let x = 3; x < 18; x += 2) g.px(x, 4, light(c, 0.1));
        },
        move(g, w, h, c, f) {
            const {sx, a, b} = this.geo(w);
            for (let y = 6; y < h - 7; y++) if ((y + f) % 2) g.px(sx + 2, y, [140, 255, 170]);
            for (let x = 20 + (f % 3) * 2; x < sx - 5; x += 6) g.px(x, 7, light(c, 0.2));
            for (let i = 0; i < 6; i++) {
                const t = ((f + i * 3) % 8) / 7, pick = i % 2, x0 = sx - 3, y = 10 + Math.round((h - 17) * t * t);
                g.px(pick ? x0 + (b - x0) * t : x0 + (a - x0) * t, y, pick ? mix(c, WHITE, 0.45) : light(c, 0.15));
            }
            if (f % 2) for (let y = 11 + (f % 4) * 2; y < h - 8; y += 6) g.rect(sx + 10, y, sx + 16, y, WHITE);
        },
    };

    // Float-sink tank: polyolefins float and are skimmed off the top, PET and PVC sink to the screw.
    INNER.float = {
        bg(g, w, h, c) {
            chamber(g, w, h);
            box(g, 2, 3, w - 3, h - 2, DEEP);
            g.rect(3, 6, w - 4, h - 3, dark(WATER, 0.35));
            g.rect(3, 6, w - 4, 6, light(WATER, 0.2));
            g.rect(3, h - 6, w - 4, h - 3, [70, 74, 80]);
            for (let x = 6; x < w - 6; x += 3) g.px(x, h - 4, SHADE);
            for (let x = 10; x < w - 10; x += 16) { g.rect(x, 2, x + 6, 4, SHELL); g.rect(x, 4, x + 6, 4, SHADE); }
        },
        fill(g, w, h, c) {
            for (let x = 4; x < w - 4; x += 2) g.px(x, 7, light(c, 0.25));
            for (let x = 5; x < w - 5; x += 3) g.px(x, h - 7, [196, 210, 220]);
        },
        move(g, w, h, c, f) {
            for (let i = 0; i < 6; i++) {
                const x = 6 + ((i * 13 + f * 2) % (w - 12));
                g.px(x, 8 + ((i * 3 + f) % 4), light(c, 0.3));
                g.px(x + 2, h - 9 - ((i * 2 + 8 - f) % 5), [200, 214, 226]);
            }
            for (let x = 6 + (f % 3); x < w - 6; x += 3) g.px(x, h - 4, RIM);
            for (let x = 10 + (f % 4) * 4; x < w - 10; x += 16) g.px(x, 4, RIM);
        },
    };

    // Hot cell: a shielded window onto the reprocessing vessels; the arm on its rail moves a rod between them.
    INNER.hotcell = {
        n(w) { return Math.max(3, Math.floor((w - 8) / 22)); },
        bg(g, w, h, c) {
            chamber(g, w, h);
            g.rect(1, 1, w - 2, h - 2, [24, 40, 46]);
            g.rect(1, 3, w - 2, 3, SHELL); g.rect(1, 4, w - 2, 4, SHADE);
            const n = this.n(w), step = Math.floor((w - 8) / n);
            for (let i = 0; i < n; i++) {
                const x = 4 + i * step;
                box(g, x, h - 13, x + 12, h - 3);
                g.rect(x + 2, h - 11, x + 10, h - 11, SHADE);
            }
            g.rect(1, h - 2, w - 2, h - 2, [70, 74, 66]);
        },
        fill(g, w, h, c) {
            const n = this.n(w), step = Math.floor((w - 8) / n);
            for (let i = 0; i < n; i++) { const x = 4 + i * step; g.rect(x + 1, h - 9, x + 11, h - 4, mix(c, [80, 220, 255], 0.4)); }
        },
        move(g, w, h, c, f) {
            const tx = 10 + Math.round((w - 30) * [0, 0.15, 0.4, 0.7, 1, 0.7, 0.4, 0.15][f]);
            box(g, tx - 3, 3, tx + 3, 6);
            line(g, [[tx, 6], [tx, 11], [tx + 3, 14]], RIM);
            g.rect(tx + 2, 14, tx + 3, 19, [120, 220, 120]);
            const n = this.n(w), step = Math.floor((w - 8) / n);
            for (let i = 0; i < n; i++) { const x = 4 + i * step; g.px(x + 3 + ((f + i * 3) % 7), h - 10 + ((f + i) % 2), [150, 245, 255]); }
        },
    };

    // ---- the 84 machines: id, itemsIn, catalyst, card, itemsOut, fluidsIn, fluidsOut, interior, tint, fitting
    const LIST = [
        // P0-P1 basic chemicals
        ['vacuum_pump', 0, false, false, 0, 0, 0, 'rotor', 'A2B4C8', 'motor'],
        ['steam_reformer', 0, true, false, 0, 2, 1, 'furnace', 'E39A6A', 'stack'],
        ['methanol_reactor', 0, true, false, 0, 1, 2, 'column', 'B8C9A2', 'condenser'],
        ['ammonia_converter', 0, true, false, 0, 2, 1, 'coil', 'A6B8D6', 'relief'],
        ['nitric_acid_plant', 0, true, false, 0, 3, 1, 'gauze', 'E2C76A', 'relief'],
        ['sulfuric_acid_plant', 1, true, false, 0, 2, 2, 'bed', 'D8D06E', 'stack'],
        ['fcc_unit', 0, true, false, 0, 1, 4, 'riser', 'D69A62', 'stack'],
        // P2 monomers
        ['px_separator', 0, false, false, 0, 1, 2, 'column', 'C9B6D8', 'condenser'],
        ['pta_oxidizer', 0, true, false, 1, 3, 1, 'bubble', 'D9C8A0', 'relief'],
        ['pta_hydrorefiner', 1, true, false, 1, 2, 1, 'bed', 'C4D0B8', 'relief'],
        ['eo_reactor', 0, true, false, 0, 2, 2, 'tubes', 'B8D4C6', 'relief'],
        ['eo_hydrator', 0, false, false, 0, 2, 2, 'column', 'A9CFD6', 'condenser'],
        ['carbonate_reactor', 0, true, false, 0, 2, 1, 'anchor', 'BFC9D9', 'motor'],
        ['dmc_column', 0, false, false, 0, 2, 2, 'column', 'B3C6E0', 'condenser'],
        ['dpc_reactor', 0, true, false, 0, 2, 3, 'anchor', 'C8B8DA', 'motor'],
        ['cumene_reactor', 0, true, false, 0, 2, 1, 'bed', 'D8C094', 'relief'],
        ['phenol_unit', 0, false, false, 0, 2, 2, 'bubble', 'E0B88C', 'relief'],
        ['bpa_reactor', 0, true, false, 1, 2, 1, 'anchor', 'D6CDB2', 'motor'],
        ['ammoxidation_reactor', 0, true, false, 1, 3, 2, 'bed', 'C7A9C9', 'relief'],
        ['cyclohexane_reactor', 0, true, false, 0, 2, 1, 'tubes', 'B6D2B0', 'relief'],
        ['ka_oil_oxidizer', 0, false, false, 0, 2, 1, 'bubble', 'D9C27C', 'relief'],
        ['adipic_acid_reactor', 0, false, false, 1, 2, 0, 'anchor', 'D2B4A0', 'motor'],
        ['adiponitrile_reactor', 1, true, false, 0, 1, 2, 'bed', 'B8B0D4', 'relief'],
        ['hmda_reactor', 0, true, false, 0, 2, 1, 'tubes', 'A8C6D8', 'relief'],
        ['mma_oxidizer', 0, true, false, 0, 2, 1, 'tubes', 'D7B8C8', 'relief'],
        ['mma_esterifier', 0, false, false, 0, 2, 2, 'column', 'C9D6E6', 'condenser'],
        ['silicon_furnace', 2, false, false, 1, 0, 1, 'arc', 'B8BCC8', 'stack'],
        ['methyl_chloride_reactor', 0, true, false, 0, 2, 2, 'bubble', 'B4D0A8', 'relief'],
        ['direct_process_reactor', 1, true, false, 0, 1, 1, 'bed', 'A8B4C4', 'relief'],
        ['silane_hydrolyzer', 0, false, false, 0, 2, 2, 'anchor', 'C0D2D8', 'motor'],
        ['ech_unit', 0, false, false, 0, 3, 2, 'spray', 'C8D8A4', 'relief'],
        // P3-P4 polymerisation
        ['pet_slurry_tank', 1, false, false, 0, 1, 1, 'slurry', 'D6E0E8', 'motor'],
        ['pet_esterifier', 0, false, true, 0, 1, 2, 'anchor', 'A9C8E0', 'motor'],
        ['pet_prepolymerizer', 0, false, false, 0, 1, 2, 'devol', 'B4C4E4', 'relief'],
        ['pet_finisher', 0, false, false, 0, 1, 2, 'disc', 'C0D0EC', 'motor'],
        ['eg_recovery_column', 0, false, false, 0, 1, 2, 'column', 'B0D8D0', 'condenser'],
        ['ssp_reactor', 1, false, false, 1, 1, 1, 'bin', 'CFD6EA', 'hopper'],
        ['nitrogen_purifier', 0, true, false, 0, 1, 2, 'bed', 'A4C0D8', 'relief'],
        ['stretch_blow_molder', 1, true, false, 1, 1, 0, 'molder', '9CC8E0', 'lamp'],
        ['graft_reactor', 0, false, false, 0, 3, 1, 'emulsion', 'D8B48C', 'motor'],
        ['san_reactor', 0, false, false, 0, 2, 1, 'anchor', 'C4C0A4', 'motor'],
        ['nylon_salt_tank', 1, false, false, 1, 2, 0, 'slurry', 'D4D8C0', 'motor'],
        ['nylon_polycondenser', 1, false, false, 0, 0, 2, 'devol', 'C8C8A8', 'relief'],
        ['pc_transesterifier', 1, true, false, 0, 1, 2, 'anchor', 'B8CEDC', 'motor'],
        ['pc_finisher', 0, false, false, 0, 1, 2, 'disc', 'C6DAE6', 'motor'],
        ['pmma_prepolymerizer', 0, true, false, 0, 1, 1, 'anchor', 'C8E0E4', 'motor'],
        ['pmma_casting_cell', 0, false, false, 1, 1, 0, 'cast', 'BCE0E8', 'lamp'],
        ['epoxy_reactor', 1, false, false, 0, 2, 2, 'emulsion', 'D8C890', 'motor'],
        // P5 forming
        ['mdo_stretcher', 1, false, false, 1, 0, 0, 'rollers', 'A8D0E0', 'motor'],
        ['tenter_frame', 1, false, false, 1, 2, 0, 'tenter', 'E0A878', 'stack'],
        ['film_slitter', 1, false, false, 2, 0, 0, 'slitter', 'B8C8D8', 'motor'],
        ['melt_spinner', 1, false, false, 1, 0, 0, 'spinneret', 'D4C8E0', 'hopper'],
        ['draw_texturing_machine', 1, false, false, 1, 0, 0, 'rollers', 'C8B8E0', 'motor'],
        ['rotomolder', 1, true, false, 1, 0, 0, 'roto', 'E0B080', 'stack'],
        ['glass_fiber_furnace', 1, false, false, 1, 0, 0, 'spinneret', 'E8C890', 'stack'],
        ['pultruder', 1, false, false, 1, 1, 0, 'tunnel', 'C8D490', 'motor'],
        ['compression_press', 3, false, false, 1, 0, 0, 'press', 'C0A890', 'ram'],
        ['loom', 1, false, false, 1, 0, 0, 'loom', 'D8C0A0', 'motor'],
        // P6 secondary processing
        ['paint_mixer', 2, false, false, 0, 1, 1, 'anchor', 'D89C9C', 'motor'],
        ['surface_pretreater', 1, false, false, 1, 1, 0, 'flame', 'A8B8E0', 'lamp'],
        ['paint_booth', 1, false, true, 1, 1, 1, 'booth', 'E0A0A8', 'fins'],
        ['curing_oven', 1, false, false, 1, 0, 0, 'tunnel', 'E8A070', 'stack'],
        ['plating_tank', 1, false, true, 1, 1, 1, 'plating', 'C8D4DC', 'lamp'],
        ['gravure_printer', 2, false, false, 1, 0, 0, 'rollers', 'C8A8D8', 'motor'],
        ['laminator', 2, false, false, 1, 0, 0, 'calender', 'D0B890', 'motor'],
        ['bag_maker', 1, false, false, 1, 0, 0, 'sealer', 'D8C4A8', 'lamp'],
        ['laser_marker', 1, false, false, 1, 0, 0, 'laser', 'E09090', 'lamp'],
        ['ultrasonic_welder', 2, false, false, 1, 0, 0, 'press', 'B0C8D8', 'ram'],
        ['hot_plate_welder', 2, false, false, 1, 0, 0, 'hotplate', 'E0B090', 'ram'],
        // P7 recycling
        ['bag_opener', 1, false, false, 1, 0, 0, 'shredder', 'A8B890', 'hopper'],
        ['trommel_screen', 1, false, false, 2, 0, 0, 'trommel', 'B8A888', 'motor'],
        ['magnetic_separator', 1, false, false, 2, 0, 0, 'belt', 'A0A8C8', 'motor'],
        ['eddy_current_separator', 1, false, false, 2, 0, 0, 'belt', 'C8B0A0', 'motor'],
        ['air_classifier', 1, false, false, 2, 0, 0, 'spray', 'B8D0D8', 'fins'],
        ['nir_sorter', 1, false, false, 3, 0, 0, 'scanner', 'A8D8B8', 'lamp'],
        ['color_sorter', 1, false, false, 3, 0, 0, 'scanner', 'D8C8A8', 'lamp'],
        ['float_sink_tank', 1, false, false, 2, 1, 1, 'float', '98C0D8', 'motor'],
        ['friction_washer', 1, false, false, 1, 1, 1, 'screw', 'A8C8C0', 'motor'],
        ['hot_wash_tank', 1, false, false, 1, 2, 1, 'slurry', 'C8C0A0', 'motor'],
        ['pyrolysis_furnace', 1, false, false, 1, 0, 2, 'furnace', 'D88C68', 'stack'],
        ['pyrolysis_oil_hydrotreater', 0, true, false, 0, 2, 1, 'bed', 'C8B890', 'relief'],
        ['pet_glycolysis_reactor', 1, false, false, 1, 1, 0, 'anchor', 'B8D0E8', 'motor'],
        // P9 energy and ceramics
        ['fuel_reprocessor', 1, false, false, 2, 1, 1, 'hotcell', '9CC8C0', 'lamp'],
        ['ceramic_kiln', 2, false, false, 1, 0, 0, 'furnace', 'D8A888', 'stack'],
    ];
    const MACHINES = LIST.map(([id, ii, cat, card, io, fi, fo, inner, tint, top]) =>
        ({id, ii, cat, card, io, fi, fo, inner, tint: A.hex(tint), top}));
    for (const m of MACHINES) {
        if (!INNER[m.inner]) throw new Error(m.id + ': no interior ' + m.inner);
        S.TOPS[m.id] = m.top;
        const old = S.MACHINES.findIndex(x => x.id === m.id);
        if (old >= 0) S.MACHINES[old] = m; else S.MACHINES.push(m);
    }
    const IDS = MACHINES.map(m => m.id);

    function all() { return IDS.map(id => S.one(id)).length; }
    // contact sheets in groups, so each image stays a sensible size
    function previews(dir, k, size) {
        size = size || 14;
        const out = [];
        for (let i = 0; i < IDS.length; i += size) {
            const path = dir + 'stage4_schematics_' + (i / size + 1) + '.png';
            S.preview(IDS.slice(i, i + size), k || 2, path, 3);
            out.push(path);
        }
        return out;
    }

    window.IUCEStage4Schematics = {MACHINES, IDS, all, previews};
    return 'stage 4 schematics loaded: ' + IDS.length;
})();
