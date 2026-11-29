---
title: 石油化工总览
category: petro
order: 10
icon: iuce:seismic_scanner
items: iuce:seismic_scanner
---

石油化工从找油开始：先用地震勘探仪找到油藏，再用抽油机把井液抽上来，分离成原油和伴生气，最后送去炼油和裂解。

还没找到油藏时，可以先用干馏炉从油页岩里炼出页岩油，把后面的炼油线跑起来。

{flow: iuce:oil_shale -> @iuce:retort_furnace -> iuce:spent_shale}

原油的炼制先后经过电脱盐罐、加热炉和常压塔，分成炼厂气、石脑油、柴油和常压渣油。常压渣油再进减压塔分出蜡油和减压渣油，减压渣油送去延迟焦化，蜡油在炭黑反应炉里做成炭黑。多出来的燃料气可以送进燃气发电机发电。

原油多了以后，可以建一座常压蒸馏塔，一次做完脱盐、加热和分馏；塔建得越高，分出的馏分越多。

常压蒸馏产出的石脑油，以及天然气处理产出的乙烷或丙烷，可以送入蒸汽裂解炉。裂解气经过急冷、压缩、碱洗干燥和深冷，再依次分出甲烷、氢气、乙烯、丙烯和混合碳四。脱丁烷塔将重馏分再分为裂解汽油和燃料油。

## 本章页面

{cards: petro/pumpjack, petro/three_phase_separator, petro/gas_processing_unit, petro/desalter, petro/fired_heater, petro/atmospheric_column_small, petro/atmospheric_distillation_tower, petro/vacuum_column, petro/delayed_coker, petro/carbon_black_reactor, petro/gas_power_plant, petro/retort_furnace, petro/cracking_furnace}

## 裂解与分馏

{cards: petro/ethylene_cracker, petro/quench_boiler, petro/cracked_gas_compressor, petro/caustic_drying_tower, petro/cracker_cold_box, petro/demethanizer, petro/deethanizer, petro/depropanizer, petro/debutanizer, petro/butadiene_extractor, petro/aromatics_unit, petro/styrene_unit}

> [!TIP]
> 地震勘探仪右键打开以自己为中心 9×9 区块的储量图，最富的区块会闪烁标出。
