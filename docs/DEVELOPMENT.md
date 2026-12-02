# Development and regression checks

## M5–M9 verification

The dedicated regression server passed 117 required tests. The polyethylene line ran for 24,000 machine ticks. The molding and PVC fixtures continue through PLA film assembly and PVC pipe cutting. The drip-line fixture verifies hydration and withdrawal across sixteen farmland blocks.

With Spark 1.10.187 for NeoForge in the regression runtime, the active logistics benchmark measured 0.266 ms per game tick on this workstation. It connects 2,000 pneumatic pipe blocks and 300 tier II interfaces, continually refills a source and empties a receiver, warms up for 200 transfer rounds and measures 1,000 more. It times the transfer rounds and divides by the four-tick scheduling interval. Topology reconstruction, world setup and unrelated server tick time are excluded. Spark used its Java sampler on Windows. A standalone Spark report was not verified.

## Stage 2 integrated plants

The November 21 factory fixture passed 123 required GameTests with `-PregressionTests -PfactoryBenchmark`. It formed all five integrated plants and fed coal to 60 powered small coke ovens, the coke battery and the waste heat plant. The other three integrated plants stayed formed and idle. Over the server's most recent 100 ticks the mean was 2.261 ms and P95 was 4.136 ms. Spark 1.10.187 sampled locally using its Windows Java engine. The reported tick durations come from Minecraft's tick timer. A saved Spark capture was not verified.

A separate quick-play client loaded a copy of the July 18 world archive from `run/saves`, entered the world, rendered the plastic overview and the twin-screw structure page, saved screenshots and exited normally.

`python tools/stage2_timing.py` audits 56 small-machine and controller construction recipes. Under its supplied raw-material, bulk-metal and utility assumptions, serial intermediate production takes at most 145.20 seconds (vulcanizer). This figure excludes construction of the multiblock shell, machine placement, tool setup, world travel and mining.

## Stage 3 acceptance

- The final build and scripted client smoke passed. The factory suite passed 174 required GameTests with AE2, and the suite without AE2 passed 172. Content and balance checks reported zero errors and warnings.
- `n4_hexane_balance` ticks each machine 48,000 times and completes 80 charges. Each charge recovers 980 mB of hexane and loses 20 mB. A total of 2,580 mB of fresh hexane includes the 980 mB still circulating at the end.
- `n6_vcm_chloride_loop` ticks each machine 48,000 times and completes 48 paired passes. It uses 24,500 mB of fresh chlorine and recirculates 24,000 mB of HCl without external HCl feed. It consumes 96,000 mB of purified EDC, carries 1,000 mB of EDC into the next pass, and produces 45,600 mB of VCM and 19,200 mB of steam.
- `ethylene_cracker_game_day` runs the 65-block cracker for 24,000 machine ticks and checks all nine yields. Representative charges of those products reach actual processing or power generation: C4 extraction, aromatics and styrene, polypropylene, lye neutralization, gas generation and steam recovery.
- `-PregressionTests -PfactoryBenchmark` ran 120 powered coke ovens and 16 formed multiblocks across 15 layouts. Two batteries and a waste heat plant were active. The final server run's last 100 ticks averaged 2.771 ms, with a 4.150 ms P95. Spark's Windows Java sampler saved `run-regression/config/spark/profile-2026-11-29_18.32.25.sparkprofile`.
- `-PregressionTests -PsparkBenchmark` independently measured 0.076 ms per game tick for active transfers across 2,000 pipes and 300 logistics ports and saved `run-regression/config/spark/profile-2026-11-29_18.08.28.sparkprofile`. The transfer timer excludes topology construction and other game work. The two captures used `backgroundProfiler: false` in the local Spark config.
- The save fixture was generated from Stage 2 commit `46a9051`. On a separate copy, a real dedicated server preserved the coke oven, twin-screw controller, factory hub, and three inventory stacks. The saved oven ran the coking recipe with its original input and power. A newly placed oven also completed it using hopper input. All 187 player blockstate files and 590 Stage 2 recipe files retain their paths. The old polyethylene pellet and strand grade are covered by registry and component migration tests.
- `n10_me_stock` tests a real ME controller, drive, crafting CPU and pattern provider. It requests just the shortage after withdrawing existing stock, reloads the requesting block entity during the job, and verifies the same job finishes without another request.
- Scripted client captures inspected the formed and unformed tall structures from several heights and pitches, the silo and four-vessel tank displays with stock, the factory panels and the connected ME coupler. Clock validation covers shift scheduling, power and redstone. Audible chime playback was outside the capture.

