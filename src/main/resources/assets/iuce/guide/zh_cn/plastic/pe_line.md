---
title: 生物基聚乙烯
category: plastic
order: 3
icon: iuce:hdpe_injection_pellet
items: iuce:pe_powder
---

生物基聚乙烯沿用溶剂油路线，造粒后得到 HDPE 注塑级，仍可用于原有的管材、薄膜、滴灌带和电线护套配方。专用牌号见[聚乙烯三条路线](plastic/polyethylene)。

{flow: ~iuce:ethylene*500 -> @iuce:polymerization_reactor -> @iuce:centrifuge -> @iuce:dryer -> iuce:pe_powder}

## 步骤

1. **催化剂**：[催化剂配制罐](plastic/catalyst_prep_tank) 用纯铝粉、氯气和溶剂油配制聚烯烃催化剂。
2. **聚合**：[聚合釜](plastic/polymerization_reactor) 插入聚乙烯工艺卡，输入乙烯和溶剂油，得到聚乙烯浆液；未反应的乙烯会循环输出。
3. **离心**：[离心机](plastic/centrifuge) 把浆液分成湿聚乙烯粉和母液。
4. **干燥**：[干燥器](plastic/dryer) 用蒸汽烘干，得到聚乙烯粉并回收溶剂油。
5. **溶剂回收**：[溶剂回收塔](plastic/solvent_recovery_tower) 从母液中回收溶剂油，同时得到聚乙烯蜡（PVC 助剂原料）。
6. **造粒**：聚乙烯粉进入挤出机做成料条再切粒，见 [改性造粒](plastic/compound)。

> [!NOTE]
> 每批大约能回收 980 mB 溶剂，把干燥器和溶剂回收塔的溶剂油接回聚合釜，几乎不需要补充。
