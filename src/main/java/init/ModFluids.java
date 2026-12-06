package init;

import ero.Ero;
import net.minecraft.core.registries.Registries;
import net.minecraft.world.level.material.FlowingFluid;
import net.minecraft.world.level.material.Fluid;
import net.neoforged.bus.api.IEventBus;
import net.neoforged.neoforge.fluids.BaseFlowingFluid;
import net.neoforged.neoforge.fluids.FluidType;
import net.neoforged.neoforge.registries.DeferredHolder;
import net.neoforged.neoforge.registries.DeferredRegister;
import net.neoforged.neoforge.registries.NeoForgeRegistries;

import java.util.ArrayList;
import java.util.List;

/**
 * 流体注册类。
 * <p>
 * 冷却液之外，化工流体集中登记在 {@link CHEMICALS} 表里：一项给出 id、颜色和物性，注册时同时得到
 * 静止/流动两种流体和各自的 {@link FluidType}。化工流体没有放置方块，也没有桶，只存在于机器与管道
 * 里，和 IC2/GT 的化工流体一致。颜色只用于界面里的储罐和客户端渲染的着色，不进入物性。
 * </p>
 */
public class ModFluids {

    public static final DeferredRegister<Fluid> FLUIDS = DeferredRegister.create(Registries.FLUID, Ero.MOD_ID);
    public static final DeferredRegister<FluidType> FLUID_TYPES = DeferredRegister.create(NeoForgeRegistries.FLUID_TYPES, Ero.MOD_ID);

    // 冷却液（比水更稠、不可无限复制）
    public static final DeferredHolder<FluidType, FluidType> COOLANT_TYPE = FLUID_TYPES.register("coolant",
        () -> new FluidType(FluidType.Properties.create()
            .density(1200)
            .viscosity(1500)
            .canConvertToSource(false)));

    public static final DeferredHolder<Fluid, FlowingFluid> COOLANT = FLUIDS.register("coolant",
        () -> new BaseFlowingFluid.Source(coolantProperties()));

    public static final DeferredHolder<Fluid, FlowingFluid> FLOWING_COOLANT = FLUIDS.register("flowing_coolant",
        () -> new BaseFlowingFluid.Flowing(coolantProperties()));

    private static BaseFlowingFluid.Properties coolantProperties() {
        return new BaseFlowingFluid.Properties(COOLANT_TYPE::value, COOLANT::value, FLOWING_COOLANT::value)
            .bucket(() -> item.ModItems.COOLANT_BUCKET.get())
            .block(() -> block.ModBlocks.COOLANT_BLOCK.get())
            .tickRate(15);
    }

    // ------------------------------------------------------------------ 化工流体

    /**
     * 一种化工流体。
     *
     * @param id      注册名，静止流体叫这个名字，流动流体叫 {@code flowing_<id>}
     * @param color   ARGB 颜色，用于界面储罐与客户端着色
     * @param gas     气体（密度为负，管道里的行为与液体一致）
     * @param density 密度，液体默认 1000，气体默认 -10
     * @param boiling 温度，默认 300 K；气体在界面里显示为常温
     */
    public record Chemical(String id, int color, boolean gas, int density, int boiling) {}

    private static Chemical liquid(String id, int color) {
        return new Chemical(id, color, false, 1000, 300);
    }

    private static Chemical gas(String id, int color) {
        return new Chemical(id, color, true, -10, 300);
    }

