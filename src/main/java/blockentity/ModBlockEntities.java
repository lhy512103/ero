package blockentity;

import ero.Ero;
import block.ModBlocks;
import blockentity.cable.CableBlockEntity;
import machine.compressor.CompressorBlockEntity;
import machine.electric_furnace.ElectricFurnaceBlockEntity;
import machine.generator.GeneratorBlockEntity;
import machine.geothermal_generator.GeothermalGeneratorBlockEntity;
import machine.induction_furnace.InductionFurnaceBlockEntity;
import machine.macerator.MaceratorBlockEntity;
import machine.pump.PumpBlockEntity;
import machine.electrolyzer.ElectrolyzerBlockEntity;
import machine.ore_washer.OreWasherBlockEntity;
import machine.extractor.ExtractorBlockEntity;
import machine.planter.PlanterBlockEntity;
import machine.workbench.IndustrialWorkbenchBlockEntity;
import machine.solar_generator.SolarGeneratorBlockEntity;
import machine.advanced_solar_generator.AdvancedSolarGeneratorBlockEntity;
import machine.quantum_solar_generator.QuantumSolarGeneratorBlockEntity;
import machine.hybrid_solar_generator.HybridSolarGeneratorBlockEntity;
import machine.singulary_solar_generator.SingularySolarGeneratorBlockEntity;
import machine.perfect_hybrid_solar_generator.PerfectHybridSolarGeneratorBlockEntity;
import machine.storage.BatboxBlockEntity;
import machine.storage.CesuBlockEntity;
import machine.storage.MfeBlockEntity;
import machine.storage.MfsuBlockEntity;
import blockentity.FissionControllerBlockEntity;
import net.minecraft.core.registries.Registries;
import net.minecraft.world.level.block.entity.BlockEntityType;
import net.neoforged.bus.api.IEventBus;
import net.neoforged.neoforge.registries.DeferredRegister;

import java.util.function.Supplier;

public class ModBlockEntities {

    public static final DeferredRegister<BlockEntityType<?>> BLOCK_ENTITIES =
        DeferredRegister.create(Registries.BLOCK_ENTITY_TYPE, Ero.MOD_ID);

    public static final Supplier<BlockEntityType<GeneratorBlockEntity>> GENERATOR =
        BLOCK_ENTITIES.register("generator", () ->
            new BlockEntityType<>(GeneratorBlockEntity::new, false, ModBlocks.GENERATOR.get())
        );

    public static final Supplier<BlockEntityType<MaceratorBlockEntity>> MACERATOR =
        BLOCK_ENTITIES.register("macerator", () ->
            new BlockEntityType<>(MaceratorBlockEntity::new, false, ModBlocks.MACERATOR.get())
        );

    public static final Supplier<BlockEntityType<ElectricFurnaceBlockEntity>> ELECTRIC_FURNACE =
        BLOCK_ENTITIES.register("electric_furnace", () ->
            new BlockEntityType<>(ElectricFurnaceBlockEntity::new, false, ModBlocks.ELECTRIC_FURNACE.get())
        );

    public static final Supplier<BlockEntityType<CompressorBlockEntity>> COMPRESSOR =
        BLOCK_ENTITIES.register("compressor", () ->
            new BlockEntityType<>(CompressorBlockEntity::new, false, ModBlocks.COMPRESSOR.get())
        );

    public static final Supplier<BlockEntityType<machine.metal_former.MetalFormerBlockEntity>> METAL_FORMER =
        BLOCK_ENTITIES.register("metal_former", () ->
            new BlockEntityType<>(machine.metal_former.MetalFormerBlockEntity::new, false, ModBlocks.METAL_FORMER.get())
        );

    public static final Supplier<BlockEntityType<GeothermalGeneratorBlockEntity>> GEOTHERMAL_GENERATOR =
        BLOCK_ENTITIES.register("geothermal_generator", () ->
            new BlockEntityType<>(GeothermalGeneratorBlockEntity::new, false, ModBlocks.GEOTHERMAL_GENERATOR.get())
        );

