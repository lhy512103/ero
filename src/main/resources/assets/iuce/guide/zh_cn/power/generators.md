---
title: 发电机
category: power
order: 20
icon: iuce:generator
items: iuce:generator, iuce:geothermal_generator, iuce:coal_fuel
---

## 火力发电机

{recipe: iuce:generator}

烧煤、木炭等熔炉燃料，输出 **10 EU/t**（低压）。它是电气化的起点，界面里还有一个电池槽，可以顺手给电池充电。

> [!TIP]
> 8 个煤粉压成 {item:iuce:coal_ball}，再用提取机做成 4 个 {item:iuce:coal_fuel}，热值比直接烧煤高得多。

## 地热发电机

{recipe: iuce:geothermal_generator}

消耗熔岩，输出 **20 EU/t**（低压）。一桶熔岩能烧 1000 tick，也就是 20 000 EU。

## 燃气发电机

烧炼厂气、甲烷、伴生气、焦化气等可燃气体，输出 **256 EU/t**（高压），每 1000 mB 气体发 128 000 EU。详见 [燃气发电机](petro/gas_power_plant)。

## 太阳能

不烧燃料的方案见 [太阳能阶梯](power/solar)。
