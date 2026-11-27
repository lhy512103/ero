---
title: 干馏炉
category: petro
order: 20
icon: iuce:retort_furnace
items: iuce:retort_furnace, iuce:oil_shale, iuce:spent_shale
---

隔绝空气加热油页岩，把其中的油母质裂解成页岩油。不需要找油藏，是石油化工的凑合入口。

{flow: iuce:oil_shale*4 -> @iuce:retort_furnace -> iuce:spent_shale*3}

## 规格

- 电压：MV，内部缓存 20000 EU
- 物品：输入 1 格，输出 1 格
- 流体：输入 0 槽，输出 1 槽（8000 mB）
- 升级槽：4 个

## 原料

{item:iuce:oil_shale} 在主世界 Y 40 到 Y 120 之间成片出现，常在山体和地表岩壁上露头，用镐采集。

{items: iuce:oil_shale, iuce:spent_shale}

## 配方

{recipes: retort_furnace}

每 4 块油页岩出 250 mB 页岩油和 3 份页岩渣。页岩渣在工作台里 4 份合成 2 个沙砾，不会堆在仓库里。

> [!NOTE]
> 页岩油产量不高，适合在找到油藏之前先把炼油线跑起来。
> 流体输出槽满了机器会停，记得接管道或储罐。

## 现实里是怎么做的

油页岩是含油母质的细粒沉积岩，本身不含液态石油。把它破碎后送进竖式干馏炉，从顶部加料、靠自重缓慢下沉；炉内依次经过预热段、干馏段（约 450–500 ℃）和冷却段。油母质在干馏段热解成油气，从炉顶引出，经冷凝回收得到页岩油，不凝气回炉作燃料。烧剩的页岩渣从底部排出，可用于铺路或制建材。

## 合成

{recipe: iuce:retort_furnace}
