package compat.jei;

import ero.Ero;
import block.ModBlocks;
import machine.electric_furnace.screen.ElectricFurnaceScreen;
import machine.induction_furnace.screen.InductionFurnaceScreen;
import machine.macerator.screen.MaceratorScreen;
import machine.planter.screen.PlanterScreen;
import machine.compressor.screen.CompressorScreen;
import machine.extractor.screen.ExtractorScreen;
import machine.electrolyzer.screen.ElectrolyzerScreen;
import machine.ore_washer.screen.OreWasherScreen;
import machine.workbench.screen.IndustrialWorkbenchScreen;
import recipe.CraftingRecipe;
import recipe.MachineRecipe;
import recipe.ModRecipes;
import recipe.OptionalCraftingRecipe;
import mezz.jei.api.IModPlugin;
import mezz.jei.api.JeiPlugin;
import mezz.jei.api.helpers.IModIdHelper;
import mezz.jei.api.recipe.types.IRecipeHolderType;
import mezz.jei.api.recipe.types.IRecipeType;
import mezz.jei.api.registration.IGuiHandlerRegistration;
import mezz.jei.api.registration.IRecipeCatalystRegistration;
import mezz.jei.api.registration.IRecipeCategoryRegistration;
import mezz.jei.api.registration.IRecipeRegistration;
import mezz.jei.api.registration.IRecipeTransferRegistration;
import mezz.jei.api.runtime.IJeiRuntime;
import net.minecraft.ChatFormatting;
import net.minecraft.network.chat.Component;
import net.minecraft.resources.Identifier;
import net.minecraft.world.item.crafting.RecipeHolder;
import net.neoforged.fml.ModList;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import java.lang.reflect.Field;
import java.util.Collection;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.function.Supplier;

@JeiPlugin
public class EroJeiPlugin implements IModPlugin {

    private static final Logger LOGGER = LoggerFactory.getLogger(EroJeiPlugin.class);

    /** 每台机器的独立 JEI 配方类型 */
    private static final Map<String, MachineTypeEntry> MACHINE_TYPES = new LinkedHashMap<>();

    static {
        registerMachineType("macerator", "guide.iuce.machine.macerator", ModBlocks.MACERATOR);
        registerMachineType("compressor", "guide.iuce.machine.compressor", ModBlocks.COMPRESSOR);
        registerMachineType("metal_former_rolling", "guide.iuce.machine.metal_former_rolling", ModBlocks.METAL_FORMER);
        registerMachineType("metal_former_cutting", "guide.iuce.machine.metal_former_cutting", ModBlocks.METAL_FORMER);
        registerMachineType("metal_former_extruding", "guide.iuce.machine.metal_former_extruding", ModBlocks.METAL_FORMER);
        registerMachineType("extractor", "guide.iuce.machine.extractor", ModBlocks.EXTRACTOR);
        registerMachineType("electric_furnace", "guide.iuce.machine.electric_furnace", ModBlocks.ELECTRIC_FURNACE);
        registerMachineType("electrolyzer", "guide.iuce.machine.electrolyzer", ModBlocks.ELECTROLYZER);
        registerMachineType("ore_washer", "guide.iuce.machine.ore_washer", ModBlocks.ORE_WASHER);
        registerMachineType("alloy_furnace", "guide.iuce.machine.alloy_furnace", ModBlocks.INDUCTION_FURNACE);
        registerMachineType("planter", "guide.iuce.machine.planter", ModBlocks.PLANTER);
    }

    // 工业合成配方类型
    public static final Supplier<IRecipeHolderType<CraftingRecipe>> CRAFTING_RECIPE_TYPE =
        IRecipeHolderType.createDeferred(ModRecipes.ERO_CRAFTING_TYPE);

    // 可选合成配方类型
    public static final Supplier<IRecipeHolderType<OptionalCraftingRecipe>> OPTIONAL_CRAFTING_RECIPE_TYPE =
        IRecipeHolderType.createDeferred(ModRecipes.OPTIONAL_CRAFTING_TYPE);

