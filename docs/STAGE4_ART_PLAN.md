# 阶段 4 美术先行计划

[STAGE4_PLAN.md](STAGE4_PLAN.md) 的内容要先有图，再写代码。本文把阶段 4 用到的全部界面、贴图和模型列成清单，按批次画完。**这里列出的 ID 就是阶段 4 的正式 ID**：写代码时按这份清单注册，名称有出入时两份文档一起改。

- 全部在 Blockbench 里画：`python tools/art/blockbench/run.py --file <js>`。风格沿用阶段 3 收尾时定下的扁平金属风格（描边灰板、左上亮边、蓝灰机身、着色顶盖、深色窗口）。
- 这些贴图在代码注册之前进不了游戏，所以每批画完只用**联系表**（放大拼图）检查，不写 CHANGELOG。等内容真正接入、玩家能看到时，再随功能写进 CHANGELOG。
- 流体不用画：所有化工流体共用 `block/chemical_still`、`chemical_flow` 两张灰度贴图，按 `FluidType` 的颜色着色。41 种新流体只需要在代码里定颜色。

---

## 1. 产出物与路径

| 类别 | 文件 | 脚本 |
| --- | --- | --- |
| 小机器正面 | `textures/block/machine/process/<id>_front.png`、`<id>_front_active.png`（8 帧） | 新增 `stage4_fronts.js` |
| 小机器工艺示意图 | `textures/gui/process/schematic/<id>.png`（176×60）、`<id>_progress.png` | `process_schematics.js` 加条目，新内景写在 `stage4_schematics.js` |
| 大机器控制器正面 | `textures/block/<id>.png`（工作时另有 `<id>_on.png`） | 新增 `stage4_blocks.js` |
| 大机器界面 | `textures/gui/machine/schematic/<id>.png`（176×66）、`<id>_progress.png` | `console_screens.js` 的 `PLANTS` 加条目 |
| 结构方块 | `textures/block/structure/<id>.png`（有顶面的另加 `_top`） | `stage4_blocks.js` |
| 普通方块（制品、仓口、导线） | `textures/block/<id>.png` | `stage4_blocks.js` |
| 物品 | `textures/item/...`，按现有目录分类 | 新增 `stage4_items.js` |
| 盔甲 | `textures/entity/equipment/humanoid/<id>.png` | `stage4_items.js` |
| 特殊界面 | `textures/gui/machine/<id>.png` | `stage4_screens.js` |
| 整机模型 | `tools/models/<id>.bbmodel` → `textures/entity/<id>.png` + `models/multiblock/<id>.json` | `plants.js` 加 `BUILD`，用 `export_plant_model.py` 导出 |

---

## 2. 小机器（84 台）

每台都画三张：正面（静止 + 8 帧动画）、工艺示意图、进度图。示意图里的窗口内景写在「内景」列。✱ 表示要新写的内景，其余复用 `process_schematics.js` 已有的内景。

### 2.1 基础化工（P0–P1，7 台）

| ID | 名称 | 内景 |
| --- | --- | --- |
| `vacuum_pump` | 真空泵 | rotor |
| `steam_reformer` | 蒸汽重整炉 | furnace |
| `methanol_reactor` | 甲醇合成塔 | column |
| `ammonia_converter` | 合成氨塔 | coil |
| `nitric_acid_plant` | 硝酸装置 | ✱ gauze（铂网催化） |
| `sulfuric_acid_plant` | 硫酸装置 | bed |
| `fcc_unit` | 催化裂化装置 | ✱ riser（提升管 + 再生器） |

### 2.2 单体（P2，24 台）