    public static final Supplier<BlockEntityType<machine.gas_power_plant.GasPowerPlantBlockEntity>> GAS_POWER_PLANT =
        BLOCK_ENTITIES.register("gas_power_plant", () ->
            new BlockEntityType<>(machine.gas_power_plant.GasPowerPlantBlockEntity::new, false, ModBlocks.GAS_POWER_PLANT.get())
        );

    public static final Supplier<BlockEntityType<InductionFurnaceBlockEntity>> INDUCTION_FURNACE =
        BLOCK_ENTITIES.register("induction_furnace", () ->
            new BlockEntityType<>(InductionFurnaceBlockEntity::new, false, ModBlocks.INDUCTION_FURNACE.get())
        );

    public static final Supplier<BlockEntityType<machine.transformer.TransformerBlockEntity>> TRANSFORMER =
        BLOCK_ENTITIES.register("transformer", () ->
            new BlockEntityType<>(machine.transformer.TransformerBlockEntity::new, false, ModBlocks.TRANSFORMER.get())
        );

    public static final Supplier<BlockEntityType<machine.transformer.EvTransformerBlockEntity>> EV_TRANSFORMER =
        BLOCK_ENTITIES.register("ev_transformer", () ->
            new BlockEntityType<>(machine.transformer.EvTransformerBlockEntity::new, false, ModBlocks.EV_TRANSFORMER.get())
        );

    public static final Supplier<BlockEntityType<ChuteBlockEntity>> CHUTE =
        BLOCK_ENTITIES.register("chute", () ->
            new BlockEntityType<>(ChuteBlockEntity::new, false, ModBlocks.CHUTE.get())
        );

    public static final Supplier<BlockEntityType<FactoryHubBlockEntity>> FACTORY_HUB =
        BLOCK_ENTITIES.register("factory_hub", () ->
            new BlockEntityType<>(FactoryHubBlockEntity::new, false, ModBlocks.FACTORY_HUB.get())
        );

    public static final Supplier<BlockEntityType<LogisticsPortBlockEntity>> LOGISTICS_PORT =
        BLOCK_ENTITIES.register("logistics_port", () ->
            new BlockEntityType<>(LogisticsPortBlockEntity::new, false, ModBlocks.LOGISTICS_PORT.get(),
                ModBlocks.LOGISTICS_PORT_II.get(), ModBlocks.LOGISTICS_PORT_III.get(), ModBlocks.LOGISTICS_PORT_IV.get())
        );

    public static final Supplier<BlockEntityType<MeCouplerBlockEntity>> ME_COUPLER = BLOCK_ENTITIES.register("me_coupler",
        () -> new BlockEntityType<>(MeCouplerBlockEntity::new, false, ModBlocks.ME_COUPLER.get()));
    public static final Supplier<BlockEntityType<CrateBlockEntity>> CRATE = BLOCK_ENTITIES.register("crate",
        () -> new BlockEntityType<>(CrateBlockEntity::new, false, ModBlocks.CRATE.get(), ModBlocks.PACKING_CRATE.get()));
    public static final Supplier<BlockEntityType<OrderBoardBlockEntity>> ORDER_BOARD =
        BLOCK_ENTITIES.register("order_board", () -> new BlockEntityType<>(OrderBoardBlockEntity::new, false, ModBlocks.ORDER_BOARD.get()));
    public static final Supplier<BlockEntityType<DripPipeBlockEntity>> DRIP_PIPE = BLOCK_ENTITIES.register("drip_pipe", () -> new BlockEntityType<>(DripPipeBlockEntity::new,false,ModBlocks.DRIP_PIPE.get()));
    public static final Supplier<BlockEntityType<PlantTankEntity>> PLANT_TANK = BLOCK_ENTITIES.register("plant_tank", () -> new BlockEntityType<>(PlantTankEntity::new,false,ModBlocks.FLUID_INPUT_HATCH.get(),ModBlocks.FLUID_OUTPUT_HATCH.get(),ModBlocks.GAS_OUTPUT_HATCH.get()));
    public static final Supplier<BlockEntityType<SiloBlockEntity>> SILO =
        BLOCK_ENTITIES.register("silo", () ->
            new BlockEntityType<>(SiloBlockEntity::new, false, ModBlocks.SILO.get(), ModBlocks.BULK_SILO.get())
        );

