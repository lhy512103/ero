package init;
import block.ModBlockItems;
import block.ModBlocks;
import blockentity.ModBlockEntities;
import item.ModItems;
import recipe.ModRecipes;
import net.neoforged.bus.api.IEventBus;

public class ModRegistries {
    public static void registerAll(IEventBus modEventBus) {
        machine.process.ProcessMachines.bootstrap();   // adds blocks, items and types before the registers attach
        ModBlocks.BLOCKS.register(modEventBus);
        entity.PlasticChestBoat.ENTITIES.register(modEventBus);
        ModItems.ITEMS.register(modEventBus);
        machine.process.PlasticComponents.initialize();
        logistics.BulkStorage.initialize();
        machine.process.ProcessCards.REGISTER.register(modEventBus);
        ModBlockItems.BLOCK_ITEMS.register(modEventBus);
        ModCreativeModeTabs.TABS.register(modEventBus);
        ModBlockEntities.register(modEventBus);
        ModMenus.MENUS.register(modEventBus);
        ModRecipes.register(modEventBus);
        ModFeatures.FEATURES.register(modEventBus);
    }
}
