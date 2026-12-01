---
title: PVC 配方与制品
category: plastic
order: 41
icon: iuce:wet_pvc
items: iuce:wet_pvc, iuce:mercury_free_catalyst, iuce:dispersant, iuce:heat_stabilizer, iuce:plasticizer, iuce:rigid_pvc_dry_blend, iuce:soft_pvc_dry_blend, iuce:soft_pvc_pellet, iuce:hot_pvc_pipe, iuce:pvc_pipe_blank, iuce:pvc_profile, iuce:pvc_flooring, iuce:pvc_soft_film, iuce:faux_leather
---

悬浮聚合得到的湿 PVC 离心、干燥后，和稳定剂、增塑剂在高速混合机里配成硬质或软质干混料，再挤出、压延成管材、型材、地板和软膜。上游见 [PVC 产线](plastic/pvc_line)。

## 树脂与助剂

- {item:iuce:wet_pvc}：由{item:iuce:centrifuge}产出。
- {item:iuce:mercury_free_catalyst}：由{item:iuce:catalyst_prep_tank}产出。
- {item:iuce:dispersant}：由{item:iuce:additive_reactor}产出。
- {item:iuce:heat_stabilizer}：由{item:iuce:additive_reactor}产出。
- {item:iuce:plasticizer}：由{item:iuce:additive_reactor}产出。

{recipe: iuce:wet_pvc, iuce:mercury_free_catalyst, iuce:dispersant, iuce:heat_stabilizer, iuce:plasticizer}

## 干混料与颗粒

- {item:iuce:rigid_pvc_dry_blend}：由{item:iuce:high_speed_mixer}产出。
- {item:iuce:soft_pvc_dry_blend}：由{item:iuce:high_speed_mixer}产出。
- {item:iuce:soft_pvc_pellet}：由{item:iuce:compounding_extruder}、{item:iuce:strand_pelletizer}产出。

{recipe: iuce:rigid_pvc_dry_blend, iuce:soft_pvc_dry_blend, iuce:soft_pvc_pellet}

## 制品

- {item:iuce:hot_pvc_pipe}：由{item:iuce:single_screw_extruder}产出。
- {item:iuce:pvc_pipe_blank}：由{item:iuce:cooling_tank}产出。
- {item:iuce:pvc_profile}
- {item:iuce:pvc_flooring}：由{item:iuce:calender}产出。
- {item:iuce:pvc_soft_film}：由{item:iuce:calender}产出。
- {item:iuce:faux_leather}：由{item:iuce:calender}产出。

{recipe: iuce:hot_pvc_pipe, iuce:pvc_pipe_blank, iuce:pvc_profile, iuce:pvc_flooring, iuce:pvc_soft_film, iuce:faux_leather}
