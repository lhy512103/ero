---
title: 塑料分选与回收
category: plastic
order: 59
icon: iuce:recycling_center
items: iuce:bag_opener, iuce:trommel_screen, iuce:magnetic_separator, iuce:eddy_current_separator, iuce:air_classifier, iuce:nir_sorter, iuce:color_sorter, iuce:float_sink_tank, iuce:friction_washer, iuce:hot_wash_tank, iuce:pyrolysis_furnace, iuce:pyrolysis_oil_hydrotreater, iuce:pet_glycolysis_reactor, iuce:recycling_center, iuce:sorting_station, iuce:mixed_plastic_flakes, iuce:screened_plastic, iuce:demagnetized_plastic, iuce:metal_free_plastic, iuce:rigid_plastic_flakes, iuce:mixed_plastic, iuce:pet_flakes, iuce:colored_pet_flakes, iuce:clear_pet_flakes, iuce:pet_recovered_monomer, iuce:dirty_pe_flakes, iuce:dirty_pp_flakes, iuce:dirty_pet_flakes, iuce:dirty_ps_flakes, iuce:wet_pe_flakes, iuce:wet_pp_flakes, iuce:wet_pet_flakes, iuce:wet_ps_flakes, iuce:clean_pe_flakes, iuce:clean_pp_flakes, iuce:clean_ps_flakes, iuce:recycled_pe_1, iuce:recycled_pe_2, iuce:recycled_pp_1, iuce:recycled_pp_2, iuce:recycled_pet_1, iuce:recycled_pet_2, iuce:recycled_ps_1, iuce:recycled_ps_2, iuce:wpc_floor, iuce:wpc_railing, iuce:trash_bin, iuce:traffic_barrier, iuce:sorting_belt, iuce:optical_scanner, iuce:shredder_housing
---

## 从废旧包装到分选料

破袋后用滚筒筛去泥沙、磁选除铁、涡电流分选除铝，最后用风选分出薄膜。硬质料用浮选时每 20 份有 6 份成为混合料。改用近红外分选，同样 20 份只剩 1 份混合料，其他分成聚丙烯和 PET。

{recipe: iuce:bag_opener/waste_packaging, iuce:float_sink_tank/mixed, iuce:nir_sorter/rigid}

## 物理回收

分类料片经过摩擦清洗和热洗，再进入装有真空脱挥段、过滤段的双螺杆挤出机。真空泵用管道接到控制器。普通一代料可以与新料按三比七掺混，也可以继续加工成二代料。二代料可做低端制品，或在破袋机里变成混合塑料。

透明 PET 瓶片可以直接送增粘反应器，回到瓶级。综合回收站能在一个结构里完成分选、清洗和造粒，混合塑料从背面的最后一个出料仓单独送出。

{recipe: iuce:friction_washer/pe, iuce:color_sorter/clear_pet, iuce:ssp_reactor/bottle_to_bottle}

{structure: recycling_center | 查看分选输送带、光学扫描器和独立的混合料出口。}

## 化学回收与分流

热解炉消耗混合塑料，产出裂解油、不凝气和炭黑。裂解油加氢精制后作为石脑油进入已有的裂解线。PET 瓶片也可以走醇解，回收单体再送打浆罐。

分流站默认从左侧送普通物品，混合塑料和二代料从右侧送出。过滤物品放在界面左侧，点击对应一行可切换去向。有多条匹配规则时，以排在最上面的一条为准。普通漏斗或物流接口从正面、背面和上下方进料，从左右出料。

{recipe: iuce:pyrolysis_furnace/oil, iuce:pyrolysis_oil_hydrotreater/cracking_feed, iuce:pet_glycolysis_reactor/recovered_monomer, iuce:sorting_station}

现实中，混合树脂和颜色污染都会压低再生料品质。游戏的分选工序显示固定比例，便于在建线时计算各个出口的吞吐。
