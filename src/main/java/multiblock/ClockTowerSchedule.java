package multiblock;

import block.ClockTowerBlock;
import blockentity.PlantControllerBlockEntity;
import item.ModItems;
import net.minecraft.core.BlockPos;
import net.minecraft.core.component.DataComponents;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.sounds.SoundEvents;
import net.minecraft.sounds.SoundSource;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.component.CustomData;
import net.minecraft.world.level.ChunkPos;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.storage.ValueInput;
import net.minecraft.world.level.storage.ValueOutput;
import net.neoforged.neoforge.transfer.item.ItemResource;
import net.neoforged.neoforge.transfer.item.ItemStacksResourceHandler;

import java.util.HashMap;
import java.util.HashSet;
import java.util.Map;
import java.util.Set;
import java.util.WeakHashMap;

/** A daily shift schedule, using the same day clock in every dimension. */
public final class ClockTowerSchedule {
    public static final int ENERGY = 2048;
    public static final int RADIUS = 64;
    public static final int MELODIES = 3;
    private static final int[][] NOTES = {{12}, {17, 14, 12, 7}, {12, 16, 19, 24, 19, 16, 12}};
    private static final Map<ServerLevel, Map<Long, Set<BlockPos>>> CLOSED_SHIFTS = new WeakHashMap<>();

    private final PlantControllerBlockEntity tower;
    private final ItemStacksResourceHandler roll = new ItemStacksResourceHandler(1) {
        @Override protected void onContentsChanged(int slot, ItemStack previous) { tower.setChanged(); }
        @Override public boolean isValid(int slot, ItemResource resource) { return resource.is(ModItems.MUSIC_ROLL.get()); }
    };
    private int start = 6, end = 18;
    private boolean powered, closed;
    private long lastTick = Long.MIN_VALUE, lastClock = Long.MIN_VALUE;
    private int[] chime;
    private int nextNote, noteDelay;

    public ClockTowerSchedule(PlantControllerBlockEntity tower) { this.tower = tower; }
    public ItemStacksResourceHandler roll() { return roll; }
    public int start() { return start; }
    public int end() { return end; }
    public boolean powered() { return powered; }

    public static int minute(long clock) {
        return Math.floorMod(Math.floorMod(clock, 24000) * 1440 / 24000 + 360, 1440);
    }

    public static boolean onShift(int start, int end, int hour) {
        if (start == end) return true;
        return start < end ? hour >= start && hour < end : hour >= start || hour < end;
    }

    public void adjust(boolean opening, int change) {
        if (opening) start = Math.floorMod(start + change, 24);
        else end = Math.floorMod(end + change, 24);
        tower.setChanged();
    }

    public static int melody(ItemStack stack) {
        var data = stack.get(DataComponents.CUSTOM_DATA);
        return data == null ? 0 : Math.clamp(data.copyTag().getIntOr("IuceMelody", 0), 0, MELODIES - 1);
    }

    public void nextMelody() {
        if (roll.getResource(0).isEmpty()) return;
        var stack = roll.getResource(0).toStack(1);
        int next = (melody(stack) + 1) % MELODIES;
        CustomData.update(DataComponents.CUSTOM_DATA, stack, tag -> tag.putInt("IuceMelody", next));
        roll.set(0, ItemResource.of(stack), 1);
    }

    public boolean beginTick(ServerLevel level) {
        long now = level.getGameTime();
        if (lastTick == now) return false;
        lastTick = now;
        return true;
    }

    public void tick(ServerLevel level, boolean hasPower) {
        boolean wasPowered = powered;
        powered = hasPower;
        long clock = level.getOverworldClockTime();
        boolean inShift = onShift(start, end, minute(clock) / 60);
        trackClosedShift(level, powered && !inShift);
        var state = tower.getBlockState();
        if (state.getValue(ClockTowerBlock.POWERED) != (powered && inShift)) {
            level.setBlock(tower.getBlockPos(), state.setValue(ClockTowerBlock.POWERED, powered && inShift), Block.UPDATE_ALL);
        }
        if (!powered || (lastClock != Long.MIN_VALUE && clock != lastClock && clock != lastClock + 1)) chime = null;
        if (powered && wasPowered && clock == lastClock + 1 && Math.floorMod(clock, 1000) == 0) {
            chime = NOTES[melody(roll.getResource(0).toStack(1))];
            nextNote = 0;
            noteDelay = 0;
        }
        if (chime != null && noteDelay-- <= 0) {
            float pitch = (float) Math.pow(2, (chime[nextNote++] - 12) / 12.0);
            level.playSound(null, tower.getBlockPos(), SoundEvents.NOTE_BLOCK_BELL.value(), SoundSource.BLOCKS, 2.0F, pitch);
            noteDelay = 5;
            if (nextNote == chime.length) chime = null;
        }
        lastClock = clock;
    }

    public void detach(ServerLevel level) { trackClosedShift(level, false); }

    private void trackClosedShift(ServerLevel level, boolean next) {
        if (next == closed) return;
        closed = next;
        BlockPos pos = tower.getBlockPos();
        var chunks = CLOSED_SHIFTS.computeIfAbsent(level, ignored -> new HashMap<>());
        for (int z = (pos.getZ() - RADIUS) >> 4; z <= (pos.getZ() + RADIUS) >> 4; z++) {
            for (int x = (pos.getX() - RADIUS) >> 4; x <= (pos.getX() + RADIUS) >> 4; x++) {
                long key = ChunkPos.pack(x, z);
                if (closed) chunks.computeIfAbsent(key, ignored -> new HashSet<>()).add(pos);
                else {
                    var towers = chunks.get(key);
                    if (towers != null && towers.remove(pos) && towers.isEmpty()) chunks.remove(key);
                }
            }
        }
        if (chunks.isEmpty()) CLOSED_SHIFTS.remove(level);
    }

    public static boolean pauses(ServerLevel level, BlockPos machine) {
        var chunks = CLOSED_SHIFTS.get(level);
        if (chunks == null) return false;
        var towers = chunks.get(ChunkPos.pack(machine));
        if (towers == null) return false;
        for (var pos : towers) {
            long dx = (long) machine.getX() - pos.getX(), dz = (long) machine.getZ() - pos.getZ();
            if (dx * dx + dz * dz <= RADIUS * RADIUS && level.shouldTickBlocksAt(pos)) return true;
        }
        return false;
    }

    public void save(ValueOutput output) {
        output.putInt("ShiftStart", start);
        output.putInt("ShiftEnd", end);
        output.store("MusicRoll", ItemResource.OPTIONAL_CODEC, roll.getResource(0));
    }

    public void load(ValueInput input) {
        start = Math.floorMod(input.getIntOr("ShiftStart", 6), 24);
        end = Math.floorMod(input.getIntOr("ShiftEnd", 18), 24);
        var music = input.read("MusicRoll", ItemResource.OPTIONAL_CODEC).orElse(ItemResource.EMPTY);
        if (roll.isValid(0, music)) roll.set(0, music, 1);
        else roll.set(0, ItemResource.EMPTY, 0);
    }
}
