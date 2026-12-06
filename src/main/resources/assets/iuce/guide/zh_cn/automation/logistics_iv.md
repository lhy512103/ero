---
title: 四级物流与装柜出货
category: automation
order: 51
icon: iuce:logistics_port_iv
items: iuce:logistics_port_iv, iuce:container_dock, iuce:container, iuce:gantry_rail, iuce:container_wall
---

四级物流接口每 tick 最多输送 16 777 216 件物品，或 65 536 000 mB 流体。接收端容量和管网设置也会影响实际速度。

{structure: container_dock | 查看码头的进出货仓、能源仓与门吊轨道。}

装柜码头可把同一产品的 64 托盘装成一个集装箱，相当于 262 144 件货物。向进货仓输入集装箱即可拆回 64 托盘。进出货仓都要留足空间，装卸过程中卸掉能源仓或抽走货物会暂停当前作业。

四星工厂须连续十分钟，每分钟交付十种产品各 65 536 件，必须使用包装件。其中至少两种是塑料制品，至少一种是再生塑料制品。中枢可接收整柜货物，并显示累计塑料交付中再生制品的占比。

三星后订单板会轮换瓶装水、电风扇、遥控车、防爆板、双拉膜卷和集装箱订单。废旧包装槽装满时，相关订单暂停。用漏斗或物流管把退回的包装送到回收线即可继续交付。

{recipe: iuce:logistics_port_iv, iuce:container_dock, iuce:container}
