package init;

import ero.Ero;
import machine.macerator.menu.MaceratorMenu;
import machine.generator.menu.GeneratorMenu;
import machine.electric_furnace.menu.ElectricFurnaceMenu;
import machine.compressor.menu.CompressorMenu;
import machine.extractor.menu.ExtractorMenu;
import machine.induction_furnace.menu.InductionFurnaceMenu;
import machine.ore_washer.menu.OreWasherMenu;
import machine.electrolyzer.menu.ElectrolyzerMenu;
import machine.planter.menu.PlanterMenu;
import machine.storage.menu.StorageMenu;
import machine.workbench.menu.IndustrialWorkbenchMenu;
import net.minecraft.core.registries.Registries;
import net.minecraft.world.inventory.MenuType;
import net.neoforged.neoforge.common.extensions.IMenuTypeExtension;
import net.neoforged.neoforge.network.IContainerFactory;
import net.neoforged.neoforge.registries.DeferredRegister;

import java.util.function.Supplier;

public class ModMenus {

    public static final DeferredRegister<MenuType<?>> MENUS =
        DeferredRegister.create(Registries.MENU, Ero.MOD_ID);

    public static final Supplier<MenuType<MaceratorMenu>> MACERATOR =
        MENUS.register("macerator", () -> IMenuTypeExtension.create(
            (IContainerFactory<MaceratorMenu>) (id, inv, data) -> new MaceratorMenu(id, inv,
                (machine.macerator.MaceratorBlockEntity) inv.player.level().getBlockEntity(data.readBlockPos()))
        ));

    public static final Supplier<MenuType<GeneratorMenu>> GENERATOR =
        MENUS.register("generator", () -> IMenuTypeExtension.create(
            (IContainerFactory<GeneratorMenu>) (id, inv, data) -> new GeneratorMenu(id, inv,
                (machine.generator.GeneratorBlockEntity) inv.player.level().getBlockEntity(data.readBlockPos()))
        ));

    public static final Supplier<MenuType<ElectricFurnaceMenu>> ELECTRIC_FURNACE =
        MENUS.register("electric_furnace", () -> IMenuTypeExtension.create(
            (IContainerFactory<ElectricFurnaceMenu>) (id, inv, data) -> new ElectricFurnaceMenu(id, inv,
                (machine.electric_furnace.ElectricFurnaceBlockEntity) inv.player.level().getBlockEntity(data.readBlockPos()))
        ));

    public static final Supplier<MenuType<CompressorMenu>> COMPRESSOR =
        MENUS.register("compressor", () -> IMenuTypeExtension.create(
            (IContainerFactory<CompressorMenu>) (id, inv, data) -> new CompressorMenu(id, inv,
                (machine.compressor.CompressorBlockEntity) inv.player.level().getBlockEntity(data.readBlockPos()))
        ));

    public static final Supplier<MenuType<machine.metal_former.menu.MetalFormerMenu>> METAL_FORMER =
        MENUS.register("metal_former", () -> IMenuTypeExtension.create(
            (IContainerFactory<machine.metal_former.menu.MetalFormerMenu>) (id, inv, data) -> new machine.metal_former.menu.MetalFormerMenu(id, inv,
                (machine.metal_former.MetalFormerBlockEntity) inv.player.level().getBlockEntity(data.readBlockPos()))
        ));

    public static final Supplier<MenuType<ExtractorMenu>> EXTRACTOR =
        MENUS.register("extractor", () -> IMenuTypeExtension.create(
            (IContainerFactory<ExtractorMenu>) (id, inv, data) -> new ExtractorMenu(id, inv,
                (machine.extractor.ExtractorBlockEntity) inv.player.level().getBlockEntity(data.readBlockPos()))
        ));

    public static final Supplier<MenuType<InductionFurnaceMenu>> INDUCTION_FURNACE =
        MENUS.register("induction_furnace", () -> IMenuTypeExtension.create(
            (IContainerFactory<InductionFurnaceMenu>) (id, inv, data) -> new InductionFurnaceMenu(id, inv,
                (machine.induction_furnace.InductionFurnaceBlockEntity) inv.player.level().getBlockEntity(data.readBlockPos()))
        ));

