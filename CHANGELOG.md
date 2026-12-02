# Changelog / 更新日志

## v1.0.0 — Unreleased / 未发布

### English

1. Added: A Metal Former for rolling plates, cutting cables, and extruding rods.
2. Added: Twelve machine components, including motors, coils, gears, and rotors.
3. Improved: Machine recipes now follow progressive production tiers.
4. Improved: Compressors densify materials, induction furnaces make alloys, and electrolyzers handle plating and energium dust.
5. Improved: Machine energy costs are calculated per operation so low-voltage machines run correctly.
6. Fixed: The macerator and electric furnace could duplicate ingots indefinitely.
7. Fixed: Compressor plate and rod recipes conflicted for the same ingot.
8. Fixed: Industrial workbench circuit recipes used fewer materials while producing more items.
9. Fixed: The industrial workbench could not match shaped recipes.
10. Removed: Ingot-to-purified-dust macerator recipes and electrolyzer ore-washing recipes.
11. Fixed: Coolant block registration could prevent the mod from loading.
12. Fixed: Adjacent generators and storage units now supply machines without requiring cables.
13. Fixed: Storage charging slots accept electric tools and correctly save transferred energy.
14. Added: Both wrenches rotate machines, toggle cable connections, and dismantle blocks while sneaking.
15. Added: Electric furnaces support furnace, blast furnace, and smoker recipes.
16. Improved: Electric furnaces produce two ingots from crushed dust and three from purified dust.
17. Added: Industrial workbenches support vanilla crafting recipes and return containers such as empty buckets.
18. Fixed: Industrial workbench JEI tabs now use the correct title, icon, and shaped-recipe layout.
19. Added: Planters recognize more vanilla and modded crops and allow custom cultivation registrations.
20. Improved: Crop discovery is cached on demand without scanning all items during startup.
21. Added: A Transformer that steps higher voltages down to a selectable LV, MV, HV, or EV output.
22. Added: Planters grow saplings into logs and propagate flowers, mushrooms, vines, and other plants.
23. Improved: Machines and storage units only accept power at or below their own voltage tier, so higher-tier sources need a Transformer.
24. Added: Live Transformers shock and stun creatures standing in water or rain within 10 blocks, scaling with voltage.
25. Fixed: Looking at a machine holding more energy than its capacity could crash the game with Jade installed.
26. Added: A built-in guide book with searchable pages, live recipes, process diagrams, and multiblock previews.
27. Added: Press G to open the guide, or hover a mod item and press G to jump to its page.
28. Added: New players receive a guide book the first time they join a world.
29. Improved: The guide book is now a thick 3D book when held or dropped, with a redrawn inventory icon.
30. Fixed: Overclocker upgrades could not be placed in machine upgrade slots.
31. Added: Right-click a machine with any upgrade to install it without opening the interface.
32. Improved: Upgrades now stack up to 16 in the inventory.
33. Improved: The Planter's JEI page now lists every crop it can grow automatically, including modded ones.
34. Improved: The guide book's inventory icon is redrawn as a tilted book in the style of vanilla books.
35. Fixed: Overclocker upgrades had no effect on dust and other mod recipes in the Electric Furnace.
36. Fixed: Upgrades placed in the Induction Furnace's upgrade slots did nothing.
37. Fixed: Ejector upgrades could push a machine's raw materials, such as Planter soil, instead of its products.
38. Fixed: Overclocker upgrades added to a running Ore Washer or Electrolyzer only took effect after reloading the world.
39. Fixed: The Geothermal Generator kept producing power for up to a second after its lava ran out.
40. Added: Hoppers and other mods' pipes can feed machines, collect their products, and fill or drain their tanks.
41. Fixed: Machines, cables, ores and all other blocks of the mod dropped nothing when mined.
42. Added: Breaking a machine drops the items and upgrades stored inside it.
43. Optimized: Machine titles, tooltips, messages and JEI category names now follow the game language instead of always being Chinese.
44. Fixed: JEI showed no IUCE recipes when playing on a multiplayer server.
45. Optimized: The three overclocker upgrades now differ (time ×0.75 / ×0.60 / ×0.45, energy ×1.5 / ×1.8 / ×2.2) and can be mixed in one machine.
46. Added: Sneak-right-click a machine with an empty hand to make it return products to the container that fed it, so one AE2 pattern provider can both supply and collect.
47. Optimized: JEI machine pages now show input amounts, fluids, by-products with their chance, and the energy and time per operation.
48. Added: Chute, an unpowered block that takes items from above and passes whole stacks down or sideways.
49. Added: Conveyor I, which carries dropped items along and feeds them into the machine or container at its end.
50. Added: The Industrial Workbench remembers its last recipe and resumes whenever its stock receives materials again.
51. Optimized: The Industrial Workbench crafts in 2 seconds instead of 10.
52. Optimized: The Generator, Metal Former and Industrial Workbench are much cheaper to build, so automation starts earlier.
53. Added: Conveyors climb by turning into a ramp when the next belt is one block higher, and can be rotated with a wrench.
54. Added: Holding a conveyor or chute shows a placement preview with a direction arrow.
55. Optimized: JEI machine pages are more compact and show the by-product chance as a badge on its slot.
56. Fixed: Conveyor ramps did not line up with the belts below and above them.
57. Added: A conveyor fed only from one side is shown as a curve.
58. Optimized: The placement preview now shows the half-transparent block with a white frame and a yellow direction arrow.
59. Added: Machine recipes can be encoded into Applied Energistics processing patterns with one click from JEI.
60. Added: Conveyors descend: a belt fed from one block higher turns into a down ramp.
61. Fixed: Machines that received less power than they needed still ran at full speed; they now slow down in proportion.
62. Optimized: The Ore Washer and Electrolyzer stop when their by-product slot is full instead of discarding by-products, and no longer use power while waiting.
63. Added: Jade shows when a machine is underpowered or stopped by a full by-product slot.
64. Added: Factory Hub, which rates your factory with stars for keeping it supplied with products minute after minute.
65. Added: One-star and two-star ratings, with a rating screen showing the wanted products, stock and progress.
66. Added: Plate, wire and rod molds; the mold placed in the Metal Former decides what it makes, replacing the mode button.
67. Optimized: Existing Metal Formers receive the mold matching their previous mode when the world is loaded.
68. Added: Pneumatic Pipes and Logistics Interface I, a network that brings each machine what its recipes can use and carries its products away.
69. Added: Logistics interfaces can be set to receive only or supply only, and filtered to a single item.
70. Added: Silo, which stores 64 stacks of one item.
71. Added: Fluid Tank, which stores 16 buckets of any one fluid.
72. Added: Configurator, which copies the settings of one logistics interface to others.
73. Added: Ore Processing Plant, a 5×5×5 multiblock that crushes, washes and smelts in one step, 16 at a time and at half the energy per item.
74. Added: Plant Casing, Item Input Hatch, Item Output Hatch and Energy Hatch for building large machines.
75. Added: Logistics interfaces on hatches feed a large machine what it can process and carry its products away.
76. Added: Rolling Mill, a multiblock 9 to 17 blocks long whose mold decides between plates, wires and rods; a longer mill runs more at once.
77. Added: HV Energy Hatch, which raises a large machine from 16 to 64 parallel operations.
78. Added: Aiming at an unfinished large machine's controller outlines the blocks still missing, and right-clicking it with Plant Casing places them.
79. Added: Electric Repair Bench, which restores the durability of any tool or armour with electricity.
80. Added: Electric Lamp.
81. Added: Energy Converter, which turns EU into Forge Energy for other mods' machines.
82. Added: A logistics interface works as a container holding its whole network's stored items, so hoppers, other pipes or an Applied Energistics storage bus can use it.
83. Added: Builder I, which places a large machine's casing by itself and asks the pipe network for exactly the blocks still missing.
84. Added: Blueprint Terminal, which lists what a large machine still needs and sets the length of the Rolling Mill.
85. Added: The pipe network carries fluids from pumps and tanks to machines.
86. Added: Dyeing a logistics interface puts it on a colour channel, so one pipe run can serve several separate lines.
87. Optimized: A pipe network with nothing to move checks less often and resumes at full speed when items arrive.
88. Added: An optional brushed-steel resource pack for the Ore Processing Plant and Rolling Mill.
89. Redesigned the Ore Processing Plant and Rolling Mill as a tall processing line and an open gantry mill with connected casing trim.
90. Added industrial panels for plant controllers, item hatches and energy hatches.
91. Fixed overlapping metal and glass surfaces that flickered on the Ore Processing Plant.
92. Improved: Large machine controllers and hatches now use steel control panels with status lamps, energy gauges, and progress bars.
93. Added: A formed Rolling Mill now shows an assembled mill with a reheating furnace, roll stands and a coiler that grows with its length.
94. Improved: Guide structure views are drawn in 3D with correct block orientation and can be rotated by dragging.
95. Added: Guide structure views for large machines can switch to show the formed machine.
96. Improved: The Factory Hub screen uses the steel control-panel style, with star badges, stock gauges and a count of products already stocked.
97. Fixed: The Factory Hub screen frame no longer shows the world through stripes in its steel casing.
98. Added: A biological route from potatoes and sugar cane to ethylene: wet mill, liquefaction tank, saccharification tank, fermenter, distillation column, dehydration reactor, dryer and vent stack.
99. Added: Seven enzymes, cultures and catalysts are bred in the fermenter and wear out into spent catalyst that a macerator recycles.
100. Added: Boilers and cooling towers supply a fixed number of machines each, and pipes carry the supplies to every machine they touch.
101. Added: A boiler or cooling tower that runs dry stops serving at once, and a machine stopped for lack of steam keeps the progress it already made.
102. Added: Ethanol, ethylene, sugar solution, stillage and other biological fluids join the gas and water tags.
103. Added: The vent stack shows what it is throwing away, with a flame on top when it burns flammable gas and a smoke plume otherwise.
104. Fixed: Joined pipes no longer show textures cutting through one another at bends and junctions.
105. Fixed: JEI pages left fluid slots empty and only named the fluid in the tooltip.
106. Fixed: JEI pages drew the catalyst as a second optional ingredient instead of a slot that is not used up.
107. Added: The boiler can run on flammable gas, burning 250 mB per ignition instead of a solid fuel item.
108. Improved: Fluid textures are redrawn as flowing water-like sheets with animated motion.
109. Added: Turn sugar cane into injection-grade or film-grade PLA pellets and recover lactic acid from mother liquor.
110. Added: Write and copy PLA grade cards at a process design table.
111. Added: Dry and injection-mold PLA into eight products with CNC-cut molds and recycle matching sprues.
112. Added: Store goods in portable nine-slot crates, dye studded bricks, and transfer liquids in stackable plastic pails.
113. Added: Process coal, limestone and rock salt into rigid or flexible PVC dry blends.
114. Added: Polymerize bioethylene into polyethylene and recover 98% of the slurry solvent.
115. Added: Compound, color and pelletize plastic strands with a twin-screw extruder.
116. Added: Extrude pipe, film and insulated wire, irrigate fields with drip lines and protect crops with mulch.
117. Added: Smoke natural rubber and vulcanize belts and seals for industrial equipment.
118. Added: Move goods through tier II logistics ports and conveyors, dedicated fluid pipes, bulk silos and gas tanks.
119. Added: Five integrated plants process plastics, coke and carbide or convert fuel into HV power and steam.
120. Added: The plastic industry guide includes production routes, machine recipes and rotatable plant structures.
121. Improved: PLA and PVC line machines, crates, bricks, stones and materials are redrawn, with animated fronts while machines run.
122. Added: Crates open and close their lid with sound effects.
123. Added: The creative tab and JEI list crates and studded bricks in all 16 dye colours.
124. Fixed: Bricks and crates showed the wrong particles when broken.
125. Improved: Crates are redrawn with ribs, a hand slot and a visible interior when open.
126. Improved: The brass ingot texture is redrawn.
127. Improved: Rock salt ore now needs a stone pickaxe or better to drop.
128. Improved: Crates can be placed facing any of the six directions and open like a barrel without an overhanging lid.
129. Improved: Studded bricks can be placed in all six directions and merge seamlessly with adjacent bricks of the same colour and facing.
130. Added: Crafting dyeing recipes for all 16 colours of crates and studded bricks, keeping crate contents intact when re-dyed.
131. Improved: Placing a studded brick or crate against another inherits its facing unless sneaking, making rows and sheets align naturally.
132. Fixed: Middle-click picking, Jade previews and break particles for coloured bricks and crates now match their actual colour.
133. Fixed: Pickaxe mining tags now load properly for all machines and blocks, and mulched farmland mines faster with a shovel; missing break particles on cables and formed plant parts are restored.
134. Improved: Crates now hold 27 slots with a custom industrial GUI matching the electric furnace and compressor panels.
135. Fixed: Upward-facing crates stacked on another crate no longer show missing-texture strips on their front.
136. Added: Structural building blocks — H-beam, checker plate, steel grating, steel stairs, handrail, process pipe, refractory bricks, furnace shell, tank shell and graphite electrode.
137. Added: A Gas Output Hatch; gaseous products of industrial plants now leave through it instead of the fluid output hatch.
138. Improved: All seven multiblocks are built from structural blocks laid out like their formed model, so the unformed frame already resembles the finished machine.
139. Improved: Every multiblock shows a new detailed industrial 3D model once formed, with supported beams, platforms and realistic textures.
140. Added: A climbable Steel Ladder block for multiblock platforms and general building.
141. Improved: Redrew checker plate, steel stairs and steel handrail textures and models to match the industrial steel look.
142. Improved: Redesigned the Twin-Screw Extruder layout and formed model, and replaced oversized bright-blue housings on the Rolling Mill and Ore Processing Plant with cast-steel frames.
143. Improved: Extendable rolling mills, extruders and coke ovens now carry their steel grain and mechanical fittings across repeated sections.
144. Improved: Checker plates, tank shells and coaxial rollers join seamlessly, while perpendicular H-beams and process pipes connect with bolted gussets and flanged elbows.
145. Improved: Redrew structural blocks and formed multiblock materials with clean flat steel surfaces instead of noisy pixel grain, and unified the Rolling Mill's front console, item hatches and corner cabinets.
146. Fixed: Process pipes showing the missing texture.
147. Fixed: Multiblock parts turning invisible like air after the structure was resized or changed.
148. Improved: Redrew structural blocks, controllers, hatches and screw-barrel segments to match the steel look of the process machines.
149. Improved: Redrew the polyethylene, natural rubber and tier-II logistics machines, blocks and items to match the process machine style.
150. Fixed: Thirteen dyeable items, including PE and PVC pipes, plastic pellets, film rolls, drip tape and strands, showing as blank icons in inventories.
151. Fixed: Flickering textures on chimney tops and pipe bands of formed large machines such as the waste heat power plant and coke oven battery.
152. Fixed: Flickering corners on the edge trim of unconnected tank shells and checker plates.
153. Improved: Checker plates now use the same diagonal tread pattern as the formed waste heat power plant deck.
154. Improved: Redrew the tops and sides of screw-barrel segments and hatches to match their fronts, and gave the segments less smooth shading.
155. Improved: Process machine screens are redrawn as bolted steel panels with side tabs for processing, moulds, upgrades, recipe preview, power and machine info.
156. Added: Extruders, cooling tanks, vulcanizers, smokehouses, film winders and haul-off cutters show their own animated progress pictures.
157. Improved: Process machine screens return to the light vanilla look, and the single screw extruder shows a picture of itself with the melt advancing through its barrel.
158. Improved: Cooling tanks, vulcanizers, smokehouses, film winders, haul-off cutters and CNC machining centres show pictures of themselves, with the work animated inside the machine.
159. Improved: Polymerization reactors, distillation columns, lime kilns and fermenters show pictures of themselves, with their tanks drawn into the machine and the work animated inside it.
160. Fixed: Assembled multiblocks no longer cast shadows or block light from their hidden parts.
161. Improved: Steel grating gets an edge frame and steel ladders get proper side rails and rungs.
162. Improved: The ore processing plant roasts in a rotary drum on a cradle under a refractory brick hood, and the bio ethylene plant column platform gets a checker plate deck with a gap in the handrail for the ladder.
163. Improved: Additive reactors, catalyst prep tanks, dehydration, depolymerization and oligomerization reactors, VCM converters, neutralizers and acetylene generators show pictures of themselves, with their tanks drawn into the machine and the work animated inside it.
164. Improved: Solvent recovery towers, tar distillers, scrubbers, flash tanks, evaporators, crystallizers and vent stacks show pictures of themselves, with their tanks drawn into the machine and the work animated inside it.
165. Improved: Carbide furnaces, coking ovens, HCl synthesis furnaces and dryers show pictures of themselves, with their tanks drawn into the machine and the work animated inside it.
166. Improved: Brine dissolvers, brine purifiers, coagulation tanks, liquefaction tanks, saccharification tanks, water treatment units, centrifuges, filter presses, membrane cells, wet mills, gas compressors, strand pelletizers and sheeting presses show pictures of themselves, with their tanks drawn into the machine and the work animated inside it.
167. Improved: Compounding extruders, dehumidifying dryers, high speed mixers, injection molders, plastic granulators and rubber mixers show pictures of themselves, with the work animated inside the machine.
168. Improved: The macerator, compressor, extractor, metal former, electric furnace and induction furnace screens show a picture of the machine with its work animated inside it.
169. Improved: The generator, energy storage, ore washer, electrolyzer and planter screens show a picture of the machine with their fuel, charge, water and crop shown inside it.
170. Improved: The industrial workbench, crate, factory hub and multiblock controller and hatch screens use the same new style, with the workbench showing a picture of itself.
171. Improved: Machine recipe pages in JEI show the machine's picture with the slots and tanks in place and the run animated inside it.
172. Improved: JEI machine and multiblock recipe pages use the machine screens' light panel, fit their contents, mark input, output and catalyst slots by colour, and show energy and time as tooltips on the gauge and progress window; the ore processing plant and rolling mill are listed on the matching single-block machine pages.
173. Improved: The waste heat power plant, twin screw extruder, bio-ethylene plant, carbide furnace plant and coke oven battery have redrawn fronts that match the other machines, and the plant and mill controllers have framed tops and backs.
174. Fixed: The formed rolling mill, twin screw extruder and coke oven battery use the ore processing plant's tread floor, and JEI recipe pages with a single recipe are centred instead of left-aligned.
175. Fixed: The macerator guide page shows the current machine picture instead of the old screen texture.
176. Added: A JEI structure tab for large machines that animates the build layer by layer, previews the formed machine, and lists every block needed.
177. Added: Structure manuals, so encoding a structure page in an AE2 pattern terminal gives a fake-crafting pattern for a whole machine.
178. Improved: The JEI structure tab shows one large view with a layer selector, a formed toggle, scroll zoom, drag rotation, and click-to-highlight block names.
179. Improved: The JEI structure tab picks the exact block under the cursor, turns up and down as well as around, outlines the picked block through other blocks in shifting bright colours, and uses redrawn steel buttons.

