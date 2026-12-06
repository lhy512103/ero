package regression;

import block.ModBlocks;
import energy.EUEnergyStorageImpl;
import machine.process.ProcessCards;
import machine.process.ProcessMachineBlockEntity;
import machine.process.ProcessMachines;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.core.registries.Registries;
import net.minecraft.gametest.framework.GameTestHelper;
import net.minecraft.resources.Identifier;
import net.minecraft.resources.ResourceKey;
import net.neoforged.neoforge.transfer.item.ItemResource;
import recipe.ProcessRecipe;

import java.util.*;

/** Runs real processing machines against a shared metered item/fluid buffer. */
final class Stage4LineTests {
    private record Charge(ProcessMachineBlockEntity machine, ProcessRecipe recipe, logistics.SiloInventory itemFeed,
                          logistics.SiloInventory itemDischarge, fluid.MachineTank fluidFeed, fluid.MachineTank fluidDischarge) {}
    private final GameTestHelper test;
    private final Map<String,Charge> machines = new LinkedHashMap<>();
    private final Map<String,Integer> stock = new HashMap<>();

    Stage4LineTests(GameTestHelper test) { this.test = test; }

    private void supply(String id, int amount) { stock.merge(id,amount,Integer::sum); }
    private int amount(String id) { return stock.getOrDefault(id,0); }
    private void use(String id, int quantity) {
        test.assertTrue(amount(id) >= quantity, id + " short: " + stock);
        supply(id,-quantity);
    }

    private Charge install(String path) {
        var key = ResourceKey.create(Registries.RECIPE, Identifier.parse("iuce:"+path));
        var recipe = (ProcessRecipe)test.getLevel().recipeAccess().byKey(key).orElseThrow().value();
        int index = machines.size();
        var pos = new BlockPos(2+index%2*8, 18+index/2*7, 4);
        test.setBlock(pos, ProcessMachines.get(recipe.machine()).block().get());
        test.setBlock(pos.south(), ModBlocks.CREATIVE_UTILITY_SOURCE.get());
        var machine = test.getBlockEntity(pos,ProcessMachineBlockEntity.class);
        var handler = machine.getItemHandler();
        recipe.catalyst().ifPresent(c -> handler.set(machine.def().catalystIndex(),
            ItemResource.of(c.ingredient().items().findFirst().orElseThrow().value()),1));
        recipe.card().ifPresent(c -> handler.set(machine.def().cardIndex(),ItemResource.of(ProcessCards.write(c)),1));
        // One short pipe manifold per station, with real supply and receiving interfaces.
        var pipe = pos.north(2);
        test.setBlock(pipe, ModBlocks.PNEUMATIC_PIPE.get());
        for (var side : List.of(Direction.SOUTH, Direction.EAST, Direction.WEST, Direction.UP, Direction.DOWN)) {
            var port = pipe.relative(side);
            test.setBlock(port, ModBlocks.LOGISTICS_PORT_IV.get().defaultBlockState().setValue(block.LogisticsPortBlock.FACING,side));
            var terminal = test.getBlockEntity(port,blockentity.LogisticsPortBlockEntity.class);
            if (side==Direction.SOUTH) continue;
            boolean feed = side==Direction.WEST || side==Direction.UP;
            test.setBlock(port.relative(side), side.getAxis().isVertical() ? ModBlocks.BULK_SILO.get() : ModBlocks.FLUID_TANK.get());
            terminal.configure(feed ? blockentity.LogisticsPortBlockEntity.SUPPLY : blockentity.LogisticsPortBlockEntity.RECEIVE,null);
        }
        return new Charge(machine,recipe,
            test.getBlockEntity(pipe.above(2),blockentity.SiloBlockEntity.class).getInventory(),
            test.getBlockEntity(pipe.below(2),blockentity.SiloBlockEntity.class).getInventory(),
            test.getBlockEntity(pipe.west(2),blockentity.FluidTankBlockEntity.class).getTank(),
            test.getBlockEntity(pipe.east(2),blockentity.FluidTankBlockEntity.class).getTank());
    }