    /** One JEI page per process machine, keyed by machine id. */
    private static final Map<String, IRecipeType<RecipeHolder<recipe.ProcessRecipe>>> PROCESS_TYPES = new LinkedHashMap<>();

    @SuppressWarnings("unchecked")
    private static Map<String, IRecipeType<RecipeHolder<recipe.ProcessRecipe>>> processTypes() {
        if (PROCESS_TYPES.isEmpty()) {
            for (var entry : machine.process.ProcessMachines.all()) {
                PROCESS_TYPES.put(entry.def().id(), IRecipeType.create(
                    Identifier.parse(Ero.MOD_ID + ":process_" + entry.def().id()),
                    (Class<? extends RecipeHolder<recipe.ProcessRecipe>>) (Class<?>) RecipeHolder.class));
            }
        }
        return PROCESS_TYPES;
    }

    /** 缓存的 JEI 运行时实例 */
    private static IJeiRuntime jeiRuntime;

    @SuppressWarnings("unchecked")
    private static void registerMachineType(String machineType, String displayName, Supplier<? extends net.minecraft.world.level.ItemLike> iconBlock) {
        IRecipeType<RecipeHolder<MachineRecipe>> recipeType = IRecipeType.create(
            Identifier.parse(Ero.MOD_ID + ":machine_" + machineType),
            (Class<? extends RecipeHolder<MachineRecipe>>) (Class<?>) RecipeHolder.class
        );
        MACHINE_TYPES.put(machineType, new MachineTypeEntry(recipeType, displayName, iconBlock));
    }

    @Override
    public Identifier getPluginUid() {
        return Identifier.parse(Ero.MOD_ID + ":jei_plugin");
    }

    @Override
    public void registerCategories(IRecipeCategoryRegistration registration) {
        for(String plant:PlantRecipeCategory.PLANTS)registration.addRecipeCategories(new PlantRecipeCategory(registration.getJeiHelpers(),plant));
        registration.addRecipeCategories(new StructureCategory(registration.getJeiHelpers()));
        // the pages are sized to the recipes they show, so they are read here as well
        net.minecraft.world.item.crafting.RecipeMap recipeMap = client.guide.Guide.recipes();
        Collection<RecipeHolder<MachineRecipe>> machineRecipes = recipeMap == null ? List.of() : recipeMap.byType(ModRecipes.MACHINE_TYPE.get());
        Collection<RecipeHolder<recipe.ProcessRecipe>> processRecipes = recipeMap == null ? List.of() : recipeMap.byType(ModRecipes.PROCESS_TYPE.get());
        for (Map.Entry<String, MachineTypeEntry> entry : MACHINE_TYPES.entrySet()) {
            MachineTypeEntry mt = entry.getValue();
            List<RecipeHolder<MachineRecipe>> own = machineRecipes.stream().filter(h -> h.value().matchesMachine(entry.getKey())).toList();
            registration.addRecipeCategories(
                new MachineRecipeCategory(registration.getJeiHelpers(), mt.recipeType, entry.getKey(), mt.displayName, mt.iconBlock.get(), own)
            );
        }

        for (var entry : machine.process.ProcessMachines.all()) {
            String id = entry.def().id();
            List<RecipeHolder<recipe.ProcessRecipe>> own = processRecipes.stream().filter(h -> id.equals(h.value().machine())).toList();
            registration.addRecipeCategories(new ProcessRecipeCategory(registration.getJeiHelpers(),
                processTypes().get(id), entry.def(), entry.block().get().getName(), entry.block().get(), own));
        }

        // 合成分类放在最后注册，addRecipeCategories 每次调用会覆盖之前的结果
        registration.addRecipeCategories(
            new EroCraftingRecipeCategory(registration.getJeiHelpers(), CRAFTING_RECIPE_TYPE.get(), "block.iuce.industrial_workbench", ModBlocks.INDUSTRIAL_WORKBENCH.get()),
            new OptionalCraftingRecipeCategory(registration.getJeiHelpers(), OPTIONAL_CRAFTING_RECIPE_TYPE.get(), "jei.iuce.optional_crafting", ModBlocks.INDUSTRIAL_WORKBENCH.get())
        );
    }