180. Fixed: JEI structure previews select the visible block under the cursor and show a subtle depth-aware outline.

181. Improved: Selected blocks in JEI structure previews have thicker animated rainbow outlines.
182. Improved: The guide lists its tabs in progression order and explains every plastic-industry machine, route and early machine in detail.
183. Improved: Plastic-industry guide pages show recipes as JEI-style recipe cards instead of plain text lists.
184. Improved: Guide recipe cards resize to fit each recipe instead of leaving large blank areas.
184. Fixed: Guide machine recipes share JEI layouts and animations, show fluid and outputless processes, and support ingredient recipe lookup with JEI absent.
185. Added: Large machine controllers have a side panel with a visual status page, a material store and build controls (world preview, one-click build and dismantle, length adjustment).
186. Added: The controller's material store holds up to what the structure needs, accepts hoppers and pipes, and stays in the controller when it is broken; a well-stocked controller only breaks while sneaking.
187. Removed: The blueprint terminal; its bill of materials and length switching now live in the controller panel.
188. Added: JEI and the guide book show adjustable machines at every buildable length, with matching 3D views and material lists.
189. Fixed: A pinned world preview now stays visible all the time instead of only while looking at a structure block.
190. Changed: The multiblock material store is now a grid of real slots that supports Shift-click, with each slot tinted by placement status and a detailed tooltip.
191. Changed: The multiblock controller screen now uses side tabs like the small machines instead of a separate side panel.
192. Changed: The parallel count is hidden on machines without parallel processing.
193. Added: The multiblock status tab shows a placement bar, a run-history line chart for the last minute and a stored-energy pie chart.
194. Added: EV insulated cable and EV energy hatch, letting large machines run up to 256 operations in parallel.
195. Added: Underground oil reservoirs in about one chunk in twelve, and a Seismic Scanner that maps them in a 9×9 chunk area.
196. Added: Large machines burst a short flare of flame and smoke from their top when they start or stop.
197. Added: An EV Transformer that steps IV and EV power down to HV or EV with sixteen times the output voltage per tick.
198. Changed: Insulated EV cable is now made from insulated gold cable and two rubber, so it no longer shares a recipe with insulated gold cable.
199. Changed: The Seismic Scanner now opens a map screen with a 9×9 chunk heat map, your heading, the richest chunk, a legend and per-chunk details on hover.
200. Added: Oil Shale, a layered rock that forms large veins between Y 40 and Y 120 and often crops out on hillsides.
201. Added: An MV Retort Furnace that bakes four oil shale into 250 mB of shale oil and three spent shale, with an animated glowing retort bed and oil receiver.
202. Added: Four spent shale can be crafted into two gravel.
203. Added: A Petrochemicals chapter in the guide with an overview and a Retort Furnace page.
204. Added: A 5×9×9 Pumpjack that uses 128 EU/t and pumps 400 mB of well fluid per second from the oil reservoir under its chunk, with a nodding beam animation.
205. Added: Light, heavy and gassy well fluids, one for each reservoir type, and produced water.
206. Added: Feeding 100 mB of produced water into the Pumpjack per stroke reinjects it, so that stroke takes only half as much from the reservoir.
207. Added: A Pumpjack page in the guide's Petrochemicals chapter.
208. Added: An HV Three-Phase Separator that splits 1000 mB of well fluid every 2.5 seconds into crude oil, associated gas and produced water, keeping up with one Pumpjack.
209. Added: Light crude oil, heavy crude oil and associated gas.
210. Added: Light and gassy well fluids separate into light crude oil, and heavy well fluid into heavy crude oil with more produced water.
211. Added: A Three-Phase Separator page in the guide's Petrochemicals chapter.
212. Added: An HV Gas Processing Unit that splits 1000 mB of associated gas every 5 seconds into 650 mB methane, 200 mB ethane and 150 mB propane.
213. Added: Methane, ethane and propane gases.
214. Added: A Gas Processing Unit page in the guide's Petrochemicals chapter.
215. Added: An HV Desalter that washes 1000 mB of light or heavy crude oil with 50 mB of process water every 2.5 seconds into desalted crude and salty wastewater.
216. Added: An HV Fired Heater that heats 1000 mB of desalted crude every 2.5 seconds by burning 100 mB of refinery gas, methane or associated gas.
217. Added: An HV Atmospheric Column (Small) that splits 1000 mB of hot crude every 5 seconds into refinery gas, naphtha, diesel and atmospheric residue.
218. Added: Light crude yields more naphtha and diesel, while heavy crude turns mostly into atmospheric residue.
219. Added: Desalted and hot crude oils, salty wastewater, refinery gas, naphtha, diesel and atmospheric residue fluids.
220. Added: Desalter, Fired Heater and Atmospheric Column (Small) pages in the guide's Petrochemicals chapter.
221. Added: An HV Vacuum Column that splits 1000 mB of atmospheric residue every 5 seconds into vacuum gas oil and vacuum residue.
222. Added: An HV Delayed Coker that turns 1000 mB of vacuum residue every 10 seconds into petroleum coke, petroleum asphalt and coker gas.
223. Added: An HV Carbon Black Reactor that turns 250 mB of vacuum gas oil every 5 seconds into 2 carbon black.
224. Added: The Fired Heater can also burn coker gas, and petroleum coke burns in furnaces like coke.
225. Added: The Rubber Mixer can mix 4 rubber, 1 sulfur and 1 carbon black into 6 rubber compound.
226. Added: Vacuum Column, Delayed Coker and Carbon Black Reactor pages in the guide's Petrochemicals chapter.
227. Added: An HV Gas Power Plant that burns 2 mB of any flammable gas per tick into 256 EU/t, 128000 EU per 1000 mB.
228. Added: Methane, associated gas and refinery gas now burn in boilers and flare at vent stacks like other fuel gases.
229. Added: A Gas Power Plant page in the guide's Petrochemicals chapter and a Gas Power Plant section on the Generators page.
230. Added: An EV Atmospheric Distillation Tower multiblock, built 17, 25, 33 or 49 blocks tall, that desalts and distils crude oil into 3 to 6 cuts with up to 256 batches at once.
231. Added: Kerosene and heavy gas oil fluids, and a Vacuum Column recipe that splits heavy gas oil into vacuum gas oil and vacuum residue.
232. Added: An Atmospheric Distillation Tower page in the guide's Petrochemicals chapter.
233. Added: A formed Atmospheric Distillation Tower now shows an assembled 3D model, with its own column, platforms and heater at each tower height.
234. Added: Twenty-five petrochemical fluids for the upcoming ethylene cracking line: a separate cracked gas and four fractionation-bottoms cut per feedstock (naphtha, ethane, propane), plus the shared downstream cuts propylene, mixed butanes, pyrolysis gasoline, pyrolysis fuel oil, butadiene, raffinate butanes, benzene, toluene, xylene and styrene.
235. Fixed: A formed large machine no longer loses its model at some camera angles or distances, where its real geometry overhung the fixed render bounds used for culling.
236. Added: An HV Steam Cracking Furnace with animated controls and separate cracked gas outputs for naphtha, ethane, and propane.
237. Fixed: Multiblock hatches face the right way when placed and formed fluid and gas connections sit flush with the casing.
238. Fixed: Formed multiblock models stay visible when their controller is outside the camera view.
239. Added: Eleven animated machines separate all three cracked gases and make butadiene, aromatics, and styrene.
240. Added: Power plants can use cracked fuel oil, raffinate gas, and recovered high-pressure steam.
241. Added: A stretchable Ethylene Cracker multiblock combines steam cracking and fractionation with an animated control panel.
242. Improved: The Process Design Table previews card settings and products on an animated writing panel.
243. Added: Tubular, slurry, and gas-phase polyethylene lines produce seven grades, with existing bio-based pellets converted to HDPE injection grade.
244. Added: Polypropylene, polystyrene, and styrene-butadiene rubber production lines have dedicated animated machinery.
245. Added: The ethylene-to-VCM line recycles hydrogen chloride and recovers steam during quenching.
246. Added: Integrated polymer and chlor-alkali plants use route cards and a 30-second changeover.
247. Added: New forming machines produce plastic packaging, reinforced rubber belts, asphalt and XLPE-insulated cables.
248. Added: Large forming plants make blown film, extruded profiles and injection-molded parts.
249. Added: Wearable raincoats and hard hats provide factory workwear, with hard hats absorbing falling-block impacts.
250. Added: Conveyor III and Logistics Port III increase transfer rates, and Builder II places 256 blocks per second.
251. Added: The Case Packer seals 64 products in a case and the Palletizer wraps 64 matching cases onto one pallet.
252. Added: Earn a third factory star by supplying eight packed products, including two plastics, for eight consecutive minutes.
253. Added: Daily orders award factory points and return waste packaging on plastic orders.
254. Added: Expandable silo towers hold bulk items, and tank farms store gases and liquids in four vessels.
255. Added: Packing crates move the contents of a chest or barrel and preserve each inventory slot when placed.
256. Added: The astronomical clock tower schedules factory shifts, sends redstone signals, and plays hourly chimes.
257. Added: ME couplers connect multiblock hatches, factory hubs, and order boards to Applied Energistics 2.
258. Fixed: Unused animation strips no longer interfere with block texture loading.
259. Fixed: Processing recipes load correctly on dedicated servers.
260. Added: ME couplers keep a configurable stock at logistics ports and request crafting for shortages.
261. Fixed: Tank farm gauges and readouts no longer overlap.
262. Fixed: The mod name tooltip override works with current JEI versions.
263. Improved: Each large machine has one JEI structure page where you can change its size and see the matching materials.
264. Improved: JEI structure previews show the machine name and their buttons play a click sound.
265. Fixed: Large material counts fit inside their slots.
266. Improved: The nine newest large machines have detailed assembled models that fill exactly the space of their structure.
267. Added: Over forty structure blocks such as column shells, tank walls, furnace walls, pipe racks and floodlights build the new large machines.
268. Improved: Silo towers, tank farms and the astronomical clock tower show an assembled model once formed.
269. Improved: The 52 newest process machines have redrawn steel fronts and flat metal diagrams that match their function.
270. Improved: Conveyor III, Logistics Port III, Builder II, the ME coupler, order board, packing crate and new building materials have redrawn models and textures.
271. Improved: Polymer pellets, rubber goods, molds, formed products, the hard hat and the raincoat have redrawn icons and worn textures.
272. Improved: The Process Design Table, ME coupler and order board screens use the flat metal panel style.
273. Improved: Multiblock controller, silo tower, tank farm, astronomical clock tower, order board and Process Design Table screens are redrawn to match the process machine screens.
274. Improved: Nine refinery machines that only showed an arrow now have process diagrams with animated progress.
275. Improved: Large machine JEI pages use the same animated progress pictures as process machines.
276. Removed: The coloured outlines around recipe slots in JEI and the guide.
277. Added: Guide pages for polyolefin grades, PVC and rubber products, films and pipes, molds and dies, molded goods, packing, intermediates, building materials, multiblock parts, Logistics III and metals.
278. Improved: Pressing G on almost every stage 3 machine, product and intermediate now opens its guide page.
279. Added: IV cables, transformers and energy hatches expand power distribution and multiblock parallel processing.
280. Added: Twin-screw extruders accept vacuum devolatilization and screen-changer segments.
281. Added: Six chemical machines and updated air separation and fermentation produce methanol, acids and more refinery products.
282. Added: Twenty-four chemical machines make feedstocks for PET, ABS, nylon, polycarbonate, acrylic, silicone and epoxy.
283. Added: The PET processing line, Polyester Complex and solid-state polymerization tower produce graded chips, bottles and bottled water.
284. Improved: Process machines and multiblock controllers name missing feedstocks, and the PET reactor explains when chips need crystallization.
285. Added: Engineering plastic lines make ABS, PA66, polycarbonate, acrylic, silicone and epoxy.
286. Added: A second feed hatch and design cards let the twin-screw extruder make three ABS grades.
287. Added: Film stretching, melt spinning, rotational molding and fiberglass machines produce new films, fabrics and building materials.
288. Added: The Biaxial Orientation Line and Spinning Tower combine multiple processing steps in expandable structures.
289. Added: Coating, plating, printing and welding machines make finished housings, trim, packaging and sealed tanks.
290. Added: Electric fans and RC cars can be assembled at the industrial workbench.
291. Added: Sorting and washing equipment recovers first- and second-generation plastic pellets from waste.
292. Added: The Recycling Center separates mixed waste for pyrolysis, and clean PET flakes can return to bottle production.
293. Added: A programmable sorting station routes items to two outlets, and recycled plastic can become floors, railings, bins and traffic barriers.
294. Added: Polycarbonate blast panels, daylight pipes, climbing ropes, parachutes and diving equipment use engineering plastics.
295. Added: Engineering plastic gears reduce machine power use, and copper-clad laminate provides another advanced circuit recipe.
296. Added: Three fission power plant sizes support cooling, steam recovery and fuel reprocessing.
297. Added: The powered Aurora Tower suppresses nearby natural monster spawns at night and displays an aurora.
298. Added: Logistics Port IV and the Container Dock move and pack goods in larger units.
299. Added: Fourth-star factory ratings require packed goods and recycled products, and the order board offers new contracts.
300. Added: Stage 4 structures, guide pages and JEI layout entries cover polyester, stretching, spinning, coating, recycling, fission, aurora and container-dock plants.
301. Improved: Planters run at noon speed inside an active Aurora field.
302. Fixed: Diving leggings and fins can be assembled from their shaped recipes.
303. Improved: The Aurora Tower panel shows its night and power status.
304. Fixed: Older process machines retain their inventories when an update adds a slot.
305. Added: Plastic hulls can become faster chest boats, and nylon ropes can leash animals at twice the normal range.
306. Improved: Large construction previews reuse their rendered sections while retaining every missing block.
307. Improved: All nine Stage 4 multiblocks now have formed models and construction layouts shaped around their machinery.
308. Fixed: Cooling towers now have visible interior walls, basins and foundations, and overlapping opaque machine surfaces no longer compete at the same depth.
309. Improved: Fission stations now span up to 363 blocks and deliver up to 92,274,688 EU/t through individual generator outlets and station busbars.
310. Fixed: Connecting multiple high-capacity utility sources no longer interrupts supply to process machines.
311. Improved: Fission stations now have separate coastal, inland and twin-tower site layouts with matching construction footprints.
312. Improved: Assembled multiblocks reuse static geometry and release their world rendering resources when disabled or when leaving a save.
313. Fixed: Turning off a pinned construction preview now clears it immediately, even while aiming at its controller.
314. Fixed: Overlapping surfaces on assembled large machines no longer flicker.
315. Added: Twelve fission station building blocks such as containment concrete, curtain glazing, and turbine hall cladding, all merging seamlessly with their neighbours like the cooling tower shell.
316. Improved: The three fission stations are redesigned after real nuclear plants and grow to 81×65×58, 141×97×85, and 201×129×101 blocks.

