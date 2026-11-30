---
title: 大型装置结构方块
category: machines
order: 205
icon: iuce:column_shell
items: iuce:column_shell, iuce:column_manway, iuce:column_head, iuce:column_skirt, iuce:reactor_jacket, iuce:agitator_drive, iuce:exchanger_shell, iuce:compressor_casing, iuce:coupling_guard, iuce:furnace_wall, iuce:radiant_coil, iuce:burner_block, iuce:furnace_peephole, iuce:convection_bank, iuce:stack_segment, iuce:tank_wall, iuce:tank_roof, iuce:spiral_stair, iuce:silo_hopper, iuce:bucket_elevator, iuce:bund_wall, iuce:steel_column, iuce:cross_bracing, iuce:pipe_rack, iuce:insulated_pipe, iuce:valve_station, iuce:hazard_plate, iuce:louver_vent, iuce:film_die_block, iuce:bubble_cage, iuce:nip_roll, iuce:collapsing_frame, iuce:barrel_heater, iuce:cooling_trough, iuce:haul_off, iuce:platen, iuce:tie_bar, iuce:hopper_dryer, iuce:arched_window, iuce:cornice, iuce:copper_roof, iuce:clock_face, iuce:floodlight, iuce:aviation_light
---

石化联合装置、成型线、筒仓、罐区和钟楼都用这些方块搭建。每块都对应装置上的一个真实部件，按结构投影摆好后，成型前就能看出整台装置的样子。装置成型后这些方块会隐藏，换成完整的三维模型，占位和模型一致，不会穿模。

这些方块也可以单独当建材用。

## 塔器与容器

{items: iuce:column_shell, iuce:column_manway, iuce:column_head, iuce:column_skirt, iuce:reactor_jacket, iuce:agitator_drive, iuce:exchanger_shell, iuce:compressor_casing, iuce:coupling_guard}

- {item:iuce:column_shell} 竖直叠放组成塔身；每隔几节换一块 {item:iuce:column_manway}。
- 塔顶放 {item:iuce:column_head}，塔底放 {item:iuce:column_skirt}。
- 反应器用 {item:iuce:reactor_jacket} 做筒体，顶上装 {item:iuce:agitator_drive}。

## 炉类

{items: iuce:furnace_wall, iuce:radiant_coil, iuce:burner_block, iuce:furnace_peephole, iuce:convection_bank, iuce:stack_segment}

裂解炉的炉膛由 {item:iuce:furnace_wall} 围成，内侧排 {item:iuce:radiant_coil}，底部是 {item:iuce:burner_block}，侧墙开 {item:iuce:furnace_peephole}。炉膛上方接 {item:iuce:convection_bank} 和 {item:iuce:stack_segment}。

## 储运

{items: iuce:tank_wall, iuce:tank_roof, iuce:spiral_stair, iuce:silo_hopper, iuce:bucket_elevator, iuce:bund_wall}

## 钢构与管廊

{items: iuce:steel_column, iuce:cross_bracing, iuce:pipe_rack, iuce:insulated_pipe, iuce:valve_station, iuce:hazard_plate, iuce:louver_vent}

## 成型设备

{items: iuce:film_die_block, iuce:bubble_cage, iuce:nip_roll, iuce:collapsing_frame, iuce:barrel_heater, iuce:cooling_trough, iuce:haul_off, iuce:platen, iuce:tie_bar, iuce:hopper_dryer}

## 钟楼与照明

{items: iuce:arched_window, iuce:cornice, iuce:copper_roof, iuce:clock_face, iuce:floodlight, iuce:aviation_light}

{item:iuce:floodlight} 和 {item:iuce:aviation_light} 本身会发光，可以用来照亮厂区。

> [!TIP]
> 不用手动备料：[施工机](machines/building) 会按材料清单把这些方块自动摆好。

## 配方

全部在工业工作台上用钢板围一圈合成，中间放对应的核心材料。

{recipe: iuce:column_shell, iuce:column_manway, iuce:column_head, iuce:column_skirt, iuce:reactor_jacket, iuce:agitator_drive, iuce:exchanger_shell, iuce:compressor_casing, iuce:coupling_guard, iuce:furnace_wall, iuce:radiant_coil, iuce:burner_block, iuce:furnace_peephole, iuce:convection_bank, iuce:stack_segment, iuce:tank_wall, iuce:tank_roof, iuce:spiral_stair, iuce:silo_hopper, iuce:bucket_elevator, iuce:bund_wall, iuce:steel_column, iuce:cross_bracing, iuce:pipe_rack, iuce:insulated_pipe, iuce:valve_station, iuce:hazard_plate, iuce:louver_vent, iuce:film_die_block, iuce:bubble_cage, iuce:nip_roll, iuce:collapsing_frame, iuce:barrel_heater, iuce:cooling_trough, iuce:haul_off, iuce:platen, iuce:tie_bar, iuce:hopper_dryer, iuce:arched_window, iuce:cornice, iuce:copper_roof, iuce:clock_face, iuce:floodlight, iuce:aviation_light}