    public static final Supplier<BlockEntityType<FluidTankBlockEntity>> FLUID_TANK =
        BLOCK_ENTITIES.register("fluid_tank", () ->
            new BlockEntityType<>(FluidTankBlockEntity::new, false, ModBlocks.FLUID_TANK.get(),
                ModBlocks.GAS_TANK.get(), ModBlocks.ROTOMOLDED_TANK.get(), ModBlocks.SEALED_STORAGE_TANK.get())
        );

    public static final Supplier<BlockEntityType<PlantControllerBlockEntity>> PLANT_CONTROLLER =
        BLOCK_ENTITIES.register("plant_controller", () ->
            new BlockEntityType<>(PlantControllerBlockEntity::new, false, ModBlocks.PLANT_CONTROLLER.get(), ModBlocks.MILL_CONTROLLER.get(),
                ModBlocks.TWIN_SCREW_EXTRUDER.get(), ModBlocks.BIO_ETHYLENE_PLANT.get(), ModBlocks.CARBIDE_FURNACE_PLANT.get(), ModBlocks.COKE_OVEN_BATTERY.get(), ModBlocks.WASTE_HEAT_POWER_PLANT.get(), ModBlocks.PUMPJACK.get(),
                ModBlocks.ATMOSPHERIC_DISTILLATION_TOWER.get(), ModBlocks.ETHYLENE_CRACKER.get(), ModBlocks.POLYOLEFIN_COMPLEX.get(), ModBlocks.CHLOR_ALKALI_VCM_COMPLEX.get(),
                ModBlocks.BLOWN_FILM_TOWER.get(), ModBlocks.EXTRUSION_LINE.get(), ModBlocks.INJECTION_ISLAND.get(),
                ModBlocks.POLYESTER_COMPLEX.get(), ModBlocks.SSP_TOWER.get(),
                ModBlocks.BIAXIAL_ORIENTATION_LINE.get(), ModBlocks.SPINNING_TOWER.get(),
                ModBlocks.COATING_LINE.get(),
                ModBlocks.RECYCLING_CENTER.get(),
                ModBlocks.FISSION_POWER_PLANT.get(), ModBlocks.AURORA_TOWER.get(),
                ModBlocks.CONTAINER_DOCK.get(),
                ModBlocks.SILO_TOWER.get(), ModBlocks.TANK_FARM.get(), ModBlocks.ASTRONOMICAL_CLOCK_TOWER.get())
        );

    public static final Supplier<BlockEntityType<SortingStationBlockEntity>> SORTING_STATION =
        BLOCK_ENTITIES.register("sorting_station", () ->
            new BlockEntityType<>(SortingStationBlockEntity::new, false, ModBlocks.SORTING_STATION.get()));

    public static final Supplier<BlockEntityType<HatchBlockEntity>> ITEM_HATCH =
        BLOCK_ENTITIES.register("item_hatch", () ->
            new BlockEntityType<>(HatchBlockEntity::new, false, ModBlocks.ITEM_INPUT_HATCH.get(), ModBlocks.ITEM_OUTPUT_HATCH.get(), ModBlocks.MAINTENANCE_HATCH.get())
        );

    public static final Supplier<BlockEntityType<machine.transformer.IvTransformerBlockEntity>> IV_TRANSFORMER =
        BLOCK_ENTITIES.register("iv_transformer", () ->
            new BlockEntityType<>(machine.transformer.IvTransformerBlockEntity::new, false, ModBlocks.IV_TRANSFORMER.get())
        );

    public static final Supplier<BlockEntityType<EnergyHatchBlockEntity>> ENERGY_HATCH =
        BLOCK_ENTITIES.register("energy_hatch", () ->
            new BlockEntityType<>(EnergyHatchBlockEntity::new, false, ModBlocks.ENERGY_HATCH.get(), ModBlocks.ENERGY_HATCH_HV.get(),
                ModBlocks.ENERGY_HATCH_EV.get(), ModBlocks.ENERGY_HATCH_IV.get(), ModBlocks.GENERATION_HATCH.get(),
                ModBlocks.GENERATION_HATCH_IV.get(), ModBlocks.GENERATION_HATCH_ZPM.get(), ModBlocks.GENERATION_HATCH_UV.get())
        );

