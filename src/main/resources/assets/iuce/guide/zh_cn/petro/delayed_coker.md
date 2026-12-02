---
title: 延迟焦化
category: petro
order: 25
icon: iuce:delayed_coker
items: iuce:delayed_coker, iuce:petroleum_coke
---

把[减压塔](petro/vacuum_column)送来的减压渣油热裂解成石油焦、石油沥青和焦化气。

## 规格

- 电压：HV，内部缓存 16000 EU
- 物品：输出 1 格
- 流体：输入 1 槽，输出 2 槽（各 8000 mB）
- 升级槽：4 个
- 速度：每 200 tick 处理 1000 mB 减压渣油，耗电 256 EU/t

## 配方

{recipes: delayed_coker}

每 1000 mB 减压渣油出 4 个石油焦、250 mB 石油沥青和 200 mB 焦化气。

## 产物去向

- 焦化气可以回送[加热炉](petro/fired_heater)当燃料，每 100 mB 加热一批 1000 mB 原油。
- 石油焦是熔炉燃料，一个能烧 2400 tick，和焦炭一样。

{items: iuce:petroleum_coke}

> [!NOTE]
> 物品输出格或任意一个流体输出槽满了机器都会停，石油焦要及时取走，沥青和焦化气要接管道或储罐。

## 现实里是怎么做的

延迟焦化把减压渣油在加热炉里快速加热到五百度左右，趁它还来不及在炉管里结焦就送进高大的焦炭塔，裂解和结焦都“延迟”到塔里进行。油气从塔顶出去分馏成焦化气和焦化油，焦炭一层层留在塔里。两座焦炭塔轮流使用：一座进料时，另一座用蒸汽和冷却水降温，再用高压水把焦炭切碎排出。

## 合成

{recipe: iuce:delayed_coker}