| ID | 名称 | 内景 |
| --- | --- | --- |
| `px_separator` | 对二甲苯吸附分离塔 | column |
| `pta_oxidizer` | PTA 氧化反应器 | bubble |
| `pta_hydrorefiner` | PTA 加氢精制 | bed |
| `eo_reactor` | 环氧乙烷反应器 | tubes |
| `eo_hydrator` | 环氧乙烷水合塔 | column |
| `carbonate_reactor` | 碳酸酯反应器 | anchor |
| `dmc_column` | 碳酸二甲酯酯交换塔 | column |
| `dpc_reactor` | 碳酸二苯酯反应器 | anchor |
| `cumene_reactor` | 异丙苯反应器 | bed |
| `phenol_unit` | 苯酚丙酮装置 | bubble |
| `bpa_reactor` | 双酚 A 反应器 | anchor |
| `ammoxidation_reactor` | 丙烯腈反应器 | bed |
| `cyclohexane_reactor` | 环己烷加氢反应器 | tubes |
| `ka_oil_oxidizer` | 环己烷氧化塔 | bubble |
| `adipic_acid_reactor` | 己二酸反应器 | anchor |
| `adiponitrile_reactor` | 己二腈反应器 | bed |
| `hmda_reactor` | 己二胺加氢反应器 | tubes |
| `mma_oxidizer` | 甲基丙烯酸氧化反应器 | tubes |
| `mma_esterifier` | 甲酯化反应器 | column |
| `silicon_furnace` | 工业硅电炉 | ✱ arc（电弧炉） |
| `methyl_chloride_reactor` | 氯甲烷反应器 | bubble |
| `direct_process_reactor` | 有机硅流化床 | bed |
| `silane_hydrolyzer` | 水解釜 | anchor |
| `ech_unit` | 环氧氯丙烷装置 | spray |

### 2.3 聚合（P3–P4，17 台）

| ID | 名称 | 内景 |
| --- | --- | --- |
| `pet_slurry_tank` | 打浆罐 | slurry |
| `pet_esterifier` | 酯化釜 | anchor |
| `pet_prepolymerizer` | 预缩聚釜 | devol |
| `pet_finisher` | 终缩聚釜 | ✱ disc（卧式圆盘反应器） |
| `eg_recovery_column` | 乙二醇回收塔 | column |
| `ssp_reactor` | 固相增粘反应器 | bin |
| `nitrogen_purifier` | 氮气净化器 | bed |
| `stretch_blow_molder` | 拉伸吹塑机 | molder |
| `graft_reactor` | 接枝釜 | emulsion |
| `san_reactor` | 本体聚合釜 | anchor |
| `nylon_salt_tank` | 成盐罐 | slurry |
| `nylon_polycondenser` | 尼龙缩聚釜 | devol |
| `pc_transesterifier` | 熔融酯交换釜 | anchor |
| `pc_finisher` | 聚碳酸酯终缩聚釜 | disc |
| `pmma_prepolymerizer` | 有机玻璃预聚釜 | anchor |
| `pmma_casting_cell` | 浇铸槽 | ✱ cast（夹板浇铸） |
| `epoxy_reactor` | 环氧缩合釜 | emulsion |

### 2.4 成型（P5，10 台）

| ID | 名称 | 内景 |
| --- | --- | --- |
| `mdo_stretcher` | 纵向拉伸机 | rollers |
| `tenter_frame` | 横向拉伸机 | ✱ tenter（夹链张开） |
| `film_slitter` | 分切机 | ✱ slitter（刀组 + 多卷） |
| `melt_spinner` | 熔融纺丝机 | ✱ spinneret（丝束下落） |
| `draw_texturing_machine` | 拉伸变形机 | rollers |
| `rotomolder` | 滚塑机 | ✱ roto（双轴旋转模具） |
| `glass_fiber_furnace` | 玻纤拉丝炉 | spinneret |
| `pultruder` | 拉挤机 | tunnel |
| `compression_press` | 压制机 | press |
| `loom` | 织布机 | ✱ loom（经纱 + 梭口） |

### 2.5 二次加工（P6，11 台）

| ID | 名称 | 内景 |
| --- | --- | --- |
| `paint_mixer` | 调漆罐 | anchor |
| `surface_pretreater` | 前处理机 | ✱ flame（火焰处理） |
| `paint_booth` | 喷房 | ✱ booth（喷枪 + 漆雾） |
| `curing_oven` | 固化炉 | tunnel |
| `plating_tank` | 电镀槽 | ✱ plating（挂件浸入槽液，阳极板） |
| `gravure_printer` | 凹版印刷机 | rollers |
| `laminator` | 复合机 | calender |
| `bag_maker` | 制袋机 | ✱ sealer（热封刀 + 袋） |
| `laser_marker` | 激光打标机 | ✱ laser（振镜光束） |
| `ultrasonic_welder` | 超声波焊接机 | press |
| `hot_plate_welder` | 热板焊接机 | ✱ hotplate |

### 2.6 回收（P7，13 台）

