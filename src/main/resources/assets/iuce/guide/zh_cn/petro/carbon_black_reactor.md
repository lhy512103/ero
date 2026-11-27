---
title: 炭黑反应炉
category: petro
order: 26
icon: iuce:carbon_black_reactor
items: iuce:carbon_black_reactor, iuce:carbon_black
---

把[减压塔](petro/vacuum_column)分出的蜡油不完全燃烧，收集生成的炭黑。

## 规格

- 电压：HV，内部缓存 16000 EU
- 物品：输出 1 格
- 流体：输入 1 槽（8000 mB），无输出槽
- 升级槽：4 个
- 速度：每 100 tick 处理 250 mB 蜡油，耗电 128 EU/t

## 配方

{recipes: carbon_black_reactor}

每 250 mB 蜡油出 2 个炭黑。

## 产物去向

炭黑送进[密炼机](plastic/rubber_mixer)，4 个橡胶、1 个硫磺和 1 个炭黑密炼成 6 个混炼胶。

{items: iuce:carbon_black}

> [!TIP]
> 一台减压塔满负荷每秒分出 90 mB 蜡油，大约够两台炭黑反应炉用。

## 现实里是怎么做的

工业上大多用油炉法生产炭黑：先在反应炉前段烧燃料，造出一千多度的高温燃气，再把重质原料油喷进去。原料油在缺氧的高温下裂解，析出极细的炭粒，随后喷水急冷终止反应，最后用袋式过滤器把炭黑从烟气里收集下来。炭黑是橡胶最重要的补强剂，轮胎里大约有三成是炭黑。

## 合成

{recipe: iuce:carbon_black_reactor}
