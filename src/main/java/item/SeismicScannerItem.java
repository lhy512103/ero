package item;

import net.minecraft.network.chat.Component;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.world.InteractionHand;
import net.minecraft.world.InteractionResult;
import net.minecraft.world.SimpleMenuProvider;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.item.Item;
import net.minecraft.world.level.Level;

/**
 * Seismic scanner: right-click to survey the 9x9 chunks around the player and open the map
 * ({@link SeismicMenu}, drawn by client.gui.SeismicScreen).
 */
public class SeismicScannerItem extends Item {
    public static final int RADIUS = 4;

    public SeismicScannerItem(Properties properties) { super(properties.stacksTo(1)); }

    @Override
    public InteractionResult use(Level level, Player player, InteractionHand hand) {
        if (!(level instanceof ServerLevel server) || !(player instanceof ServerPlayer serverPlayer)) return InteractionResult.SUCCESS;
        SeismicMenu.Survey survey = SeismicMenu.Survey.scan(server, player.chunkPosition());
        serverPlayer.openMenu(new SimpleMenuProvider((id, inventory, user) -> new SeismicMenu(id, inventory, survey),
            Component.translatable("gui.iuce.seismic_scanner.title")), survey::write);
        player.getCooldowns().addCooldown(player.getItemInHand(hand), 40);
        return InteractionResult.SUCCESS;
    }
}
