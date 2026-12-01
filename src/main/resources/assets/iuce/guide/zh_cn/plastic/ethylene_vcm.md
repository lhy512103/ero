---
title: 乙烯法氯乙烯
category: plastic
order: 7
icon: iuce:vcm_rectifier
items: iuce:ethylene_chlorinator, iuce:oxychlorination_reactor, iuce:edc_cracking_furnace, iuce:edc_distillation_column, iuce:edc_quench_boiler, iuce:vcm_rectifier
---

{flow: ~iuce:ethylene -> @iuce:ethylene_chlorinator -> @iuce:edc_distillation_column -> @iuce:edc_cracking_furnace -> @iuce:edc_quench_boiler -> @iuce:vcm_rectifier}

先跑直接氯化，用乙烯和氯气制二氯乙烷。裂解急冷后，把氯化氢接回氧氯化反应器。稳态每一批直接氯化配一批氧氯化，两批裂解共回收 500 mB 氯化氢，刚好供应一批氧氯化。

急冷锅炉消耗工艺水并输出高压蒸汽，蒸汽可以接入废热发电。精馏产品氯乙烯可接到原有的悬浮聚合线。

{recipes: ethylene_chlorinator}
{recipes: oxychlorination_reactor}
{recipes: edc_quench_boiler}
{recipes: vcm_rectifier}
