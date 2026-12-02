---
title: 涂装、电镀与包装
category: plastic
order: 58
icon: iuce:paint_booth
items: iuce:paint_mixer, iuce:surface_pretreater, iuce:paint_booth, iuce:curing_oven, iuce:coating_line, iuce:plating_tank, iuce:gravure_printer, iuce:laminator, iuce:bag_maker, iuce:laser_marker, iuce:ultrasonic_welder, iuce:hot_plate_welder, iuce:pigment, iuce:coating_resin, iuce:abs_housing_half, iuce:platable_abs, iuce:welded_housing, iuce:pretreated_housing, iuce:primed_housing, iuce:wet_painted_housing, iuce:painted_housing, iuce:etched_abs, iuce:activated_abs, iuce:nickel_coated_abs, iuce:metalized_abs, iuce:chrome_trim, iuce:printed_film, iuce:laminated_film, iuce:packaging_bag, iuce:marked_housing, iuce:electric_fan, iuce:rc_car, iuce:sealed_storage_tank, iuce:paint_booth_wall, iuce:overhead_conveyor
---

## 涂装和焊接

注塑机用通用级 ABS 做半壳，超声波焊接机把两片半壳合并。前处理后，用底漆和面漆两张工艺卡依次喷涂。固化炉需要蒸汽，冷凝的过喷漆雾可以送溶剂回收塔。空间充足时可改用涂装线，一次完成从前处理到固化。

热板焊接机用硅橡胶密封件把滚塑储罐升级成密封罐，容量为 128 桶。

{recipe: iuce:ultrasonic_welder/welded_housing, iuce:paint_booth/primed_housing, iuce:curing_oven/painted_housing, iuce:hot_plate_welder/industrial_tank}

{structure: coating_line | 查看喷漆室、悬挂输送轨和进出料仓。}

## 塑料电镀

注塑时用电镀级 ABS。把工件依次送到粗化、活化、化学镀镍、镀铜镍以及镀铬五台槽。每槽放对应工艺卡并供应相应液体，排出的废液进洗涤塔。

{recipe: iuce:plating_tank/etched_abs, iuce:plating_tank/chrome_trim}

## 印刷、制袋和装配

分切后的双拉膜经凹版印刷，再和铝箔复合，最后在制袋机封口。涂装外壳可以在工业工作台组装成电风扇，也可先激光打标，然后加上电机、电池、电路和轮胎制成遥控车。

{recipe: iuce:gravure_printer/bopet, iuce:laminator/packaging, iuce:bag_maker/packaging_bag, iuce:electric_fan, iuce:rc_car}

现实中的塑料电镀会先处理表面，使塑料能够附着一层导电金属，再进行后续镀层。游戏中的五槽按这个工序排列。
