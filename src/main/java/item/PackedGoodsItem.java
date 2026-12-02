package item;

import net.minecraft.ChatFormatting;
import net.minecraft.core.component.DataComponents;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.network.chat.Component;
import net.minecraft.resources.Identifier;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.Items;
import net.minecraft.world.item.TooltipFlag;
import net.minecraft.world.item.component.TooltipDisplay;

import javax.annotation.Nullable;
import java.util.function.Consumer;

/** A sealed case or pallet of a single catalogued product. */
public final class PackedGoodsItem extends Item {
    private final int units;

    public PackedGoodsItem(Properties properties, int units) {
        super(properties);
        this.units = units;
    }

    public record Contents(Item product, int units) {}

    public static ItemStack pack(PackedGoodsItem packageItem, Item product) {
        var stack = new ItemStack(packageItem);
        var tag = new net.minecraft.nbt.CompoundTag();
        tag.putString("Product", BuiltInRegistries.ITEM.getKey(product).toString());
        stack.set(DataComponents.CUSTOM_DATA, net.minecraft.world.item.component.CustomData.of(tag));
        return stack;
    }

    @Nullable
    public static Contents contents(ItemStack stack) {
        if (!(stack.getItem() instanceof PackedGoodsItem goods)) return null;
        var data = stack.get(DataComponents.CUSTOM_DATA);
        if (data == null) return null;
        Identifier id = Identifier.tryParse(data.copyTag().getStringOr("Product", ""));
        if (id == null) return null;
        Item item = BuiltInRegistries.ITEM.getValue(id);
        return item == Items.AIR || item instanceof PackedGoodsItem ? null : new Contents(item, goods.units);
    }

    @Override
    public void appendHoverText(ItemStack stack, TooltipContext context, TooltipDisplay display, Consumer<Component> tooltip,
                                TooltipFlag flag) {
        Contents contents = contents(stack);
        if (contents != null) {
            tooltip.accept(Component.translatable("tooltip.iuce.packed_contents", contents.units(),
                new ItemStack(contents.product()).getHoverName()).withStyle(ChatFormatting.GRAY));
        }
    }
}
