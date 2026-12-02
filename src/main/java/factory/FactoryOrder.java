package factory;

import block.ModBlockItems;
import item.ModItems;
import item.PackedGoodsItem;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.ItemLike;

import java.util.List;
import java.util.function.Supplier;

/** Contracts rotate each overworld day. Quantities are measured in sealed cases. */
public record FactoryOrder(Supplier<? extends ItemLike> product, int cases, int points, int scrap) {
    public static final List<FactoryOrder> DAILY = List.of(
        new FactoryOrder(ModItems.PACKAGING_FILM, 8, 12, 2),
        new FactoryOrder(ModItems.STEEL_PLATE, 8, 10, 0),
        new FactoryOrder(ModItems.PLASTIC_TRAY, 12, 18, 3),
        new FactoryOrder(ModItems.PVC_PROFILE, 10, 15, 2),
        new FactoryOrder(ModBlockItems.GREENHOUSE_FILM, 12, 20, 3)
    );

    public boolean accepts(ItemStack stack) {
        var contents = PackedGoodsItem.contents(stack);
        return contents != null && contents.units() == 64 && contents.product() == product.get().asItem();
    }
}
