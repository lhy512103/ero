// Insulated cable textures (block + item). Run inside Blockbench after core.js:
//   eval(fs.readFileSync('D:/Code/java/IUCE/tools/art/blockbench/cables.js', 'utf8')); IUCECables.paintAll()
(function () {
    const A = window.IUCEArt;
    const { paint, save, mix, light, dark } = A;
    const RUBBER = [38, 40, 46];
    const TIERS = {
        ev: { stripe: [150, 156, 170], core: [214, 222, 236] }
    };
    function block(t, tier) {
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
            const n = ((x * 7 + y * 13) % 5) / 40;
            t.px(x, y, mix(dark(RUBBER, 0.25), light(RUBBER, 0.12), 0.5 + n));
        }
        for (let x = 0; x < 16; x++) { t.px(x, 6, light(RUBBER, 0.2)); t.px(x, 9, dark(RUBBER, 0.4)); }
        for (let x = 0; x < 16; x += 4) { t.px(x, 7, tier.stripe); t.px(x + 1, 7, tier.stripe); t.px(x, 8, dark(tier.stripe, 0.35)); t.px(x + 1, 8, dark(tier.stripe, 0.35)); }
        t.px(7, 7, tier.core); t.px(8, 8, dark(tier.core, 0.3));
    }
    function item(t, tier) {
        for (let i = 2; i <= 13; i++) {
            const x = i, y = 15 - i;
            t.px(x, y, RUBBER); t.px(x + 1, y, light(RUBBER, 0.25)); t.px(x - 1, y, dark(RUBBER, 0.4));
            if (i % 3 === 0) t.px(x, y, tier.stripe);
        }
        t.px(13, 2, tier.core); t.px(14, 1, light(tier.core, 0.3));
        t.px(2, 13, tier.core); t.px(1, 14, dark(tier.core, 0.2));
    }
    function paintAll() {
        const out = [];
        for (const id in TIERS) {
            out.push(save(paint(t => block(t, TIERS[id])), 'block/cable/' + id + '_cable.png'));
            out.push(save(paint(t => item(t, TIERS[id])), 'item/cable/' + id + '_cable_item.png'));
        }
        return out.length + ' textures';
    }
    window.IUCECables = { TIERS, paintAll };
    return 'cables loaded';
})();
