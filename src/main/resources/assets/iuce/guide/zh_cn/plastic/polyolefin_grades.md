---
title: 聚烯烃牌号
category: plastic
order: 40
icon: iuce:ldpe_film_strand
items: iuce:ldpe_film_strand, iuce:ldpe_film_pellet, iuce:ldpe_cable_strand, iuce:ldpe_cable_pellet, iuce:initiator, iuce:wet_pe_powder, iuce:hdpe_film_wet_powder, iuce:hdpe_film_raw_powder, iuce:hdpe_film_powder, iuce:hdpe_film_pellet, iuce:hdpe_pipe_wet_powder, iuce:hdpe_pipe_powder, iuce:hdpe_pipe_pellet, iuce:hdpe_injection_wet_powder, iuce:hdpe_injection_powder, iuce:hdpe_blow_molding_wet_powder, iuce:hdpe_blow_molding_powder, iuce:hdpe_blow_molding_pellet, iuce:lldpe_film_raw_powder, iuce:lldpe_film_powder, iuce:lldpe_film_pellet, iuce:pp_homopolymer_raw_powder, iuce:pp_homopolymer_powder, iuce:pp_homopolymer_pellet, iuce:pp_random_raw_powder, iuce:pp_random_powder, iuce:pp_random_pellet, iuce:pp_impact_raw_powder, iuce:pp_impact_powder, iuce:pp_impact_pellet, iuce:pe_cycle_cooler, iuce:pe_recycle_cooler, iuce:pentane_separator, iuce:pp_recovery_compressor, iuce:polyolefin_catalyst, iuce:activated_alumina, iuce:pe_wax, iuce:filled_pe_pellet, iuce:color_masterbatch
---

聚乙烯和聚丙烯按用途分成不同牌号。同一条聚合路线换催化剂和工况，就得到薄膜级、管材级、注塑级或吹塑级的粉料，再经脱气、干燥、造粒变成颗粒。装置流程见 [聚乙烯](plastic/polyethylene) 和 [聚丙烯](plastic/polypropylene)。

## 高压法 LDPE

- {item:iuce:ldpe_film_strand}：由{item:iuce:pe_low_pressure_separator}产出。
- {item:iuce:ldpe_film_pellet}：由{item:iuce:strand_pelletizer}产出。
- {item:iuce:ldpe_cable_strand}：由{item:iuce:pe_low_pressure_separator}产出。
- {item:iuce:ldpe_cable_pellet}：由{item:iuce:strand_pelletizer}产出。
- {item:iuce:initiator}：由{item:iuce:additive_reactor}产出。

{recipe: iuce:ldpe_film_strand, iuce:ldpe_film_pellet, iuce:ldpe_cable_strand, iuce:ldpe_cable_pellet, iuce:initiator}

## 淤浆法 HDPE

- {item:iuce:wet_pe_powder}：由{item:iuce:centrifuge}产出。
- {item:iuce:hdpe_film_wet_powder}：由{item:iuce:centrifuge}产出。
- {item:iuce:hdpe_film_raw_powder}：由{item:iuce:fluidized_bed_reactor}产出。
- {item:iuce:hdpe_film_powder}：由{item:iuce:dryer}、{item:iuce:polymer_degasser}产出。
- {item:iuce:hdpe_film_pellet}：由{item:iuce:compounding_extruder}、{item:iuce:strand_pelletizer}产出。
- {item:iuce:hdpe_pipe_wet_powder}：由{item:iuce:centrifuge}产出。
- {item:iuce:hdpe_pipe_powder}：由{item:iuce:dryer}产出。
- {item:iuce:hdpe_pipe_pellet}：由{item:iuce:compounding_extruder}、{item:iuce:strand_pelletizer}产出。
- {item:iuce:hdpe_injection_wet_powder}：由{item:iuce:centrifuge}产出。
- {item:iuce:hdpe_injection_powder}：由{item:iuce:dryer}产出。
- {item:iuce:hdpe_blow_molding_wet_powder}：由{item:iuce:centrifuge}产出。
- {item:iuce:hdpe_blow_molding_powder}：由{item:iuce:dryer}产出。
- {item:iuce:hdpe_blow_molding_pellet}：由{item:iuce:compounding_extruder}、{item:iuce:strand_pelletizer}产出。

