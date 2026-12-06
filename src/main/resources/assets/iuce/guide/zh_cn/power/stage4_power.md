---
title: 裂变电站与极光塔
category: power
order: 51
icon: iuce:fission_power_plant
items: iuce:fission_power_plant, iuce:station_busbar, iuce:aurora_tower, iuce:generation_hatch_iv, iuce:generation_hatch_zpm, iuce:generation_hatch_uv, iuce:pressure_vessel_wall, iuce:control_rod_drive, iuce:cooling_tower_shell, iuce:ionization_coil, iuce:porcelain_insulator_stack, iuce:ceramic_kiln, iuce:porcelain_insulator, iuce:fuel_pellet, iuce:fuel_rod, iuce:spent_fuel_rod, iuce:recovered_uranium, iuce:vitrified_waste, iuce:fuel_reprocessor
---

## 裂变发电

在控制器建造页选择厂区进深，控制器在正门中央。65 格档是 81×65×58 格的滨海单机组电站，不建冷却塔，海水取水池和泵房在厂区后方。97 格档是 141×97×85 格的内陆单机组电站，一座双曲线冷却塔和主变、开关场分在厂区两侧。129 格档是 201×129×101 格的双机组电站，两座安全壳、两座冷却塔、主排风烟囱、培训中心和开关场沿厂区道路排开。尺寸顺序为宽、深、高，搭建时需要加载整个厂区。

三档全厂额定功率分别为 393 216、10 485 760 和 92 274 688 EU/t。对应的 IV、ZPM 和 UV 发电仓集中在正面配电排，分别有 3、5、11 个出线口。接齐各路母线才能用足全厂出力。每个发电仓支持同电压 16 倍的总吞吐。每个发电仓可单独接一条电站汇流母线，每条最多输送 8 388 608 EU/t。母线保留发电仓电压；在支路接变压器降压，再分送到能接收对应电压的机器。最大档每路满载可带 64 台设为 IV 的 IV 变压器。

每轮运行 2 400 tick，每路消耗一根燃料棒并产生一根乏燃料棒。启动时可以从多个物品仓凑齐这一轮的燃料。工艺水从流体仓输入，高压蒸汽从气体仓送走。缺水或蒸汽出口满时，机组降到额定功率的八分之一。乏燃料后处理可回收铀并生成玻璃固化废料。旧裂变控制器和旧反应堆外壳可用来组装新控制器。

{recipe: iuce:station_busbar, iuce:fission_power_plant, iuce:fuel_rod, iuce:fuel_reprocessor/spent_fuel}

{structure: fission_power_plant | 切换三个厂区，分别查看取水设施、汽机大厅与出线口。}

## 极光塔

陶瓷窑生产瓷绝缘子。极光塔用瓷绝缘子串、电离线圈、光学级聚碳酸酯和 IV 配电设备建成。

塔每晚消耗 8 192 EU/t。通电时压制 128 格范围内敌对生物的自然生成，种植机按正午的三倍速度和白天的能耗运行。客户端设置可关闭塔顶的极光效果。室外作物仍按游戏原版的光照条件生长。

{recipe: iuce:ceramic_kiln/porcelain, iuce:aurora_tower}

{structure: aurora_tower | 查看电离线圈、绝缘子串和 IV 能源仓。}
