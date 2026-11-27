---
title: 减压塔
category: petro
order: 24
icon: iuce:vacuum_column
items: iuce:vacuum_column
---

在真空下继续蒸馏[常压塔（小）](petro/atmospheric_column_small)剩下的常压渣油，分成蜡油和减压渣油。

## 规格

- 电压：HV，内部缓存 16000 EU
- 物品：无物品槽
- 流体：输入 1 槽，输出 2 槽（各 8000 mB）
- 升级槽：4 个
- 速度：每 100 tick 处理 1000 mB 常压渣油，耗电 256 EU/t

## 配方

{recipes: vacuum_column}

每 1000 mB 常压渣油分出 450 mB 蜡油和 550 mB 减压渣油。

## 产物去向

- 蜡油送进[炭黑反应炉](petro/carbon_black_reactor)做炭黑。
- 减压渣油送进[延迟焦化](petro/delayed_coker)。

[常压蒸馏塔](petro/atmospheric_distillation_tower)分出的重柴油也能送进减压塔，每 1000 mB 分出 700 mB 蜡油和 300 mB 减压渣油。

> [!TIP]
> 一台减压塔每秒处理 200 mB 常压渣油，能吃下四台常压塔处理轻质原油时的渣油，处理重质原油时大约只够两台。

## 现实里是怎么做的

常压渣油里的组分沸点太高，在常压下继续加热会先裂解结焦。减压塔用蒸汽抽空器把塔顶抽到几十毫米汞柱的真空，沸点随之降低，渣油再经加热炉升温后进塔，就能在不结焦的温度下把较轻的部分蒸出来。为了减小压降，减压塔多用规整填料代替塔盘，塔身也比常压塔粗。侧线抽出的蜡油是催化裂化和加氢裂化的原料，塔底的减压渣油送去焦化或做沥青。

## 合成

{recipe: iuce:vacuum_column}
