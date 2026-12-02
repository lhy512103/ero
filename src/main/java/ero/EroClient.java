package ero;

import init.ModMenus;
import machine.macerator.screen.MaceratorScreen;
import machine.generator.screen.GeneratorScreen;
import machine.electric_furnace.screen.ElectricFurnaceScreen;
import machine.compressor.screen.CompressorScreen;
import machine.extractor.screen.ExtractorScreen;
import machine.induction_furnace.screen.InductionFurnaceScreen;
import machine.ore_washer.screen.OreWasherScreen;
import machine.electrolyzer.screen.ElectrolyzerScreen;
import machine.planter.screen.PlanterScreen;
import machine.storage.screen.StorageScreen;
import machine.workbench.screen.IndustrialWorkbenchScreen;
import compat.jei.EroJeiPlugin;
import net.minecraft.ChatFormatting;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.resources.Identifier;
import net.minecraft.world.item.ItemStack;
import net.neoforged.api.distmarker.Dist;
import net.neoforged.fml.ModContainer;
import net.neoforged.fml.ModList;
import net.neoforged.fml.common.Mod;
import net.neoforged.neoforge.client.event.AddClientReloadListenersEvent;
import net.neoforged.neoforge.client.event.EntityRenderersEvent;
import net.neoforged.neoforge.client.event.RegisterMenuScreensEvent;
import net.neoforged.neoforge.client.event.RenderTooltipEvent;
import net.neoforged.neoforge.client.gui.ConfigurationScreen;
import net.neoforged.neoforge.client.gui.IConfigScreenFactory;
import net.neoforged.neoforge.common.NeoForge;

@Mod(value = Ero.MOD_ID, dist = Dist.CLIENT)
public class EroClient {
    private static final net.minecraft.client.model.geom.ModelLayerLocation PLASTIC_BOAT =
        new net.minecraft.client.model.geom.ModelLayerLocation(Identifier.parse("iuce:plastic_chest_boat"), "main");

    public EroClient(ModContainer container) {
        container.registerExtensionPoint(IConfigScreenFactory.class, ConfigurationScreen::new);
        container.getEventBus().addListener(EroClient::registerScreens);
        container.getEventBus().addListener(EroClient::registerFluidModels);
        container.getEventBus().addListener(EroClient::registerRenderers);
        container.getEventBus().addListener((EntityRenderersEvent.RegisterLayerDefinitions event) ->
            event.registerLayerDefinition(PLASTIC_BOAT, net.minecraft.client.model.object.boat.BoatModel::createChestBoatModel));
        container.getEventBus().addListener((AddClientReloadListenersEvent event) -> event.addListener(
            Identifier.fromNamespaceAndPath("iuce", "plant_models"),
            (net.minecraft.server.packs.resources.ResourceManagerReloadListener) manager -> {
                client.FormedPlantMeshes.release();
                client.PlantModel.invalidate();
                client.StructureProjection.invalidate();
            }));
        client.guide.Guide.init(container.getEventBus());
        if (System.getProperty("iuce.guideShots") != null) {
            try {
                String tool = System.getProperty("iuce.guideShots", "").startsWith("machines") ? "regression.MachineShots" : "regression.GuideShots";
                Class.forName(tool).getMethod("register").invoke(null);
            } catch (ReflectiveOperationException error) {
                throw new IllegalStateException("Guide screenshot tool needs -PregressionTests", error);
            }
        }

        // 移除模组物品 tooltip 底部的模组名标签（模组名在渲染阶段追加，需在 GatherComponents 中处理）
        NeoForge.EVENT_BUS.addListener(EroClient::onGatherTooltipComponents);

        // 机器 GUI 左上角 "i" 信息按钮
        NeoForge.EVENT_BUS.addListener(client.gui.component.MachineInfoPanel::onScreenInit);
        NeoForge.EVENT_BUS.addListener(client.gui.component.MachineInfoPanel::onMouseClicked);
        NeoForge.EVENT_BUS.addListener(client.gui.component.MachineInfoPanel::onRenderForeground);

        // 手持传送带、滑槽时显示摆放预览和方向箭头
        NeoForge.EVENT_BUS.addListener(client.PlacementPreview::onOutline);
        // 准星对着未成型的大机器控制器时，标出还缺的方块
        container.getEventBus().addListener(client.FormedPlantMeshes::register);
        NeoForge.EVENT_BUS.addListener(client.FormedPlantMeshes::draw);
        NeoForge.EVENT_BUS.addListener(client.StructureProjection::unload);
        NeoForge.EVENT_BUS.addListener(client.StructureProjection::leave);
        NeoForge.EVENT_BUS.addListener(client.StructureProjection::onRenderLevel);
    }

    private static void registerRenderers(EntityRenderersEvent.RegisterRenderers event) {
        event.registerEntityRenderer(entity.PlasticChestBoat.TYPE.get(), ctx -> new net.minecraft.client.renderer.entity.BoatRenderer(ctx, PLASTIC_BOAT));
        event.registerBlockEntityRenderer(blockentity.ModBlockEntities.PLANT_CONTROLLER.get(), client.PlantControllerBlockEntityRenderer::new);
    }