    public static final Supplier<BlockEntityType<RepairBenchBlockEntity>> REPAIR_BENCH =
        BLOCK_ENTITIES.register("repair_bench", () ->
            new BlockEntityType<>(RepairBenchBlockEntity::new, false, ModBlocks.REPAIR_BENCH.get())
        );

    public static final Supplier<BlockEntityType<LampBlockEntity>> LAMP =
        BLOCK_ENTITIES.register("lamp", () ->
            new BlockEntityType<>(LampBlockEntity::new, false, ModBlocks.LAMP.get())
        );

    public static final Supplier<BlockEntityType<ConverterBlockEntity>> CONVERTER =
        BLOCK_ENTITIES.register("converter", () ->
            new BlockEntityType<>(ConverterBlockEntity::new, false, ModBlocks.CONVERTER.get())
        );

    public static final Supplier<BlockEntityType<BuilderBlockEntity>> BUILDER =
        BLOCK_ENTITIES.register("builder", () ->
            new BlockEntityType<>(BuilderBlockEntity::new, false, ModBlocks.BUILDER.get(), ModBlocks.BUILDER_II.get())
        );

    public static final Supplier<BlockEntityType<BatboxBlockEntity>> BATBOX =
        BLOCK_ENTITIES.register("batbox", () ->
            new BlockEntityType<>(BatboxBlockEntity::new, false, ModBlocks.BATBOX.get())
        );

    public static final Supplier<BlockEntityType<CesuBlockEntity>> CESU =
        BLOCK_ENTITIES.register("cesu", () ->
            new BlockEntityType<>(CesuBlockEntity::new, false, ModBlocks.CESU.get())
        );

    public static final Supplier<BlockEntityType<MfeBlockEntity>> MFE =
        BLOCK_ENTITIES.register("mfe", () ->
            new BlockEntityType<>(MfeBlockEntity::new, false, ModBlocks.MFE.get())
        );

    public static final Supplier<BlockEntityType<MfsuBlockEntity>> MFSU =
        BLOCK_ENTITIES.register("mfsu", () ->
            new BlockEntityType<>(MfsuBlockEntity::new, false, ModBlocks.MFSU.get())
        );

    public static final Supplier<BlockEntityType<PumpBlockEntity>> PUMP =
        BLOCK_ENTITIES.register("pump", () ->
            new BlockEntityType<>(PumpBlockEntity::new, false, ModBlocks.PUMP.get())
        );

    public static final Supplier<BlockEntityType<OreWasherBlockEntity>> ORE_WASHER =
        BLOCK_ENTITIES.register("ore_washer", () ->
            new BlockEntityType<>(OreWasherBlockEntity::new, false, ModBlocks.ORE_WASHER.get())
        );

    public static final Supplier<BlockEntityType<ElectrolyzerBlockEntity>> ELECTROLYZER =
        BLOCK_ENTITIES.register("electrolyzer", () ->
            new BlockEntityType<>(ElectrolyzerBlockEntity::new, false, ModBlocks.ELECTROLYZER.get())
        );

    public static final Supplier<BlockEntityType<ExtractorBlockEntity>> EXTRACTOR =
        BLOCK_ENTITIES.register("extractor", () ->
            new BlockEntityType<>(ExtractorBlockEntity::new, false, ModBlocks.EXTRACTOR.get())
        );

    public static final Supplier<BlockEntityType<PlanterBlockEntity>> PLANTER =
        BLOCK_ENTITIES.register("planter", () ->
            new BlockEntityType<>(PlanterBlockEntity::new, false, ModBlocks.PLANTER.get())
        );