| ID | 名称 | 内景 |
| --- | --- | --- |
| `bag_opener` | 破袋机 | ✱ shredder（对辊刀） |
| `trommel_screen` | 滚筒筛 | ✱ trommel |
| `magnetic_separator` | 磁选机 | ✱ belt（皮带 + 磁辊） |
| `eddy_current_separator` | 涡电流分选机 | belt |
| `air_classifier` | 风选机 | spray |
| `nir_sorter` | 近红外分选机 | ✱ scanner（扫描光幕 + 喷嘴） |
| `color_sorter` | 颜色分选机 | scanner |
| `float_sink_tank` | 浮选槽 | ✱ float（上浮下沉两层料片） |
| `friction_washer` | 摩擦清洗机 | screw |
| `hot_wash_tank` | 热洗槽 | slurry |
| `pyrolysis_furnace` | 热解炉 | furnace |
| `pyrolysis_oil_hydrotreater` | 裂解油精制 | bed |
| `pet_glycolysis_reactor` | 醇解釜 | anchor |

### 2.7 能源与陶瓷（P9，2 台）

| ID | 名称 | 内景 |
| --- | --- | --- |
| `fuel_reprocessor` | 乏燃料后处理 | ✱ hotcell（热室机械手） |
| `ceramic_kiln` | 陶瓷窑 | furnace |

新内景共 21 种。

---

## 3. 大机器（9 台）

九台均包含控制器正面、176×66 界面画面与进度图、搭建用结构方块和 Blockbench 成型模型。

| ID | 名称 | 规格 | 界面单元 | 整机模型 |
| --- | --- | --- | --- | --- |
| `polyester_complex` | 聚酯联合装置 | 13×25×33 | 酯化釜 + 终缩聚 | ◆ |
| `ssp_tower` | 固相增粘塔 | 7×33×7 | 结晶 + 反应仓 | ◆ |
| `biaxial_orientation_line` | 双向拉伸线 | 13×9×65 → 129 | 纵拉辊 + 拉幅 | ◆ |
| `spinning_tower` | 纺丝塔 | 7×33×7 → 49 | 纺丝箱 + 卷绕 | ◆ |
| `coating_line` | 涂装线 | 9×9×33 → 65 | 喷房 + 固化 | ◆ |
| `recycling_center` | 综合回收站 | 17×13×33 | 分选 + 清洗造粒 | ◆ |
| `fission_power_plant` | 裂变电站 | 43×41×25 → 75×73×44 → 115×113×67 | 堆芯 + 蒸汽发生器 | ◆ |
| `aurora_tower` | 极光塔 | 25×97×25 | 电离线圈 + 夜空 | ◆ |
| `container_dock` | 装柜码头 | 33×17×65 | 托盘 + 集装箱吊运 | ◆ |

`fission_power_plant` 取代现有的 `fission_controller` 结构。旧方块 ID 保留，做存档迁移（见 STAGE4_PLAN P9）。

---

## 4. 结构方块（20 种）

| ID | 名称 | 用在 |
| --- | --- | --- |
| `esterifier_shell` | 酯化釜壳 | 聚酯联合装置 |
| `vacuum_header` | 真空总管 | 聚酯联合装置、固相增粘塔 |
| `ssp_hopper` | 固相反应仓壁 | 固相增粘塔 |
| `stretch_roll` | 拉伸辊 | 双向拉伸线 |
| `tenter_rail` | 拉幅导轨 | 双向拉伸线 |
| `tenter_hood` | 拉幅烘箱罩 | 双向拉伸线 |
| `spin_beam` | 纺丝箱 | 纺丝塔 |
| `quench_cabinet` | 侧吹风窗 | 纺丝塔 |
| `paint_booth_wall` | 喷房壁板（玻璃观察窗） | 涂装线 |
| `overhead_conveyor` | 悬挂输送链 | 涂装线 |
| `sorting_belt` | 分选皮带 | 综合回收站 |
| `optical_scanner` | 光学识别头 | 综合回收站 |
| `shredder_housing` | 破碎机壳 | 综合回收站 |
| `pressure_vessel_wall` | 压力容器壁 | 裂变电站 |
| `control_rod_drive` | 控制棒驱动机构 | 裂变电站 |
| `cooling_tower_shell` | 双曲冷却塔壳 | 裂变电站 |
| `ionization_coil` | 电离线圈 | 极光塔 |
| `porcelain_insulator_stack` | 瓷绝缘子串 | 极光塔 |
| `gantry_rail` | 门吊轨道 | 装柜码头 |
| `container_wall` | 集装箱壁（瓦楞） | 装柜码头 |