{recipe: iuce:wet_pe_powder, iuce:hdpe_film_wet_powder, iuce:hdpe_film_raw_powder, iuce:hdpe_film_powder, iuce:hdpe_film_pellet, iuce:hdpe_pipe_wet_powder, iuce:hdpe_pipe_powder, iuce:hdpe_pipe_pellet}

{recipe: iuce:hdpe_injection_wet_powder, iuce:hdpe_injection_powder, iuce:hdpe_blow_molding_wet_powder, iuce:hdpe_blow_molding_powder, iuce:hdpe_blow_molding_pellet}

## 气相法 LLDPE

- {item:iuce:lldpe_film_raw_powder}：由{item:iuce:fluidized_bed_reactor}产出。
- {item:iuce:lldpe_film_powder}：由{item:iuce:polymer_degasser}产出。
- {item:iuce:lldpe_film_pellet}：由{item:iuce:compounding_extruder}、{item:iuce:strand_pelletizer}产出。

{recipe: iuce:lldpe_film_raw_powder, iuce:lldpe_film_powder, iuce:lldpe_film_pellet}

## 聚丙烯

- {item:iuce:pp_homopolymer_raw_powder}：由{item:iuce:fluidized_bed_reactor}、{item:iuce:pp_flash_drum}产出。
- {item:iuce:pp_homopolymer_powder}：由{item:iuce:polymer_degasser}产出。
- {item:iuce:pp_homopolymer_pellet}：由{item:iuce:compounding_extruder}、{item:iuce:strand_pelletizer}产出。
- {item:iuce:pp_random_raw_powder}：由{item:iuce:fluidized_bed_reactor}、{item:iuce:pp_flash_drum}产出。
- {item:iuce:pp_random_powder}：由{item:iuce:polymer_degasser}产出。
- {item:iuce:pp_random_pellet}：由{item:iuce:compounding_extruder}、{item:iuce:strand_pelletizer}产出。
- {item:iuce:pp_impact_raw_powder}：由{item:iuce:fluidized_bed_reactor}产出。
- {item:iuce:pp_impact_powder}：由{item:iuce:polymer_degasser}产出。
- {item:iuce:pp_impact_pellet}：由{item:iuce:compounding_extruder}、{item:iuce:strand_pelletizer}产出。

{recipe: iuce:pp_homopolymer_raw_powder, iuce:pp_homopolymer_powder, iuce:pp_homopolymer_pellet, iuce:pp_random_raw_powder, iuce:pp_random_powder, iuce:pp_random_pellet, iuce:pp_impact_raw_powder, iuce:pp_impact_powder}

{recipe: iuce:pp_impact_pellet}

## 配套设备与助剂

- {item:iuce:pe_cycle_cooler}：工作台合成。
- {item:iuce:pe_recycle_cooler}：工作台合成。
- {item:iuce:pentane_separator}：工作台合成。
- {item:iuce:pp_recovery_compressor}：工作台合成。
- {item:iuce:polyolefin_catalyst}：由{item:iuce:catalyst_prep_tank}产出。
- {item:iuce:activated_alumina}：由{item:iuce:catalyst_prep_tank}、{item:iuce:dryer}产出。
- {item:iuce:pe_wax}：由{item:iuce:pe_recycle_cooler}、{item:iuce:solvent_recovery_tower}产出。
- {item:iuce:filled_pe_pellet}：由{item:iuce:compounding_extruder}、{item:iuce:strand_pelletizer}产出。
- {item:iuce:color_masterbatch}：由{item:iuce:compounding_extruder}、{item:iuce:strand_pelletizer}产出。

{recipe: iuce:pe_cycle_cooler, iuce:pe_recycle_cooler, iuce:pentane_separator, iuce:pp_recovery_compressor, iuce:polyolefin_catalyst, iuce:activated_alumina, iuce:pe_wax, iuce:filled_pe_pellet}

{recipe: iuce:color_masterbatch}

> [!TIP]
> 待脱气粉料里还溶着单体，先进脱气设备回收单体，再造粒，单体损耗最小。
