---
title: 天文钟楼
category: automation
order: 42
icon: iuce:astronomical_clock_tower
items: iuce:astronomical_clock_tower, iuce:clock_masonry, iuce:clock_brass, iuce:clock_glass, iuce:music_roll
---

{recipe: iuce:astronomical_clock_tower}

打开控制器的施工页投影 13×49×13 的钟楼。底座的 EV 能源仓每 tick 提供 2 048 EU。成型后可设定每日开班和收班时间，支持跨午夜班次。起止时间相同表示全天运行。

钟楼调度水平半径 64 格内的加工机器、泵、施工机和生产多方块。收班时保留在制品进度，开班时恢复。开班期间控制器输出 15 级红石信号。钟楼停电或拆除时解除调度；覆盖范围重叠时，任一来电钟楼收班都会暂停机器。

## 整点报时

{recipe: iuce:music_roll}

默认每到整点响一声钟。装入乐谱卷后可点音符按钮选择钟乐，曲目随卷保存。

机械钟楼用齿轮传动和调速机构驱动各面的指针，报时机构按固定间隔敲击音高不同的钟。