    private static void registerFluidModels(net.neoforged.neoforge.client.event.RegisterFluidModelsEvent event) {
        event.register(new net.minecraft.client.renderer.block.FluidModel.Unbaked(
            new net.minecraft.client.resources.model.sprite.Material(Identifier.parse("iuce:block/coolant_still")),
            new net.minecraft.client.resources.model.sprite.Material(Identifier.parse("iuce:block/coolant_flow")),
            null, null),
            init.ModFluids.COOLANT, init.ModFluids.FLOWING_COOLANT);
        // 化工流体共用一张灰度贴图，颜色由 FluidType 的颜色决定，省掉每种流体两套贴图。
        for (init.ModFluids.Chemical chemical : init.ModFluids.CHEMICALS) {
            event.register(new net.minecraft.client.renderer.block.FluidModel.Unbaked(
                new net.minecraft.client.resources.model.sprite.Material(Identifier.parse("iuce:block/chemical_still")),
                new net.minecraft.client.resources.model.sprite.Material(Identifier.parse("iuce:block/chemical_flow")),
                null,
                net.neoforged.neoforge.client.fluid.FluidTintSources.constant(chemical.color())),
                init.ModFluids.chemical(chemical.id()), init.ModFluids.flowingChemical(chemical.id()));
        }
    }

    private static void registerScreens(RegisterMenuScreensEvent event) {
        event.register(init.ModMenus.ME_COUPLER.get(), client.gui.MeCouplerScreen::new);
        event.register(init.ModMenus.DESIGN.get(), client.gui.DesignScreen::new);
        event.register(ModMenus.MACERATOR.get(), MaceratorScreen::new);
        event.register(machine.process.ProcessMachines.MENU.get(), client.gui.ProcessMachineScreen::new);
        event.register(ModMenus.GENERATOR.get(), GeneratorScreen::new);
        event.register(ModMenus.ELECTRIC_FURNACE.get(), ElectricFurnaceScreen::new);
        event.register(ModMenus.CRATE.get(), client.gui.CrateScreen::new);
        event.register(ModMenus.SEISMIC_SCANNER.get(), client.gui.SeismicScreen::new);
        event.register(ModMenus.COMPRESSOR.get(), CompressorScreen::new);
        event.register(ModMenus.METAL_FORMER.get(), machine.metal_former.screen.MetalFormerScreen::new);
        event.register(ModMenus.EXTRACTOR.get(), ExtractorScreen::new);
        event.register(ModMenus.INDUCTION_FURNACE.get(), InductionFurnaceScreen::new);
        event.register(ModMenus.STORAGE.get(), StorageScreen::new);
        event.register(ModMenus.FACTORY_HUB.get(), client.gui.FactoryHubScreen::new);
        event.register(ModMenus.ORDER_BOARD.get(), client.gui.OrderBoardScreen::new);
        event.register(ModMenus.SORTING_STATION.get(), client.gui.SortingStationScreen::new);
        event.register(ModMenus.MULTIBLOCK.get(), client.gui.MultiblockScreen::new);
        event.register(ModMenus.ORE_WASHER.get(), OreWasherScreen::new);
        event.register(ModMenus.ELECTROLYZER.get(), ElectrolyzerScreen::new);
        event.register(ModMenus.PLANTER.get(), PlanterScreen::new);
        event.register(ModMenus.INDUSTRIAL_WORKBENCH.get(), IndustrialWorkbenchScreen::new);
    }

    /**
     * 在 tooltip 渲染前移除模组物品底部的模组名标签。
     * 模组名由 Minecraft/NeoForge 在渲染阶段追加（不在 getTooltipLines 中），
     * 因此使用 RenderTooltipEvent.GatherComponents 在渲染阶段拦截。
     * JEI 使用自己的 JeiTooltip.draw 不触发此事件，由 EroJeiPlugin.forceModNameOverride 处理。
     */
    private static void onGatherTooltipComponents(RenderTooltipEvent.GatherComponents event) {
        ItemStack stack = event.getItemStack();
        if (stack.isEmpty()) return;

        Identifier id = BuiltInRegistries.ITEM.getKey(stack.getItem());
        if (id == null) return;
        String modId = id.getNamespace();
        // 原版物品不处理
        if ("minecraft".equals(modId)) return;

        String modName = ModList.get().getModContainerById(modId)
            .map(c -> c.getModInfo().getDisplayName())
            .orElse(null);

        if (modName == null || modName.isEmpty()) return;

        var elements = event.getTooltipElements();

        // 从底部向上移除匹配模组名的元素和尾随空元素
        for (int i = elements.size() - 1; i >= 0; i--) {
            var left = elements.get(i).left();
            if (left.isEmpty()) break;
            String lineText = ChatFormatting.stripFormatting(left.get().getString()).trim();
            if (lineText.isEmpty()) {
                elements.remove(i);
            } else if (lineText.equalsIgnoreCase(modName)) {
                elements.remove(i);
            } else {
                break;
            }
        }
    }
}