### 中文

1. 新增：金属成型机，支持辊压板材、切割导线和挤压金属棍。
2. 新增：电动马达、线圈、齿轮、转子等十二种机械零件。
3. 优化：机器配方按产线等级逐步解锁。
4. 优化：压缩机负责致密化，感应炉负责合金，电解机负责电镀与能量粉。
5. 优化：机器耗电按单次加工计算，低压机器可正常供电运行。
6. 修复：锭经过打粉机和电炉可无限复制的问题。
7. 修复：压缩机中同一种锭的板材与金属棍配方冲突。
8. 修复：工业工作台电路配方用料更少却产出更多的问题。
9. 修复：工业工作台无法识别有序配方的问题。
10. 移除：打粉机的锭磨纯净粉配方和电解机的洗矿配方。
11. 修复：冷却液方块注册失败导致模组无法加载的问题。
12. 修复：发电设备和储电箱可直接为相邻机器供电。
13. 修复：储电箱充电槽可放入电动工具并正确保存充入的电量。
14. 新增：两种扳手可调整机器朝向、切换线缆连接，并在潜行时拆卸方块。
15. 新增：电炉支持熔炉、高炉和烟熏炉配方。
16. 优化：粗粉经电炉产出两锭，纯净粉产出三锭。
17. 新增：工业工作台支持原版合成配方并返还空桶等容器。
18. 修复：工业工作台JEI分类名称、图标和有序配方布局错误。
19. 新增：种植机自动识别更多原版及模组作物，并支持自定义培育注册。
20. 优化：作物按需识别并缓存，避免进入游戏时扫描全部物品。
21. 新增：变压器，可将高电压降为可切换的低压、中压、高压或超高压输出。
22. 新增：种植机可将树苗培育为原木，并可繁殖花、蘑菇、藤蔓等植物。
23. 优化：机器和储电箱只接受不高于自身电压等级的电力，高等级电源需经变压器降压。
24. 新增：带电变压器会电击并定身周围 10 格内处于水中或淋雨的生物，强度随电压等级提高。
25. 修复：安装 Jade 时查看电量超过容量的机器可能导致游戏崩溃的问题。
26. 新增：内置指南，支持搜索、实时配方、流程图和多方块结构预览。
27. 新增：按 G 打开指南，悬停模组物品按 G 可直接跳到对应页面。
28. 新增：玩家首次进入世界时会获得一本指南。
29. 优化：指南在手持和掉落时显示为有厚度的立体书本，并重绘了物品栏图标。
30. 修复：超频升级无法放入机器升级槽的问题。
31. 新增：手持任意升级右键机器即可直接安装，无需打开界面。
32. 优化：升级在物品栏中可堆叠至 16 个。
33. 优化：种植机的 JEI 页面会自动列出全部可种植的作物，包括其他模组的作物。
34. 优化：指南的物品栏图标重绘为原版书本风格的斜放立体书。
35. 修复：电炉加工矿粉等模组配方时超频升级不生效的问题。
36. 修复：感应炉升级槽里的升级不起作用的问题。
37. 修复：弹出升级会把机器的原料（如种植机的土壤）当成产物送走的问题。
38. 修复：给运行中的洗矿机或电解机加装超频升级后要重进世界才生效的问题。
39. 修复：地热发电机的熔岩烧完后仍会继续发电最多一秒的问题。
40. 新增：漏斗和其他模组的管道可以给机器送料、取走产物，并为储罐注入或抽出流体。
41. 修复：机器、线缆、矿石等本模组方块被挖掉后不掉落任何东西的问题。
42. 新增：机器被破坏时会掉出内部存放的物品和升级。
43. 优化：机器标题、提示、消息和 JEI 分类名称会跟随游戏语言显示，不再固定为中文。
44. 修复：在多人服务器中 JEI 不显示本模组配方的问题。
45. 优化：三种超频升级效果不再相同（时间 ×0.75 / ×0.60 / ×0.45，耗电 ×1.5 / ×1.8 / ×2.2），可在同一台机器里混装。
46. 新增：空手潜行右键机器可开启“产物退回进料面”，一个应用能源样板供应器即可同时发料和回收。
47. 优化：JEI 机器配方页会显示原料数量、流体、副产物及概率，以及每次加工的耗电和时间。
48. 新增：滑槽，不用电，从上方取物品并整组送往下方或侧面。
49. 新增：传送带 I，运送掉落物并送入末端的机器或容器。
50. 新增：工业工作台会记住上一次的配方，原料仓再有原料时自动继续合成。
51. 优化：工业工作台每次合成由 10 秒缩短为 2 秒。
52. 优化：火力发电机、金属成型机和工业工作台的造价大幅降低，更早用上自动化。
53. 新增：下一格传送带高一格时传送带会自动变成斜坡爬升，并可用扳手转向。
54. 新增：手持传送带或滑槽时显示摆放预览和方向箭头。
55. 优化：JEI 机器配方页排版更紧凑，副产物概率显示为槽位角标。
56. 修复：传送带斜坡与上下两格传送带接不上的问题。
57. 新增：只从侧面进料的传送带会显示为弯道。
58. 优化：摆放预览改为半透明方块模型，带白色线框和黄色方向箭头。
59. 新增：机器配方可在 JEI 中一键编码为应用能源的处理样板。
60. 新增：传送带可以下坡，被高一格的传送带送料时会自动变成下行斜坡。
61. 修复：机器供电不足时仍按全速运行的问题，现在会按实际供电比例降速。
62. 优化：洗矿机和电解机的副产物槽满时停机而不再丢弃副产物，等待期间不再耗电。
63. 新增：Jade 会提示机器供电不足或被副产物堵住。
64. 新增：工厂中枢，根据产线能否持续不断地供应产品给工厂评星。
65. 新增：一星和二星评级，评级界面会显示认可的产品、库存和进度。
66. 新增：板材、导线、棍材三种模具，金属成型机放入哪种模具就做哪种产品，取代原来的模式按钮。
67. 优化：读取旧存档时，已有的金属成型机会自动获得与原模式对应的模具。
68. 新增：气动管和物流接口 I，组成的管网会给每台机器送去它用得上的原料，并运走产物。
69. 新增：物流接口可设为只进或只出，并可限定只通过一种物品。
70. 新增：料仓，可存放 64 组同一种物品。
71. 新增：储罐，可存放 16 桶任意一种流体。
72. 新增：配置器，可把一个物流接口的设置复制到其他接口。
73. 新增：选矿联合厂，5×5×5 的多方块大机器，打粉、洗矿、熔炼一步完成，一次 16 份，单件耗电减半。
74. 新增：厂房外壳、物品输入仓、物品输出仓和能源仓，用于搭建大机器。
75. 新增：物流接口贴在仓口上，会给大机器送去它能加工的原料并运走产物。
76. 新增：轧制联合机，长 9 到 17 格的多方块大机器，放入的模具决定出板、导线还是棍，越长并行越多。
77. 新增：高压能源仓，可把大机器的并行数从 16 提高到 64。
78. 新增：准星对着未完成的大机器控制器会标出还缺的方块，手持厂房外壳右键控制器可一键补齐。
79. 新增：电动修理台，用电修复任何工具和护甲的耐久。
80. 新增：电灯。
81. 新增：能量转换器，把 EU 转换成其他模组通用的能量。
82. 新增：物流接口可当作容器使用，里面是整个管网的库存，漏斗、其他管道或应用能源的存储总线都能接入。
83. 新增：施工机 I，自动摆放大机器的外壳，并只向管网索要还缺的数量。
84. 新增：图纸终端，列出大机器还缺的材料，并可设定轧制联合机的长度。
85. 新增：管网可以把泵和储罐里的流体送给机器。
86. 新增：给物流接口染色可划分频道，一组管道能同时服务互不相干的几条线。
87. 优化：没有东西可运的管网会降低检查频率，有物品时立即恢复全速。
88. 新增：选矿联合厂与轧制联合机的可选拉丝钢资源包。
89. 优化：选矿联合厂改为高塔式产线，轧制联合机改为开放式门架，两者均使用连接式外壳收边。
90. 新增：联合厂控制器、物品仓和能源仓可右键打开工业面板。
91. 修复：选矿联合厂钢架、滚筒和观察窗的重叠表面不再争抢显示。
92. 优化：大型机器控制器和各类仓口改用钢板仪表面板，带状态灯、储能表和进度条。
93. 新增：轧制联合机成型后显示整机模型，有加热炉、轧机机架和卷取机，并随长度伸展。
94. 优化：指南里的多方块结构改为 3D 显示，方块朝向正确，可以拖动旋转。
95. 新增：指南里的大型机器结构可以切换查看成型后的样子。
96. 优化：工厂中枢界面改用钢板仪表风格，带星级徽章、库存表和已达标产品计数。
97. 修复：工厂中枢界面的机壳不再有一条条透出背景的横线。
98. 新增：土豆与甘蔗到乙烯的生物产线，包含湿磨机、液化罐、糖化罐、发酵罐、精馏塔、脱水反应器、干燥机与排气塔。
99. 新增：发酵罐可培育七种酶、菌种与催化剂，耗尽的催化剂打粉后可回收。
100. 新增：锅炉与冷却塔各自供应固定台数的机器，管道可把供应送到接触到的每一台机器。
101. 新增：锅炉或冷却塔断供后立即停供，缺蒸汽的机器会保留已有进度。
102. 新增：乙醇、乙烯、糖液、酒糟液等生物流体加入气体与水的标签。
103. 新增：排气塔会显示排出的东西——烧可燃气体时塔顶有火焰，排其它气体时冒烟。
104. 修复：相连的管道在弯头和岔口处出现材质互相穿透的问题。
105. 修复：JEI 配方页的流体槽是空框，只能在提示里看到流体名。
106. 修复：JEI 配方页把催化剂画成了第二种可选原料，其实它不会被消耗。
107. 新增：锅炉可用可燃气体助燃，每 250 mB 顶一次燃烧，与固体燃料共用一个炉膛。
108. 优化：流体贴图按原版水的观感重绘，并带流动动画。
109. 新增：甘蔗可制成注塑级或薄膜级聚乳酸颗粒，结晶母液可回收乳酸。
110. 新增：工艺设计台可写入和复制聚乳酸牌号卡。
111. 新增：干燥聚乳酸可用八种数控模具注塑成型，同源水口料可粉碎回收。
112. 新增：九格周转箱可带库存搬运，凸点积木可染色，塑料桶可堆叠装液。
113. 新增：煤、石灰岩和岩盐可经煤化工与氯碱产线制成硬质或软质聚氯乙烯干混料。
114. 新增：生物乙烯可聚合成聚乙烯，每批可回收 98% 的浆液溶剂。
115. 新增：双螺杆可填充、着色和挤出料条，切粒后保留牌号与颜色。
116. 新增：单螺杆可挤出管、膜和包覆线，滴灌管与地膜可保持耕地湿润。
117. 新增：天然橡胶可经烟熏、密炼和硫化制成皮带与密封圈。
118. 新增：二级物流接口、传送带、独立流体管网、大料仓与气罐可扩大工厂吞吐能力。
119. 新增：五台联合设备可加工塑料、焦炭和电石，或把燃料转成高压电与蒸汽。
120. 新增：塑料工业指南包含产线路线、机器配方和可旋转的多方块结构图。
121. 优化：重绘聚乳酸与聚氯乙烯产线的机器、周转箱、积木、石料和材料贴图，机器运行时正面带动画。
122. 新增：周转箱开合盖时带有动画和音效。
123. 新增：创造模式物品栏与 JEI 中的周转箱和积木显示全部 16 种颜色。
124. 修复：积木和周转箱被破坏时粒子显示错误的问题。
125. 优化：重绘周转箱，增加筋条、提手孔，打开时可看到内部。
126. 优化：重绘黄铜锭贴图。
127. 优化：盐岩矿需要石镐或更好的镐才能掉落。
128. 优化：周转箱支持六向摆放，并采用类似木桶的开盖表现。
129. 优化：积木支持六向摆放，相邻同色同朝向积木会自动无缝连接纹理。
130. 新增：全部 16 种颜色的周转箱与积木染色合成配方，周转箱染色时保留内部物品。
131. 优化：对着已有积木或周转箱摆放时自动沿用其朝向（潜行时按点击面或视角转向），拼装成排或大片时更自然。
132. 修复：彩色积木与周转箱的鼠标中键拾取、Jade 提示图标及破坏粒子始终显示为白色的问题。
133. 修复：因测试方块混入挖掘标签导致全模组机器与方块镐子挖掘失效的问题，补全地膜耕地铲掘标签及线缆、成型多方块零件的破坏粒子。
134. 优化：周转箱扩容至 27 格，并更换为与电炉、压缩机风格一致的工业面板界面。
135. 修复：朝上摆放并叠在其他周转箱上的周转箱正面不再出现紫黑贴图缺失条纹。
136. 新增：H型钢、花纹钢板、钢格栅、钢楼梯、护栏、工艺管道、耐火砖、炉壳、罐壳与石墨电极等结构建筑方块。
137. 新增：气体输出仓，联合装置的气体产物改由其输出，不再走流体输出仓。
138. 优化：七台多方块全部改用结构方块搭建，摆放位置与成型后的模型一一对应。
139. 优化：所有多方块成型后显示全新的工业化 3D 模型，钢梁均有支撑，贴图更贴近真实设备。
140. 新增：可攀爬的钢爬梯方块，可用于多方块平台上下与建筑装饰。
141. 优化：重绘花纹钢板、钢制楼梯与钢管护栏贴图和模型，风格与成型后的工业钢结构一致。
142. 优化：重做双螺杆挤出机的成型前后结构与模型，并将轧机、矿石处理厂等处的亮蓝色大柱子和箱体改为铸钢机架。
143. 优化：轧制联合机、双螺杆挤出机和焦炉组加长后，钢板纹理连续，机架、管路和炉门细节随各段延伸。
144. 优化：花纹钢板、容器壳体与同轴工业滚筒支持连接纹理，垂直相交的 H 型钢与工艺管道会生成螺栓节点板和法兰弯头三通。
145. 优化：结构方块与多方块成型材质改为干净的平整钢面，去掉杂乱噪点，并统一轧制联合机前排控制台、物料仓与四角机柜的外观。
146. 修复：工艺管道显示为缺失贴图的问题。
147. 修复：多方块改变长度或结构后，原有零件被隐藏、看起来像空气方块的问题。
148. 优化：重绘结构方块、多方块控制器、各类仓口与螺杆段贴图，与注塑机等加工机器的钢制风格统一。
149. 优化：重绘聚乙烯加工、天然橡胶与二级物流的机器、方块和物品贴图，与加工机器风格统一。
150. 修复：PE 管、PVC 管、各类塑料粒料、膜卷、滴灌带和料条等 13 种可染色物品在物品栏中显示为空白的问题。
151. 修复：余热电站、焦炉等大型机器成型后烟囱口和管箍处贴图闪烁的问题。
152. 修复：容器壳体和花纹钢板未连接时边缘四角贴图闪烁的问题。
153. 优化：花纹钢板改用与余热电站成型甲板相同的斜纹防滑花纹。
154. 优化：重绘各类螺杆段和输入输出仓的顶面与侧面，与正面风格统一，螺杆段不再过于平滑。
155. 优化：加工机器界面重绘为带螺栓的钢面板，侧边标签页可切换加工、模具、升级、配方预览、能耗和机器介绍。
156. 新增：挤出机、冷却水槽、硫化机、熏烟房、收卷机和牵引切割机显示各自的动态加工进度。
157. 优化：加工机器界面恢复原版浅色风格，单螺杆挤出机显示自身示意图，熔体沿料筒推进表示进度。
158. 优化：冷却水槽、硫化机、熏烟房、收卷机、牵引切割机和数控加工中心显示自身示意图，加工过程在机器内部动态呈现。
159. 优化：聚合釜、精馏塔、石灰窑和发酵罐显示自身示意图，储罐画在机器上，加工过程在机器内部动态呈现。
160. 修复：多方块成型后，被隐藏的部件不再投下阴影或遮挡光照。
161. 优化：钢格栅加上边框，钢爬梯改为带侧梁和踏棍的立体模型。
162. 优化：选矿联合厂的焙烧窑改为托架上的回转筒和耐火砖炉罩，生物乙烯装置的精馏塔平台铺上花纹钢板，护栏留出爬梯口。
163. 优化：助剂反应釜、催化剂配制罐、脱水反应器、解聚釜、低聚釜、氯乙烯转化器、中和槽和乙炔发生器显示自身示意图，储罐画在机器上，加工过程在机器内部动态呈现。
164. 优化：溶剂回收塔、焦油蒸馏釜、洗涤塔、闪蒸罐、浓缩器、结晶器和放空火炬显示自身示意图，储罐画在机器上，加工过程在机器内部动态呈现。
165. 优化：电石炉、炼焦炉、氯化氢合成炉和干燥器显示自身示意图，储罐画在机器上，加工过程在机器内部动态呈现。
166. 优化：化盐槽、精制槽、凝固槽、液化罐、糖化罐、水处理器、离心机、压滤机、离子膜电解槽、湿磨机、气体压缩机、水浴切粒机和压片机显示自身示意图，储罐画在机器上，加工过程在机器内部动态呈现。
167. 优化：双螺杆挤出机、除湿干燥机、高混机、注塑机、塑料粉碎机和密炼机显示自身示意图，加工过程在机器内部动态呈现。
168. 优化：打粉机、压缩机、提取机、金属成型机、电炉和感应炉界面显示自身示意图，加工过程在机器内部动态呈现。
169. 优化：发电机、储电箱、洗矿机、电解机和种植机界面显示自身示意图，燃料、电量、水量和作物生长画在机器内部。
170. 优化：工业工作台、板条箱、工厂中枢与多方块控制器、仓口界面改用同样的新风格，工作台显示自身示意图。
171. 优化：JEI 中的机器配方页显示机器示意图，槽位与储罐摆在原处，加工过程在机器内部动态呈现。
172. 优化：JEI 机器与多方块配方页改用机器界面的浅色面板并贴合内容，输入、输出与催化剂槽位以颜色区分，耗电与耗时改为电量条和进度窗口的提示；矿石处理厂和轧钢厂并入对应单方块机器的配方页。
173. 优化：重绘余热电站、联合双螺杆挤出机、生物乙烯装置、电石联合炉和炼焦炉组的正面贴图使其与其他机器一致，选矿联合厂与轧制联合机控制器的顶部和背面改为带边框的样式。
174. 修复：轧制联合机、联合双螺杆挤出机和炼焦炉组成型后的地基改用选矿联合厂的花纹钢板，只有一个配方的 JEI 配方页改为居中而非靠左。
175. 修复：指南中的打粉机页面改为显示当前的机器示意图，不再使用旧界面贴图。
176. 新增：JEI 大型机器结构标签页，逐层动画演示搭建过程、预览成型效果并列出所需全部方块。
177. 新增：结构手册，在 AE2 样板编码终端中编码结构页即可得到整台机器的假合成样板。
178. 优化：JEI 结构页改为单个大预览，可逐层选择查看、切换成型后效果、滚轮缩放、拖动旋转，并可点击方块高亮显示其名称。
179. 优化：JEI 结构页点选方块改为精确命中光标下的方块，可上下拖动翻转视角，选中方块的彩色流光边框可穿透其他方块显示，按钮改用重绘的钢板贴图。
180. 修复：JEI 结构预览准确选取光标下可见的方块，并以简洁的深度遮挡边框高亮。
181. 优化：JEI 结构预览中选中方块的边框加粗并呈现动态彩色效果。
182. 优化：工业升级指南的标签页按发展顺序排列，并详细重写了塑料工业全部设备、工艺路线及前期机器的介绍。
183. 优化：塑料工业指南页的配方改为类似 JEI 的配方卡片展示，不再是纯文字列表。
184. 优化：指南配方卡片按当前配方自适应宽高，不再留出大片空白。
184. 修复：指南机器配方复用 JEI 布局与动效，补全流体和无产出工艺，并支持未安装 JEI 时查询材料配方与用途。
185. 新增：大机器控制器界面新增侧边面板，包含图形化状态页、材料仓和搭建控制（世界预览、一键搭建与拆除、长度调节）。
186. 新增：控制器材料仓最多存放结构所需的材料，可接漏斗和管道，拆下控制器时材料随物品保留；存量较多时必须潜行才能拆下。
187. 移除：图纸终端，其材料清单和长度切换功能已并入控制器界面。
188. 新增：JEI 与指南可查看可伸缩机器在各个长度下的 3D 结构和材料清单。
189. 修复：开启世界预览后会一直显示，而不是只在准星指向结构方块时才显示。
190. 优化：多方块材料仓改为真实物品格，支持 Shift 快速移动，格子底色显示放置状态，悬停可看详情。
191. 优化：多方块控制器界面改用与小机器相同的侧边标签页，不再额外拼接侧面板。
192. 优化：没有并行的机器不再显示并行数。
193. 新增：多方块状态页显示结构放置进度条、最近一分钟运行折线图和储能饼图。
194. 新增：绝缘超高压导线与 EV 能源仓，大机器最多可并行 256 份。
195. 新增：约十二分之一的区块地下有油藏，地震勘探仪可显示周围 9×9 区块的油藏分布。
196. 新增：大机器开工或停工时，顶部会喷出短暂的火炬火焰和烟雾。
197. 新增：EV 变压器，可把 IV、EV 电源降到 HV 或 EV，每 tick 吞吐为输出电压的 16 倍。
198. 优化：绝缘超高压导线改用绝缘金导线加两块橡胶合成，不再与绝缘金导线共用同一配方。
199. 优化：地震勘探仪改为打开地图界面，显示 9×9 区块油藏热图、玩家朝向、最富区块与图例，鼠标悬停可查看区块详情。
200. 新增：油页岩，在 Y 40 到 Y 120 之间成大片矿脉，常在山体岩壁上露头。
201. 新增：MV 干馏炉，每 4 块油页岩炼出 250 mB 页岩油和 3 份页岩渣，正面有发光的干馏层与油品接收罐动画。
202. 新增：4 份页岩渣可合成 2 个沙砾。
203. 新增：指南新增「石油化工」分类，含总览和干馏炉页面。
204. 新增：5×9×9 抽油机，耗电 128 EU/t，每秒从所在区块的油藏抽出 400 mB 井液，工作时游梁上下点头。
205. 新增：轻质、重质、含气三种井液（分别对应三种油藏）以及采出水。
206. 新增：每冲程向抽油机送入 100 mB 采出水即可回注，该冲程只扣一半油藏储量。
207. 新增：指南「石油化工」分类新增抽油机页面。
208. 新增：HV 三相分离器，每 2.5 秒把 1000 mB 井液分成原油、伴生气和采出水，正好配一台抽油机。
209. 新增：轻质原油、重质原油和伴生气三种流体。
210. 新增：轻质和含气井液分离出轻质原油，重质井液分离出重质原油并带出更多采出水。
211. 新增：指南「石油化工」分类新增三相分离器页面。
212. 新增：HV 天然气处理装置，每 5 秒把 1000 mB 伴生气分成 650 mB 甲烷、200 mB 乙烷和 150 mB 丙烷。
213. 新增：甲烷、乙烷和丙烷三种气体。
214. 新增：指南「石油化工」分类新增天然气处理装置页面。
215. 新增：HV 电脱盐罐，每 2.5 秒用 50 mB 工艺水洗涤 1000 mB 轻质或重质原油，产出脱盐原油和含盐污水。
216. 新增：HV 加热炉，每 2.5 秒烧 100 mB 炼厂气、甲烷或伴生气，把 1000 mB 脱盐原油加热成热原油。
217. 新增：HV 常压塔（小），每 5 秒把 1000 mB 热原油分成炼厂气、石脑油、柴油和常压渣油。
218. 新增：轻质原油产出更多石脑油和柴油，重质原油大半变成常压渣油。
219. 新增：脱盐原油、热原油、含盐污水、炼厂气、石脑油、柴油和常压渣油等流体。
220. 新增：指南「石油化工」分类新增电脱盐罐、加热炉和常压塔（小）页面。
221. 新增：HV 减压塔，每 5 秒把 1000 mB 常压渣油分成蜡油和减压渣油。
222. 新增：HV 延迟焦化，每 10 秒把 1000 mB 减压渣油转化为石油焦、石油沥青和焦化气。
223. 新增：HV 炭黑反应炉，每 5 秒把 250 mB 蜡油转化为 2 个炭黑。
224. 新增：加热炉可以烧焦化气，石油焦可以像焦炭一样放进熔炉当燃料。
225. 新增：密炼机可以用 4 个橡胶、1 个硫磺和 1 个炭黑密炼出 6 个混炼胶。
226. 新增：指南「石油化工」分类新增减压塔、延迟焦化和炭黑反应炉页面。
227. 新增：HV 燃气发电机，每 tick 烧 2 mB 可燃气体发 256 EU，每 1000 mB 发 128000 EU。
228. 新增：甲烷、伴生气和炼厂气现在和其他燃料气一样，可以在锅炉里燃烧，在排放塔点火炬。
229. 新增：指南「石油化工」分类新增燃气发电机页面，「发电机」页面新增燃气发电机一节。
230. 新增：EV 常压蒸馏塔多方块，塔高可建 17、25、33 或 49 格，直接把原油脱盐分馏成 3 到 6 路馏分，最多 256 批并行。
231. 新增：煤油和重柴油两种流体，减压塔新增把重柴油分成蜡油和减压渣油的配方。
232. 新增：指南「石油化工」分类新增常压蒸馏塔页面。
233. 新增：常压蒸馏塔成型后显示整机 3D 模型，每种塔高各有一套塔身、平台和加热炉。
234. 新增：乘烯裂解产线即将用到的 25 种新流体：石脑油、乙烷、丙烷三种原料各自的裂解气和四段精馏釜液，加上共用的丙烯、混合碳四、裂解汽油、裂解燃料油、丁二烯、抽余碳四、苯、甲苯、二甲苯和苯乙烯。
235. 修复：大型机器成型后的整机模型不再在某些视角或距离下消失，此前它的真实几何会探出用于裁剪判断的固定渲染范围。
236. 新增：带动态工艺界面的 HV 蒸汽裂解炉，分别产出石脑油、乙烷与丙烷裂解气。
237. 修复：多方块仓口可按朝向放置，流体和气体仓的成型接管口与外壳齐平。
238. 修复：控制器离开视野时，成型的多方块整机仍能正常显示。
239. 新增：十一台带动态工艺界面的机器，可处理三路裂解气并生产丁二烯、芳烃和苯乙烯。
240. 新增：裂解燃料油、抽余碳四和回收的高压蒸汽可用于发电。
241. 新增：带动态控制界面的伸缩式乙烯裂解联合装置，集成蒸汽裂解与精馏。
242. 优化：工艺设计台采用动态写卡界面，可预览工艺选项和产物。
243. 新增：管式、淤浆和气相聚乙烯产线共生产七个牌号，原生物基颗粒转为 HDPE 注塑级。
244. 新增：聚丙烯、聚苯乙烯和丁苯橡胶产线配有动态工艺设备。
245. 新增：乙烯法氯乙烯产线可循环利用氯化氢，并在急冷时回收蒸汽。
246. 新增：聚烯烃与氯碱联合装置支持工艺卡切换，换线需空载 30 秒。
247. 新增：成型设备可生产塑料包装、增强橡胶输送带、沥青路面与交联聚乙烯绝缘导线。
248. 新增：可扩建的大型成型线生产吹塑膜、挤出型材和注塑件。
249. 新增：可穿戴雨衣与安全帽，安全帽能抵挡坠落方块的冲击。
250. 新增：三级传送带与物流接口提高运输速率，施工机 II 每秒可放置 256 块。
251. 新增：装箱机把 64 件制品封装成一箱，码垛机把 64 箱同种制品码成一托。
252. 新增：连续八分钟供应八种装箱制品且包含至少两种塑料制品，即可获得工厂三星。
253. 新增：每日订单奖励工厂点数，塑料订单交付后退回废旧包装。
254. 新增：可扩建筒仓塔存放大宗物品，罐区通过四个罐位存放气体和液体。
255. 新增：打包箱可搬运单个箱子或木桶的库存，放置后保留原有格位。
256. 新增：天文钟楼可调度工厂班次、输出红石信号，并用乐谱卷整点报时。
257. 新增：ME 耦合器可以将多方块仓口、工厂中枢和订单板接入应用能源网络。
258. 修复：移除影响方块贴图加载的废旧动画条。
259. 修复：专用服务器可正常读取加工配方。
260. 新增：ME 耦合器可为物流接口维持设定库存，并自动申请合成缺货物品。
261. 修复：罐区面板的仪表和读数不再重叠。
262. 修复：模组名提示可兼容新版 JEI。
263. 优化：每台大型机器只占一个 JEI 结构页，可在页内切换尺寸并查看对应材料。
264. 优化：JEI 结构预览显示机器名称，操作按钮时播放点击声。
265. 修复：大型结构的材料数量显示在各自格内。
266. 优化：最新的九台大型机器成型后显示精细的整机模型，占位与结构完全一致。
267. 新增：塔节、储罐壁板、炉膛壁板、管廊支架、泛光灯等四十余种结构方块，用于搭建新的大型机器。
268. 优化：筒仓塔、罐区和天文钟楼成型后显示整机模型。
269. 优化：最新的 52 台工艺机器重绘了钢壳正面，以及与功能对应的金属风格示意图。
270. 优化：三级传送带、三级物流接口、施工机 II、ME 耦合器、订单板、打包箱和新建材重绘了模型与贴图。
271. 优化：聚合物粒料、橡胶制品、模具、成型制品、安全帽和雨衣重绘了图标与穿戴贴图。
272. 优化：工艺设计台、ME 耦合器和订单板界面改用金属面板风格。
273. 优化：多方块控制器、筒仓塔、罐区、天文钟楼、订单板和工艺设计台界面按小机器界面风格重绘。
274. 优化：九台原本只显示箭头的炼油设备换上了带动画进度的工艺示意图。
275. 优化：大型机器的 JEI 配方页改用与工艺机器相同的动画进度图。
276. 移除：JEI 和指南配方里槽位周围的彩色边框。
277. 新增：聚烯烃牌号、PVC 与橡胶制品、薄膜管材、模具模头、成型制品、包装出货、化工中间品、建材工装、大型机器部件、物流第三层和金属的指南页面。
278. 优化：阶段 3 的机器、产品和中间品几乎都能按 G 跳到对应指南页面。
279. 新增：IV 导线、变压器和能源仓提高了配电能力与多方块并行数。
280. 新增：双螺杆挤出机可以安装真空脱挥段和过滤段。
281. 新增：六台化工机器以及扩展后的空分与发酵配方可以生产甲醇、酸和更多炼油产物。
282. 新增：二十四台化工设备可制备 PET、ABS、尼龙、聚碳酸酯、有机玻璃、有机硅和环氧的原料。
283. 新增：PET 产线、聚酯联合装置和固相增粘塔可生产各牌号切片、PET 瓶与瓶装水。
284. 优化：工艺机器和多方块控制器会标出缺少的原料，PET 增粘反应器会提示先对切片结晶。
285. 新增：工程塑料产线可生产 ABS、PA66、聚碳酸酯、有机玻璃、有机硅和环氧。
286. 新增：双螺杆挤出机可通过第二个主喂料仓和工艺卡生产三种 ABS 牌号。
287. 新增：薄膜拉伸、熔融纺丝、滚塑和玻纤设备可生产新薄膜、织物和建材。
288. 新增：双向拉伸线与纺丝塔可扩建，并能在一台设备中完成多道工序。
289. 新增：涂装、电镀、印刷和焊接设备可加工外壳、饰件、包装和密封储罐。
290. 新增：工业工作台可以装配电风扇和遥控车。
291. 新增：分选和清洗设备可以把废塑料加工成一代和二代再生粒料。
292. 新增：综合回收站可分出混合塑料供热解，透明 PET 瓶片可回到瓶用产线。
293. 新增：分流站可用规则将物品送往两侧，再生塑料可以制成地板、护栏、垃圾桶和隔离墩。
294. 新增：工程塑料可制成透明防爆板、导光管、攀爬绳、降落伞和潜水服。
295. 新增：工程塑料齿轮可降低机器耗电，环氧覆铜板可用于新的高级电路板配方。
296. 新增：裂变电站有三档规模，可冷却、回收蒸汽和后处理燃料。
297. 新增：通电的极光塔可在夜间抑制附近敌对生物自然生成，并显示极光。
298. 新增：四级物流接口与装柜码头支持更高吞吐和集装箱装卸。
299. 新增：四星工厂评级要求包装交付和再生制品，订单板增加新的合同。
300. 新增：阶段 4 结构方块、指南页面和 JEI 布局覆盖聚酯、拉伸、纺丝、涂装、回收、裂变、极光与装柜码头。
301. 优化：活跃的极光塔范围内，种植机按正午速度运行。
302. 修复：潜水护腿和脚蹼可按有序配方装配。
303. 优化：极光塔面板显示等待夜晚、缺电和运行状态。
304. 修复：更新增加槽位后，旧存档中的工艺机器可正常读取原有库存。
305. 新增：塑料船体可装成带货舱的快船，尼龙绳可用双倍距离牵引动物。
306. 优化：大型搭建预览缓存已绘制的区段，保留每个缺失方块的位置。
307. 优化：阶段四九台多方块均有成型模型，搭建时也能辨认釜体、塔架、辊组和门吊。
308. 修复：冷却塔补齐内壁、集水池与落地基础，整机模型的重叠表面经过裁切以消除共面闪烁。
309. 优化：裂变电站最大宽度增至 363 格，通过分机组发电仓和电站母线可输出 92,274,688 EU/t。
310. 修复：多个大容量公用工程源并联时，工艺机器可持续获得供应。
311. 优化：裂变电站分为滨水、内陆单塔和大型双塔三套独立厂区，搭建时即可辨认厂房、取水渠与开关场。
312. 优化：成型多方块复用静态模型，关闭显示或退出存档时释放世界渲染资源。
313. 修复：关闭固定的搭建预览后，即使继续瞄准控制器也会立即停止投影。
314. 修复：成型后大型机器模型的重叠表面不再闪烁。
315. 新增：安全壳混凝土、幕墙玻璃、汽机厂房压型板等十二种裂变电站建筑方块，与冷却塔壳体一样相邻时无缝连接。
316. 优化：三座裂变电站参照真实核电站重新设计，尺寸扩大到 81×65×58、141×97×85 和 201×129×101 格。
