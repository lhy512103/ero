// Run inside Blockbench after core.js. A porcelain joint clamps three parallel copper blades.
(function () {
    const {ROOT, fs, paint, save, hex, shade, rng} = window.IUCEArt;
    const random = rng(3419);
    save(paint(image => {
        for (let y = 0; y < 16; y++) for (let x = 0; x < 16; x++) {
            const copper = x < 8;
            const color = copper ? 'ba7448' : 'c4c9c3';
            const lighting = 0.91 + (copper ? x % 4 : y % 4) * 0.055 + random() * 0.035;
            image.px(x, y, shade(hex(color), lighting));
        }
    }), 'block/cable/station_busbar.png');
    const assets = ROOT + 'src/main/resources/assets/iuce/models/';
    const faces = ['up','down','north','south','east','west'];
    function cube(from, to, ceramic) {
        const uv = ceramic ? [8, 0, 16, 8] : [0, 0, 8, 8];
        return {from, to, faces: Object.fromEntries(faces.map(side => [side, {texture:'#metal', uv}]))};
    }
    function write(path, elements) {
        const model = {parent:'minecraft:block/block', textures:{metal:'iuce:block/cable/station_busbar',particle:'#metal'}, elements};
        fs.writeFileSync(assets + path + '.json', JSON.stringify(model, null, 2) + '\n');
    }
    const core = [cube([5,5,5],[11,11,11],true)];
    const blades = [5.5,7.5,9.5].map(x => cube([x,5.5,0],[x+1,10.5,5],false));
    write('block/cable/station_busbar_core', core);
    write('block/cable/station_busbar_side', blades);
    write('item/station_busbar', [...core, ...blades, ...[5.5,7.5,9.5].map(x => cube([x,5.5,11],[x+1,10.5,16],false))]);
    return 'station busbar exported';
})();
