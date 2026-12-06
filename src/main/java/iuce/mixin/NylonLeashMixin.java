package iuce.mixin;

import block.ModBlockItems;
import com.llamalad7.mixinextras.injector.ModifyExpressionValue;
import item.NylonLeash;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.world.entity.Entity;
import net.minecraft.world.entity.Leashable;
import net.minecraft.world.item.Item;
import org.spongepowered.asm.mixin.Mixin;
import org.spongepowered.asm.mixin.injection.At;
import org.spongepowered.asm.mixin.injection.Inject;
import org.spongepowered.asm.mixin.injection.callback.CallbackInfo;

@Mixin(Leashable.class)
public interface NylonLeashMixin {
    @ModifyExpressionValue(method="tickLeash", at=@At(value="INVOKE",target="Lnet/minecraft/world/entity/Leashable;leashSnapDistance()D"))
    private static double iuce$snap(double vanilla, ServerLevel level, Entity target) {
        return NylonLeash.attached(target) ? vanilla * 2 : vanilla;
    }

    @ModifyExpressionValue(method="tickLeash", at=@At(value="INVOKE",target="Lnet/minecraft/world/entity/Leashable;leashElasticDistance()D"))
    private static double iuce$slack(double vanilla, ServerLevel level, Entity target) {
        return NylonLeash.attached(target) ? vanilla * 2 : vanilla;
    }

    @ModifyExpressionValue(method="computeElasticInteraction", at=@At(value="INVOKE",target="Lnet/minecraft/world/entity/Leashable;leashElasticDistance()D"))
    private static double iuce$spring(double vanilla, Entity target) {
        return NylonLeash.attached(target) ? vanilla * 2 : vanilla;
    }

    @ModifyExpressionValue(method={"dropLeash(Lnet/minecraft/world/entity/Entity;ZZ)V","restoreLeashFromSave"},
        at=@At(value="FIELD",target="Lnet/minecraft/world/item/Items;LEAD:Lnet/minecraft/world/item/Item;"))
    private static Item iuce$returnRope(Item lead, Entity entity) {
        return NylonLeash.attached(entity) ? ModBlockItems.NYLON_ROPE.get() : lead;
    }

    @Inject(method="dropLeash(Lnet/minecraft/world/entity/Entity;ZZ)V",at=@At("RETURN"))
    private static void iuce$detach(Entity entity, boolean notify, boolean drop, CallbackInfo ci) {
        if (((Leashable)entity).getLeashData()==null) entity.getPersistentData().remove(NylonLeash.MARKER);
    }

    @Inject(method="restoreLeashFromSave",at=@At("RETURN"))
    private static void iuce$failedRestore(Entity entity, Leashable.LeashData data, CallbackInfo ci) {
        if (((Leashable)entity).getLeashData()==null) entity.getPersistentData().remove(NylonLeash.MARKER);
    }
}