    @Override
    public void registerRecipes(IRecipeRegistration registration) {
        for(String plant:PlantRecipeCategory.PLANTS)registration.addRecipes(PlantRecipeCategory.TYPES.get(plant),PlantRecipeCategory.recipes(plant));
        registration.addRecipes(StructureCategory.TYPE, StructureCategory.pages());
        // MC 26.1 客户端的 level.recipeAccess() 返回 ClientRecipeContainer（不是 RecipeManager），
        // 因此需要从集成服务器获取 RecipeManager
        net.minecraft.client.Minecraft minecraft = net.minecraft.client.Minecraft.getInstance();
        // 单人游戏直接读集成服务器；连到服务器时用服务器同步下来的配方
        net.minecraft.server.MinecraftServer server = minecraft.getSingleplayerServer();
        net.minecraft.world.item.crafting.RecipeMap recipeMap = client.guide.Guide.recipes();
        if (recipeMap == null) {
            LOGGER.warn("[Ero JEI] 尚未收到服务器同步的配方，跳过配方注册");
            return;
        }

        // 获取所有机器配方
        Collection<RecipeHolder<MachineRecipe>> allMachineRecipes = recipeMap.byType(ModRecipes.MACHINE_TYPE.get());
        LOGGER.info("[Ero JEI] 找到 {} 个机器配方", allMachineRecipes.size());

        // 注册机器配方到对应的JEI类型
        for (Map.Entry<String, MachineTypeEntry> entry : MACHINE_TYPES.entrySet()) {
            String machineType = entry.getKey();
            MachineTypeEntry mt = entry.getValue();

            List<RecipeHolder<MachineRecipe>> recipes = allMachineRecipes.stream()
                .filter(holder -> holder.value().matchesMachine(machineType))
                .toList();

            if (machineType.equals("planter") && server != null) recipes = withAutomaticCrops(server, recipes);

            LOGGER.info("[Ero JEI] 机器类型 '{}': {} 个配方", machineType, recipes.size());
            registration.addRecipes(mt.recipeType, recipes);
        }

        // 通用加工机配方按机器分页
        for (var holder : recipeMap.byType(ModRecipes.PROCESS_TYPE.get())) {
            var type = processTypes().get(holder.value().machine());
            if (type != null) registration.addRecipes(type, List.of(holder));
        }

        // 注册工业合成配方
        List<RecipeHolder<CraftingRecipe>> craftingRecipes = List.copyOf(recipeMap.byType(ModRecipes.ERO_CRAFTING_TYPE.get()));
        LOGGER.info("[Ero JEI] 工业合成配方: {} 个", craftingRecipes.size());
        registration.addRecipes(CRAFTING_RECIPE_TYPE.get(), craftingRecipes);

        // 注册可选合成配方
        List<RecipeHolder<OptionalCraftingRecipe>> optionalRecipes = List.copyOf(recipeMap.byType(ModRecipes.OPTIONAL_CRAFTING_TYPE.get()));
        LOGGER.info("[Ero JEI] 可选合成配方: {} 个", optionalRecipes.size());
        registration.addRecipes(OPTIONAL_CRAFTING_RECIPE_TYPE.get(), optionalRecipes);
    }