    // 公用工程：锅炉与冷却塔共用一个方块实体，创造供能源单独一个
    public static final Supplier<BlockEntityType<machine.utility.UtilityPlantBlockEntity>> UTILITY_PLANT =
        BLOCK_ENTITIES.register("utility_plant", () ->
            new BlockEntityType<>((pos, state) -> new machine.utility.UtilityPlantBlockEntity(pos, state,
                ((block.UtilityPlantBlock) state.getBlock()).kind()), false,
                ModBlocks.BOILER.get(), ModBlocks.COOLING_TOWER.get(), ModBlocks.AIR_COMPRESSOR.get())
        );

    public static final Supplier<BlockEntityType<machine.utility.CreativeUtilitySourceBlockEntity>> CREATIVE_UTILITY_SOURCE =
        BLOCK_ENTITIES.register("creative_utility_source", () ->
            new BlockEntityType<>(machine.utility.CreativeUtilitySourceBlockEntity::new, false, ModBlocks.CREATIVE_UTILITY_SOURCE.get())
        );

    // 工业工作台 (Industrial Workbench)
    public static final Supplier<BlockEntityType<IndustrialWorkbenchBlockEntity>> INDUSTRIAL_WORKBENCH =
        BLOCK_ENTITIES.register("industrial_workbench", () ->
            new BlockEntityType<>(IndustrialWorkbenchBlockEntity::new, false, ModBlocks.INDUSTRIAL_WORKBENCH.get())
        );

    // 太阳能发电机 (Solar Generators) - 保留到奇异
    public static final Supplier<BlockEntityType<SolarGeneratorBlockEntity>> SOLAR_GENERATOR =
        BLOCK_ENTITIES.register("solar_generator", () ->
            new BlockEntityType<>(SolarGeneratorBlockEntity::new, false, ModBlocks.SOLAR_GENERATOR.get())
        );
    public static final Supplier<BlockEntityType<AdvancedSolarGeneratorBlockEntity>> ADVANCED_SOLAR_GENERATOR =
        BLOCK_ENTITIES.register("advanced_solar_generator", () ->
            new BlockEntityType<>(AdvancedSolarGeneratorBlockEntity::new, false, ModBlocks.ADVANCED_SOLAR_GENERATOR.get())
        );
    public static final Supplier<BlockEntityType<HybridSolarGeneratorBlockEntity>> HYBRID_SOLAR_GENERATOR =
        BLOCK_ENTITIES.register("hybrid_solar_generator", () ->
            new BlockEntityType<>(HybridSolarGeneratorBlockEntity::new, false, ModBlocks.HYBRID_SOLAR_GENERATOR.get())
        );
    public static final Supplier<BlockEntityType<PerfectHybridSolarGeneratorBlockEntity>> PERFECT_HYBRID_SOLAR_GENERATOR =
        BLOCK_ENTITIES.register("perfect_hybrid_solar_generator", () ->
            new BlockEntityType<>(PerfectHybridSolarGeneratorBlockEntity::new, false, ModBlocks.PERFECT_HYBRID_SOLAR_GENERATOR.get())
        );
    public static final Supplier<BlockEntityType<QuantumSolarGeneratorBlockEntity>> QUANTUM_SOLAR_GENERATOR =
        BLOCK_ENTITIES.register("quantum_solar_generator", () ->
            new BlockEntityType<>(QuantumSolarGeneratorBlockEntity::new, false, ModBlocks.QUANTUM_SOLAR_GENERATOR.get())
        );
    public static final Supplier<BlockEntityType<SingularySolarGeneratorBlockEntity>> SINGULARY_SOLAR_GENERATOR =
        BLOCK_ENTITIES.register("singulary_solar_generator", () ->
            new BlockEntityType<>(SingularySolarGeneratorBlockEntity::new, false, ModBlocks.SINGULARY_SOLAR_GENERATOR.get())
        );

    // 铜导线
    public static final Supplier<BlockEntityType<CableBlockEntity>> COPPER_CABLE =
        BLOCK_ENTITIES.register("copper_cable", () ->
            new BlockEntityType<>(CableBlockEntity::new, false, ModBlocks.COPPER_CABLE.get())
        );

    // 锡导线
    public static final Supplier<BlockEntityType<CableBlockEntity>> TIN_CABLE =
        BLOCK_ENTITIES.register("tin_cable", () ->
            new BlockEntityType<>(CableBlockEntity::new, false, ModBlocks.TIN_CABLE.get())
        );

