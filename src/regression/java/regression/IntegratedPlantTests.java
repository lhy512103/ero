package regression;

import block.ModBlocks;
import block.PlantControllerBlock;
import blockentity.*;
import multiblock.*;
import machine.utility.Utility;
import machine.process.ProcessCards;
import net.minecraft.core.*;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.resources.Identifier;
import net.minecraft.gametest.framework.GameTestHelper;
import net.minecraft.world.item.*;
import net.minecraft.world.level.ChunkPos;
import net.minecraft.world.level.block.Block;
import net.neoforged.neoforge.transfer.item.ItemResource;
import java.util.*;
import java.util.function.Consumer;

final class IntegratedPlantTests {
    static void register(Map<String,Consumer<GameTestHelper>> tests) {
        if (Boolean.getBoolean("iuce.factoryBenchmark")) tests.put("factory_benchmark", test -> benchmark(test, false));
        if (Boolean.getBoolean("iuce.stage4Benchmark")) tests.put("stage4_factory_benchmark", test -> benchmark(test, true));
        for(String id:List.of("twin_screw_extruder","bio_ethylene_plant","carbide_furnace_plant","coke_oven_battery","waste_heat_power_plant"))
            tests.put("plant_"+id,h->run(h,id));
    }
    private static void benchmark(GameTestHelper helper, boolean stage4) {
        var level = helper.getLevel();
        var server = level.getServer();
        var layouts = new ArrayList<>(List.of("twin_screw_extruder", "bio_ethylene_plant", "carbide_furnace_plant", "coke_oven_battery",
            "waste_heat_power_plant", "pumpjack", "atmospheric_distillation_tower", "ethylene_cracker",
            "blown_film_tower", "extrusion_line", "injection_island", "silo_tower", "tank_farm",
            "polyolefin_complex", "chlor_alkali_vcm_complex", "coke_oven_battery"));
        if (stage4) layouts.addAll(List.of("polyester_complex", "ssp_tower", "biaxial_orientation_line", "spinning_tower",
            "coating_line", "recycling_center", "fission_power_plant", "aurora_tower", "container_dock"));
        var chunks = new HashSet<ChunkPos>();
        var plants = new ArrayList<PlantControllerBlockEntity>();
        var generators = new ArrayList<EnergyHatchBlockEntity>();
        for (int i = 0; i < layouts.size(); i++) {
            String id = layouts.get(i);
            var pos = stage4 ? new BlockPos(32 + 56 * (i % 5), 100, 32 + 144 * (i / 5))
                : new BlockPos(8 + 48 * (i % 4), 150 + 55 * (i / 4), 2);
            var state = block(id).defaultBlockState().setValue(PlantControllerBlock.LEGACY, false);
            var cells = PlantStructure.cells(helper.absolutePos(pos), Direction.NORTH, state);
            for (var cell : cells) {
                var chunk = ChunkPos.containing(cell.pos());
                if (chunks.add(chunk)) level.setChunkForced(chunk.x(), chunk.z(), true);
            }
            helper.setBlock(pos, state);
            var controller = helper.getBlockEntity(pos, PlantControllerBlockEntity.class);
            controller.assembleCreative();
            helper.assertTrue(controller.isFormed(), "Benchmark formation: " + id + " / " + controller.describe().getString());
            plants.add(controller);
            if (id.equals("recycling_center")) {
                level.setBlockAndUpdate(controller.getBlockPos().north(), ModBlocks.CREATIVE_UTILITY_SOURCE.get().defaultBlockState());
            }
            for (var cell : cells) {
                var entity = level.getBlockEntity(cell.pos());
                if (cell.part() == PlantStructure.Part.INPUT && entity instanceof HatchBlockEntity hatch) {
                    if (id.equals("coke_oven_battery") || id.equals("waste_heat_power_plant")) {
                        hatch.getInventory().set(0, ItemResource.of(Items.COAL), 64);
                    } else if (id.equals("recycling_center")) {
                        hatch.getInventory().set(0, ItemResource.of(item.ModItems.WASTE_PACKAGING.get()), 64);
                    } else if (id.equals("fission_power_plant")) {
                        hatch.getInventory().set(0, ItemResource.of(item.ModItems.FUEL_ROD.get()), 1);
                    }
                }
                if (entity instanceof EnergyHatchBlockEntity hatch) {
                    if (EnergyHatchBlockEntity.generates(level.getBlockState(cell.pos()))) generators.add(hatch);
                    else hatch.storage().setEnergy(hatch.storage().getMaxEnergyStored());
                }
                if (cell.part() == PlantStructure.Part.FLUID_IN && entity instanceof PlantTankEntity hatch
                    && (id.equals("recycling_center") || id.equals("fission_power_plant"))) {
                    hatch.getTanks().getFirst().fill(init.ModFluids.chemical("process_water"), 4000);
                }
            }
        }
        var machines = new ArrayList<machine.process.ProcessMachineBlockEntity>();
        int machineCount = stage4 ? 200 : 120;
        for (int n = 0; n < machineCount; n++) {
            var pos = new BlockPos(1 + n % 10, 105, 1 + n / 10);
            var chunk = ChunkPos.containing(helper.absolutePos(pos));
            if (chunks.add(chunk)) level.setChunkForced(chunk.x(), chunk.z(), true);
            boolean kiln = stage4 && n >= 100;
            helper.setBlock(pos, block(kiln ? "ceramic_kiln" : "coking_oven"));
            var machine = helper.getBlockEntity(pos, machine.process.ProcessMachineBlockEntity.class);
            var energy = (energy.EUEnergyStorageImpl) machine.getEnergyStorage();
            energy.setEnergy(energy.getMaxEnergyStored());
            machine.getItemHandler().set(0, ItemResource.of(kiln ? Items.CLAY_BALL : Items.COAL), kiln ? 32 : 4);
            if (kiln) machine.getItemHandler().set(1, ItemResource.of(Items.QUARTZ), 16);
            machines.add(machine);
        }
        helper.runAfterDelay(35, () -> server.getCommands().performPrefixedCommand(server.createCommandSourceStack(),
            "spark profiler start --interval 1"));
        if (stage4) helper.runAfterDelay(140, () -> {
            for (var machine : machines.subList(100, machineCount)) {
                var energy = (energy.EUEnergyStorageImpl) machine.getEnergyStorage();
                energy.setEnergy(energy.getMaxEnergyStored());
            }
        });
        helper.runAfterDelay(195, () -> {
            long running = machines.stream().filter(machine -> machine.isProcessing()).count();
            long activePlants = plants.stream().filter(plant -> plant.getProgress() > 0 || plant.ready()).count();
            helper.assertTrue(running == machineCount && plants.stream().allMatch(PlantControllerBlockEntity::isFormed)
                && activePlants >= 2 && generators.stream().anyMatch(hatch -> hatch.storage().getEnergyStored() > 0),
                "Benchmark load: " + running + " processing machines and " + activePlants + " active plants");
            long[] samples = server.getTickTimesNanos().clone();
            Arrays.sort(samples);
            System.out.printf(Locale.ROOT, "[IUCE factory] %d running + %d formed (%d active), mean %.3f ms/tick, p95 %.3f ms/tick%n",
                running, plants.size(), activePlants, Arrays.stream(samples).average().orElse(0) / 1e6,
                samples[(samples.length * 95 - 1) / 100] / 1e6);
            server.getCommands().performPrefixedCommand(server.createCommandSourceStack(), "spark profiler stop --save-to-file");
            for (var chunk : chunks) level.setChunkForced(chunk.x(), chunk.z(), false);
            long stopped = System.nanoTime();
            helper.succeedWhen(() -> helper.assertTrue(System.nanoTime() - stopped > 3_000_000_000L,
                "Waiting for local Spark report"));
        });
    }
    private static Block block(String id){return BuiltInRegistries.BLOCK.getValue(Identifier.parse("iuce:"+id));}
    private static Item item(String id){return BuiltInRegistries.ITEM.getValue(Identifier.parse(id));}
    private static void run(GameTestHelper h,String id){
        BlockPos at=new BlockPos(4,24,1);
        var state=block(id).defaultBlockState().setValue(PlantControllerBlock.LEGACY,false).setValue(PlantControllerBlock.FACING,Direction.NORTH);
        h.setBlock(at,state);
        var machine=h.getBlockEntity(at,PlantControllerBlockEntity.class);
        machine.assembleCreative();
        h.assertTrue(machine.isFormed(),id+" must form: "+machine.describe().getString());
        var cells=PlantStructure.cells(machine.getBlockPos(),Direction.NORTH,state);
        var hatches=new EnumMap<PlantStructure.Part,BlockPos>(PlantStructure.Part.class);
        for(var cell:cells)hatches.putIfAbsent(cell.part(),cell.pos());
        var level=h.getLevel();
        var input=((HatchBlockEntity)level.getBlockEntity(hatches.get(PlantStructure.Part.INPUT))).getInventory();
        if(id.equals("waste_heat_power_plant")){
            input.set(0,ItemResource.of(new ItemStack(Items.COAL)),1);
            machine.tick();
            var generator=(EnergyHatchBlockEntity)level.getBlockEntity(hatches.get(PlantStructure.Part.GENERATION));
            h.assertTrue(generator.storage().getEnergyStored()==512 && machine.ready() && machine.shares(Utility.STEAM)==64,"power plant must generate and supply steam");
            h.succeed();return;
        }
        var output=((HatchBlockEntity)level.getBlockEntity(hatches.get(PlantStructure.Part.OUTPUT))).getInventory();
        var tools=((HatchBlockEntity)level.getBlockEntity(hatches.get(PlantStructure.Part.MAINTENANCE))).getInventory();
        var tankIn=((PlantTankEntity)level.getBlockEntity(hatches.get(PlantStructure.Part.FLUID_IN))).getTanks();
        var tankOut=new ArrayList<fluid.MachineTank>();
        for(var part:List.of(PlantStructure.Part.FLUID_OUT,PlantStructure.Part.GAS_OUT))
            if(hatches.containsKey(part))tankOut.addAll(((PlantTankEntity)level.getBlockEntity(hatches.get(part))).getTanks());
        var energy=((EnergyHatchBlockEntity)level.getBlockEntity(hatches.get(PlantStructure.Part.HV))).storage();
        if (id.equals("twin_screw_extruder")) {
            level.setBlockAndUpdate(machine.getBlockPos().north(), ModBlocks.CREATIVE_UTILITY_SOURCE.get().defaultBlockState());
        }
        int tested=0;
        for(var recipe:PlantBatch.all(id)){
            if(id.equals("twin_screw_extruder") && (recipe.id().equals("soft_pvc_pellet")
                || recipe.id().startsWith("color_") && !recipe.id().equals("color_masterbatch")
                || recipe.id().endsWith("_recycled_blend")))continue;
            int index=0;
            var secondFeed = recipe.feeds() > 1
                ? ((HatchBlockEntity)level.getBlockEntity(hatches.get(PlantStructure.Part.SECOND_FEED))).getInventory()
                : input;
            for(var entry:recipe.inputs().entrySet()){
                var stack=new ItemStack(entry.getKey().equals("#c:dyes")?Items.RED_DYE:item(entry.getKey()));
                var feed = index == 0 ? input : secondFeed;
                feed.set(index++,ItemResource.of(stack),entry.getValue());
            }
            index=0;
            for (int slot = 0; slot < tools.size(); slot++) tools.set(slot, ItemResource.EMPTY, 0);
            for(String ref:recipe.tools().keySet())tools.set(index++,ItemResource.of(new ItemStack(item(ref))),1);
            if (recipe.card() != null) tools.set(index, ItemResource.of(ProcessCards.write(recipe.card())), 1);
            index=0;
            for(var entry:recipe.fluids().entrySet())tankIn.get(index++).fill(BuiltInRegistries.FLUID.getValue(Identifier.parse(entry.getKey())),entry.getValue());
            if(!recipe.segments().isEmpty()){
                var segments=cells.stream().filter(c->c.part()==PlantStructure.Part.SEGMENT).toList();
                machine.tick();
                if(tested==0)h.assertTrue(machine.describe().getString().contains("segment") || machine.describe().getString().contains("段"),"missing segment status");
                for(int i=0;i<segments.size();i++){
                    String seg=i<recipe.segments().size()?recipe.segments().get(i):"melting";
                    level.setBlockAndUpdate(segments.get(i).pos(),block(seg+"_segment").defaultBlockState());
                }
                machine.markStructureDirty();
            }
            int setup = recipe.card() != null ? 630 : 30;
            for(int i=0;i<recipe.time()+setup;i++){energy.setEnergy(80000);machine.tick();}
            for(var entry:recipe.outputs().entrySet()){
                int amount=0;
                for(int i=0;i<output.size();i++)if(output.getResource(i).getItem()==item(entry.getKey()))amount+=output.getAmountAsInt(i);
                h.assertTrue(amount==entry.getValue(),id+"/"+recipe.id()+" missing "+entry.getKey()+": "+machine.describe().getString());
            }
            for(var entry:recipe.products().entrySet()){
                int amount=tankOut.stream().filter(t->!t.isEmpty() && BuiltInRegistries.FLUID.getKey(t.getResource().getFluid()).toString().equals(entry.getKey())).mapToInt(fluid.MachineTank::getAmount).sum();
                h.assertTrue(amount==entry.getValue(),"wrong fluid output "+entry.getKey());
                boolean gas=BuiltInRegistries.FLUID.getValue(Identifier.parse(entry.getKey())).getFluidType().isLighterThanAir();
                if(gas)h.assertTrue(((PlantTankEntity)level.getBlockEntity(hatches.get(PlantStructure.Part.GAS_OUT))).getTanks().stream()
                    .anyMatch(t->!t.isEmpty() && BuiltInRegistries.FLUID.getKey(t.getResource().getFluid()).toString().equals(entry.getKey())),entry.getKey()+" must leave through the gas output hatch");
            }
            for(int i=0;i<output.size();i++)output.set(i,ItemResource.EMPTY,0);
            tested++;
        }
        h.assertTrue(tested>0,"no route tested");h.succeed();
    }
}