    /**
     * Adds every crop the planter recognises automatically (vanilla and modded) to its JEI page,
     * skipping seeds that already have a data recipe. The crop list is computed on the server thread
     * because it queries block loot tables.
     */
    private static List<RecipeHolder<MachineRecipe>> withAutomaticCrops(net.minecraft.server.MinecraftServer server,
                                                                       List<RecipeHolder<MachineRecipe>> dataRecipes) {
        List<RecipeHolder<MachineRecipe>> all = new java.util.ArrayList<>(dataRecipes);
        try {
            var level = server.overworld();
            List<machine.planter.CropRegistry.Entry> crops = server.submit(
                () -> machine.planter.CropRegistry.listAll(level, net.minecraft.core.BlockPos.ZERO)).join();
            int added = 0;
            for (machine.planter.CropRegistry.Entry crop : crops) {
                net.minecraft.world.item.ItemStack seed = crop.seed();
                if (dataRecipes.stream().anyMatch(holder -> holder.value().getInput().test(seed))) continue;
                var profile = crop.profile();
                Identifier itemId = net.minecraft.core.registries.BuiltInRegistries.ITEM.getKey(seed.getItem());
                Identifier id = Identifier.fromNamespaceAndPath(Ero.MOD_ID, "planter_auto/" + itemId.getNamespace() + "/" + itemId.getPath());
                MachineRecipe recipe = new MachineRecipe("planter", net.minecraft.world.item.crafting.Ingredient.of(seed.getItem()),
                    profile.result(), profile.energyPerTick() * profile.ticks(), profile.ticks());
                all.add(new RecipeHolder<>(net.minecraft.resources.ResourceKey.create(net.minecraft.core.registries.Registries.RECIPE, id), recipe));
                added++;
            }
            LOGGER.info("[Ero JEI] 种植机自动识别作物: {} 种", added);
        } catch (RuntimeException error) {
            LOGGER.warn("[Ero JEI] 无法列出种植机自动识别的作物", error);
        }
        return all;
    }

    /** Opens the JEI recipe view for an item (used by the built-in guide). */
    public static boolean showRecipes(net.minecraft.world.item.ItemStack stack, boolean uses) {
        if (jeiRuntime == null || stack.isEmpty()) return false;
        var focus = jeiRuntime.getJeiHelpers().getFocusFactory().createFocus(
            uses ? mezz.jei.api.recipe.RecipeIngredientRole.INPUT : mezz.jei.api.recipe.RecipeIngredientRole.OUTPUT,
            mezz.jei.api.constants.VanillaTypes.ITEM_STACK, stack);
        jeiRuntime.getRecipesGui().show(focus);
        return true;
    }

    /** Ids of the older and process machine pages, in order (for the screenshot tool). */
    public static List<String> machinePages() {
        List<String> pages = new java.util.ArrayList<>();
        for (String key : MACHINE_TYPES.keySet()) pages.add("machine_" + key);
        for (String key : processTypes().keySet()) pages.add("process_" + key);
        for (String key : PlantRecipeCategory.PLANTS) pages.add("plant_" + key);
        return pages;
    }

    /** Opens the JEI page {@code page} of {@link #machinePages()}; false before JEI is ready. */
    public static boolean showMachinePage(String page) {
        if (jeiRuntime == null) return false;
        IRecipeType<?> type = page.startsWith("machine_")
            ? java.util.Optional.ofNullable(MACHINE_TYPES.get(page.substring(8))).map(MachineTypeEntry::recipeType).orElse(null)
            : page.startsWith("plant_") ? PlantRecipeCategory.TYPES.get(page.substring(6))
            : processTypes().get(page.substring(8));
        if (type == null) return false;
        jeiRuntime.getRecipesGui().showTypes(List.of(type));
        return true;
    }

    public static boolean searchHasFocus() {
        return jeiRuntime != null && jeiRuntime.getIngredientListOverlay().hasKeyboardFocus();
    }

    @Override
    public void onRuntimeAvailable(IJeiRuntime rt) {
        jeiRuntime = rt;

        // 强制 JEI 识别到 Minecraft 已显示模组名，避免 JEI 为物品额外添加重复的模组名行
        forceModNameOverride(rt);
    }