    private void process(String path, int batches) {
        Charge charge = machines.computeIfAbsent(path,this::install);
        var machine = charge.machine;
        var recipe = charge.recipe;
        for (int n=0; n<batches; n++) {
            for (var input : recipe.items()) {
                var item=input.ingredient().items().findFirst().orElseThrow().value();
                use(BuiltInRegistries.ITEM.getKey(item).getPath(),input.count());
                charge.itemFeed.set(ItemResource.of(item),input.count());
                logistics.LogisticsManager.runCycle(test.getLevel());
                test.assertTrue(charge.itemFeed.getAmount()==0,"Material did not enter " + path);
            }
            for(var input : recipe.fluids()) {
                var fluid=input.ingredient().fluids().getFirst().value();
                use(BuiltInRegistries.FLUID.getKey(fluid).getPath(),input.amount());
                test.assertTrue(charge.fluidFeed.fill(fluid,input.amount())==input.amount(),"Supply tank blocked at "+path);
                logistics.LogisticsManager.runCycle(test.getLevel());
                test.assertTrue(charge.fluidFeed.isEmpty(),"Fluid did not enter " + path);
            }
            var energy=(EUEnergyStorageImpl)machine.getEnergyStorage();
            for(int tick=0;tick<recipe.time()+6;tick++) {
                energy.setEnergy(energy.getMaxEnergyStored());
                machine.tick();
            }
            var expected = new HashMap<String,Integer>();
            for (var result : recipe.results()) expected.merge(BuiltInRegistries.ITEM.getKey(result.create().getItem()).getPath(),result.create().getCount(),Integer::sum);
            for (var result : recipe.fluidResults()) expected.merge(BuiltInRegistries.FLUID.getKey(result.fluid()).getPath(),result.amount(),Integer::sum);
            var received = new HashMap<String,Integer>();
            for (int round=0; round<expected.size(); round++) {
                logistics.LogisticsManager.runCycle(test.getLevel());
                if (charge.itemDischarge.getAmount()>0) {
                    String id=BuiltInRegistries.ITEM.getKey(charge.itemDischarge.getResource().getItem()).getPath();
                    received.merge(id,(int)charge.itemDischarge.getAmount(),Integer::sum);
                    charge.itemDischarge.set(ItemResource.EMPTY,0);
                }
                if (!charge.fluidDischarge.isEmpty()) {
                    String id=BuiltInRegistries.FLUID.getKey(charge.fluidDischarge.getResource().getFluid()).getPath();
                    received.merge(id,charge.fluidDischarge.drain(charge.fluidDischarge.getAmount()),Integer::sum);
                }
            }
            test.assertTrue(received.equals(expected),path+" pipe discharge "+received+" expected "+expected+" "+machine.reason());
            received.forEach(this::supply);
        }
    }

    static void circulation(GameTestHelper test) {
        var line=new Stage4LineTests(test);
        line.supply("phenol",600); line.supply("methanol",500); line.supply("acetic_acid",1000); line.supply("hydrogen_chloride",500);
        for(int batch=0;batch<48;batch++) {
            line.supply("ethylene_carbonate",550); line.supply("bisphenol_a",6); line.supply("para_xylene",400);
            line.supply("oxygen",250); line.supply("hydrogen",200); line.supply("industrial_silicon",4);
            line.supply("process_water",650); line.supply("methanol",450);
            line.process("dmc_column/dimethyl_carbonate",1); line.process("dpc_reactor/diphenyl_carbonate",1);
            line.process("pc_transesterifier/pc_oligomer",1); line.process("pc_finisher/pc_melt",1);
            line.process("pta_oxidizer/crude_pta",1); line.process("pta_hydrorefiner/pta_powder",1); line.process("scrubber/acetic_acid",1);
            line.process("methyl_chloride_reactor/methyl_chloride",1); line.process("direct_process_reactor/crude_silane",1);
            line.process("distillation_column/dimethyldichlorosilane",1); line.process("silane_hydrolyzer/siloxane",1);
            test.assertTrue(line.amount("phenol")==594 && line.amount("methanol")==490 && line.amount("acetic_acid")==970
                && line.amount("hydrogen_chloride")==480, "Unexpected return per batch "+line.stock);
            line.supply("phenol",6); line.supply("methanol",10); line.supply("acetic_acid",30); line.supply("hydrogen_chloride",20);
            // Advance every machine for the rest of its 1,000-tick production interval.
            for(var charge:line.machines.values()) for(int i=charge.recipe.time()+6;i<1000;i++) charge.machine.tick();
        }
        test.assertTrue(line.amount("pc_melt")==38400 && line.amount("pta_powder")==288 && line.amount("siloxane")==22560,
            "Two-day circulating lines lost product");
        test.succeed();
    }