    /** M1 的全部化工流体，顺序固定，生成的注册名也按这个顺序。 */
    public static final List<Chemical> CHEMICALS = List.of(
        liquid("starch_slurry", 0xFFD8D2C0),
        liquid("liquefied_mash", 0xFFC9A86A),
        liquid("sugar_solution", 0xFFE8D08A),
        liquid("fermented_wash", 0xFF9A7B4F),
        liquid("lactic_broth", 0xFFE4E0B8),
        liquid("ethanol", 0xFFE9F0F2),
        liquid("stillage", 0xFF5E4426),
        gas("ethylene", 0xFFDCE6B8),
        gas("carbon_dioxide", 0xFFB9BCC2),
        liquid("process_water", 0xFF7FB3D5),
        gas("coke_oven_gas", 0xFFBD9D78),
        gas("clean_coke_oven_gas", 0xFFD6BAA0),
        liquid("coal_tar", 0xFF544039),
        liquid("solvent_naphtha", 0xFFC8B978),
        gas("furnace_gas", 0xFFA99588),
        gas("crude_acetylene", 0xFFB2AC99),
        gas("acetylene", 0xFFCCC9AE),
        liquid("carbide_slurry", 0xFFB3AA9A),
        liquid("raw_brine", 0xFFC9C6A8),
        liquid("brine", 0xFFE4DFBF),
        gas("chlorine", 0xFFB3C255),
        gas("hydrogen", 0xFFDCE6EF),
        liquid("caustic_solution", 0xFFBDCDE2),
        liquid("spent_lye", 0xFF929382),
        gas("hydrogen_chloride", 0xFFCED6AB),
        gas("crude_vcm", 0xFFB8B8A6),
        gas("vcm_gas", 0xFFCFD2B5),
        liquid("liquefied_vcm", 0xFFD4D6AC),
        liquid("topped_vcm", 0xFFDDDFBF),
        liquid("vinyl_chloride", 0xFFE5E6CE),
        liquid("deionized_water", 0xFF99CDDB),
        liquid("pvc_slurry", 0xFFBDC8C4),
        liquid("stripped_pvc_slurry", 0xFFCDD3CE),
        liquid("pe_slurry", 0xFFCFD6C8),
        liquid("pe_mother_liquor", 0xFFB9BE9A),
        liquid("lactic_acid", 0xFFE3E6BF),
        liquid("pla_oligomer", 0xFFE3CF98),
        liquid("crude_lactide", 0xFFC6AA74),
        liquid("lactide_mother_liquor", 0xFFAAAB81),
        liquid("pla_melt_injection", 0xFFD8BD9E),
        liquid("pla_melt_film", 0xFFADD7C9),
        liquid("shale_oil", 0xFF3B2B1C),
        liquid("light_well_fluid", 0xFF5C4A2A),
        liquid("heavy_well_fluid", 0xFF241D14),
        liquid("gassy_well_fluid", 0xFF6B624C),
        liquid("produced_water", 0xFF7D8A6E),
        liquid("light_crude_oil", 0xFF4A3A22),
        liquid("heavy_crude_oil", 0xFF17130E),
        gas("associated_gas", 0xFFC9C2A8),
        gas("methane", 0xFFD4DCE4),
        gas("ethane", 0xFFE0D8C4),
        gas("propane", 0xFFE8D2A6),
        liquid("desalted_light_crude", 0xFF5A4630),
        liquid("desalted_heavy_crude", 0xFF221B14),
        liquid("hot_light_crude", 0xFF7A4A24),
        liquid("hot_heavy_crude", 0xFF3A2416),
        liquid("salty_wastewater", 0xFF8A9A88),
        gas("refinery_gas", 0xFFD8CFB4),
        liquid("naphtha", 0xFFE6D28A),
        liquid("diesel", 0xFFC99A3A),
        liquid("kerosene", 0xFFD9C27A),
        liquid("heavy_gas_oil", 0xFF8A5A24),
        liquid("atmospheric_residue", 0xFF0F0C0A),
        liquid("vacuum_gas_oil", 0xFFB07A2E),
        liquid("vacuum_residue", 0xFF0A0806),
        liquid("asphalt", 0xFF1C1A18),
        gas("coker_gas", 0xFFBFB49A),
        gas("naphtha_cracked_gas", 0xFFCFC8A0),
        gas("ethane_cracked_gas", 0xFFC8B088),
        gas("propane_cracked_gas", 0xFFD0C492),
        gas("naphtha_demethanizer_bottoms", 0xFFD8E0A8),
        gas("ethane_demethanizer_bottoms", 0xFFCCD89C),
        gas("propane_demethanizer_bottoms", 0xFFD6DE9E),
        gas("naphtha_deethanizer_bottoms", 0xFFE2CB96),
        gas("ethane_deethanizer_bottoms", 0xFFD8C186),
        gas("propane_deethanizer_bottoms", 0xFFDECB8E),
        gas("naphtha_depropanizer_bottoms", 0xFFE6B87E),
        gas("ethane_depropanizer_bottoms", 0xFFDCAE70),
        gas("propane_depropanizer_bottoms", 0xFFE2B476),
        gas("naphtha_debutanizer_bottoms", 0xFFDCA868),
        gas("ethane_debutanizer_bottoms", 0xFFD29E5C),
        gas("propane_debutanizer_bottoms", 0xFFD8A464),
        gas("propylene", 0xFFCFE0A0),
        gas("mixed_c4", 0xFFD9C48A),
        liquid("pyrolysis_gasoline", 0xFFB8862E),
        liquid("pyrolysis_fuel_oil", 0xFF2A1C10),
        gas("butadiene", 0xFFCBC0CC),
        gas("raffinate_c4", 0xFFC7BBA0),
        liquid("benzene", 0xFFE9E4C0),
        liquid("toluene", 0xFFE3DCAE),
        liquid("xylene", 0xFFDCE0AE),
        liquid("styrene", 0xFFE0C98A),
        gas("naphtha_quenched_cracked_gas", 0xFFC2CFBB),
        gas("ethane_quenched_cracked_gas", 0xFFC1BDA9),
        gas("propane_quenched_cracked_gas", 0xFFC7C6AB),
        gas("naphtha_compressed_cracked_gas", 0xFFABB9A0),
        gas("ethane_compressed_cracked_gas", 0xFFB9AA8B),
        gas("propane_compressed_cracked_gas", 0xFFBDBC91),
        gas("naphtha_washed_cracked_gas", 0xFFBEDBB2),
        gas("ethane_washed_cracked_gas", 0xFFC3CCAB),
        gas("propane_washed_cracked_gas", 0xFFC5D0A5),
        gas("naphtha_chilled_cracked_gas", 0xFFC8DEDB),
        gas("ethane_chilled_cracked_gas", 0xFFCCD5D1),
        gas("propane_chilled_cracked_gas", 0xFFC6D5C7),
        gas("high_pressure_steam", 0xFFE1EBF1),
        gas("compressed_ethylene", 0xFFBFD5CF),
        gas("high_pressure_ethylene", 0xFFD2DEC9),
        gas("ethylene_recycle", 0xFFC5DFD2),
        gas("waxy_ethylene", 0xFFD1C4A0),
        liquid("hexane", 0xFFE4DAB6),
        gas("butene", 0xFFD6D4BA),
        liquid("hexene", 0xFFCFD5AD),
        liquid("hexane_mother_liquor", 0xFFB8A58F),
        gas("nitrogen", 0xFFCDDCE5),
        gas("warm_polymer_cycle_gas", 0xFFCBAD91),
        gas("cool_polymer_cycle_gas", 0xFFA0CFD3),
        gas("polymer_cycle_gas", 0xFFB1CDC9),
        liquid("hdpe_injection_slurry", 0xFF9CC79C),
        liquid("hdpe_injection_flashed_slurry", 0xFF9CC79C),
        liquid("hdpe_pipe_slurry", 0xFF8EAFD4),
        liquid("hdpe_pipe_flashed_slurry", 0xFF8EAFD4),
        liquid("hdpe_blow_molding_slurry", 0xFFCCAE78),
        liquid("hdpe_blow_molding_flashed_slurry", 0xFFCCAE78),
        liquid("hdpe_film_slurry", 0xFFAA9BCF),
        liquid("hdpe_film_flashed_slurry", 0xFFAA9BCF),
        liquid("ldpe_film_effluent", 0xFFB6D7D0),
        liquid("ldpe_film_melt", 0xFFB6D7D0),
        liquid("ldpe_cable_effluent", 0xFFD4A37C),
        liquid("ldpe_cable_melt", 0xFFD4A37C),
        gas("recovered_propylene", 0xFFC6D59F),
        liquid("pp_homopolymer_slurry", 0xFFD4C495),
        liquid("pp_random_slurry", 0xFFBFB9D3),
        liquid("pp_combined_slurry", 0xFFCFBA89),
        liquid("pp_combined_bed_feed", 0xFFBC9C65),
        liquid("styrene_prepolymer", 0xFFC4B2D0),
        liquid("gpps_melt", 0xFFD2C6D4),
        liquid("pentane", 0xFFE2D8A6),
        liquid("eps_suspension", 0xFFCBD5D8),
        liquid("sbr_prepolymer", 0xFFC7B8B3),
        liquid("sbr_latex", 0xFFD4C3B3),
        liquid("degassed_sbr_latex", 0xFFDECEC1),
        liquid("crude_edc", 0xFFBBC5A0),
        liquid("purified_edc", 0xFFDCE3C0),
        gas("hot_vcm", 0xFFD8A57A),
        gas("crude_ethylene_vcm", 0xFFC7D2AF),
        gas("oxygen", 0xFFA9D1EF),
        gas("syngas", 0xFFD7CCB7),
        gas("methanol_purge_gas", 0xFFC8B7A5),
        liquid("methanol", 0xFFE0E9EA),
        gas("ammonia", 0xFFBFDCE6),
        liquid("nitric_acid", 0xFFF1DBA0),
        liquid("sulfuric_acid", 0xFFE2CC87),
        liquid("gasoline", 0xFFE7BD65),
        gas("lpg", 0xFFD0C2A7),
        liquid("acetic_acid", 0xFFD5E8E4),
        liquid("para_xylene", 0xFFD9D9B8),
        liquid("xylene_raffinate", 0xFFD0C4A9),
        gas("acetic_acid_vapor", 0xFFDDECEF),
        liquid("waste_water", 0xFFA19E83),
        gas("ethylene_oxide", 0xFFBCDADD),
        liquid("ethylene_glycol", 0xFFA8D2DB),
        liquid("diethylene_glycol", 0xFFB4B5CD),
        liquid("ethylene_carbonate", 0xFFCDCBE0),
        liquid("dimethyl_carbonate", 0xFFD6D9E8),
        liquid("diphenyl_carbonate", 0xFFD7CADD),
        liquid("cumene", 0xFFDDCFAB),
        liquid("phenol", 0xFFDBC4AA),
        liquid("acetone", 0xFFDEEBDE),
        liquid("acrylonitrile", 0xFFCAE0D7),
        liquid("acetonitrile", 0xFFCDCCE0),
        liquid("cyclohexane", 0xFFDED0AD),
        liquid("ka_oil", 0xFFE0C589),
        liquid("adiponitrile", 0xFFCDD2C3),
        liquid("hexamethylenediamine", 0xFFC6D8AD),
        liquid("methacrylic_acid", 0xFFDBCAAC),
        liquid("methyl_methacrylate", 0xFFCADDE8),
        gas("methyl_chloride", 0xFFC8DBB4),
        liquid("crude_silane", 0xFFC7C4AC),
        liquid("dimethyldichlorosilane", 0xFFC6D9D4),
        liquid("siloxane", 0xFFCFE2E2),
        liquid("epichlorohydrin", 0xFFD5D6BB),
        liquid("pet_slurry", 0xFFCCD0D7),
        liquid("pet_first_ester", 0xFFC5CDE0),
        liquid("pet_second_ester", 0xFFBFC6DC),
        liquid("pet_oligomer", 0xFFD5D8EC),
        gas("ethylene_glycol_vapor", 0xFFC1DDEA),
        liquid("pet_melt", 0xFFB7C6E1),
        gas("aldehyde_nitrogen", 0xFFCED5BE),
        gas("aldehyde_offgas", 0xFFBFBBA9),
        liquid("polybutadiene_latex", 0xFFD8CBB8),
        liquid("graft_latex", 0xFFD7D8C5),
        liquid("san_prepolymer", 0xFFC6C6AF),
        liquid("nylon_melt", 0xFFD3CEB1),
        liquid("pc_oligomer", 0xFFCFCEE1),
        liquid("pc_melt", 0xFFC8C9ED),
        liquid("pmma_prepolymer", 0xFFC7DEEB),
        liquid("silicone_oil", 0xFFE1ECE6),
        liquid("liquid_epoxy", 0xFFD7BB96),
        liquid("industrial_paint", 0xFF9CA7C9),
        liquid("paint_overspray", 0xFFA292AA),
        liquid("nickel_plating_bath", 0xFFB5D0A9),
        liquid("copper_nickel_bath", 0xFF87AAC0),
        liquid("chrome_finish_bath", 0xFFC6B4DB),
        liquid("spent_plating_bath", 0xFF7F9492),
        liquid("plastic_pyrolysis_oil", 0xFF5F4938),
        gas("plastic_offgas", 0xFFB4B5A4));