    /**
     * NeoForge 1.21.2+ 仅对模组物品显示模组名（原版物品如苹果不显示），
     * 而 JEI 的 {@code detectModNameTooltipFormatting()} 通过检测苹果 tooltip 是否包含
     * "Minecraft" 来判断 Minecraft 是否已显示模组名。检测失败后 {@code cachedOverride} 被缓存为空，
     * 导致 {@code isModNameFormatOverrideActive()} 返回 false，JEI 会为物品额外添加一次模组名，
     * 与 Minecraft/NeoForge 已添加的模组名重复。
     * <p>
     * 这里通过反射将 {@code ModIdFormatConfig.cachedOverride} 设置为非空格式，
     * 使 {@code isModNameFormatOverrideActive()} 返回 true，从而让 JEI 跳过为物品添加模组名。
     */
    private void forceModNameOverride(IJeiRuntime rt) {
        try {
            IModIdHelper modIdHelper = rt.getJeiHelpers().getModIdHelper();
            // ModIdHelper.modIdFormattingConfig (private final)
            Field configField = modIdHelper.getClass().getDeclaredField("modIdFormattingConfig");
            configField.setAccessible(true);
            Object config = configField.get(modIdHelper);
            // ModIdFormatConfig.cachedOverride (private)
            Field overrideField = config.getClass().getDeclaredField("cachedOverride");
            overrideField.setAccessible(true);
            Object format = overrideField.getType() == String.class ? "§9§o%MODNAME%"
                : Component.literal("%MODNAME%").withStyle(ChatFormatting.BLUE, ChatFormatting.ITALIC);
            overrideField.set(config, format);
        } catch (Exception e) {
            LOGGER.error("[Ero JEI] 强制设置模组名覆盖失败，JEI 中可能仍会重复显示模组名", e);
        }
    }

    @Override
    public void onRuntimeUnavailable() {
        jeiRuntime = null;
    }

    @Override
    public void registerRecipeTransferHandlers(IRecipeTransferRegistration registration) {
        if (ModList.get().isLoaded("ae2")) StructurePatternTransfer.register(registration);
    }

    @Override
    public void registerRecipeCatalysts(IRecipeCatalystRegistration registration) {
        for(String plant:PlantRecipeCategory.PLANTS) registration.addCraftingStation(PlantRecipeCategory.TYPES.get(plant),PlantRecipeCategory.icon("iuce:"+plant));
        for (var page : StructureCategory.pages()) registration.addCraftingStation(StructureCategory.TYPE, item.StructureManualItem.controller(page.name()));
        for (Map.Entry<String, MachineTypeEntry> entry : MACHINE_TYPES.entrySet()) {
            MachineTypeEntry mt = entry.getValue();
            registration.addCraftingStation(mt.recipeType, mt.iconBlock.get());
        }

        // 矿石处理厂依次跑打粉、洗矿、电炉的配方，轧钢厂跑金属成型机的配方：挂在这些机器的页面上
        for (String step : new String[]{"macerator", "ore_washer", "electric_furnace"}) {
            registration.addCraftingStation(MACHINE_TYPES.get(step).recipeType, ModBlocks.PLANT_CONTROLLER.get());
        }
        for (String step : machine.metal_former.MetalFormerBlockEntity.MODE_RECIPE_TYPES) {
            registration.addCraftingStation(MACHINE_TYPES.get(step).recipeType, ModBlocks.MILL_CONTROLLER.get());
        }

        // 金属成型机的每组配方还要对应的模具
        String[] formerTypes = machine.metal_former.MetalFormerBlockEntity.MODE_RECIPE_TYPES;
        for (int mode = 0; mode < formerTypes.length; mode++) {
            registration.addCraftingStation(MACHINE_TYPES.get(formerTypes[mode]).recipeType, item.MoldItem.forMode(mode));
        }

        for (var entry : machine.process.ProcessMachines.all()) {
            registration.addCraftingStation(processTypes().get(entry.def().id()), entry.block().get());
        }

        // 工业合成
        registration.addCraftingStation(CRAFTING_RECIPE_TYPE.get(), ModBlocks.INDUSTRIAL_WORKBENCH.get());
        registration.addCraftingStation(mezz.jei.api.constants.RecipeTypes.CRAFTING, ModBlocks.INDUSTRIAL_WORKBENCH.get());
        registration.addCraftingStation(mezz.jei.api.constants.RecipeTypes.SMELTING, ModBlocks.ELECTRIC_FURNACE.get());
        registration.addCraftingStation(mezz.jei.api.constants.RecipeTypes.BLASTING, ModBlocks.ELECTRIC_FURNACE.get());
        registration.addCraftingStation(mezz.jei.api.constants.RecipeTypes.SMOKING, ModBlocks.ELECTRIC_FURNACE.get());

        // 可选合成
        registration.addCraftingStation(OPTIONAL_CRAFTING_RECIPE_TYPE.get(), ModBlocks.INDUSTRIAL_WORKBENCH.get());
    }

