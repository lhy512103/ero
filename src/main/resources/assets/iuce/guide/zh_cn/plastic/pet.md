---
title: PET 聚酯与瓶线
category: plastic
order: 55
icon: iuce:pet_bottle
items: iuce:vacuum_pump, iuce:pet_slurry_tank, iuce:pet_esterifier, iuce:pet_prepolymerizer, iuce:pet_finisher, iuce:eg_recovery_column, iuce:ssp_reactor, iuce:nitrogen_purifier, iuce:stretch_blow_molder, iuce:polyester_complex, iuce:ssp_tower, iuce:pet_fiber_chip, iuce:pet_film_chip, iuce:pet_crystallized_chip, iuce:pet_bottle_chip, iuce:pet_industrial_chip, iuce:preform_mold, iuce:pet_preform, iuce:pet_bottle, iuce:bottled_water, iuce:esterifier_shell, iuce:vacuum_header, iuce:ssp_hopper
---

## 熔融缩聚

{link: plastic/engineering_monomers | 先从炼油线取得 PTA 和乙二醇。} 两者在打浆罐混合，然后串联两台酯化釜，各放一张对应工序的工艺卡。预缩聚后把物料送进终缩聚釜。真空泵可贴着终缩聚釜放置，也可经流体管连接。两台缩聚釜产出的乙二醇蒸汽统一送回收塔，回收液返回打浆罐。

{recipe: iuce:pet_slurry_tank/pet_slurry, iuce:pet_finisher/pet_melt, iuce:eg_recovery_column/ethylene_glycol, iuce:strand_pelletizer/pet_fiber_chip}

## 增粘和吹瓶

熔体可以直接送结晶器，也可以先切成纤维级切片，再用除湿干燥器结晶。把结晶切片和氮气送进固相增粘反应器。增粘每批需要 40 秒，适合在上下游之间放一个缓冲料仓。氮气净化后可以循环使用，废气从放空火炬排出。

注塑机装瓶坯模具生产瓶坯，拉伸吹塑机用同款模具把它吹成瓶。第二台拉伸吹塑机接工艺水，即可自动装瓶。

{recipe: iuce:ssp_reactor/pet_bottle_chip, iuce:nitrogen_purifier/nitrogen, iuce:injection_molder/pet_preform, iuce:stretch_blow_molder/pet_bottle, iuce:stretch_blow_molder/bottled_water}

## 联合装置

聚酯联合装置生产纤维级切片。先把切片结晶，再送固相增粘塔制成瓶级切片。连接两台装置的运输线上留缓冲空间，再从两边分别接入公用工程。按 G 打开控制器指南，通过控制器的建造页投影和核对布局。

{structure: polyester_complex | 查看酯化釜、真空集管与物料仓。}

{structure: ssp_tower | 查看固相增粘塔的料斗、气仓与能源仓。}

现实中，瓶用 PET 会进行固相增粘以获得吹瓶所需的强度和流动性。