    private static final List<DeferredHolder<FluidType, FluidType>> TYPES = new ArrayList<>();
    private static final List<DeferredHolder<Fluid, ? extends FlowingFluid>> STILL = new ArrayList<>();
    private static final List<DeferredHolder<Fluid, ? extends FlowingFluid>> FLOWING = new ArrayList<>();

    static {
        for (int offset = 0; offset < CHEMICALS.size(); offset++) {
            int index = offset;
            Chemical chemical = CHEMICALS.get(index);
            String id = chemical.id();
            TYPES.add(FLUID_TYPES.register(id, () -> new FluidType(
                FluidType.Properties.create()
                    .density(chemical.gas() ? -10 : 1000)
                    .viscosity(chemical.gas() ? 200 : 1000)
                    .temperature(300)
                    .canConvertToSource(false))));
            STILL.add(FLUIDS.register(id,
                () -> new BaseFlowingFluid.Source(properties(index))));
            FLOWING.add(FLUIDS.register("flowing_" + id,
                () -> new BaseFlowingFluid.Flowing(properties(index))));
        }
    }

    /** 没有方块也没有桶的流体：只用于机器与管道。 */
    private static BaseFlowingFluid.Properties properties(int index) {
        return new BaseFlowingFluid.Properties(TYPES.get(index)::value, STILL.get(index)::value, FLOWING.get(index)::value)
            .tickRate(20);
    }

    private static int indexOf(String id) {
        for (int i = 0; i < CHEMICALS.size(); i++) {
            if (CHEMICALS.get(i).id().equals(id)) return i;
        }
        throw new IllegalArgumentException("unknown chemical " + id);
    }

    /** 化工流体的静止流体。 */
    public static Fluid chemical(String id) {
        return STILL.get(indexOf(id)).get();
    }

    /** 化工流体的流动流体。 */
    public static Fluid flowingChemical(String id) {
        return FLOWING.get(indexOf(id)).get();
    }

    /** 化工流体的颜色；不是化工流体时返回 0。 */
    public static int chemicalColor(Fluid fluid) {
        for (int i = 0; i < CHEMICALS.size(); i++) {
            if (fluid.isSame(STILL.get(i).get()) || fluid.isSame(FLOWING.get(i).get())) return CHEMICALS.get(i).color();
        }
        return 0;
    }

    public static void register(IEventBus modEventBus) {
        FLUIDS.register(modEventBus);
        FLUID_TYPES.register(modEventBus);
    }
}
