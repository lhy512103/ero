package item;

import net.minecraft.ChatFormatting;
import net.minecraft.network.chat.Component;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.world.InteractionHand;
import net.minecraft.world.InteractionResult;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.item.Item;
import net.minecraft.world.level.ChunkPos;
import net.minecraft.world.level.Level;
import world.OilReservoirData;

/**
 * Seismic scanner: right-click to survey the 9x9 chunks around the player. Prints a small map,
 * one cell per chunk, coloured by the reservoir type and shaded by how much is left.
 */
public class SeismicScannerItem extends Item {
    public static final int RADIUS = 4;

    public SeismicScannerItem(Properties properties) { super(properties.stacksTo(1)); }

    @Override
    public InteractionResult use(Level level, Player player, InteractionHand hand) {
        if (!(level instanceof ServerLevel server)) return InteractionResult.SUCCESS;
        OilReservoirData data = OilReservoirData.get(server);
        ChunkPos centre = player.chunkPosition();
        player.sendSystemMessage(Component.translatable("message.iuce.seismic_scanner.header").withStyle(ChatFormatting.GOLD));
        long best = 0; ChunkPos bestPos = null; OilReservoirData.Type bestType = null;
        for (int dz = -RADIUS; dz <= RADIUS; dz++) {
            var row = Component.empty();
            for (int dx = -RADIUS; dx <= RADIUS; dx++) {
                ChunkPos pos = new ChunkPos(centre.x() + dx, centre.z() + dz);
                var r = data.current(server, pos);
                boolean here = dx == 0 && dz == 0;
                if (r == null) { row.append(Component.literal(here ? "◇" : "·").withStyle(ChatFormatting.DARK_GRAY)); continue; }
                ChatFormatting colour = switch (r.type()) { case LIGHT -> ChatFormatting.YELLOW; case HEAVY -> ChatFormatting.DARK_RED; case GASSY -> ChatFormatting.AQUA; };
                row.append(Component.literal(here ? "◆" : r.amount() > r.floor() * 4 ? "█" : "▒").withStyle(colour));
                if (r.amount() > best) { best = r.amount(); bestPos = pos; bestType = r.type(); }
            }
            player.sendSystemMessage(row);
        }
        if (bestPos == null) player.sendSystemMessage(Component.translatable("message.iuce.seismic_scanner.none").withStyle(ChatFormatting.GRAY));
        else player.sendSystemMessage(Component.translatable("message.iuce.seismic_scanner.best",
            Component.translatable("oil.iuce." + bestType.name().toLowerCase()), bestPos.getMiddleBlockX(), bestPos.getMiddleBlockZ(), best / 1000));
        player.getCooldowns().addCooldown(player.getItemInHand(hand), 40);
        return InteractionResult.SUCCESS;
    }
}
