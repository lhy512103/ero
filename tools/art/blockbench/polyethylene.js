// Blockbench authoring source for the Stage 3 polymer machines and grades.
(function () {
    const A = window.IUCEArt;
    const {G} = window.IUCEGui;
    const {dark, hex, light} = A;
    const shell = [115, 129, 138], edge = [188, 204, 209], iron = [38, 50, 57];
    const chamberGlass = [19, 32, 41];

    const MACHINES = [
        ['air_rectifier', 0, 1, 'column', 'ABCEE1'],
        ['pe_primary_compressor', 1, 1, 'rotor', 'BEA47C'],
        ['pe_high_pressure_compressor', 1, 1, 'rotor', 'D38760'],
        ['pe_tubular_reactor', 1, 1, 'coil', 'EAAC67'],
        ['pe_high_pressure_separator', 1, 2, 'column', 'DBAB83'],
        ['pe_low_pressure_separator', 1, 1, 'column', 'BC956C'],
        ['pe_recycle_cooler', 1, 1, 'exchanger', '88C5D9'],
        ['pe_slurry_reactor', 4, 1, 'agitator', 'A5C999'],
        ['pe_flash_drum', 1, 1, 'column', 'D4C094'],
        ['pe_cycle_cooler', 1, 1, 'exchanger', '85BACF'],
        ['pe_cycle_compressor', 1, 1, 'rotor', 'A9A6D0'],
        ['fluidized_bed_reactor', 4, 1, 'bed', 'A7C7AE'],
        ['polymer_degasser', 1, 0, 'bed', 'C2B0D5'],
        ['pp_loop_reactor', 2, 1, 'coil', 'D9AB72'],
        ['pp_flash_drum', 1, 2, 'column', 'D7C98D'],
        ['pp_recovery_compressor', 1, 1, 'rotor', 'C7CE9A'],
        ['styrene_stirred_reactor', 1, 1, 'agitator', 'B7BBDE'],
        ['styrene_suspension_reactor', 3, 1, 'agitator', 'D4C5B1'],
        ['vacuum_devolatilizer', 1, 2, 'exchanger', '96C4BB'],
        ['emulsion_reactor', 3, 1, 'agitator', 'BD9CCE'],
        ['dewatering_extruder', 0, 1, 'rotor', '85B6C6'],
        ['rubber_baler', 0, 0, 'press', 'C58A64'],
        ['pentane_separator', 1, 2, 'column', 'D4BE88'],
        ['ethylene_chlorinator', 2, 1, 'agitator', 'B2C995'],
        ['oxychlorination_reactor', 2, 2, 'bed', 'D7B98D'],
        ['edc_distillation_column', 1, 1, 'column', 'CDDAA8'],
        ['edc_cracking_furnace', 1, 1, 'coil', 'DE916A'],
        ['edc_quench_boiler', 2, 3, 'exchanger', '99B2CA'],
        ['vcm_rectifier', 1, 1, 'column', 'C6B6D3'],
        ['cast_film_line', 0, 0, 'rollers', '94C0D4'],
        ['extrusion_blow_molder', 0, 0, 'molder', 'DAAC78'],
        ['bead_foamer', 0, 0, 'bed', 'CADFE5'],
        ['calender', 0, 0, 'rollers', 'D0A485'],
        ['thermoformer', 0, 0, 'press', '9DC9BD'],
        ['internal_mixer', 0, 0, 'agitator', 'CB987E'],
        ['open_mill', 0, 0, 'rollers', 'B7A1D4'],
        ['asphalt_mixer', 1, 0, 'agitator', 'D5A369'],
        ['xlpe_crosslinker', 0, 0, 'coil', 'E39A6A'],
        ['case_packer', 0, 0, 'molder', 'BAA37C'],
        ['palletizer', 0, 0, 'stacker', 'AEA0DF'],
    ];
    const ITEMS = [
        ['pe_cable_initiator', 'initiator', 'E1A973'],
        ['hdpe_injection_pellet', 'pellet', '9CC79C'],
        ['hdpe_injection_powder', 'powder', '9CC79C'],
        ['hdpe_injection_wet_powder', 'wet', '9CC79C'],
        ['hdpe_pipe_pellet', 'pellet', '8EAFD4'],
        ['hdpe_pipe_powder', 'powder', '8EAFD4'],
        ['hdpe_pipe_wet_powder', 'wet', '8EAFD4'],
        ['hdpe_blow_molding_pellet', 'pellet', 'CCAE78'],
        ['hdpe_blow_molding_powder', 'powder', 'CCAE78'],
        ['hdpe_blow_molding_wet_powder', 'wet', 'CCAE78'],
        ['hdpe_film_pellet', 'pellet', 'AA9BCF'],
        ['hdpe_film_powder', 'powder', 'AA9BCF'],
        ['hdpe_film_wet_powder', 'wet', 'AA9BCF'],
        ['hdpe_film_raw_powder', 'raw', 'AA9BCF'],
        ['ldpe_film_pellet', 'pellet', 'B6D7D0'],
        ['ldpe_film_strand', 'strand', 'B6D7D0'],
        ['ldpe_cable_pellet', 'pellet', 'D4A37C'],
        ['ldpe_cable_strand', 'strand', 'D4A37C'],
        ['lldpe_film_pellet', 'pellet', '93C4C4'],
        ['lldpe_film_powder', 'powder', '93C4C4'],
        ['lldpe_film_raw_powder', 'raw', '93C4C4'],
        ['gpps_strand', 'strand', 'CCD4E0'],
        ['gpps_pellet', 'pellet', 'CCD4E0'],
        ['eps_wet_beads', 'wet', 'D0DAED'],
        ['eps_beads', 'pellet', 'DBE4E9'],
        ['sbr_coagulum', 'wet', 'CFB69D'],
        ['sbr_dewatered_crumb', 'raw', 'BA9987'],
        ['sbr_dry_crumb', 'powder', 'AF9078'],
        ['sbr_bale', 'bale', 'D1B19C'],
        ['pp_homopolymer_raw_powder', 'raw', 'C8B784'],
        ['pp_homopolymer_powder', 'powder', 'C8B784'],
        ['pp_homopolymer_pellet', 'pellet', 'C8B784'],
        ['pp_random_raw_powder', 'raw', 'BCABC9'],
        ['pp_random_powder', 'powder', 'BCABC9'],
        ['pp_random_pellet', 'pellet', 'BCABC9'],
        ['pp_impact_raw_powder', 'raw', '9CB0C5'],
        ['pp_impact_powder', 'powder', '9CB0C5'],
        ['pp_impact_pellet', 'pellet', '9CB0C5'],
        ['cast_film_roll', 'film', '96C8CF'],
        ['thermoforming_sheet', 'sheet', 'ADCBE3'],
        ['plastic_fuel_tank', 'tank', 'C1A174'],
        ['foam_padding', 'tray', 'E2EBE9'],
        ['pvc_soft_film', 'film', 'A1B6DC'],
        ['faux_leather', 'sheet', 'BA826D'],
        ['plastic_tray', 'tray', '89B8B0'],
        ['thermoformed_box', 'tray', 'ABBED7'],
        ['milled_rubber', 'sheet', '907E83'],
        ['uncured_rubber_sheet', 'sheet', '625B6A'],
        ['reinforced_rubber_belt', 'belt', '716874'],
        ['rubber_tire', 'belt', '716A6D'],
        ['xlpe_insulation', 'film', 'DE9867'],
        ['reinforced_rubber_sheet', 'sheet', '898294'],
        ['sheet_die', 'die', '9AABC0'],
        ['tank_mold', 'die', 'B3A384'],
        ['package_mold', 'die', '9DBBA6'],
        ['tray_mold', 'die', '9FBACA'],
        ['tire_mold', 'die', 'AAA2BC'],
        ['packaging_film', 'film', 'C5D6E6'],
        ['bulk_bag', 'bale', 'E3CA96'],
        ['stretch_wrap', 'film', 'ACBBDA'],
        ['pvc_profile', 'sheet', 'ABBCCC'],
        ['helmet_mold', 'die', 'A7ABB7'],
    ];

    const PANELS = [
        ['foam_insulation_board', 'D9E7EC'],
        ['pvc_flooring', '94A9A9'],
        ['asphalt_road', '4B4F54'],
    ];

    function pipe(g, x0, x1, y, color) {
        g.rect(x0, y, x1, y + 4, iron);
        g.rect(x0, y + 1, x1, y + 2, dark(color, 0.25));
        g.rect(x0, y + 1, x1, y + 1, light(color, 0.26));
    }

    function disc(g, cx, cy, radius, color) {
        for (let y = -radius; y <= radius; y++) {
            const half = Math.floor(Math.sqrt(radius * radius - y * y));
            g.rect(cx - half, cy + y, cx + half, cy + y, color);
        }
    }

    function chamber(g, kind, color, frame) {
        const w = g.w, h = g.h;
        const idle = frame < 0, center = Math.floor(w / 2);
        const metal = dark(color, 0.49), glint = light(color, 0.42);
        if (idle) {
            g.rect(0, 0, w - 1, h - 1, chamberGlass);
            g.rect(0, 0, w - 1, 3, [28, 45, 53]);
        }
        if (kind === 'rotor') {
            const radius = Math.floor(Math.min(w * 0.15, h * 0.36));
            for (const x of [Math.floor(w / 3), Math.floor(w * 2 / 3)]) {
                if (idle) disc(g, x, 13, radius + 2, iron);
                disc(g, x, 13, radius, metal);
                const angle = (idle ? 0 : frame) * Math.PI / 8 * (x < center ? 1 : -1);
                for (let spoke = 0; spoke < 4; spoke++) {
                    const phase = angle + spoke * Math.PI / 2;
                    for (let d = 2; d < radius; d++) {
                        g.px(x + d * Math.cos(phase), 13 + d * Math.sin(phase), color);
                        g.px(x + d * Math.cos(phase) + 1, 13 + d * Math.sin(phase), metal);
                    }
                }
                disc(g, x, 13, 2, glint);
            }
        } else if (kind === 'coil' || kind === 'exchanger') {
            const start = Math.floor(w * 0.14), end = w - 1 - start;
            for (let row = 0; row < 5; row++) {
                const y = 5 + 4 * row;
                const joint = row % 2 === 0 ? end : start;
                if (idle) {
                    g.rect(start, y, end, y + 1, metal);
                    if (row < 4) g.rect(joint, y, joint, y + 4, color);
                } else {
                    const delta = (8 * frame + row * 11) % (end - start - 5);
                    const x = row % 2 === 0 ? start + delta : end - delta - 4;
                    g.rect(x, y, x + 4, y, glint);
                }
            }
        } else if (kind === 'column') {
            const step = Math.floor(w / 6);
            for (const x of [center - step * 2, center, center + step * 2]) {
                if (idle) {
                    const r = Math.max(3, Math.floor(step * 0.7));
                    disc(g, x, 6, r, color);
                    g.rect(x - r, 6, x + r, 23, metal);
                    g.rect(x - r + 1, 7, x - r + 2, 23, color);
                    for (let y = 9; y < 24; y += 4) g.rect(x - r, y, x + r, y, iron);
                } else {
                    const y = 22 - (frame * 3 + x) % 16;
                    g.px(x, y, glint);
                    g.px(x + 1, y + 1, color);
                }
            }
        } else if (kind === 'rollers') {
            const rollers = [Math.floor(w * 0.28), center, Math.floor(w * 0.72)];
            if (idle) {
                g.rect(6, 23, w - 7, 25, shell);
                g.rect(7, 15, w - 8, 17, dark(color, 0.24));
                g.rect(7, 15, w - 8, 15, glint);
            }
            for (const x of rollers) {
                const y = x === center ? 9 : 18;
                if (idle) disc(g, x, y, 7, iron);
                disc(g, x, y, 5, shell);
                const angle = Math.max(0, frame) * Math.PI / 4;
                g.px(x + 3 * Math.cos(angle), y + 3 * Math.sin(angle), edge);
                disc(g, x, y, 1, metal);
            }
            if (!idle) {
                for (let x = 10 + frame; x < w - 10; x += 8) g.px(x, 15, glint);
            }
        } else if (kind === 'stacker') {
            const crane = idle ? center : center + 8 * ((frame % 7) - 3);
            if (idle) {
                g.rect(8, 3, w - 9, 4, shell);
                g.rect(12, 4, 14, 24, metal);
                g.rect(w - 15, 4, w - 13, 24, metal);
                g.rect(center - 28, 24, center + 27, 25, shell);
                for (const x of [center - 13, center, center + 13]) {
                    g.rect(x - 4, 17, x + 4, 23, metal);
                    g.rect(x - 3, 18, x + 3, 18, color);
                }
            }
            g.rect(15, 6, w - 16, 14, chamberGlass);
            g.rect(crane - 4, 6, crane + 5, 7, color);
            g.rect(crane, 8, crane + 1, 11, shell);
            g.rect(crane - 4, 11, crane + 5, 12, edge);
            g.px(crane - 4, 13, glint);
            g.px(crane + 5, 13, glint);
        } else if (kind === 'molder') {
            if (idle) {
                g.rect(center - 24, 8, center + 24, 9, shell);
                g.rect(center - 24, 23, center + 24, 24, iron);
                g.rect(center - 1, 2, center + 1, 17, glint);
            }
            const gap = idle ? 8 : 2 + Math.floor(6 * Math.abs(4 - frame) / 4);
            for (const side of [-1, 1]) {
                const x = center + gap * side;
                const limit = x + side * 11;
                g.rect(Math.min(x, limit), 11, Math.max(x, limit), 21, metal);
                g.rect(Math.min(x, limit), 11, Math.max(x, limit), 12, edge);
                g.rect(x, 13, x, 19, color);
            }
            if (!idle) {
                g.rect(center - 1, 13, center + 1, 21, color);
                g.px(center, 14, glint);
            }
        } else if (kind === 'press') {
            const platen = frame < 0 ? 6 : 6 + Math.round(9 * Math.sin(Math.PI * frame / 8));
            if (idle) {
                g.rect(center - 20, 22, center + 20, 25, metal);
                for (const x of [center - 18, center + 16]) g.rect(x, 2, x + 2, 21, shell);
                g.rect(center - 12, 17, center + 12, 21, dark(color, 0.24));
            } else {
                g.rect(center - 3, 1, center + 3, platen, shell);
                g.rect(center - 14, platen, center + 14, platen + 2, edge);
                g.rect(center - 12, platen + 3, center + 12, 21, color);
                g.rect(center - 12, platen + 3, center + 12, platen + 3, glint);
            }
        } else {
            if (idle) {
                g.rect(6, 18, w - 7, 23, metal);
                g.rect(5, 23, w - 6, 24, color);
                if (kind === 'agitator') {
                    g.rect(center - 1, 2, center + 1, 20, edge);
                    g.rect(center - 7, 19, center + 7, 21, shell);
                }
            } else {
                for (let x = 7; x < w - 7; x += 4) {
                    const y = 21 - (x * 7 + frame * (kind === 'bed' ? 3 : 2)) % 13;
                    g.px(x, y, color);
                    if ((x + frame) % 3 === 0) g.px(x + 1, y, glint);
                }
            }
        }
    }

    function drawPanel(id, fIn, fOut, kind, color) {
        const g = new G(176, 60);
        const left = 26 + 15 * fIn, right = 151 - 15 * fOut, w = right - left - 7;
        const windowX = left + 4;
        const accent = dark(color, 0.25);
        g.rect(16, 1, 169, 20, iron);
        g.grain(17, 2, 168, 19, [67, 80, 89], 32, 0.11);
        g.bevel(16, 1, 169, 20, edge, iron);
        g.rect(18, 12, 167, 13, accent);
        for (let x = 20; x < 166; x += 8) g.px(x, 7, [92, 110, 117]);
        pipe(g, 18, 166, 37, accent);
        for (let i = 0; i < fIn + fOut; i++) {
            const x = i < fIn ? 20 + 15 * i : 152 - 15 * (fIn + fOut - 1 - i);
            const cold = i < fIn ? [115, 169, 192] : [199, 157, 106];
            g.rect(x - 2, 21, x + 12, 55, iron);
            g.bevel(x - 2, 21, x + 12, 55, shell, iron);
            g.rect(x - 1, 22, x + 11, 24, cold);
            g.rect(x - 1, 53, x + 11, 54, dark(cold, 0.45));
        }
        g.rect(left, 20, right, 55, shell);
        g.grain(left + 1, 21, right - 1, 54, shell, 67, 0.15);
        g.bevel(left, 20, right, 55, edge, iron);
        g.bevel(windowX - 1, 23, right - 3, 52, iron, edge);
        g.px(left + 2, 22, edge);
        g.px(right - 2, 22, accent);
        g.rect(left + 6, 21, right - 6, 22, accent);
        const base = new G(w, 28);
        chamber(base, kind, color, -1);
        g.draw(base, windowX, 24);
        IUCEGui.save(g, 'gui/process/schematic/' + id + '.png');
        const sheet = new G(w, 28 * 9);
        sheet.rect(1, 26, w - 2, 26, color);
        for (let f = 0; f < 8; f++) {
            const frame = new G(w, 28);
            chamber(frame, kind, color, f);
            sheet.draw(frame, 0, 28 * (f + 1));
        }
        IUCEGui.save(sheet, 'gui/process/schematic/' + id + '_progress.png');
    }

    function drawFront(g, kind, color, seed, frame) {
        A.casing(g, seed);
        g.rect(3, 12, 12, 13, iron);
        g.rect(4, 12, 9, 12, dark(color, 0.25));
        const glass = [32, 40, 47];
        A.recess(g, 3, 4, 12, 11, glass);
        g.rect(4, 4, 11, 4, dark(color, 0.18));
        if (kind === 'rotor') {
            A.roundWindow(g, 7, 8, 3.2, A.blades(3, Math.max(0, frame) * 15, color, glass));
        } else if (kind === 'rollers') {
            for (const x of [5, 9]) {
                disc(g, x, 8, 2, dark(color, 0.33));
                g.px(x - 1, 7 + Math.max(0, frame) % 3, color);
            }
            g.rect(5, 10, 10, 10, color);
        } else if (kind === 'molder' || kind === 'press') {
            const y = frame < 0 ? 6 : 6 + Math.round(Math.sin(frame * Math.PI / 8) * 3);
            g.rect(7, 5, 8, y, shell);
            g.rect(5, y, 10, y + 1, color);
            g.rect(5, 10, 10, 10, edge);
        } else if (kind === 'coil' || kind === 'exchanger') {
            for (let y = 6; y <= 10; y += 2) {
                g.rect(5, y, 10, y, dark(color, 0.33));
                if (frame >= 0) g.px(5 + (frame + y) % 6, y, color);
            }
        } else {
            for (const x of [5, 8]) {
                g.rect(x, 6, x + 1, 10, dark(color, 0.39));
                if (frame >= 0) g.px(x + 1, 6 + (frame + x) % 5, color);
            }
        }
        A.lamp(g, 11, 12, frame >= 0);
    }

    function sprite(g, kind, color, seed) {
        const rim = dark(color, 0.63), shadow = dark(color, 0.27), bright = light(color, 0.46);
        if (kind === 'film') {
            g.rect(4, 4, 11, 12, rim);
            g.rect(5, 4, 11, 10, color);
            g.rect(5, 4, 10, 5, bright);
            g.rect(5, 10, 12, 11, shadow);
            disc(g, 11, 8, 3, shadow);
            disc(g, 11, 8, 2, bright);
            disc(g, 11, 8, 1, rim);
        } else if (kind === 'sheet') {
            for (let y = 5; y <= 10; y++) {
                const x = 8 - Math.floor((y - 4) * 0.85);
                g.rect(x, y + 2, x + 8, y + 2, rim);
                g.rect(x, y, x + 8, y, y < 7 ? bright : color);
            }
            g.rect(3, 11, 11, 11, shadow);
        } else if (kind === 'tray' || kind === 'die' || kind === 'tank') {
            g.rect(3, 6, 12, 12, rim);
            g.rect(4, 5, 11, 10, color);
            g.rect(4, 5, 11, 5, bright);
            g.rect(4, 10, 11, 11, shadow);
            if (kind === 'tank') {
                g.rect(9, 3, 11, 5, rim);
                g.rect(9, 3, 11, 3, edge);
                g.rect(5, 7, 6, 9, bright);
            } else {
                g.rect(5, 6, 10, 9, shadow);
                g.rect(6, 7, 9, 8, rim);
                g.rect(6, 9, 9, 9, bright);
            }
        } else if (kind === 'belt') {
            disc(g, 8, 8, 6, rim);
            disc(g, 8, 7, 5, shadow);
            g.rect(5, 4, 10, 4, color);
            g.rect(5, 11, 10, 11, color);
            for (let x = 4; x <= 12; x += 2) g.px(x, 5, bright);
            g.rect(6, 6, 9, 9, [0, 0, 0, 0]);
        } else if (kind === 'initiator') {
            g.rect(5, 4, 10, 13, rim); g.rect(6, 5, 9, 12, color);
            g.rect(5, 2, 10, 4, shell); g.rect(5, 2, 10, 2, edge);
            g.rect(6, 7, 9, 9, bright); g.rect(6, 10, 9, 12, shadow);
            g.px(6, 5, edge);
        } else if (kind === 'bale') {
            g.rect(3, 6, 12, 12, rim);
            g.rect(4, 5, 12, 10, color);
            g.rect(5, 4, 11, 5, bright);
            g.rect(4, 11, 12, 11, shadow);
            for (const x of [5, 10]) {
                g.rect(x, 5, x, 12, [69, 78, 82]);
                g.px(x, 5, [153, 164, 166]);
            }
        } else if (kind === 'strand') {
            for (let i = 0; i < 3; i++) {
                for (let x = 3; x <= 12; x++) {
                    const y = 5 + 3 * i + Math.round(Math.sin(x * 0.5 + i));
                    g.px(x, y + 1, rim);
                    g.px(x, y, color);
                    if (x % 3 === 0) g.px(x, y, bright);
                }
            }
        } else {
            const rand = A.rng(seed);
            g.rect(5, 12, 11, 13, rim);
            for (let i = 0; i < 34; i++) {
                const x = 2 + Math.floor(rand() * 12);
                const peak = 4 + Math.floor(Math.abs(x - 8) * 0.9);
                const y = peak + Math.floor(rand() * (14 - peak));
                if (kind === 'pellet') g.rect(x, y + 1, x + 1, y + 1, rim);
                g.px(x, y, i % 3 === 0 ? bright : shadow);
                if (kind === 'pellet' || kind === 'wet') g.px(x + 1, y, color);
                if (kind === 'raw' && i % 4 === 0) g.px(x, y - 2, bright);
            }
        }
    }

    function drawMaterial(id, tint, seed) {
        const color = hex(tint);
        const tile = A.paint(g => {
            g.rect(0, 0, 15, 15, color);
            A.noise(g, 0, 0, 15, 15, dark(color, 0.30), light(color, 0.23), seed, 0.5, id === 'asphalt_road' ? 0.35 : 0.12);
            if (id === 'pvc_flooring') {
                g.rect(0, 15, 15, 15, dark(color, 0.27));
                g.rect(15, 0, 15, 15, dark(color, 0.27));
                g.rect(0, 0, 14, 0, light(color, 0.3));
                g.rect(0, 1, 0, 14, light(color, 0.3));
            }
        });
        A.save(tile, 'block/' + id + '.png');
    }

    function paint() {
        PANELS.forEach(([id, tint], seed) => drawMaterial(id, tint, seed + 650));
        MACHINES.forEach(([id, fi, fo, kind, tint], seed) => {
            const color = hex(tint), path = 'block/machine/process/' + id + '_front';
            A.save(A.paint(g => drawFront(g, kind, color, seed + 241, -1)), path + '.png');
            A.save(A.paint((g, frame) => drawFront(g, kind, color, seed + 241, frame), 8), path + '_active.png', 3);
            drawPanel(id, fi, fo, kind, color);
        });
        ITEMS.forEach(([id, kind, tint], seed) => {
            A.save(A.paint(g => sprite(g, kind, hex(tint), seed + 462)), 'item/component/' + id + '.png');
        });
    }
    window.IUCEPolyethylene = {paint, machines: MACHINES.map(row => row[0]), items: ITEMS.map(row => row[0])};
})();