    // 金导线
    public static final Supplier<BlockEntityType<CableBlockEntity>> GOLD_CABLE =
        BLOCK_ENTITIES.register("gold_cable", () ->
            new BlockEntityType<>(CableBlockEntity::new, false, ModBlocks.GOLD_CABLE.get())
        );

    // 铁导线
    public static final Supplier<BlockEntityType<CableBlockEntity>> IRON_CABLE =
        BLOCK_ENTITIES.register("iron_cable", () ->
            new BlockEntityType<>(CableBlockEntity::new, false, ModBlocks.IRON_CABLE.get())
        );

    // 玻璃导线
    public static final Supplier<BlockEntityType<CableBlockEntity>> GLASS_CABLE =
        BLOCK_ENTITIES.register("glass_cable", () ->
            new BlockEntityType<>(CableBlockEntity::new, false, ModBlocks.GLASS_CABLE.get())
        );

    // 奇异导线
    public static final Supplier<BlockEntityType<CableBlockEntity>> SINGULAR_CABLE =
        BLOCK_ENTITIES.register("singular_cable", () ->
            new BlockEntityType<>(CableBlockEntity::new, false, ModBlocks.SINGULAR_CABLE.get())
        );

    // 绝缘导线
    public static final Supplier<BlockEntityType<CableBlockEntity>> INSULATED_COPPER_CABLE =
        BLOCK_ENTITIES.register("insulated_copper_cable", () ->
            new BlockEntityType<>(CableBlockEntity::new, false, ModBlocks.INSULATED_COPPER_CABLE.get())
        );

    public static final Supplier<BlockEntityType<CableBlockEntity>> INSULATED_TIN_CABLE =
        BLOCK_ENTITIES.register("insulated_tin_cable", () ->
            new BlockEntityType<>(CableBlockEntity::new, false, ModBlocks.INSULATED_TIN_CABLE.get())
        );

    public static final Supplier<BlockEntityType<CableBlockEntity>> INSULATED_GOLD_CABLE =
        BLOCK_ENTITIES.register("insulated_gold_cable", () ->
            new BlockEntityType<>(CableBlockEntity::new, false, ModBlocks.INSULATED_GOLD_CABLE.get())
        );

    public static final Supplier<BlockEntityType<CableBlockEntity>> INSULATED_HV_CABLE =
        BLOCK_ENTITIES.register("insulated_hv_cable", () ->
            new BlockEntityType<>(CableBlockEntity::new, false, ModBlocks.INSULATED_HV_CABLE.get())
        );

    public static final Supplier<BlockEntityType<CableBlockEntity>> INSULATED_EV_CABLE =
        BLOCK_ENTITIES.register("insulated_ev_cable", () ->
            new BlockEntityType<>(CableBlockEntity::new, false, ModBlocks.INSULATED_EV_CABLE.get())
        );
    public static final Supplier<BlockEntityType<CableBlockEntity>> INSULATED_IV_CABLE =
        BLOCK_ENTITIES.register("insulated_iv_cable", () ->
            new BlockEntityType<>(CableBlockEntity::new, false, ModBlocks.INSULATED_IV_CABLE.get())
        );
    public static final Supplier<BlockEntityType<CableBlockEntity>> STATION_BUSBAR = BLOCK_ENTITIES.register("station_busbar",
        () -> new BlockEntityType<>(CableBlockEntity::new, false, ModBlocks.STATION_BUSBAR.get()));

    // 裂变反应堆控制器 (Fission Controller)
    public static final Supplier<BlockEntityType<FissionControllerBlockEntity>> FISSION_CONTROLLER =
        BLOCK_ENTITIES.register("fission_controller", () ->
            new BlockEntityType<>(FissionControllerBlockEntity::new, false, ModBlocks.FISSION_CONTROLLER.get())
        );

    public static void register(IEventBus modEventBus) {
        BLOCK_ENTITIES.register(modEventBus);
    }
}
    // Sorting stations are standalone so their two outputs can be exposed on separate sides.