    @Override
    public void registerItemSubtypes(mezz.jei.api.registration.ISubtypeRegistration registration) {
        // each dye colour of crates and toy bricks is its own ingredient in the JEI list
        for (var item : List.of(block.ModBlocks.CRATE.get().asItem(), block.ModBlocks.TOY_BRICK.get().asItem())) {
            registration.registerSubtypeInterpreter(item, (stack, context) -> {
                var state = stack.get(net.minecraft.core.component.DataComponents.BLOCK_STATE);
                var color = state == null ? null : state.get(block.ColoredPlasticBlock.COLOR);
                return color == null ? "white" : color.getName();
            });
        }
    }

    @Override
    public void registerGuiHandlers(IGuiHandlerRegistration registration) {
        // 通用加工机：箭头位置随机器布局变化
        registration.addGuiContainerHandler(client.gui.ProcessMachineScreen.class,
            new mezz.jei.api.gui.handlers.IGuiContainerHandler<>() {
                @Override
                public Collection<mezz.jei.api.gui.handlers.IGuiClickableArea> getGuiClickableAreas(
                        client.gui.ProcessMachineScreen screen, double mouseX, double mouseY) {
                    var menu = screen.getMenu();
                    var type = processTypes().get(menu.def().id());
                    if (type == null) return List.of();
                    if (screen.page() != machine.process.ProcessMachineMenu.Page.PROCESS) return List.of();
                    var arrow = menu.layout().arrow;
                    return List.of(mezz.jei.api.gui.handlers.IGuiClickableArea.createBasic(arrow.x(), arrow.y(),
                        menu.layout().progressW, menu.layout().progressH, type));
                }

                @Override
                public List<net.minecraft.client.renderer.Rect2i> getGuiExtraAreas(client.gui.ProcessMachineScreen screen) {
                    return screen.tabAreas();
                }
            });

        // 打粉机 — 机器示意图里的进度窗口
        registration.addRecipeClickArea(MaceratorScreen.class,
            MaceratorScreen.WINDOW.x(), MaceratorScreen.WINDOW.y(), MaceratorScreen.WINDOW.w(), MaceratorScreen.WINDOW.h(),
            MACHINE_TYPES.get("macerator").recipeType);

        // 电炉 — 机器示意图里的进度窗口
        registration.addRecipeClickArea(ElectricFurnaceScreen.class,
            ElectricFurnaceScreen.WINDOW.x(), ElectricFurnaceScreen.WINDOW.y(), ElectricFurnaceScreen.WINDOW.w(), ElectricFurnaceScreen.WINDOW.h(),
            MACHINE_TYPES.get("electric_furnace").recipeType,
            mezz.jei.api.constants.RecipeTypes.SMELTING,
            mezz.jei.api.constants.RecipeTypes.BLASTING,
            mezz.jei.api.constants.RecipeTypes.SMOKING);

        // 合金炉 — 机器示意图里的进度窗口
        registration.addRecipeClickArea(InductionFurnaceScreen.class,
            InductionFurnaceScreen.WINDOW.x(), InductionFurnaceScreen.WINDOW.y(), InductionFurnaceScreen.WINDOW.w(), InductionFurnaceScreen.WINDOW.h(),
            MACHINE_TYPES.get("alloy_furnace").recipeType);

        // 种植机 — 培育室里的生长进度
        registration.addRecipeClickArea(PlanterScreen.class,
            PlanterScreen.WINDOW.x(), PlanterScreen.WINDOW.y(), PlanterScreen.WINDOW.w(), PlanterScreen.WINDOW.h(),
            MACHINE_TYPES.get("planter").recipeType);

        // 压缩机 — 机器示意图里的进度窗口
        registration.addRecipeClickArea(CompressorScreen.class,
            CompressorScreen.WINDOW.x(), CompressorScreen.WINDOW.y(), CompressorScreen.WINDOW.w(), CompressorScreen.WINDOW.h(),
            MACHINE_TYPES.get("compressor").recipeType);

        // 金属成型机 — 机器示意图里的进度窗口，三种模式的配方一起显示
        registration.addRecipeClickArea(machine.metal_former.screen.MetalFormerScreen.class,
            machine.metal_former.screen.MetalFormerScreen.WINDOW.x(), machine.metal_former.screen.MetalFormerScreen.WINDOW.y(),
            machine.metal_former.screen.MetalFormerScreen.WINDOW.w(), machine.metal_former.screen.MetalFormerScreen.WINDOW.h(),
            MACHINE_TYPES.get("metal_former_rolling").recipeType,
            MACHINE_TYPES.get("metal_former_cutting").recipeType,
            MACHINE_TYPES.get("metal_former_extruding").recipeType);

        // 提取机 — 机器示意图里的进度窗口
        registration.addRecipeClickArea(ExtractorScreen.class,
            ExtractorScreen.WINDOW.x(), ExtractorScreen.WINDOW.y(), ExtractorScreen.WINDOW.w(), ExtractorScreen.WINDOW.h(),
            MACHINE_TYPES.get("extractor").recipeType);

        // 电解机 — 电解槽里的进度窗口
        registration.addRecipeClickArea(ElectrolyzerScreen.class,
            ElectrolyzerScreen.WINDOW.x(), ElectrolyzerScreen.WINDOW.y(), ElectrolyzerScreen.WINDOW.w(), ElectrolyzerScreen.WINDOW.h(),
            MACHINE_TYPES.get("electrolyzer").recipeType);

        // 洗矿机 — 洗矿滚筒里的进度窗口
        registration.addRecipeClickArea(OreWasherScreen.class,
            OreWasherScreen.WINDOW.x(), OreWasherScreen.WINDOW.y(), OreWasherScreen.WINDOW.w(), OreWasherScreen.WINDOW.h(),
            MACHINE_TYPES.get("ore_washer").recipeType);

        // 工业工作台 — 箭头 (90, 32, 22x15)
        registration.addRecipeClickArea(IndustrialWorkbenchScreen.class,
            IndustrialWorkbenchScreen.WINDOW.x(), IndustrialWorkbenchScreen.WINDOW.y(), IndustrialWorkbenchScreen.WINDOW.w(), IndustrialWorkbenchScreen.WINDOW.h(),
            CRAFTING_RECIPE_TYPE.get(), mezz.jei.api.constants.RecipeTypes.CRAFTING);
    }

    /** 机器类型条目 */
    private record MachineTypeEntry(
        IRecipeType<RecipeHolder<MachineRecipe>> recipeType,
        String displayName,
        Supplier<? extends net.minecraft.world.level.ItemLike> iconBlock
    ) {}
}