## Stage 4 acceptance

- The Java 25 offline build and all 195 required GameTests passed with `-PregressionTests -Pstage4Benchmark`. Generated content was up to date. Validation covered 5,134 JSON files and 1,399 recipes. All 16 material-balance checks passed.
- The process fixtures produced five filled bottles from 166 buckets of light crude, supplied six ABS batches from the graft and SAN branches, and followed recovered film through both mechanical and chemical recycling. Six recirculation routes each completed 48 batches. Each station uses real machines, recipe cards, catalysts, tanks, silos and IV logistics ports. The fixture schedules transfers between station buffers and supplies power and utilities. The four-star delivery fixture requires a recycled product.
- The Spark workload ran 200 small machines and 25 formed plants, four active. The last 100 server ticks averaged 5.027 ms with a 7.584 ms P95. The Windows Java sampler saved `run-regression/config/spark/profile-2026-12-02_19.34.52.sparkprofile`. The separate active-transfer workload across 2,000 pipes and 300 ports averaged 0.386 ms per tick.
- All nine Stage 4 controllers formed in the client. Fit checks covered the new tower heights, base and extended coating and biaxial lines, and all three fission site meshes. The coastal station measures 43×41×25 blocks, the inland station 75×73×44 and the twin-tower station 115×113×67 (width, depth, height). The generator tests cover dry and cooled output, 2,400-tick fuel cycles and spent rods. A real UV outlet sent 8,388,608 EU through a busbar to 64 IV transformers in one network tick.
- At 1280×720 on an RTX 5060 Laptop, the stationary 2,327-cell ethylene cracker preview took 36.300 ms median and 38.483 ms P95 per frame on `04291d83`. With GPU section caching, the same view took 1.553 ms median and 2.751 ms P95. Preview-off medians were 1.547 and 1.625 ms respectively. The client counted all 2,327 cells after the upload. Vsync and frame limiting were off. These measurements cover settled geometry. Initial uploads and changes are scheduled by section.
- The rebuilt largest station submits 6,739 faces. The former repeated mesh submitted 82,302. On the 2,327-cell preview lifecycle test, median frame times were 1.716 ms before pinning, 1.646 ms pinned and 1.359 ms after unpinning. It passed the count and cleanup assertions and disconnected with the preview active.
- With the largest station in view at 1280×720 on the RTX 5060 Laptop, five seconds of uncapped rendering took 1.693 ms median and 2.940 ms P95 per frame. Its static mesh was drawn 2,702 times with zero repeat uploads. The renderer owned 1,051,284 bytes of vertex and index buffers. With formed models disabled at the same view, median frame time was 1.630 ms and P95 was 2.793 ms. Buffer allocations and model submissions dropped to zero, and both the disable and actual logout checks verified that the atlas texture was closed.
- `-PguideShots=fission-sites` builds all three campuses, checks the complete projection and takes before/after screenshots. It also disables world rendering, enables it again, and disconnects with a live mesh. `-PguideShots=projection-benchmark` measures the same camera before, during and after pinning, and disconnects with a live preview. Both use a disposable single-player save with `-PsmokeTest -PregressionTests -PguideWorld=<save-copy>`.
- A client save made at `7c3817f` was reopened on a copy. Checks verified the older controller inventories, 614,400,000 iron ingots in the bulk silo, all three fluid stocks, and the presence of 944 Stage 3 recipe IDs. The same client run captured the nine layouts and panels, six guide pages, the three biaxial JEI lengths, and views into the cooling tower and beneath its shell.

The migration fixture used the Stage 3 `bulk_storage` capture on a copy of the existing guide test world, which has a depolymerization reactor at (16, −56, 26). Its saved player position is in front of the tank farm. Place a copy under the new checkout’s `run-smoke/saves`. The manifest lists one Stage 3 recipe ID per line. The projection benchmark uses a separate copy of the original guide test world.

