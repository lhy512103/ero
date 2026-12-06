package recipe;

import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.network.chat.Component;
import net.minecraft.world.item.Item;
import net.minecraft.world.level.material.Fluid;

/** A registry ID and resource kind that fit in a synchronized menu field. Zero means no shortage. */
public final class InputStatus {
    private InputStatus() {}

    public static int item(Item item) {
        return (BuiltInRegistries.ITEM.getId(item) + 1) << 1;
    }

    public static int fluid(Fluid fluid) {
        return ((BuiltInRegistries.FLUID.getId(fluid) + 1) << 1) | 1;
    }

    public static Component message(int code) {
        int id = (code >>> 1) - 1;
        var name = (code & 1) == 0
            ? BuiltInRegistries.ITEM.byId(id).getDefaultInstance().getHoverName()
            : BuiltInRegistries.FLUID.byId(id).getFluidType().getDescription();
        return Component.translatable("gui.iuce.process.input_shortage", name);
    }
}
