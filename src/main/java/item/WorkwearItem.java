package item;

import net.minecraft.core.component.DataComponents;
import net.minecraft.resources.Identifier;
import net.minecraft.resources.ResourceKey;
import net.minecraft.world.damagesource.DamageTypes;
import net.minecraft.world.entity.EquipmentSlot;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.equipment.EquipmentAssets;
import net.minecraft.world.item.equipment.Equippable;
import net.neoforged.neoforge.event.entity.living.LivingIncomingDamageEvent;

/** Factory clothing with its own worn texture. The hard hat wears down on falling-block impacts. */
public final class WorkwearItem extends Item {
    public WorkwearItem(Properties properties, EquipmentSlot slot, String asset, int durability) {
        super(equipped(properties, slot, asset, durability));
    }

    private static Properties equipped(Properties properties, EquipmentSlot slot, String asset, int durability) {
        properties.stacksTo(1).component(DataComponents.EQUIPPABLE, Equippable.builder(slot)
            .setAsset(ResourceKey.create(EquipmentAssets.ROOT_ID, Identifier.fromNamespaceAndPath("iuce", asset)))
            .setDamageOnHurt(false).build());
        return durability > 0 ? properties.durability(durability) : properties;
    }

    public static void protectHead(LivingIncomingDamageEvent event) {
        var entity = event.getEntity();
        var helmet = entity.getItemBySlot(EquipmentSlot.HEAD);
        if (!helmet.is(ModItems.HARD_HAT.get())) return;
        var source = event.getSource();
        if (source.is(DamageTypes.FALLING_BLOCK) || source.is(DamageTypes.FALLING_ANVIL) || source.is(DamageTypes.FALLING_STALACTITE)) {
            event.setCanceled(true);
            helmet.hurtAndBreak(1, entity, EquipmentSlot.HEAD);
        }
    }
}