```powershell
.\gradlew.bat build runGameTestServer -PregressionTests -Pstage4Benchmark --offline
.\gradlew.bat runClient -PsmokeTest -PregressionTests -PguideShots=stage4-migration -PguideWorld=<save-copy> -Pstage3RecipeIds=<recipe-list>
.\gradlew.bat runClient -PsmokeTest -PregressionTests -PguideShots=projection-benchmark -PguideWorld=<benchmark-save>
```

## Commands

```powershell
.\gradlew.bat build
.\gradlew.bat runGameTestServer -PregressionTests
.\gradlew.bat runClient -PsmokeTest
.\gradlew.bat validateContent
```

The regression source set is loaded only with `-PregressionTests` and is not included in the release JAR. Tests use the separate `run-regression` directory; client smoke tests use `run-smoke`. Neither uses the normal development world's saves.

Besides one process / power-loss / overclock / save-load test per processing machine (`MachineTests`, plus generators, storage, the pump and slot roles), the IUCE GameTests cover real-tick power delivery (adjacent, through cables, and from high-tier sources to low-tier machines through a transformer), transformer voltage rules and energy conservation, the wet-creature shock hazard, adjacent energy conservation, storage output, cable disconnection, charging across all storage tiers, transactional item energy rollback, both wrenches, cooking/powder recipes, crafting remainders, and crop discovery/extensions. Vanilla may add its own tests to the reported total.

## Verification record

Validated on 2026-11-11 with NeoForge 26.1.2.126:

- `build`: passed; the release JAR contains no regression classes or test structures.
- Default GameTest runtime: all 11 required tests passed (10 IUCE tests plus a built-in test).
- `-PcompatibilityRuntime`: all 11 required tests passed.
- `-PcompatibilityRuntime -PecoRuntime`: all 198 required tests passed, including tests supplied by dependencies.
- Default client smoke test: completed resource loading and displayed the first-start welcome screen; no existing player world was opened.
- All 16 metal powder recipes in the packaged JAR have the expected 2/3-ingot yields.

These results validate IUCE's tested behaviors, not every feature in optional third-party mods. The imported runtime combinations still log upstream issues, including Jade's shearable-block loot lookup and optional AdvancedAE/NeoEcoAE recipe decoding or missing optional serializers. The client also reports pre-existing IUCE model/texture warnings unrelated to this change. Those warnings were not silently suppressed or treated as fixed.

## Development runtime dependencies

The default runtime and client-only runtime follow the sibling `ae2utility-neoforge-26.1.2` project; Jade remains available for IUCE's existing integration. These mods are development runtime dependencies, not bundled into IUCE or required by its published metadata.

The sibling project's optional combinations remain opt-in:

```powershell
.\gradlew.bat runClient -PcompatibilityRuntime
.\gradlew.bat runClient -PcompatibilityRuntime -PecoRuntime
```

`ecoRuntime` replaces the optional AE2 Lightning Tech combination with the sibling project's NeoEcoAE combination. Client-only visual/input mods are not added to dedicated server runs. Dependency-coordinate changes belong here or in the build configuration, not in the player changelog.

## 种植机扩展

优先级为：显式 `iuce:machine` 种植配方 → 按物品注册的培育方案 → 扩展识别器 → 自动识别。

- 自动识别常见 `CropBlock` 作物、具有年龄属性的植物，以及瓜类、甘蔗、仙人掌等特殊原版植物。
- 树苗、红树胎生苗和下界菌按命名约定产出同命名空间的 `_log` / `_stem` / `_wood`（找不到时产出自身），模组树木同样适用。
- 没有生长阶段的植物（花、蘑菇、藤蔓、睡莲、垂根等）每 600 tick 繁殖出一个自身；草方块、苔藓块等土壤类方块不会被识别。
- 自动培育保留种子，每轮产出一个常见主产物，不批量生成随机稀有副产物；现有数据配方保留其输入消耗和产量规则。
- 普通年龄型作物基准时间为生长阶段数乘以 25 tick，限制在 100–1200 tick，基准耗电为 2 EU/t，并应用现有昼夜和超频倍率。
- 首次使用一种种子时最多查询四次成熟方块掉落来识别主产物；结果与不支持的输入都会缓存，不在启动时遍历物品注册表，也不在世界里放置或催熟方块。
- 特殊作物的自定义生长、方块实体、世界环境条件或特殊掉落可能无法自动推断，应使用数据配方或注册接口显式适配。
- JEI 的种植机页面除数据配方外，还会列出自动识别的全部作物（`CropRegistry.listAll`，在加载配方时遍历一次物品注册表）；这些条目显示「种子 → 产物」，实际培育时种子不消耗。
- 自动识别不是对所有模组生长逻辑的精确模拟；土壤槽的材料消耗由显式双输入配方决定。