    static void polyesterPipes(GameTestHelper test) {
        var line = new Stage4LineTests(test);
        line.supply("ethylene_glycol",1000);
        line.supply("nitrogen",1000);
        for(int batch=0; batch<48; batch++) {
            line.supply("pta_powder",8);
            for(String stage:List.of("pet_slurry_tank/pet_slurry","pet_esterifier/first","pet_esterifier/second",
                "pet_prepolymerizer/pet_oligomer","pet_finisher/pet_melt","crystallizer/pet_crystallized_chip",
                "ssp_reactor/pet_bottle_chip","nitrogen_purifier/nitrogen")) line.process(stage,1);
            line.process("eg_recovery_column/ethylene_glycol",2);
            test.assertTrue(line.amount("ethylene_glycol")==196 && line.amount("nitrogen")==990,
                "Piped solvent and nitrogen inventories drifted during batch "+batch);
            line.supply("ethylene_glycol",804);
            line.supply("nitrogen",10);
            for(var charge:line.machines.values()) {
                int runs=charge.recipe.machine().equals("eg_recovery_column")?2:1;
                for(int i=runs*(charge.recipe.time()+6);i<1000;i++) charge.machine.tick();
            }
        }
        test.assertTrue(line.amount("pet_bottle_chip")==288 && line.amount("diethylene_glycol")==192
            && line.amount("aldehyde_offgas")==480,"All 48 batches must return bottle chips and the declared purges");
        test.succeed();
    }

    private void crack(int batches) {
        for(String stage:List.of("cracking_furnace/naphtha_methane","quench_boiler/naphtha","cracked_gas_compressor/naphtha",
            "caustic_drying_tower/naphtha","cracker_cold_box/naphtha","demethanizer/naphtha","deethanizer/naphtha",
            "depropanizer/naphtha","debutanizer/naphtha","debutanizer/naphtha_heavy_cut")) process(stage,batches);
    }

    static void crudeBottles(GameTestHelper test) {
        var line=new Stage4LineTests(test);
        line.supply("light_crude_oil",166_000); line.supply("process_water",50_000); line.supply("methane",22_000);
        line.supply("caustic_solution",2500); line.supply("oxygen",2500); line.supply("acetic_acid",2000);
        line.supply("hydrogen",2500); line.supply("nitrogen",1000);
        for(String stage:List.of("desalter/light_crude_oil","fired_heater/light_methane","atmospheric_column_small/hot_light_crude")) line.process(stage,166);
        line.crack(49);
        line.process("aromatics_unit/pyrolysis_gasoline",75);
        line.process("px_separator/para_xylene",3);
        line.process("pta_oxidizer/crude_pta",2); line.process("pta_hydrorefiner/pta_powder",2);
        line.process("eo_reactor/ethylene_oxide",2); line.process("eo_hydrator/ethylene_glycol",2);
        for(String stage:List.of("pet_slurry_tank/pet_slurry","pet_esterifier/first","pet_esterifier/second",
            "pet_prepolymerizer/pet_oligomer","pet_finisher/pet_melt","crystallizer/pet_crystallized_chip",
            "ssp_reactor/pet_bottle_chip","injection_molder/pet_preform","stretch_blow_molder/pet_bottle","stretch_blow_molder/bottled_water"))
            line.process(stage,1);
        test.assertTrue(line.amount("bottled_water")==5,"Crude feed must deliver five filled bottles");
        test.succeed();
    }

    static void recycledPolyethylene(GameTestHelper test) {
        var line=new Stage4LineTests(test);
        line.supply("recycled_pe_2",80); line.supply("hydrogen",1500); line.supply("methane",600);
        line.supply("process_water",1500); line.supply("caustic_solution",300); line.supply("initiator",1);
        line.process("bag_opener/end_of_life_pe",10); line.process("pyrolysis_furnace/oil",8);
        line.process("pyrolysis_oil_hydrotreater/cracking_feed",8); line.crack(5);
        for(String stage:List.of("pe_primary_compressor/ethylene","pe_high_pressure_compressor/ethylene","pe_tubular_reactor/ldpe_film",
            "pe_high_pressure_separator/ldpe_film","pe_low_pressure_separator/ldpe_film","strand_pelletizer/ldpe_film")) line.process(stage,1);
        test.assertTrue(line.amount("ldpe_film_pellet")==8,"Recycled material must return to polyethylene");
        test.succeed();
    }

