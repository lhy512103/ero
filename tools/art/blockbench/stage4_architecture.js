// Load after plants.js and stage4_plants.js. Coordinates use Blockbench pixels.
(function () {
    const {BUILD, helpers: H} = window.IUCEPlants;
    const {shape, box, sweep, tube, band, strut, ports, skid, within, vessel, hopper, ladder} = H;
    const panel = (name, a, b, tex) => box(shape(name, false), a, b, tex);
    function base(w, d, front, rear) {
        for (const [depth, row, side] of [[0, front, 'north'], [d - 1, rear, 'south']]) {
            for (let i = 0; i < w; i++) if (!row || row[i] === '.') skid(w,i,i+1,depth,depth+1);
            if (row) ports(w,side,depth,{0:row});
        }
        skid(w,0,w,1,d-1);
    }
    function towerFrame(height) {
        for (const x of [-39,55]) for (const z of [13,100]) {
            panel('foundation', [x-5,16,z-5],[x+5,22,z+5], 'concrete');
            H.hbeam(shape('frame',false),[x,22,z],[x,height-14,z],5);
        }
        for (let y=24;y+64<height;y+=64) {
            for (const z of [13,100]) {
                strut('brace',[-39,y,z],[55,y+64,z],1.3);
                strut('brace',[55,y,z],[-39,y+64,z],1.3);
            }
            panel('service_walkway',[-42,y+60,87],[58,y+64,104],'grating');
            H.rail([[-41,y+73,102],[56,y+73,102]]);
        }
        ladder(-40,101,22,height-16);
    }
    BUILD.ssp_tower = function () {
        base(7,7,'.LS@OR.','.I.QM..');
        towerFrame(528);
        const x=7,z=52;
        vessel('column',x,z,29,87,481,'vessel',19,true);
        hopper('ssp_hopper',x,z,[25,25],[7,7],43,88,'cast');
        tube('rotary_valve',x,z,7,16,44,'blue',{seg:12});
        for (const y of [105,202,299,396,466]) band('column_flange',x,z,28,31,y,y+3,'pipe',24);
        sweep('nitrogen_riser',[[x+26,65,z],[49,65,z],[49,459,z],[x+25,459,z]],3,'insul',{seg:10});
        tube('feed_chute',x,z,7,498,525,'frame',{seg:12});
    };
    for (const height of [33,41,49]) BUILD['spinning_tower_'+height] = function () {
        const top=height*16;
        base(7,7,'.LS@OR.','.I.QM..');
        towerFrame(top);
        panel('spin_beam',[-27,top-39,26],[40,top-17,82],{all:'blue',north:'panel',up:'cabinet_top'});
        for (const x of [-16,5,26]) {
            tube('spinneret',x,50,7,top-47,top-39,'copper',{seg:12});
            for (const dx of [-2,2]) sweep('filament',[[x+dx,top-47,50],[x+dx,85,50]],0.8,'ceramic',{seg:4,cap:false});
        }
        for(let y=120;y<top-65;y+=56) {
            panel('quench_cabinet',[-35,y,30],[-23,y+37,76],{all:'cabinet',east:'grating'});
            panel('quench_cabinet',[37,y,30],[49,y+37,76],{all:'cabinet',west:'grating'});
        }
        panel('winder_frame',[-26,16,30],[41,41,78],'cast');
        for(const z of [43,67]) H.drum('takeup_roll',[-24,54,z],[40,54,z],12,'roll');
        panel('drive',[-30,32,75],[41,70,84],'blue');
        panel('header',[-25,top-17,38],[41,top-7,65],'insul');
    };
    BUILD.coating_line = function () {
        const frame = (z) => {
            for(const x of [-52,68]) panel('frame',[x-2,16,z],[x+2,111,z+5],'frame');
            panel('overhead_conveyor',[-54,111,z],[70,116,z+5],'frame');
        };
        function section(z, depth, pier) {
            const end = z + depth;
            for(const x of [-45,50]) panel('paint_booth_wall',[x,24,z],[x+6,87,end],{all:'cabinet',east:'panel',west:'panel'});
            panel('paint_booth_hood',[-46,88,z],[58,98,end],'hood');
            panel('overhead_conveyor',[3,100,z],[13,109,end],'blue');
            if (pier) {
                frame(z+3);
                panel('carrier',[6,68,z+7],[10,101,z+9],'pipe');
                panel('hanging_panel',[-13,54,z+6],[28,71,z+10],'orange');
            }
        }
        base(9,9,'.LSI@OMR.',null);
        for(let z=22;z<140;z+=34) frame(z);
        panel('wash_tank',[-43,16,28],[58,42,130],{all:'vessel',up:'water'});
        for(const part of ['bay','stand']) within(part,[0,0,0],()=>{
            skid(9,0,9,9,10);
            section(144,16,part==='stand');
        });
        within('tail',[0,0,0],()=>{
            skid(9,0,9,25,32); ports(9,'south',32,{0:'...O.....'});
            for(let i=0;i<9;i++) if(i!==3) skid(9,i,i+1,32,33);
            panel('curing_oven',[-43,16,400],[58,86,490],{all:'shell',up:'hood',south:'cavity'});
            tube('exhaust',38,454,9,86,141,'pipe',{seg:12});
            panel('runout',[-24,16,490],[39,36,516],'belt');
        });
    };
    BUILD.aurora_tower = function () {
        const front='.'.repeat(9)+'S..@..S'+'.'.repeat(9);
        base(25,25,front,null);
        const cx=8,cz=200;
        for(const x of [-135,151]) for(const z of [57,343]) {
            panel('foundation',[x-18,16,z-18],[x+18,34,z+18],'concrete');
            strut('buttress',[x,33,z],[cx+Math.sign(x-cx)*34,393,cz+Math.sign(z-cz)*34],8);
        }
        for(let tier=0;tier<8;tier++) {
            const y=17+tier*176,r=47-tier*4;
            for(const sx of [-1,1]) for(const sz of [-1,1]) {
                const x=cx+sx*r,z=cz+sz*r, nextX=cx+sx*(r-4),nextZ=cz+sz*(r-4);
                strut('frame',[x,y,z],[nextX,y+176,nextZ],4);
                strut('brace',[x,y+4,z],[cx-sx*(r-4),y+173,nextZ],2);
                strut('brace',[x,y+4,z],[nextX,y+173,cz-sz*(r-4)],2);
            }
            tube('core',cx,cz,7,y,y+176,'copper',{seg:12,cap:false});
            band('service_walkway',cx,cz,6,r+9,y+119,y+123,'grating',24);
            for(let i=0;i<3;i++) band('insulator',cx,cz,6,r*0.52,y+132+i*11,y+135+i*11,'ceramic',24);
        }
        tube('emitter',cx,cz,13,1423,1532,'ceramic',{seg:12});
        for (const [y,r] of [[1438,30],[1465,39],[1492,34],[1519,24]]) band('ionization_coil',cx,cz,9,r,y,y+5,'copper',32);
        tube('glow_tip',cx,cz,4,1532,1551,'glow',{seg:12});
    };
    BUILD.container_dock = function () {
        const row=[...'.'.repeat(33)];
        for(const [i,c] of [[12,'I'],[14,'S'],[16,'@'],[18,'O'],[20,'I']]) row[i]=c;
        base(33,65,row.join(''),null);
        for (const x of [-214,230]) {
            panel('gantry_rail',[x-7,16,18],[x+7,22,1021],'cast');
            panel('gantry_rail',[x-3,22,18],[x+3,26,1021],'pipe');
        }
        for(const z of [210,738]) {
            for(const x of [-214,230]) {
                panel('bogie',[x-10,26,z-33],[x+10,41,z+33],'cast');
                for(const s of [-1,1]) strut('gantry_leg',[x,39,z+s*26],[x,224,z+s*6],7);
            }
            for(const dz of [-11,11]) {
                panel('bridge',[-224,211,z+dz-3],[241,219,z+dz+3],'orange');
                panel('bridge',[-224,249,z+dz-3],[241,256,z+dz+3],'orange');
                for(let x=-219;x<225;x+=30) strut('bridge_brace',[x,218,z+dz],[x+28,249,z+dz],2);
            }
            panel('trolley',[-41,241,z-16],[28,264,z+16],'blue');
            for(const x of [-34,21]) for(const dz of [-8,8]) strut('hoist_wire',[x,241,z+dz],[x,137,z+dz],0.8);
            panel('spreader',[-44,128,z-13],[31,138,z+13],'hazard');
            panel('crane_cab',[183,181,z-21],[218,212,z+20],{all:'cabinet',north:'panel'});
        }
        for(const x of [-153,-58,92]) for(const z of [56,334,523,845]) {
            const h=(x===-153 && z!==56)?108:62;
            panel('container_wall',[x,16,z],[x+57,h,z+130],{all:'blue',up:'cabinet_top',north:'door'});
            for(let dz=8;dz<126;dz+=12) for(const side of [x-1,x+57]) panel('container_rib',[side,19,z+dz],[side+1,h-2,z+dz+2],'frame');
        }
    };
    return 'stage 4 architecture loaded';
})();