### 数据配方

在数据包的 `data/<namespace>/recipe/` 中添加配方；`energy` 是每轮总耗电，`time` 是基准 tick 数：

```json
{
  "type": "iuce:machine",
  "machine_type": "planter",
  "input": "example:crop_seed",
  "result": { "id": "example:crop", "count": 2 },
  "energy": 400,
  "time": 200
}
```

### Java 注册

在 common setup 的 `enqueueWork` 中调用：

```java
CropRegistry.register(seedItem, new ItemStack(cropItem, 2), 200, 2);
```

这里最后一个参数是 **EU/t**，与 JSON 的每轮总耗电字段不同。更复杂的种子可使用 `CropRegistry.registerResolver(context -> Optional<Profile>)`；识别结果按种子物品及组件缓存，因此识别器应返回与机器位置无关的稳定方案。注册变更和数据包重载会使缓存失效。

## 玩家操作

- 普通右键机器：打开界面；持扳手右键：将机器朝向点击面，无法使用该方向时切换到下一个合法方向。
- 持扳手右键线缆：关闭或恢复点击面的连接；断开状态会保存。
- 持扳手潜行右键：拆卸机器或线缆，并掉落机器内部物品；机器内部电量和加工进度不保留。
- 电动扳手转向或切换连接消耗 50 EU，拆卸消耗 500 EU；可放入储电箱的充电槽充电。
- 工业工作台支持原版有序、无序配方及空桶等余物；余物无处存放时整次合成取消，不删除材料或复制产物。

## 电压规则与变压器

- 机器和储电箱只接受**不高于**自身电压等级的电源；更高等级的电源必须经变压器降压，否则不传输（不会爆炸）。
- 变压器只接受高于其输出等级的输入，空手右键在 LV / MV / HV / EV 间切换输出；每 tick 吞吐为输出电压的 4 倍，1:1 无损耗。
- EV 变压器（`EvTransformerBlockEntity`，继承 `TransformerBlockEntity`）只在 HV / EV 间切换输出，每 tick 吞吐为输出电压的 16 倍；其余规则（电击、运行状态、只给同等级储电充电）与普通变压器相同。
- 变压器只给**同等级**储电箱充电，因此「储电箱 → 变压器 → 储电箱」不会形成循环。
- 传输顺序见 `EnergyTransferManager.PASSES`：发电机 → 机器 / 变压器 / 储电箱，储电箱 → 机器 / 变压器，变压器 → 机器 / 储电箱。
- 变压器内有电时每 40 tick 电击一次周围 10 格内处于水中或淋雨的生物（创造模式玩家除外）：伤害 = 电压等级序号（LV 1 … EV 4，取输入侧与输出侧较高者），定身时间 = 20 + 10 × 序号 tick。伤害类型为 `iuce:electric`。

## 内置指南

页面格式、指令、多方块结构数据和截图自检命令见 [GUIDE.md](GUIDE.md)。

## 内容校验

`tools/validate_content.py`（只用 Python 标准库）静态检查全部数据与资源，`gradlew check` 和 `gradlew build` 会自动运行它：

- 所有资源 JSON 能解析；
- 配方：物品 ID 存在、同一机器没有输入相同的两条配方、每个物品都能做出来、每个物品都有用途；
- 资源：每个物品都有模型定义，以及中英文名称；
- 指南：页面里的物品 ID、页面链接、结构引用都能对上。

新增「终端物品」（机器、工具、装饰等不作为原料的东西）时，把它加进脚本里的 `TERMINAL`；新增机器类型时更新 `STATION`。

- 没装 Python 的机器：`gradlew build -PskipContentValidation`；Python 不叫 `python` 时：`-PpythonCommand=python3`。
- `python tools/validate_content.py --verbose` 额外打印每个物品最早能在第几轮做出来。
- `python tools/dump_recipes.py` 把全部配方按一行一条打印出来，调数值时用。

## 机器基类

新增机器时先看能不能套用下面的基类，只写它自己的配方逻辑：

