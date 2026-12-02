---
title: 聚乙烯三条路线
category: plastic
order: 4
icon: iuce:ldpe_film_pellet
items: iuce:pe_tubular_reactor, iuce:pe_slurry_reactor, iuce:fluidized_bed_reactor, iuce:air_rectifier, iuce:pe_cable_initiator, iuce:pe_cycle_compressor, iuce:pe_flash_drum, iuce:pe_high_pressure_compressor, iuce:pe_high_pressure_separator, iuce:pe_low_pressure_separator, iuce:pe_primary_compressor, iuce:polymer_degasser
---

裂解乙烯和生物乙烯都能接入这三条路线。原有溶剂油产线继续产出 HDPE 注塑级。

## 高压管式法

{flow: ~iuce:ethylene -> @iuce:pe_primary_compressor -> @iuce:pe_high_pressure_compressor -> @iuce:pe_tubular_reactor -> @iuce:pe_high_pressure_separator -> @iuce:pe_low_pressure_separator -> @iuce:strand_pelletizer}

普通引发剂出薄膜级，电缆级引发剂出电缆级。两级分离排出的含蜡乙烯汇入除蜡冷却器，回收气接回一次压缩机。超高压压缩机和管式反应器需要 EV 供电。

{recipe: iuce:pe_cable_initiator}
{recipes: pe_tubular_reactor}

## 淤浆法

{flow: ~iuce:hexane -> @iuce:pe_slurry_reactor -> @iuce:pe_flash_drum -> @iuce:centrifuge -> @iuce:dryer -> @iuce:compounding_extruder -> @iuce:strand_pelletizer}

工艺设计台可写九种卡。列从高到低是分子量设置。

| 共聚单体 | 高 | 中 | 低 |
| --- | --- | --- | --- |
| 无 | 管材 | 吹塑 | 注塑 |
| 丁烯 | 管材 | 吹塑 | 注塑 |
| 己烯 | 薄膜 | 薄膜 | 注塑 |

离心机的己烷母液送入溶剂回收塔。每批加注 1,000 mB，塔回送 980 mB，维持生产只需补充 20 mB，并清出副产聚乙烯蜡。

{recipes: pe_slurry_reactor}

## 气相法

{flow: @iuce:air_rectifier -> @iuce:pe_cycle_compressor -> @iuce:fluidized_bed_reactor -> @iuce:polymer_degasser -> @iuce:compounding_extruder -> @iuce:strand_pelletizer}

启动时把 500 mB 氮气送入循环气压缩机。流化床排出的热循环气经冷却和压缩返回；脱气仓另外消耗少量氮气。丁烯卡出 HDPE 薄膜级，己烯卡出 LLDPE 薄膜级。

{recipes: fluidized_bed_reactor}
