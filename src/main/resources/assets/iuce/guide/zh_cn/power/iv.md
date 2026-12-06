---
title: IV 配电
category: power
order: 50
icon: iuce:iv_transformer
items: iuce:iv_transformer, iuce:insulated_iv_cable, iuce:iv_conductor, iuce:energy_hatch_iv
---

IV 绝缘导线可以输送 8 192 EU/t。先在金属成型机里挤出铝棒，得到导线芯，再用交联机包上交联聚乙烯绝缘层。用冷却水管连到冷却塔，让交联机能继续加工。

{recipe: iuce:iv_conductor, iuce:insulated_iv_cable, iuce:iv_transformer, iuce:energy_hatch_iv}

空手右击 IV 变压器在 EV 和 IV 输出之间切换。多方块的 IV 能源仓支持 1 024 个并行批次。混用不同等级的能源仓时，并行数按最低等级计算，塔式设备还受结构尺寸限制。
