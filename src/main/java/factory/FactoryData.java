package factory;

import com.mojang.serialization.Codec;
import com.mojang.serialization.codecs.RecordCodecBuilder;
import net.minecraft.core.UUIDUtil;
import net.minecraft.resources.Identifier;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.world.level.saveddata.SavedData;
import net.minecraft.world.level.saveddata.SavedDataType;

import java.util.HashMap;
import java.util.Map;
import java.util.UUID;

/** World-wide record of how many stars each factory owner has earned. */
public final class FactoryData extends SavedData {
    private static final Codec<FactoryData> CODEC = RecordCodecBuilder.create(instance -> instance.group(
        Codec.unboundedMap(UUIDUtil.STRING_CODEC, Codec.INT).fieldOf("stars").forGetter(data -> data.stars),
        Codec.unboundedMap(UUIDUtil.STRING_CODEC, OrderRecord.CODEC).optionalFieldOf("orders", Map.of()).forGetter(data -> data.orders)
    ).apply(instance, FactoryData::new));
    public static final SavedDataType<FactoryData> TYPE =
        new SavedDataType<>(Identifier.fromNamespaceAndPath("iuce", "factory"), FactoryData::new, CODEC);

    private final Map<UUID, Integer> stars;
    private final Map<UUID, OrderRecord> orders;

    public FactoryData() { this(Map.of(), Map.of()); }

    private FactoryData(Map<UUID, Integer> stars, Map<UUID, OrderRecord> orders) {
        this.stars = new HashMap<>(stars);
        this.orders = new HashMap<>(orders);
    }

    private record OrderRecord(long day, int points) {
        private static final Codec<OrderRecord> CODEC = RecordCodecBuilder.create(i -> i.group(
            Codec.LONG.fieldOf("day").forGetter(OrderRecord::day),
            Codec.INT.fieldOf("points").forGetter(OrderRecord::points)
        ).apply(i, OrderRecord::new));
    }

    public static FactoryData get(ServerLevel level) {
        return level.getServer().overworld().getDataStorage().computeIfAbsent(TYPE);
    }

    public int stars(UUID owner) { return stars.getOrDefault(owner, 0); }

    public void setStars(UUID owner, int value) {
        if (value <= 0) stars.remove(owner); else stars.put(owner, value);
        setDirty();
    }

    public int points(UUID owner) {
        var record = orders.get(owner);
        return record == null ? 0 : record.points();
    }

    public boolean orderAvailable(UUID owner, long day) {
        var record = orders.get(owner);
        return stars(owner) > 0 && (record == null || record.day() < day);
    }

    public void completeOrder(UUID owner, long day, int reward) {
        orders.put(owner, new OrderRecord(day, (int) Math.min(Integer.MAX_VALUE, (long) points(owner) + reward)));
        setDirty();
    }
}