| 基类 | 适用 | 已使用 |
| --- | --- | --- |
| `machine.SingleInputMachineBlockEntity` + `SingleInputMachineMenu` | 一种原料进、一种产物出，跑 `iuce:machine` 配方 | 打粉机、压缩机、提取机、金属成型机 |
| `machine.PoweredMachineBlockEntity` | 其他耗电的加工机：提供电量缓冲、物品槽、进度、超频计数、运行状态和存档 | 洗矿机、电解机、感应炉、电炉、种植机 |
| `machine.SolarBlockEntity` | 太阳能发电机各等级 | 六级太阳能 |
| `machine.storage.StorageBlockEntity` | 储电箱各等级 | 储电箱、CESU、MFE、MFSU |

- 套用 `SingleInputMachineBlockEntity` 的机器只需要给出配方类型、名称和界面，约 30 行（参考 `CompressorBlockEntity`）。
- 槽位布局不是「前一半输入、后一半输出」的机器，要重写 `getInputSlots()` / `getOutputSlots()`，物品传输升级靠它们区分原料和产物。
- 存档字段（`energy`、`progress`、`maxProgress`、物品）与迁移前一致，旧存档可直接读取。
- 发电机、地热发电机、泵、工业工作台还没有迁移：泵和地热会在流体系统里重写，工作台会在装配台改造里重写。

每台加工机在 `MachineTests` 里有一组测试（加工、断电、超频、后装超频、存档往返）。新增机器时在 `cases()` 和 `CASE_NAMES` 里各加一项。

## 流体

- `fluid.MachineTank`：机器内部的流体储罐（单格、固定容量、可限定流体种类），本身就是标准的 NeoForge 流体接口。
- `fluid.FluidProvider`：带一个储罐的机器实现它；`insertFluid` / `extractFluid` / `addBucket` 是机器之间和流体升级使用的简化接口，默认实现都落在储罐上。
- 洗矿机、电解机、泵用水罐（16 000 mB），地热发电机用熔岩罐（64 桶）。
- 旧存档兼容：以前这些机器只存一个数字（`storedWater`、`storedFluid`、`storedLava`），读档时找不到储罐数据就按旧字段换算。地热发电机旧存档里「正在烧的那一桶」仍计在桶数里，换算时会扣掉。
- 储罐目前还没有对外开放给其他模组的管道，这是阶段 0.6 的内容。

## 机器配方的可选字段

`iuce:machine` 配方除了原有字段，还可以写：

```json
"fluid_input":  { "id": "minecraft:water", "amount": 1000 },
"fluid_output": { "id": "minecraft:lava",  "amount": 250 },
"catalyst": "minecraft:stick"
```

- `fluid_input`：每次加工消耗的流体。洗矿机和电解机已经按它扣水（不再写死 1000 mB），现有配方都声明了 1000 mB 水。
- `fluid_output`、`catalyst`（在场但不消耗的物品，如模具、菌种）：格式和网络同步已支持，但**目前还没有机器使用**。校验脚本会对写了这两个字段的配方报错，避免它们被悄悄忽略；等有机器支持时，把机器类型加进 `tools/validate_content.py` 的 `USES_FLUID_OUTPUT` / `USES_CATALYST`。
- 流体用 `FluidStackTemplate` 保存：数据包加载时流体还不能构造成 `FluidStack`。
- 物品输入仍然最多两种、主产物一种加若干概率副产物；更多输入和多个主产物留到第一台需要它的机器再加。

## 对外接口（漏斗与其他模组）

所有登记了能量接口的机器，同时开放标准的物品和流体接口（`EUCapabilityRegistry.register`）：

- **物品**：`MachineBlockEntity.getAutomationItemHandler()` 返回一个受限视图（`AutomationItemHandler`）：只能往 `getInputSlots()` 里放、只能从 `getOutputSlots()` 里取，升级槽不可见。没有输入输出槽的机器（储电箱、泵、变压器）不开放物品接口。
- **额外过滤**：重写 `acceptsAutomationInput`。发电机只收燃料，充电槽不对外开放；工业工作台的外部原料进原料仓，不进合成格。
- **流体**：实现了 `FluidProvider` 的机器直接开放它的 `MachineTank`，储罐自带流体种类过滤。
- 目前各个面的行为相同，没有按面区分输入输出。
