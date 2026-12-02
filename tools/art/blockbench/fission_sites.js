// Load after core.js, plants.js and stage4_plants.js. Dimensions below are Minecraft blocks.
// The controller is on the front apron, at the middle of the x axis.
(function () {
    const {BUILD, TEXTURES, helpers:H} = window.IUCEPlants;
    const {mix} = window.IUCEArt;
    const fixed = Object.fromEntries(['north','south','east','west','up','down'].map(k => [k,true]));
    const px = p => p.map(v => v*16);
    function panel(name,a,b,material,omit) {
        H.box(H.shape(name,false),px(a),px(b),material,omit || [],fixed);
    }
    function pipe(name,points,r,tex) {
        H.sweep(name,points.map(px),r*16,tex,{seg:8, noTile:true,cap:false});
    }
    TEXTURES.station_facade = [128,64,t => {
        t.each((x,y) => {
            const top=y<37;
            let c=top ? mix([134,153,160],[186,198,199],(x%4)/4) : mix([55,77,86],[90,111,116],(x%4)/4);
            if(y>=14 && y<24) c=(x%16<2||y===19)?[53,68,74]:mix([43,69,79],[132,162,166],(24-y)/12);
            if(y===35||y===36) c=[202,150,84];
            if(x%32===0 || y===54) c=mix(c,[45,52,56],0.36);
            t.px(x,y,c);
        });
    }];
    TEXTURES.station_roof = [128,64,t => t.each((x,y) => {
        const a=(x%8===0?0.44:x%8===1?0.9:0.65)+(y%31===0?-0.17:0);
        t.px(x,y,mix([72,83,88],[166,174,173],a));
    })];
    TEXTURES.station_paving = [64,64,t => t.each((x,y) => {
        const seam=x===0||y===0;
        const a=seam?0.12:0.45+((x*29+y*17+x*y)%13)/90;
        t.px(x,y,mix([87,92,92],[146,149,143],a));
    })];
    TEXTURES.station_teal = [32,16,t => t.each((x,y) => t.px(x,y,mix([36,76,85],[68,114,123],.2+.5*(1-y/16))))];
    TEXTURES.station_glass = [64,16,t => t.each((x,y) => t.px(x,y,x%8===0 || y===8 ? [43,61,71] : mix([51,78,96],[133,172,179],1-y/16)))];
    function surface(name,x,z,profile,tex,inside=false) {
        const mesh=H.shape(name,true), sides=36;
        const point=(i,[height,r])=>px([x+r*Math.cos(i*2*Math.PI/sides),height,z+r*Math.sin(i*2*Math.PI/sides)]);
        for(let j=1;j<profile.length;j++) for(let i=0;i<sides;i++){
            const from=profile[j-1],to=profile[j];
            const face=[point(i,from),point(i,to),point(i+1,to),point(i+1,from)];
            const u=16*(i%4), v=16*((j-1)%4);
            mesh.face(inside?face.reverse():face,tex,[[u,v+16],[u,v],[u+16,v],[u+16,v+16]]);
        }
    }
    function hall(name,x0,z0,x1,z1,h) {
        panel(name,[x0,0.85,z0],[x1,h,z1],{all:'station_facade',up:'station_roof'},['down']);
        panel('roof_coping',[x0-.25,h,z0-.25],[x1+.25,h+.35,z1+.25],'frame');
        const mid=(x0+x1)/2;
        panel('roof_monitor',[mid-1.6,h+.35,z0+1.5],[mid+1.6,h+1.25,z1-1.5],{all:'grating',up:'station_roof'});
        // Clerestory, blue enamel fascia and ventilator banks read at long distance.
        panel('clerestory',[mid-1.7,h+.56,z0+1.6],[mid+1.7,h+1.03,z1-1.6],'station_glass');
        panel('fascia',[x0-.21,h-.9,z0-.2],[x1+.21,h-.44,z1+.2],'station_teal');
        if (name === 'turbine_hall') {
            for(let z=z0+3;z+1.5<z1;z+=5)
                panel('roof_vent',[x0+1.5,h+.35,z],[x0+3.4,h+1.0,z+1.55],{all:'grating',up:'frame'});
            panel('service_gantry',[x1-.1,3.7,z0+2],[x1+1.2,4.05,z1-2],'grating');
            pipe('walkway_rail',[[x1+1.1,4.7,z0+2],[x1+1.1,4.7,z1-2]],.07,'orange');
            for(let z=z0+2;z<=z1-2;z+=3)
                panel('walkway_post',[x1+.98,4.0,z],[x1+1.12,4.7,z+.14],'frame');
        }
        for(let z=z0+2;z<z1-1;z+=4) for(const x of [x0-.17,x1])
            panel('hall_rib',[x,1,z],[x+.17,h,z+.23],'concrete');
        panel('equipment_hatch',[mid-1.7,.88,z0-.16],[mid+1.7,4,z0],'door');
    }
    function dome(x,z,r,spring,top) {
        surface('containment',x,z,[[.88,r],[2,r+.2],[spring,r]],'concrete');
        const arc=[];
        for(let j=0;j<=10;j++){
            const angle=j*Math.PI/20;
            arc.push([spring+(top-spring)*Math.sin(angle),r*Math.cos(angle)]);
        }
        surface('containment_dome',x,z,arc,'dome');
        for(const y of [2.4,spring-.8]) surface('containment_band',x,z,[[y,r+.09],[y+.45,r+.09]],'frame');
        // The crane service enclosure occupies the lower skirt below the dome.
        panel('drive_enclosure',[x-2.75,1,z+r-.9],[x+2.75,5.4,z+r+1.3],{all:'station_facade',up:'cabinet_top'});
        panel('equipment_hatch',[x-2,1,z-r-.5],[x+2,4.7,z-r+.5],'door');
    }
    function coolingTower(x,z,r,top) {
        const toe=3.6;
        const curve=[[toe,r*.91],[top*.2,r*.82],[top*.34,r*.70],[top*.50,r*.61],
            [top*.67,r*.56],[top*.79,r*.545],[top*.90,r*.554],[top,r*.58]];
        surface('cooling_tower_shell',x,z,curve,'concrete');
        surface('cooling_tower_lining',x,z,curve.map(([y,radius])=>[y,radius-.35]),'concrete',true);
        H.annulus('cooling_tower_rim',x*16,z*16,(r*.58-.35)*16,r*.58*16,top*16,true,'concrete',36);
        H.tube('basin',x*16,z*16,r*16,.88*16,1.2*16,'concrete',{seg:36,cap:'water',noTile:true});
        H.band('basin_curb',x*16,z*16,(r-.55)*16,r*16,1.2*16,1.65*16,'concrete',36);
        for(let k=0;k<24;k++){
            const angle=k*2*Math.PI/24;
            for(const sign of [-1,1]) {
                const a=angle+sign*.115;
                pipe('intake_pier',[[x+(r-.45)*Math.cos(angle),1.4,z+(r-.45)*Math.sin(angle)],
                    [x+(r*.91-.15)*Math.cos(a),toe+.2,z+(r*.91-.15)*Math.sin(a)]],.26,'concrete');
            }
        }
        for(const offset of [-.55,0,.55]){
            const dz=r*Math.sqrt(.8-offset*offset);
            panel('distribution_launder',[x+offset*r-.22,2.55,z-dz],[x+offset*r+.22,2.95,z+dz],'cast');
        }
    }
    function canals(x0,z0,x1,z1) {
        panel('basin',[x0,.84,z0],[x1,1.06,z1],{all:'concrete',up:'water'});
        for(const x of [x0,x1-.5]) panel('basin_curb',[x,1.06,z0],[x+.5,1.4,z1],'concrete');
        for(let x=x0+2;x<x1-1;x+=3) panel('intake_screen',[x,1.1,z0+1],[x+.5,2.4,z0+3],'grating');
    }
    // An enclosed service bridge on paired trestles, with a glazed inspection strip.
    function bridge(x0,x1,y,z) {
        panel('pipe_rack',[x0,y,z-1],[x1,y+1.6,z+1],'station_teal');
        panel('bridge_glazing',[x0,y+.45,z-1.04],[x1,y+1.15,z-1],'station_glass');
        for(let x=x0+2;x<x1;x+=7){
            for(const dz of [-.86,.68])panel('frame',[x-.17,.85,z+dz],[x+.17,y,z+dz+.18],'frame');
            pipe('brace',[[x,.95,z-.8],[x,y-.1,z+.8]],.1,'orange');
        }
    }
    function yard(x0,z,count,pitch) {
        const end=x0+(count-1)*pitch+2.4;
        const posts=[x0,end];
        if(count>3) posts.splice(1,0,(x0+end)/2);
        for(const x of posts) {
            for(const dz of [-.2,.65]) {
                pipe('yard_frame',[[x-.5,1,z+dz],[x,6.9,z+dz]],.13,'frame');
                pipe('yard_frame',[[x+.5,1,z+dz],[x,6.9,z+dz]],.13,'frame');
            }
        }
        for(const dz of [-.2,.65]){
            pipe('yard_frame',[[x0,6.8,z+dz],[end,6.8,z+dz]],.15,'frame');
            pipe('yard_frame',[[x0,6.0,z+dz],[end,6.0,z+dz]],.1,'frame');
            for(let x=x0;x+1.8<=end;x+=2)pipe('yard_brace',[[x,6.0,z+dz],[x+1.8,6.8,z+dz]],.075,'frame');
        }
        for(let i=0;i<count;i++){
            const x=x0+i*pitch;
            panel('transformer',[x,1,z],[x+2.4,3.5,z+4],{all:'grating',up:'cabinet_top'});
            for(const dx of [.45,1.2,1.95])
                H.tube('insulator',(x+dx)*16,(z+1.1)*16,3,56,82,'ceramic',{seg:8,noTile:true});
        }
    }
    function site(w,d,outlets) {
        const left=-(w>>1),right=left+w;
        panel('service_yard',[left,0,1],[right,.85,d],'station_paving',['down']);
        const row=[...'.'.repeat(w)], mid=w>>1;
        for(const [offset,c] of [[-3,'L'],[-2,'I'],[-1,'M'],[0,'@'],[1,'O'],[2,'Q'],[3,'R']])row[mid+offset]=c;
        for(let i=0;i<outlets;i++)row[2+i*2]='S';
        for(let i=0;i<w;i++) if(row[i]==='.')panel('service_yard',[left+i,0,0],[left+i+1,.85,1],'station_paving',['down']);
        H.ports(w,'north',0,{0:row.join('')});
        for(let z=6;z<d;z+=14){
            for(const x of [left+2.3,right-2.8]){
                panel('yard_light',[x,.85,z],[x+.17,4.5,z+.17],'frame');
                panel('yard_light_head',[x-.35,4.4,z-.13],[x+.45,4.65,z+.25],{all:'cast',down:'ceramic'});
            }
        }
        for(let i=0;i<4;i++)panel('crosswalk',[5+i*.65,.86,1.3],[5.36+i*.65,.91,3.8],'ceramic');
        // A perimeter road and a marked service lane leave open space between the buildings.
        for(const x of [left+.6,right-2.3]) panel('road',[x,.85,1.3],[x+1.7,.91,d-.5],'frame');
        for(let x=left+3;x<right-2;x+=5)
            panel('road_marking',[x,.86,2],[x+2,.91,2.14],'ceramic');
    }
    BUILD.fission_power_plant_41=()=>{
        site(43,41,3);
        dome(-9,15,8.25,15,25);
        hall('turbine_hall',2,7,17,27,8);
        hall('control_house',-18,27,-4,37,5);
        canals(0,31,19,39);
        yard(-17,3,3,3);
        pipe('steam_line',[[-2,7,15],[3,7,15]],.65,'insul');
        pipe('cooling_water',[[11,3,27],[11,3,34],[11,1.05,34]],.65,'blue');
    };
    BUILD.fission_power_plant_73=()=>{
        site(75,73,5);
        dome(-20,28,10.5,18,29);
        hall('turbine_hall',-4,15,28,34,12);
        hall('control_house',4,4,24,12,6);
        hall('pump_house',-30,49,-8,59,6);
        coolingTower(14,53,14.5,44);
        yard(-32,7,5,4);
        bridge(-11,-3.8,6.5,25);
        pipe('steam_line',[[-10,8,28],[-3,8,28]],.8,'insul');
        pipe('cooling_water',[[17,3,34],[17,3,39],[14,3,39],[14,1.2,40]],.9,'blue');
        pipe('header',[[-8,3,53],[.5,3,53],[.5,1.3,53]],.65,'insul');
    };
    BUILD.fission_power_plant_113=()=>{
        site(115,113,11);
        dome(-30,39,14,22,38);
        dome(-29,75,11.5,18,31);
        hall('turbine_hall',-5,26,17,72,16);
        hall('control_house',-6,8,21,21,9);
        hall('service_building',-48,9,-21,17,6);
        hall('pump_house',-5,82,12,100,7);
        canals(-48,92,-12,108);
        coolingTower(36,41,17,57);
        coolingTower(32,85,19.5,67);
        yard(24,8,6,4.8);
        yard(24,16,5,4.8);
        bridge(-18,-4.8,9.5,32);
        bridge(-19,-4.8,8,69);
        for(const [z,start] of [[39,-16.5],[69,-19]])
            pipe('steam_line',[[start,9,z],[-4.5,9,z]],1.05,'insul');
        pipe('cooling_water',[[17,4,40],[21,4,40],[21,1.3,40]],1,'blue');
        pipe('cooling_water',[[9,4,72],[9,4,79],[16,4,79],[16,1.3,79]],1,'blue');
        pipe('header',[[-5,3,96],[-17,3,96],[-17,1.05,96]],.8,'insul');
    };
    return 'station designs loaded';
})();
