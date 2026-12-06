package multiblock;

import item.ModItems;
import item.PackedGoodsItem;
import net.minecraft.core.registries.BuiltInRegistries;
import net.minecraft.resources.Identifier;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.Items;
import net.minecraft.world.level.storage.ValueInput;
import net.minecraft.world.level.storage.ValueOutput;
import net.neoforged.neoforge.transfer.item.ItemResource;
import net.neoforged.neoforge.transfer.item.ItemStacksResourceHandler;
import net.neoforged.neoforge.transfer.transaction.Transaction;

import java.util.List;
import java.util.function.LongSupplier;

public final class ContainerDockCycle {
    public static final int PALLETS = 64, CONTAINER_UNITS = PALLETS * 4096;
    public static final long EU_PER_TICK = 8192;
    private static final int DURATION = 128;
    private Item product = Items.AIR;
    private boolean unloading;
    private int progress;

    public boolean working() { return product != Items.AIR; }
    public boolean unloading() { return unloading; }
    public int progress() { return progress * 100 / DURATION; }

    /** One route at a time, consuming only goods of an identical product and packing tier. */
    public boolean tick(List<ItemStacksResourceHandler> inputs, List<ItemStacksResourceHandler> outputs, LongSupplier pay) {
        if (!working()) {
            for (var input : inputs) {
                for (int slot = 0; slot < input.size(); slot++) {
                    var held = input.getResource(slot).toStack(1);
                    var contents = PackedGoodsItem.contents(held);
                    if (contents == null || !(held.is(ModItems.PACKED_PALLET.get()) || held.is(ModItems.CONTAINER.get()))) continue;
                    boolean unload = held.is(ModItems.CONTAINER.get());
                    if (!transfer(inputs, outputs, contents.product(), unload, false)) continue;
                    product = contents.product();
                    unloading = unload;
                    break;
                }
                if (working()) break;
            }
            if (!working()) return false;
        }
        if (!transfer(inputs, outputs, product, unloading, false)) {
            progress = 0;
            product = Items.AIR;
            unloading = false;
            return true;
        }
        if (pay.getAsLong() != EU_PER_TICK) return false;
        if (++progress >= DURATION && transfer(inputs, outputs, product, unloading, true)) {
            product = Items.AIR;
            progress = 0;
            unloading = false;
        }
        return true;
    }

    static boolean transfer(List<ItemStacksResourceHandler> inputs, List<ItemStacksResourceHandler> outputs,
                            Item product, boolean unloading, boolean commit) {
        Item in = unloading ? ModItems.CONTAINER.get() : ModItems.PACKED_PALLET.get();
        PackedGoodsItem out = unloading ? ModItems.PACKED_PALLET.get() : ModItems.CONTAINER.get();
        int left = unloading ? 1 : PALLETS;
        try (var tx = Transaction.openRoot()) {
            for (var input : inputs) {
                for (int slot = 0; slot < input.size() && left > 0; slot++) {
                    ItemResource resource = input.getResource(slot);
                    if (!resource.is(in)) continue;
                    var contents = PackedGoodsItem.contents(resource.toStack(1));
                    if (contents != null && contents.product() == product) left -= input.extract(slot, resource, left, tx);
                }
            }
            if (left != 0) return false;
            var result = ItemResource.of(PackedGoodsItem.pack(out, product));
            left = unloading ? PALLETS : 1;
            for (var output : outputs) {
                if (left <= 0) break;
                left -= output.insert(result, left, tx);
            }
            if (left != 0) return false;
            if (commit) tx.commit();
            return true;
        }
    }

    public void save(ValueOutput output) {
        if (!working()) return;
        output.putString("DockProduct", BuiltInRegistries.ITEM.getKey(product).toString());
        output.putBoolean("DockUnloading", unloading);
        output.putInt("DockProgress", progress);
    }

    public void load(ValueInput input) {
        Identifier id = Identifier.tryParse(input.getStringOr("DockProduct", ""));
        product = id == null ? Items.AIR : BuiltInRegistries.ITEM.getValue(id);
        unloading = working() && input.getBooleanOr("DockUnloading", false);
        progress = working() ? Math.clamp(input.getIntOr("DockProgress", 0), 0, DURATION - 1) : 0;
    }
}
