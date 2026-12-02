package item;

import net.minecraft.world.InteractionHand;
import net.minecraft.world.InteractionResult;
import net.minecraft.world.effect.MobEffectInstance;
import net.minecraft.world.effect.MobEffects;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.item.Item;
import net.minecraft.world.level.Level;

/** Slows one descent and is consumed on deployment. */
public final class NylonParachuteItem extends Item {
    public NylonParachuteItem(Properties properties) {
        super(properties.stacksTo(16));
    }

    @Override
    public InteractionResult use(Level level, Player player, InteractionHand hand) {
        if (player.onGround() || player.isInWater() || player.getDeltaMovement().y >= 0
            || player.hasEffect(MobEffects.SLOW_FALLING)) return InteractionResult.PASS;
        if (!level.isClientSide()) {
            player.addEffect(new MobEffectInstance(MobEffects.SLOW_FALLING, 300, 0));
            player.resetFallDistance();
            player.getItemInHand(hand).consume(1, player);
        }
        return InteractionResult.SUCCESS;
    }
}
