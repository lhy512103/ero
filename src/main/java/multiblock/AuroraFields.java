package multiblock;

import net.minecraft.core.BlockPos;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.world.entity.EntitySpawnReason;
import net.minecraft.world.entity.monster.Enemy;
import net.neoforged.neoforge.event.entity.living.MobSpawnEvent;

import java.util.HashSet;
import java.util.Map;
import java.util.Set;
import java.util.WeakHashMap;

/** Tracks active towers in each server dimension. Only a loaded, powered tower creates a field. */
public final class AuroraFields {
    public static final int HEIGHT = 97, RADIUS = 128;
    public static final long DRAW = 8192;
    private static final Map<ServerLevel, Set<BlockPos>> ACTIVE = new WeakHashMap<>();

    private AuroraFields() {}

    public static boolean night(ServerLevel level) {
        long time = Math.floorMod(level.getOverworldClockTime(), 24_000);
        return time >= 12_000;
    }

    public static void set(ServerLevel level, BlockPos position, boolean power) {
        if (power) {
            ACTIVE.computeIfAbsent(level, ignored -> new HashSet<>()).add(position.immutable());
        } else {
            var fields = ACTIVE.get(level);
            if (fields != null) fields.remove(position);
        }
    }

    public static boolean covers(ServerLevel level, BlockPos position) {
        var fields = ACTIVE.get(level);
        if (fields == null || !night(level)) return false;
        for (BlockPos base : fields) {
            long dx = (long) base.getX() - position.getX(), dz = (long) base.getZ() - position.getZ();
            if (dx * dx + dz * dz <= RADIUS * RADIUS) return true;
        }
        return false;
    }

    public static void preventMonsters(MobSpawnEvent.PositionCheck event) {
        if (event.getSpawnType() == EntitySpawnReason.NATURAL && event.getEntity() instanceof Enemy
            && covers(event.getLevel().getLevel(), event.getEntity().blockPosition())) {
            event.setResult(MobSpawnEvent.PositionCheck.Result.FAIL);
        }
    }
}
