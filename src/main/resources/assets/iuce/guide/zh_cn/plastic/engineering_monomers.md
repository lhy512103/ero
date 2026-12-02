---
title: 工程塑料原料
category: plastic
order: 54
icon: iuce:pta_powder
items: iuce:px_separator, iuce:pta_oxidizer, iuce:pta_hydrorefiner, iuce:eo_reactor, iuce:eo_hydrator, iuce:carbonate_reactor, iuce:dmc_column, iuce:dpc_reactor, iuce:cumene_reactor, iuce:phenol_unit, iuce:bpa_reactor, iuce:ammoxidation_reactor, iuce:cyclohexane_reactor, iuce:ka_oil_oxidizer, iuce:adipic_acid_reactor, iuce:adiponitrile_reactor, iuce:hmda_reactor, iuce:mma_oxidizer, iuce:mma_esterifier, iuce:silicon_furnace, iuce:methyl_chloride_reactor, iuce:direct_process_reactor, iuce:silane_hydrolyzer, iuce:ech_unit, iuce:crude_pta, iuce:pta_powder, iuce:adipic_acid, iuce:bisphenol_a, iuce:industrial_silicon, iuce:ammonium_sulfate, iuce:ammoxidation_catalyst
---

## 聚酯

从裂解汽油回收二甲苯，经对二甲苯分离、氧化和加氢精制得到 PTA。氧化反应用醋酸，回收的醋酸蒸汽可以接回洗涤塔循环使用。另一支线让乙烯经氧化和水合变成乙二醇。

{recipe: iuce:px_separator/para_xylene, iuce:pta_oxidizer/crude_pta, iuce:pta_hydrorefiner/pta_powder, iuce:eo_reactor/ethylene_oxide, iuce:eo_hydrator/ethylene_glycol}

## ABS、尼龙和有机玻璃

丙烯经过氨氧化得到丙烯腈，副产硫酸铵可送干燥器加工成骨粉。苯的加氢和氧化支线先生成己二酸，再走己二腈和己二胺两步。抽余碳四的氧化产物与甲醇汇合，得到有机玻璃原料。

{recipe: iuce:ammoxidation_reactor/acrylonitrile, iuce:adipic_acid_reactor/adipic_acid, iuce:hmda_reactor/hexamethylenediamine, iuce:mma_esterifier/methyl_methacrylate}

## 聚碳酸酯、有机硅与环氧

环氧乙烷和二氧化碳首先生成碳酸乙烯酯，接着与甲醇、苯酚依次加工。异丙苯线同时供应苯酚和丙酮，供双酚 A 装置使用。有机硅线通过工业硅和氯甲烷制备粗单体，经精馏后水解。氯化氢可回到氯甲烷反应器，差额由氯化氢合成炉补足。

{recipe: iuce:dpc_reactor/diphenyl_carbonate, iuce:bpa_reactor/bisphenol_a, iuce:silane_hydrolyzer/siloxane, iuce:ech_unit/epichlorohydrin}

现实中的工程塑料工厂经常把副产物分离后送回上游。游戏中也可以先让各台机器使用独立的补料罐，接通回流后再缩小新料供应。
