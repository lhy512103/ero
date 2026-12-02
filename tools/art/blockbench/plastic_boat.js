(function () {
    const A = window.IUCEArt, T = window.IUCEPlants.Tex;
    const hull = new T(128,128);
    hull.each((x,y) => {
        const grain = Math.sin(x*7.1+y*19.3)*2;
        const c = y>=59 && y<100 ? [61,74,80] : [31,84,98];
        return c.map(n=>n+grain+(y%8===0?6:0));
    });
    for (const y of [22,30,38,46]) {
        hull.rect(0,y,61,y,[214,188,86]);
        hull.rect(0,y+1,61,y+1,[178,128,49]);
    }
    for (const y of [60,71,76,89,94]) hull.rect(0,y,48,y,[123,139,140]);
    for(const x of [3,18,30,43]) hull.rect(x,71,x+1,95,[39,47,50]);
    hull.rect(0,59,5,64,[204,166,71]);
    A.fs.writeFileSync(A.TEX+'entity/plastic_chest_boat.png',Buffer.from(hull.dataURL().split(',')[1],'base64'));
    const icon=A.paint(t=>{
        t.rect(1,8,13,10,[36,66,73]); t.rect(3,10,12,12,[37,92,105]); t.rect(5,12,10,13,[26,62,74]);
        t.rect(1,7,2,8,[96,155,162]); t.rect(13,6,14,9,[75,130,142]); t.rect(3,9,12,9,[222,181,74]);
        t.rect(5,4,10,8,[69,80,84]); t.bevel(5,4,10,8,[147,155,151],[36,49,56]); t.rect(7,5,8,6,[226,191,87]);
    });
    return A.save(icon,'item/plastic_chest_boat.png');
})();