---

## 5. 普通方块（21 种）

| ID | 名称 | 说明 |
| --- | --- | --- |
| `insulated_iv_cable` | IV 导线 | 照 `insulated_ev_cable` 的格式，换颜色 |
| `iv_transformer` | IV 变压器 | 照 `ev_transformer` |
| `energy_hatch_iv` | 能源仓（IV） | 照 `energy_hatch_ev` |
| `logistics_port_iv` | 物流接口 IV | 照 `logistics_port_iii` |
| `vacuum_segment` | 真空脱挥段 | 照现有功能段，带抽气口 |
| `filter_segment` | 过滤段 | 带换网器手柄 |
| `sorting_station` | 分流站 | 带过滤格的正面 |
| `pmma_sheet` | 有机玻璃板 | 半透明，比玻璃更清 |
| `pc_blast_panel` | 聚碳酸酯防爆板 | 半透明，带加强筋 |
| `light_pipe` | 导光管 | 竖管，端面亮，侧面反光 |
| `plastic_float` | 塑料浮筒 | 顶面防滑格 |
| `nylon_rope` | 尼龙绳 | 交叉十字模型用的贴图 |
| `wpc_floor` | 塑木地板 | 木纹 + 塑料光泽 |
| `wpc_railing` | 塑木护栏 | 栅栏贴图 |
| `trash_bin` | 垃圾桶 | 侧面 + 盖面 |
| `traffic_barrier` | 隔离墩 | 红白条 |
| `frp_grating` | 玻璃钢格栅 | 黄绿色格栅 |
| `vitrified_waste` | 玻璃固化废料 | 深色玻璃块，警示标 |
| `rotomolded_tank` | 滚塑储罐 | 大圆罐 |
| `container` | 集装箱 | 物品和方块共用 |
| `aurora_tower` 等 9 台的控制器 | — | 见第 3 节 |

---

## 6. 物品（约 120 件）

用模板批量画，按家族着色。

| 模板 | 物品 |
| --- | --- |
| 白色粉末堆 | `crude_pta`、`pta_powder`、`bisphenol_a`、`adipic_acid`、`ammonium_sulfate`、`nylon_salt`、`abs_graft_powder`、`industrial_silicon`（灰色块状） |
| 催化剂颗粒 | `silver_catalyst`、`ammoxidation_catalyst`、`fcc_catalyst`、`reforming_catalyst` |
| 切片 / 颗粒（同家族同形，按颜色区分） | `pet_fiber_chip`、`pet_film_chip`、`pet_crystallized_chip`、`pet_bottle_chip`、`pet_industrial_chip`、`san_resin`、`abs_general_pellet`、`abs_high_impact_pellet`、`abs_plating_pellet`、`pa66_chip`、`pc_general_pellet`、`pc_optical_pellet`、`pmma_pellet` |
| 再生颗粒（颗粒上加绿色循环角标，二代加「2」） | `recycled_pe_1/2`、`recycled_pp_1/2`、`recycled_pet_1/2`、`recycled_ps_1/2` |
| 料条 | `pet_strand`、`san_strand` |
| 料片 | `mixed_plastic_flakes`、`pet_flakes`、`clear_pet_flakes`、`mixed_plastic` |
| 胶料 | `graft_crumb`、`silicone_gum`、`silicone_rubber`、`silicone_seal` |
| 膜卷 / 片 | `cast_sheet`、`mdo_film`、`bopp_film_roll`、`bopet_film_roll`、`printed_film`、`laminated_film`、`aluminium_foil` |
| 丝与布 | `polyester_poy`、`polyester_yarn`、`nylon_yarn`、`pp_yarn`、`glass_fiber`、`glass_fiber_cloth`、`filter_cloth`、`canvas`、`parachute_cloth`、`fabric_backing` |
| 复合材料 | `frp_profile`、`copper_clad_laminate` |
| 模具（沿用阶段 2 的模具外形，改刻印） | `preform_mold`、`float_mold`、`boat_hull_mold`、`large_tank_mold`、`gear_mold` |
| PET 瓶 | `pet_preform`、`pet_bottle`、`bottled_water` |
| 外壳与涂装件 | `abs_housing_half`、`welded_housing`、`painted_housing`、`chrome_trim`、`pigment`、`coating_resin` |
| 包装 | `packaging_bag` |
| 消费品 | `electric_fan`、`rc_car` |
| 制品 | `nylon_parachute`、`engineering_gear`、`plastic_boat` |
| 潜水服（4 件 + 穿戴贴图） | `diving_helmet`、`diving_suit`、`diving_leggings`、`diving_fins` |
| 核燃料 | `fuel_pellet`、`fuel_rod`、`spent_fuel_rod`、`recovered_uranium` |
| 陶瓷 | `porcelain_insulator` |
| 线材 | `iv_conductor`（IV 导线芯） |

