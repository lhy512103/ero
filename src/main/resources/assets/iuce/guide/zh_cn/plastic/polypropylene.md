---
title: 聚丙烯
category: plastic
order: 5
icon: iuce:pp_homopolymer_pellet
items: iuce:pp_loop_reactor, iuce:pp_flash_drum
---

## 本体法

{flow: ~iuce:propylene -> @iuce:pp_loop_reactor -> @iuce:pp_flash_drum -> @iuce:polymer_degasser -> @iuce:compounding_extruder -> @iuce:strand_pelletizer}

环管反应器选均聚或无规共聚卡，后者还要补乙烯。闪蒸得到的丙烯进入回收压缩机，接回丙烯进料。

{recipes: pp_loop_reactor}

## 气相法与组合工艺

流化床使用聚丙烯气相卡，循环气接法和[聚乙烯气相法](plastic/polyethylene)相同。制备抗冲牌号时，环管和流化床都插组合工艺卡，将闪蒸罐的床层进料送往流化床，并接入乙烯、氢气和循环气。
