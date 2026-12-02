package factory;

import block.ModBlockItems;
import item.ModItems;
import item.PackedGoodsItem;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.ItemLike;

import java.util.List;
import java.util.function.Supplier;

/** Contracts rotate each overworld day. Quantities are measured in sealed cases. */
public record FactoryOrder(Supplier<? extends ItemLike> product, int cases, int points, int scrap, int units) {
    public FactoryOrder(Supplier<? extends ItemLike> product, int cases, int points, int scrap) {
        this(product, cases, points, scrap, 64);
    }

    public static final int EARLY_ORDERS = 5;
    public static final List<FactoryOrder> DAILY = List.of(
        new FactoryOrder(ModItems.PACKAGING_FILM, 8, 12, 2),
        new FactoryOrder(ModItems.STEEL_PLATE, 8, 10, 0),
        new FactoryOrder(ModItems.PLASTIC_TRAY, 12, 18, 3),
        new FactoryOrder(ModItems.PVC_PROFILE, 10, 15, 2),
        new FactoryOrder(ModBlockItems.GREENHOUSE_FILM, 12, 20, 3),
        new FactoryOrder(ModItems.BOTTLED_WATER, 12, 22, 4),
        new FactoryOrder(ModItems.ELECTRIC_FAN, 8, 26, 3),
        new FactoryOrder(ModItems.RC_CAR, 8, 30, 3),
        new FactoryOrder(ModBlockItems.PC_BLAST_PANEL, 8, 28, 3),
        new FactoryOrder(ModItems.FINISHED_BOPET_FILM_ROLL, 12, 26, 4),
        new FactoryOrder(ModItems.FINISHED_BOPP_FILM_ROLL, 1, 112, 16, multiblock.ContainerDockCycle.CONTAINER_UNITS)
    );

    public boolean accepts(ItemStack stack) {
        var contents = PackedGoodsItem.contents(stack);
        return contents != null && contents.units() == units && contents.product() == product.get().asItem();
    }
}
