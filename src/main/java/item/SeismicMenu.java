package item;

import init.ModMenus;
import net.minecraft.network.FriendlyByteBuf;
import net.minecraft.network.RegistryFriendlyByteBuf;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.world.entity.player.Inventory;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.inventory.AbstractContainerMenu;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.ChunkPos;
import world.OilReservoirData;

/**
 * The seismic scanner's map screen. It has no slots: the server surveys the chunks once when the
 * scanner is used and sends the result along with the open request, so the map is a snapshot.
 */
public class SeismicMenu extends AbstractContainerMenu {

    /**
     * The reservoirs of the {@link #SIZE} x {@link #SIZE} chunks centred on chunk cx, cz, row by row
     * from the north-west corner. A type of -1 means the chunk has no reservoir.
     */
    public record Survey(int cx, int cz, byte[] types, long[] amounts, long[] floors) {
        public static final int SIZE = 2 * SeismicScannerItem.RADIUS + 1;
        /** Initial reserves run from 2 000 000 to 10 000 000 mB (see OilReservoirData.natural). */
        public static final long FULL = 10_000_000L;

        public static Survey scan(ServerLevel level, ChunkPos centre) {
            OilReservoirData data = OilReservoirData.get(level);
            int cells = SIZE * SIZE, r = SIZE / 2;
            byte[] types = new byte[cells];
            long[] amounts = new long[cells], floors = new long[cells];
            for (int j = 0; j < SIZE; j++) for (int i = 0; i < SIZE; i++) {
                int index = j * SIZE + i;
                var reservoir = data.current(level, new ChunkPos(centre.x() + i - r, centre.z() + j - r));
                types[index] = reservoir == null ? -1 : (byte) reservoir.type().ordinal();
                if (reservoir != null) { amounts[index] = reservoir.amount(); floors[index] = reservoir.floor(); }
            }
            return new Survey(centre.x(), centre.z(), types, amounts, floors);
        }

        public void write(FriendlyByteBuf buf) {
            buf.writeVarInt(cx);
            buf.writeVarInt(cz);
            for (int index = 0; index < types.length; index++) {
                buf.writeByte(types[index]);
                if (types[index] >= 0) { buf.writeVarLong(amounts[index]); buf.writeVarLong(floors[index]); }
            }
        }

        public static Survey read(FriendlyByteBuf buf) {
            int cx = buf.readVarInt(), cz = buf.readVarInt(), cells = SIZE * SIZE;
            byte[] types = new byte[cells];
            long[] amounts = new long[cells], floors = new long[cells];
            int kinds = OilReservoirData.Type.values().length;
            for (int index = 0; index < cells; index++) {
                byte type = buf.readByte();
                if (type < -1 || type >= kinds) throw new IllegalArgumentException("Bad reservoir type " + type);
                types[index] = type;
                if (type >= 0) { amounts[index] = buf.readVarLong(); floors[index] = buf.readVarLong(); }
            }
            return new Survey(cx, cz, types, amounts, floors);
        }

        /** The cell of column i (west to east) and row j (north to south). */
        public int index(int i, int j) { return j * SIZE + i; }

        public int type(int index) { return types[index]; }

        public long amount(int index) { return amounts[index]; }

        public long floor(int index) { return floors[index]; }

        public int tier(int index) { return tier(amounts[index], floors[index]); }

        /** 0: down to its floor; 1-3: low, medium and rich reserves. */
        public static int tier(long amount, long floor) {
            if (amount <= floor) return 0;
            double part = (double) amount / FULL;
            return part < 0.35 ? 1 : part < 0.65 ? 2 : 3;
        }

        /** The cell with the largest reserve, or -1 when there is none. */
        public int best() {
            int best = -1;
            for (int index = 0; index < types.length; index++) {
                if (types[index] >= 0 && (best < 0 || amounts[index] > amounts[best])) best = index;
            }
            return best;
        }
    }

    private final Survey survey;

    public SeismicMenu(int id, Inventory inventory, RegistryFriendlyByteBuf buf) {
        this(id, inventory, Survey.read(buf));
    }

    public SeismicMenu(int id, Inventory inventory, Survey survey) {
        super(ModMenus.SEISMIC_SCANNER.get(), id);
        this.survey = survey;
    }

    public Survey survey() { return survey; }

    @Override public ItemStack quickMoveStack(Player player, int index) { return ItemStack.EMPTY; }

    @Override public boolean stillValid(Player player) { return true; }
}
