---
title: 双拉薄膜、纺丝与滚塑
category: plastic
order: 57
icon: iuce:bopet_film_roll
items: iuce:mdo_stretcher, iuce:tenter_frame, iuce:film_slitter, iuce:melt_spinner, iuce:draw_texturing_machine, iuce:rotomolder, iuce:glass_fiber_furnace, iuce:pultruder, iuce:compression_press, iuce:loom, iuce:biaxial_orientation_line, iuce:spinning_tower, iuce:cast_sheet, iuce:pp_cast_sheet, iuce:mdo_film, iuce:pp_mdo_film, iuce:bopp_film_roll, iuce:bopet_film_roll, iuce:finished_bopp_film_roll, iuce:finished_bopet_film_roll, iuce:polyester_poy, iuce:industrial_poy, iuce:nylon_poy, iuce:pp_poy, iuce:polyester_yarn, iuce:industrial_yarn, iuce:nylon_yarn, iuce:pp_yarn, iuce:filter_cloth, iuce:canvas, iuce:parachute_cloth, iuce:fabric_backing, iuce:glass_fiber, iuce:glass_fiber_cloth, iuce:frp_profile, iuce:frp_grating, iuce:copper_clad_laminate, iuce:aluminium_foil, iuce:solid_epoxy, iuce:plastic_float, iuce:rotomolded_tank, iuce:float_mold, iuce:boat_hull_mold, iuce:large_tank_mold, iuce:gear_mold, iuce:plastic_boat_hull, iuce:plastic_chest_boat, iuce:stretch_roll, iuce:tenter_rail, iuce:tenter_hood, iuce:spin_beam, iuce:quench_cabinet
---

## 双向拉伸

流延机换片材模头，将薄膜级 PET 或均聚聚丙烯制成铸片。然后纵拉、横拉、分切。横向拉伸机需要高压蒸汽、工艺水和冷却水公用工程。双向拉伸线可以将四台合并，机身可延长到 65、97 或 129 格。

{recipe: iuce:cast_film_line/sheet_pet, iuce:mdo_stretcher/pet, iuce:tenter_frame/pet, iuce:film_slitter/pet}

{structure: biaxial_orientation_line | 切换长度查看拉伸辊、拉幅区与成品出口。}

现实中的纵拉由不同速度的辊子完成，横拉则用夹链拉开膜的两侧。两道拉伸让薄膜在不同方向上都有更好的强度。

## 纺丝与织布

熔融纺丝机把切片拉成预取向丝，拉伸变形机继续加工为四种纱。纺丝塔还可以直接接 PET 熔体。织布机用不同纱线生产帆布、滤布、降落伞布和人造革布基。

{recipe: iuce:melt_spinner/pet, iuce:draw_texturing_machine/nylon, iuce:loom/canvas, iuce:loom/backing}

{structure: spinning_tower | 查看塔顶的纺丝箱体和冷却风柜。}

## 滚塑和玻纤

滚塑机以吹塑级 HDPE 粉为原料，换模具即可生产浮筒、大罐或船体。船体配上箱子、尼龙绳和硅橡胶密封件可装成塑料货船，带 27 格货舱，水中划行速度提高 25%。滚塑储罐可存 64 桶液体。玻璃拉成纤维后，可用环氧树脂拉挤成玻璃钢，也可织布后压制成环氧覆铜板。

{recipe: iuce:rotomolder/tank, iuce:pultruder/profiles, iuce:compression_press/copper_clad_laminate, iuce:plastic_chest_boat}
