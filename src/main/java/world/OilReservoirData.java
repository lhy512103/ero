package world;

import com.mojang.serialization.Codec;
import com.mojang.serialization.codecs.RecordCodecBuilder;
import net.minecraft.resources.Identifier;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.world.level.ChunkPos;
import net.minecraft.world.level.saveddata.SavedData;
import net.minecraft.world.level.saveddata.SavedDataType;

import java.util.HashMap;
import java.util.Map;

/**
 * Underground oil, one reservoir per chunk at most. Whether a chunk has one, its type and its
 * starting amount follow from the world seed alone, so nothing is stored or ticked until a pump
 * draws from it: only the amount already extracted is saved, keyed by chunk.
 */
public final class OilReservoirData extends SavedData {
    public enum Type { LIGHT, HEAVY, GASSY }

    /** A chunk's reservoir; {@code amount} and {@code floor} are in mB. */
    public record Reservoir(Type type, long amount, long floor) {}

    /** About one chunk in twelve holds oil. */
    public static final int RARITY = 12;

    private static final Codec<OilReservoirData> CODEC = RecordCodecBuilder.create(instance -> instance.group(
        Codec.unboundedMap(Codec.STRING, Codec.LONG).fieldOf("drawn").forGetter(data -> data.drawn)
    ).apply(instance, OilReservoirData::new));
    public static final SavedDataType<OilReservoirData> TYPE =
        new SavedDataType<>(Identifier.fromNamespaceAndPath("iuce", "oil_reservoirs"), OilReservoirData::new, CODEC);

    private final Map<String, Long> drawn;

    public OilReservoirData() { this(Map.of()); }

    private OilReservoirData(Map<String, Long> drawn) { this.drawn = new HashMap<>(drawn); }

    public static OilReservoirData get(ServerLevel level) { return level.getDataStorage().computeIfAbsent(TYPE); }

    private static long hash(long seed, ChunkPos pos) {
        long h = seed ^ (pos.x() * 0x9E3779B97F4A7C15L) ^ (pos.z() * 0xC2B2AE3D27D4EB4FL);
        h ^= h >>> 33; h *= 0xFF51AFD7ED558CCDL; h ^= h >>> 33; h *= 0xC4CEB9FE1A85EC53L; h ^= h >>> 33;
        return h;
    }

    /** The untouched reservoir of a chunk, or null when it has none. */
    public static Reservoir natural(long seed, ChunkPos pos) {
        long h = hash(seed, pos);
        if (Math.floorMod(h, RARITY) != 0) return null;
        Type type = Type.values()[(int) Math.floorMod(h >>> 8, 3)];
        long amount = 2_000_000L + Math.floorMod(h >>> 16, 8_000_000L);
        return new Reservoir(type, amount, amount / 20);
    }

    /** The reservoir as it stands now, after what pumps have already taken. */
    public Reservoir current(ServerLevel level, ChunkPos pos) {
        Reservoir base = natural(level.getSeed(), pos);
        if (base == null) return null;
        long left = Math.max(base.floor(), base.amount() - drawn.getOrDefault(key(pos), 0L));
        return new Reservoir(base.type(), left, base.floor());
    }

    /**
     * Takes up to {@code want} mB. Once the reservoir is down to its floor it keeps yielding at
     * a tenth of the rate instead of running dry.
     */
    public long draw(ServerLevel level, ChunkPos pos, long want) {
        Reservoir now = current(level, pos);
        if (now == null || want <= 0) return 0;
        long above = now.amount() - now.floor();
        long taken = above > 0 ? Math.min(want, above) : Math.max(1, want / 10);
        if (above > 0) { drawn.merge(key(pos), taken, Long::sum); setDirty(); }
        return taken;
    }

    private static String key(ChunkPos pos) { return pos.x() + "," + pos.z(); }
}