---

## 7. 特殊界面（3 个）

| ID | 内容 |
| --- | --- |
| `sorting_station` | 左边一列规则行（物品过滤格 + 去向箭头），右边两个去向的仓位 |
| `fission_power_plant` | 堆芯俯视网格（按规模亮起燃料棒）、温度条、冷却水与蒸汽两只罐、功率读数；不放爆炸相关的任何元素 |
| `container_dock` | 托盘进料区、集装箱装载进度（64 格）、吊车位置条 |

另外 9 台大机器的标准界面在第 3 节。

---

## 8. 整机模型（9 台）

裂变厂区源文件在 `tools/art/blockbench/fission_sites.js`。在 Blockbench 中依次加载 `core.js`、`plants.js`、`stage4_plants.js` 和该文件，然后调用 `IUCEPlants.build("fission_power_plant_113")`。其余两档的后缀为 41 和 73。导出三份模型后运行 `python tools/layout_from_model.py fission_power_plant --write`，按每座厂区的实际表面生成搭建图。

| ID | 外观要点 | 动的部分 | 发光 |
| --- | --- | --- | --- |
| `polyester_complex` | 三座酯化釜、卧式终缩聚釜、真空总管、切粒机，楼梯平台 | 搅拌电机 | 釜顶状态灯 |
| `biaxial_orientation_line` | 铸片辊 → 纵拉辊组 → 拉幅烘箱（逐渐变宽）→ 收卷；按长度分段（head / bay / tail） | 辊、收卷 | 烘箱内的加热条 |
| `recycling_center` | 破袋机 + 分选皮带 + 光学识别头 + 清洗槽 + 造粒挤出机 | 皮带滚筒 | 识别头扫描光 |
| `ssp_tower` | 立式反应器、氮气立管、卸料斗、检修梯与层间平台 | — | — |
| `spinning_tower` | 顶部纺丝箱、垂直丝束、侧吹风箱、底部卷绕机，分三档高度 | — | — |
| `coating_line` | 前处理槽、吊挂件、喷房、烘箱和出件台，中段滚动扩建 | — | — |
| `aurora_tower` | 锥形桁架、陶瓷绝缘串、铜线圈与顶部电极 | — | 电极 |
| `container_dock` | 双门式吊机、轨道、驾驶室、吊具和集装箱堆场 | — | — |
| `fission_power_plant` | 滨水取水渠、内陆单塔和大型双塔三种厂区，共用汽机大厅与独立开关场 | — | — |

---

## 9. 批次

| 批 | 内容 | 检查 |
| --- | --- | --- |
| A | 84 台小机器的示意图和进度图（含 21 种新内景） | 联系表：静止 + 进度过半两张 |
| B | 84 台小机器正面（静止 + 8 帧） | 联系表：静止 + 第 3 帧 |
| C | 物品（约 120 件）与潜水服穿戴贴图 | 联系表，4 倍 |
| D | 普通方块、结构方块、9 台控制器正面 | 联系表 |
| E | 9 台大机器界面、3 个特殊界面 | 联系表 |
| F | 9 台整机模型 | Blockbench 截图（正面、斜上 45°） |

每批完成后：

1. 联系表逐张看过，有问题当批修掉。
2. 在 `dev` 上做一次本地提交，标题如 `新增：阶段 4 小机器工艺示意图`，不写 CHANGELOG。
3. 在本文对应批次后面打勾。

- [x] A 小机器示意图
- [x] B 小机器正面
- [x] C 物品与潜水服
- [x] D 方块、结构方块、控制器
- [x] E 大机器界面与特殊界面
- [x] F 整机模型
