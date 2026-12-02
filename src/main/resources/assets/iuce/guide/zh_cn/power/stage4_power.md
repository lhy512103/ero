---
title: 裂变电站与极光塔
category: power
order: 51
icon: iuce:fission_power_plant
items: iuce:fission_power_plant, iuce:aurora_tower, iuce:generation_hatch_iv, iuce:generation_hatch_zpm, iuce:generation_hatch_uv, iuce:pressure_vessel_wall, iuce:control_rod_drive, iuce:cooling_tower_shell, iuce:ionization_coil, iuce:porcelain_insulator_stack, iuce:ceramic_kiln, iuce:porcelain_insulator, iuce:fuel_pellet, iuce:fuel_rod, iuce:spent_fuel_rod, iuce:recovered_uranium, iuce:vitrified_waste, iuce:fuel_reprocessor
---

## 裂变发电

在控制器建造页选择 17、25 或 33 格。三档额定功率分别为 8 192、131 072 和 524 288 EU/t，分别使用 IV、ZPM 和 UV 发电仓。给高档电站接降压变压器后再并入现有厂区。

燃料棒从物品仓输入，工艺水从流体仓输入，高压蒸汽从气体仓送走。缺水或蒸汽出口满时，电站降到额定功率的八分之一。燃料棒用完后送出乏燃料棒，后处理装置可回收铀并生成玻璃固化废料。旧裂变控制器和旧反应堆外壳可用来组装新控制器。

{recipe: iuce:fission_power_plant, iuce:fuel_rod, iuce:fuel_reprocessor/spent_fuel}

{structure: fission_power_plant | 切换三种规模查看容器、冷却塔与发电仓。}

## 极光塔

陶瓷窑生产瓷绝缘子。极光塔用瓷绝缘子串、电离线圈、光学级聚碳酸酯和 IV 配电设备建成。

塔每晚消耗 8 192 EU/t。通电时压制 128 格范围内敌对生物的自然生成，种植机按正午的三倍速度和白天的能耗运行。客户端设置可关闭塔顶的极光效果。室外作物仍按游戏原版的光照条件生长。

{recipe: iuce:ceramic_kiln/porcelain, iuce:aurora_tower}

{structure: aurora_tower | 查看电离线圈、绝缘子串和 IV 能源仓。}
