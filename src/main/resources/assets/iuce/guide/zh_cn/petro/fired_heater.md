---
title: 加热炉
category: petro
order: 22
icon: iuce:fired_heater
items: iuce:fired_heater
---

烧燃料气把[电脱盐罐](petro/desalter)送来的脱盐原油加热成热原油，再送进[常压塔（小）](petro/atmospheric_column_small)。

## 规格

- 电压：HV，内部缓存 16000 EU
- 物品：无物品槽
- 流体：输入 2 槽，输出 1 槽（各 8000 mB）
- 升级槽：4 个
- 速度：每 50 tick 处理 1000 mB 脱盐原油，耗电 128 EU/t

## 配方

{recipes: fired_heater}

每 1000 mB 脱盐原油烧 100 mB 燃料气，产出 1000 mB 热原油。炼厂气、甲烷、伴生气和焦化气都可以当燃料。

## 燃料怎么接

- 常压塔自己分出的炼厂气就能烧：一台常压塔每处理 1000 mB 热轻质原油分出 100 mB 炼厂气，正好够加热下一批 1000 mB。
- 重质原油分出的炼厂气只有一半，不够的部分可以补[天然气处理装置](petro/gas_processing_unit)的甲烷，或直接烧[三相分离器](petro/three_phase_separator)分出的伴生气，也可以烧[延迟焦化](petro/delayed_coker)产出的焦化气。

> [!TIP]
> 本机每秒处理 400 mB，一台常压塔每秒只能处理 200 mB，所以一台加热炉要配两台常压塔。

## 现实里是怎么做的

常减压装置的管式加热炉分两段：下面的辐射段里燃烧器喷出火焰，竖直的炉管靠火焰和炉墙的辐射受热；上面的对流段装着带翅片的炉管，用烟气余热先预热原油。原油在炉管里被加热到三百五十度左右，一部分已经汽化，再以气液混合物进入常压塔。燃料通常就是炼厂自产的燃料气。

## 合成

{recipe: iuce:fired_heater}
