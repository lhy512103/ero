---
title: ABS 与工程塑料
category: plastic
order: 56
icon: iuce:abs_general_pellet
items: iuce:graft_reactor, iuce:san_reactor, iuce:nylon_salt_tank, iuce:nylon_polycondenser, iuce:pc_transesterifier, iuce:pc_finisher, iuce:pmma_prepolymerizer, iuce:pmma_casting_cell, iuce:epoxy_reactor, iuce:graft_crumb, iuce:drained_graft_crumb, iuce:abs_graft_powder, iuce:san_resin, iuce:abs_general_pellet, iuce:abs_high_impact_pellet, iuce:abs_plating_pellet, iuce:nylon_salt, iuce:pa66_chip, iuce:pc_general_pellet, iuce:pc_optical_pellet, iuce:pmma_pellet, iuce:pmma_sheet, iuce:silicone_gum, iuce:silicone_rubber, iuce:silicone_seal
---

## ABS 的两条进料线

乳液聚合釜用丁二烯制取胶乳。接枝后的胶乳依次经过凝聚、脱水和干燥，得到接枝粉。另一条线用苯乙烯和丙烯腈制备 SAN 预聚物，再用真空脱挥器得到 SAN 树脂并回收残余单体。

两条线各接到{item:iuce:twin_screw_extruder}的一个主进料仓，维护仓放入 ABS 工艺卡。通用级接枝粉与 SAN 用量为 1:2，高抗冲级为 1:1，电镀级还须安装过滤段。断料时控制器会显示缺少的物料。

{recipe: iuce:graft_reactor/graft_latex, iuce:dryer/abs_graft_powder, iuce:vacuum_devolatilizer/san_resin, iuce:twin_screw_extruder}

## PA66 与聚碳酸酯

己二酸和己二胺先制成便于储存的尼龙盐，再送入缩聚釜。聚碳酸酯线将双酚 A 与碳酸二苯酯送入酯交换釜，终缩聚后切粒。两台釜产出的苯酚可以接回碳酸二苯酯反应器，差额由苯酚丙酮装置补足。

{recipe: iuce:nylon_salt_tank/nylon_salt, iuce:strand_pelletizer/pa66_chip, iuce:pc_finisher/pc_melt, iuce:dryer/pc_optical_pellet}

## 有机玻璃、有机硅与环氧

有机玻璃可浇铸成板，也可在聚合釜制成粒料。聚合釜用两种有机硅工艺卡生产生胶或硅油，生胶经混炼制成硅橡胶，可给 IV 导线绝缘。环氧缩合釜产出的盐水可以接回原料处理线。

{recipe: iuce:pmma_casting_cell/pmma_sheet, iuce:xlpe_crosslinker/silicone_iv_cable, iuce:epoxy_reactor/liquid_epoxy}

现实中的 ABS 同样将橡胶接枝料与 SAN 树脂混合。增加橡胶相通常能改善抗冲性，因此同一条生产线会为不同用途调整配比。
