package item;

import block.ModBlockItems;
import net.minecraft.world.InteractionResult;
import net.minecraft.world.entity.Entity;
import net.minecraft.world.entity.Leashable;
import net.neoforged.neoforge.event.entity.player.PlayerInteractEvent;

public final class NylonLeash {
    private NylonLeash() {}
    public static final String MARKER = "iuce_nylon_leash";

    public static boolean attached(Entity entity) { return entity.getPersistentData().getBooleanOr(MARKER,false); }

    public static void interact(PlayerInteractEvent.EntityInteract event) {
        var stack = event.getItemStack();
        var target = event.getTarget();
        var player = event.getEntity();
        if (!stack.is(ModBlockItems.NYLON_ROPE.get()) || !(target instanceof Leashable leash)
            || leash.isLeashed() || !leash.canHaveALeashAttachedTo(player)) return;
        if (!event.getLevel().isClientSide()) {
            leash.setLeashedTo(player,true);
            target.getPersistentData().putBoolean(MARKER,true);
            stack.consume(1,player);
        }
        event.setCanceled(true);
        event.setCancellationResult(InteractionResult.SUCCESS);
    }
}