    public static final Supplier<MenuType<machine.process.DesignMenu>> DESIGN = MENUS.register("process_design_table", () -> IMenuTypeExtension.create(machine.process.DesignMenu::new));
    public static final Supplier<MenuType<factory.FactoryHubMenu>> FACTORY_HUB =
        MENUS.register("factory_hub", () -> IMenuTypeExtension.create(
            (IContainerFactory<factory.FactoryHubMenu>) (id, inv, data) -> new factory.FactoryHubMenu(id, inv, data)
        ));

    public static final Supplier<MenuType<multiblock.MultiblockMenu>> MULTIBLOCK =
        MENUS.register("multiblock", () -> IMenuTypeExtension.create(multiblock.MultiblockMenu::new));
    public static final Supplier<MenuType<factory.OrderBoardMenu>> ORDER_BOARD =
        MENUS.register("order_board", () -> IMenuTypeExtension.create(factory.OrderBoardMenu::new));
    public static final Supplier<MenuType<logistics.SortingStationMenu>> SORTING_STATION =
        MENUS.register("sorting_station", () -> IMenuTypeExtension.create(logistics.SortingStationMenu::new));
    public static final Supplier<MenuType<logistics.MeCouplerMenu>> ME_COUPLER =
        MENUS.register("me_coupler", () -> IMenuTypeExtension.create(logistics.MeCouplerMenu::new));

    public static final Supplier<MenuType<StorageMenu>> STORAGE =
        MENUS.register("storage", () -> IMenuTypeExtension.create(
            (IContainerFactory<StorageMenu>) (id, inv, data) -> new StorageMenu(id, inv,
                (machine.StorageGuiProvider) inv.player.level().getBlockEntity(data.readBlockPos()))
        ));

    public static final Supplier<MenuType<OreWasherMenu>> ORE_WASHER =
        MENUS.register("ore_washer", () -> IMenuTypeExtension.create(
            (IContainerFactory<OreWasherMenu>) (id, inv, data) -> new OreWasherMenu(id, inv,
                (machine.ore_washer.OreWasherBlockEntity) inv.player.level().getBlockEntity(data.readBlockPos()))
        ));

    public static final Supplier<MenuType<ElectrolyzerMenu>> ELECTROLYZER =
        MENUS.register("electrolyzer", () -> IMenuTypeExtension.create(
            (IContainerFactory<ElectrolyzerMenu>) (id, inv, data) -> new ElectrolyzerMenu(id, inv,
                (machine.electrolyzer.ElectrolyzerBlockEntity) inv.player.level().getBlockEntity(data.readBlockPos()))
        ));

    public static final Supplier<MenuType<PlanterMenu>> PLANTER =
        MENUS.register("planter", () -> IMenuTypeExtension.create(
            (IContainerFactory<PlanterMenu>) (id, inv, data) -> new PlanterMenu(id, inv,
                (machine.planter.PlanterBlockEntity) inv.player.level().getBlockEntity(data.readBlockPos()))
        ));

    public static final Supplier<MenuType<IndustrialWorkbenchMenu>> INDUSTRIAL_WORKBENCH =
        MENUS.register("industrial_workbench", () -> IMenuTypeExtension.create(
            (IContainerFactory<IndustrialWorkbenchMenu>) (id, inv, data) -> new IndustrialWorkbenchMenu(id, inv,
                (machine.workbench.IndustrialWorkbenchBlockEntity) inv.player.level().getBlockEntity(data.readBlockPos()))
        ));

    public static final Supplier<MenuType<item.SeismicMenu>> SEISMIC_SCANNER =
        MENUS.register("seismic_scanner", () -> IMenuTypeExtension.create(item.SeismicMenu::new));

    public static final Supplier<MenuType<block.CrateMenu>> CRATE =
        MENUS.register("crate", () -> new MenuType<>(block.CrateMenu::new, net.minecraft.world.flag.FeatureFlags.VANILLA_SET));
}
