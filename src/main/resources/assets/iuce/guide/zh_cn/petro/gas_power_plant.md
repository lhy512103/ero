---
title: 燃气发电机
category: petro
order: 27
icon: iuce:gas_power_plant
items: iuce:gas_power_plant
---

用炼油和裂解的燃料副产物发电。

## 规格

- 电压：HV 输出，内部缓存 16000 EU
- 物品：无物品槽
- 流体：输入 1 槽（8000 mB），接受可燃气体和裂解燃料油
- 发电：256 EU/t，每 tick 烧 2 mB 燃料

每 1000 mB 燃料发 128000 EU，能烧 25 秒。

## 能烧什么

- [三相分离器](petro/three_phase_separator)分出的伴生气
- [天然气处理装置](petro/gas_processing_unit)分出的甲烷
- [常压塔（小）](petro/atmospheric_column_small)分出的炼厂气
- [延迟焦化](petro/delayed_coker)产出的焦化气
- [丁二烯抽提塔](petro/butadiene_extractor)产出的抽余碳四
- [脱丁烷塔](petro/debutanizer)产出的裂解燃料油

乙烯、氢气等其他可燃气体也能烧，但它们是后面化工的原料，拿来发电不划算。

> [!NOTE]
> 没有界面，用管道往里灌气，用 HV 导线把电接出去。内部缓存满了就停机，气体留在储罐里不会白烧。

## 现实里是怎么做的

燃气发电多用燃气轮机：压气机把空气压缩后送进燃烧室，和燃料气混合燃烧，高温高压的燃气冲击涡轮叶片带它旋转，再带动发电机。涡轮排出的烟气还有五六百度，联合循环电厂会用余热锅炉把它变成蒸汽，再推一台汽轮机发电。炼厂常用自产的燃料气发电，供全厂自用。

## 合成

{recipe: iuce:gas_power_plant}
