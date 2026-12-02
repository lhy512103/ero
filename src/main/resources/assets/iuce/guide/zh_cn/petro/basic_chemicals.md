---
title: 基础化工与催化裂化
category: petro
order: 50
icon: iuce:steam_reformer
items: iuce:steam_reformer, iuce:methanol_reactor, iuce:ammonia_converter, iuce:nitric_acid_plant, iuce:sulfuric_acid_plant, iuce:fcc_unit, iuce:reforming_catalyst, iuce:silver_catalyst, iuce:fcc_catalyst, iuce:vacuum_segment, iuce:filter_segment
---

## 合成气和甲醇

天然气处理装置分出的甲烷和裂解余热锅炉产出的高压蒸汽一起送入蒸汽重整炉，得到合成气。甲醇合成塔消耗合成气，有冷却水供应时产出甲醇和驰放气。驰放气可以送进燃气发电机。

{recipe: iuce:steam_reformer/syngas, iuce:methanol_reactor/methanol}

## 空分、合成氨和酸

空气精馏机同时产出氮气和氧气。确保两路都能排出，否则出料罐填满后机器会停转。氮气和氢气进入合成氨塔，氧气则送往酸线。硝酸装置吃氨、氧气和工艺水，硫酸装置用炼油副产的硫磺、氧气和工艺水。发酵罐可用乙醇产出醋酸。

{recipe: iuce:air_rectifier/nitrogen, iuce:ammonia_converter/ammonia, iuce:nitric_acid_plant/nitric_acid, iuce:sulfuric_acid_plant/sulfuric_acid, iuce:fermenter/acetic_acid}

## 催化裂化与挤出段

减压蒸馏产出的蜡油送进催化裂化装置，接好蒸汽公用工程。汽油和液化气供燃气发电，丙烯送聚丙烯线，高压蒸汽可以储起来供蒸汽重整炉用。现实中的催化裂化同样把炼油重馏分改成更轻的燃料和化工原料。

双螺杆挤出机的功能段槽可放真空脱挥段和过滤段。

{recipe: iuce:fcc_unit/vacuum_gas_oil, iuce:vacuum_segment, iuce:filter_segment}