    static Stage4LineTests absFeeds(GameTestHelper test) {
        var line=new Stage4LineTests(test);
        line.supply("butadiene",1500); line.supply("process_water",1200); line.supply("acrylonitrile",2320);
        line.supply("styrene",2990); line.supply("calcium_carbonate",3);
        for(String stage:List.of("emulsion_reactor/polybutadiene_latex","graft_reactor/graft_latex","coagulation_tank/graft_crumb",
            "dewatering_extruder/drained_graft_crumb","dryer/abs_graft_powder")) line.process(stage,3);
        line.process("san_reactor/san_prepolymer",4); line.process("vacuum_devolatilizer/san_resin",4);
        return line;
    }

    static void physicalRecycling(GameTestHelper test) {
        var line = new Stage4LineTests(test);
        line.supply("waste_film",20); line.supply("process_water",900); line.supply("caustic_solution",100);
        line.process("bag_opener/waste_film",1);
        line.process("friction_washer/pe",2);
        line.process("hot_wash_tank/pe",2);
        var pos = new BlockPos(5,65,5);
        var state = ModBlocks.TWIN_SCREW_EXTRUDER.get().defaultBlockState()
            .setValue(block.PlantControllerBlock.LEGACY,false).setValue(block.PlantControllerBlock.LENGTH,13);
        test.setBlock(pos,state);
        var plant = test.getBlockEntity(pos,blockentity.PlantControllerBlockEntity.class);
        plant.assembleCreative();
        var level = test.getLevel();
        var facing = state.getValue(block.PlantControllerBlock.FACING);
        var cells = multiblock.PlantStructure.cells(plant.getBlockPos(),facing,state);
        var parts = new EnumMap<multiblock.PlantStructure.Part,BlockPos>(multiblock.PlantStructure.Part.class);
        int segment=0;
        for(var cell:cells) {
            parts.putIfAbsent(cell.part(),cell.pos());
            if(cell.part()==multiblock.PlantStructure.Part.SEGMENT && segment<2) {
                level.setBlockAndUpdate(cell.pos(),(segment++==0?ModBlocks.VACUUM_SEGMENT:ModBlocks.FILTER_SEGMENT).get().defaultBlockState());
            }
        }
        level.setBlockAndUpdate(plant.getBlockPos().relative(facing),ModBlocks.CREATIVE_UTILITY_SOURCE.get().defaultBlockState());
        plant.markStructureDirty();
        var in=(blockentity.HatchBlockEntity)level.getBlockEntity(parts.get(multiblock.PlantStructure.Part.INPUT));
        var out=(blockentity.HatchBlockEntity)level.getBlockEntity(parts.get(multiblock.PlantStructure.Part.OUTPUT));
        var power=(blockentity.EnergyHatchBlockEntity)level.getBlockEntity(parts.get(multiblock.PlantStructure.Part.HV));
        for (String id:List.of("clean_pe_flakes","recycled_pe_1")) {
            line.deliver(id,10,in);
            for(int tick=0;tick<400;tick++) {
                power.storage().setEnergy(power.storage().getMaxEnergyStored());
                plant.tick();
            }
            var store=out.getInventory();
            var product=store.getResource(0);
            int count=store.getAmountAsInt(0);
            String expected = id.equals("clean_pe_flakes") ? "recycled_pe_1" : "recycled_pe_2";
            test.assertTrue(BuiltInRegistries.ITEM.getKey(product.getItem()).getPath().equals(expected)
                && count==(id.equals("clean_pe_flakes")?10:8),expected+" output: "+count+" "+plant.describe().getString());
            line.supply(expected,count);
            store.set(0,ItemResource.EMPTY,0);
        }
        line.process("bag_opener/end_of_life_pe",1);
        test.assertTrue(line.amount("mixed_plastic")==8,"Second-generation pellets must enter chemical recycling");
        test.succeed();
    }

    void deliver(String id, int count, blockentity.HatchBlockEntity target) {
        use(id,count);
        var resource=ItemResource.of(BuiltInRegistries.ITEM.getValue(Identifier.parse("iuce:"+id)));
        test.assertTrue(target.getInventory().getAmountAsInt(0)==0,"Blend feed backed up");
        target.getInventory().set(0,resource,count);
    }
}
