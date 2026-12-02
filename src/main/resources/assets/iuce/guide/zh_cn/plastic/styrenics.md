---
title: 聚苯乙烯与丁苯橡胶
category: plastic
order: 6
icon: iuce:sbr_bale
items: iuce:styrene_stirred_reactor, iuce:styrene_suspension_reactor, iuce:emulsion_reactor, iuce:dewatering_extruder, iuce:gpps_pellet, iuce:rubber_baler, iuce:vacuum_devolatilizer
---

## 通用聚苯乙烯和可发珠粒

{flow: ~iuce:styrene -> @iuce:styrene_stirred_reactor -> @iuce:styrene_stirred_reactor -> @iuce:vacuum_devolatilizer -> @iuce:strand_pelletizer -> iuce:gpps_pellet}

真空脱挥器回收苯乙烯，料条送去切粒后可用于注塑。另一条路线在悬浮聚合釜加入戊烷，离心后烘干得到可发珠粒。戊烷由戊烷分离塔加工石脑油得到。

{recipes: styrene_suspension_reactor}

## 丁苯橡胶

{flow: ~iuce:butadiene -> @iuce:emulsion_reactor -> @iuce:vacuum_devolatilizer -> @iuce:coagulation_tank -> @iuce:dewatering_extruder -> @iuce:dryer -> @iuce:rubber_baler}

乳液釜分两段处理丁二烯和苯乙烯，脱气时回收丁二烯。凝聚后压出胶粒中的水，用蒸汽烘干并压块。胶包与硫、炭黑混炼成胶料，可接入原有橡胶制品产线。

{recipes: emulsion_reactor}
