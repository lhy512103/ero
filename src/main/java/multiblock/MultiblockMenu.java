package multiblock;

import java.util.List;

import blockentity.EnergyHatchBlockEntity;
import blockentity.HatchBlockEntity;
import blockentity.PlantControllerBlockEntity;
import init.ModMenus;
import logistics.BulkStorage;
import net.minecraft.core.registries.BuiltInRegistries;
import item.MoldSlot;
import net.minecraft.network.RegistryFriendlyByteBuf;
import net.minecraft.server.level.ServerPlayer;
import net.minecraft.world.SimpleMenuProvider;
import net.minecraft.world.entity.player.Inventory;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.inventory.AbstractContainerMenu;
import net.minecraft.world.inventory.ContainerLevelAccess;
import net.minecraft.world.inventory.DataSlot;
import net.minecraft.world.inventory.Slot;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.level.block.entity.BlockEntity;
import net.neoforged.neoforge.transfer.item.ItemStacksResourceHandler;
import net.neoforged.neoforge.transfer.item.ResourceHandlerSlot;

public final class MultiblockMenu extends AbstractContainerMenu {
    public static final int WIDTH = 176, CONTROLLER_HEIGHT = 190, HATCH_HEIGHT = 172, INVENTORY_X = 8;
    public static final int HATCH_X = 63, HATCH_Y = 21, MOLD_X = 152, MOLD_Y = 21;
    public enum Kind { PLANT, MILL, INPUT, OUTPUT, ENERGY, STORAGE, CLOCK, FISSION, DOCK }
    public enum Status { CHECKING, INCOMPLETE, NO_MOLD, IDLE, BLOCKED, LOW_POWER, RUNNING, NO_UTILITY, NO_ROUTE, CHANGEOVER, OFF_SHIFT, MAIN_FEED, WAIT_NIGHT }
    public static final int ROLL_X = 145, ROLL_Y = 61;
    public static final int CLOCK_START_DOWN = 10, CLOCK_START_UP = 11, CLOCK_END_DOWN = 12, CLOCK_END_UP = 13, CLOCK_MELODY = 14;

    private final Kind kind;
    private final BlockEntity target;
    private final int machineSlots;
    /** Where the target sits; on the client the panel reads the controller's layout from there. */
    private net.minecraft.core.BlockPos pos;
    private final DataSlot status = DataSlot.standalone();
    private final DataSlot progress = DataSlot.standalone();
    private final DataSlot parallel = DataSlot.standalone();
    private final DataSlot length = DataSlot.standalone();
    private final DataSlot changeover = DataSlot.standalone();
    private final DataSlot missingInput = DataSlot.standalone();
    private final DataSlot generationLow = DataSlot.standalone(), generationHigh = DataSlot.standalone();
    private final DataSlot thermalLoad = DataSlot.standalone(), coolantLevel = DataSlot.standalone(), steamLevel = DataSlot.standalone();
    private final DataSlot unloading = DataSlot.standalone();
    private final DataSlot clockMinute = DataSlot.standalone(), shiftStart = DataSlot.standalone(), shiftEnd = DataSlot.standalone();
    private final DataSlot[] energyWords = new DataSlot[4], capacityWords = new DataSlot[4];
    private final DataSlot hatchTier = DataSlot.standalone(), generator = DataSlot.standalone();
    /** Kinds of structure block shown in the side panel; per kind: stored, fitted, wrong. */
    public static final int KINDS = 24;
    private final DataSlot[] stored = new DataSlot[KINDS], fitted = new DataSlot[KINDS], wrong = new DataSlot[KINDS];
    private final DataSlot[][] storageReadings = new DataSlot[BulkStorage.TANK_COUNT][];
    // panel buttons
    public static final int BUILD = 0, DISMANTLE = 1, SHORTER = 2, LONGER = 3;
    /** The store's slots, in panel coordinates on the materials page. */
    public static final int STORE_X = 8, STORE_Y = 22, STORE_COLS = 9;
    private final DataSlot kindCount = DataSlot.standalone();
    private int storeStart;
    /** Set by the client screen: the store's slots only show on the materials page. */
    public boolean storeShown;
    /** Set by the client screen: the mold slot only shows on the machine page. */
    public boolean machineShown = true;

    /** One slot of the material store; slots past the store's kinds stay hidden and empty. */
    public final class StoreSlot extends ResourceHandlerSlot {
        private final ItemStacksResourceHandler store;
        StoreSlot(ItemStacksResourceHandler store, int index, int x, int y) { super(store, store::set, index, x, y); this.store = store; }
        private boolean in() { return getSlotIndex() < store.size() && getSlotIndex() < kindCount(); }
        public int index() { return getSlotIndex(); }
        @Override public boolean isActive() { return in() && (target != null || storeShown); }
        @Override protected ItemStack getStackCopy() { return getSlotIndex() < store.size() ? super.getStackCopy() : ItemStack.EMPTY; }
        @Override protected void setStackCopy(ItemStack stack) { if (getSlotIndex() < store.size()) super.setStackCopy(stack); }
        @Override public boolean mayPlace(ItemStack stack) { return in() && super.mayPlace(stack); }
        @Override public boolean mayPickup(Player player) { return in() && super.mayPickup(player); }
        @Override public int getMaxStackSize() { return in() ? super.getMaxStackSize() : 0; }
        @Override public int getMaxStackSize(ItemStack stack) { return in() ? super.getMaxStackSize(stack) : 0; }
    }

    public int kindCount() { return kindCount.get(); }

    public static final int DEPOSIT = 100, WITHDRAW = 200, DEPOSIT_ALL = 300, WITHDRAW_ALL = 400;

    public static void open(Player player, BlockEntity target) {
        if (player instanceof ServerPlayer server) {
            Kind kind = kindOf(target);
            server.openMenu(new SimpleMenuProvider((id, inventory, ignored) -> new MultiblockMenu(id, inventory, target),
                target.getBlockState().getBlock().getName()), buffer -> { buffer.writeEnum(kind); buffer.writeBlockPos(target.getBlockPos()); });
        }
    }

    private static Kind kindOf(BlockEntity target) {
        return switch (target) {
            case PlantControllerBlockEntity plant -> plant.clock() != null ? Kind.CLOCK
                : plant.bulkStorage() != null ? Kind.STORAGE : plant.isMill() ? Kind.MILL
                    : plant.fission() != null ? Kind.FISSION : plant.dock() != null ? Kind.DOCK : Kind.PLANT;
            case HatchBlockEntity hatch -> hatch.isOutput() ? Kind.OUTPUT : Kind.INPUT;
            case EnergyHatchBlockEntity ignored -> Kind.ENERGY;
            default -> throw new IllegalArgumentException("Not a multiblock terminal: " + target);
        };
    }

    public MultiblockMenu(int id, Inventory inventory, RegistryFriendlyByteBuf buffer) {
        this(id, inventory, buffer.readEnum(Kind.class), null);
        this.pos = buffer.readBlockPos();
    }

    public MultiblockMenu(int id, Inventory inventory, BlockEntity target) {
        this(id, inventory, kindOf(target), target);
    }

    private MultiblockMenu(int id, Inventory playerInventory, Kind kind, BlockEntity target) {
        super(ModMenus.MULTIBLOCK.get(), id);
        this.kind = kind;
        this.target = target;
        this.pos = target == null ? net.minecraft.core.BlockPos.ZERO : target.getBlockPos();
        if (kind == Kind.INPUT || kind == Kind.OUTPUT) {
            var items = target instanceof HatchBlockEntity hatch ? hatch.getInventory() : new ItemStacksResourceHandler(9);
            for (int index = 0; index < items.size(); index++) {
                addSlot(new ResourceHandlerSlot(items, items::set, index, HATCH_X + index % 3 * 18, HATCH_Y + index / 3 * 18) {
                    @Override public boolean mayPlace(ItemStack stack) { return kind == Kind.INPUT && super.mayPlace(stack); }
                });
            }
        } else if (kind == Kind.MILL) {
            var mold = target instanceof PlantControllerBlockEntity plant ? plant.moldSlot() : new ItemStacksResourceHandler(1);
            addSlot(new MoldSlot(mold, mold::set, 0, MOLD_X, MOLD_Y) {
                @Override public boolean isActive() { return target != null || machineShown; }
            });
        } else if (kind == Kind.CLOCK) {
            var roll = target instanceof PlantControllerBlockEntity plant ? plant.clock().roll() : new ItemStacksResourceHandler(1);
            addSlot(new ResourceHandlerSlot(roll, roll::set, 0, ROLL_X, ROLL_Y) {
                @Override public boolean isActive() { return target != null || machineShown; }
                @Override public boolean mayPlace(ItemStack stack) {
                    return stack.is(item.ModItems.MUSIC_ROLL.get()) && super.mayPlace(stack);
                }
            });
        }
        storeStart = slots.size();
        if (isController(kind)) {
            ItemStacksResourceHandler store = target instanceof PlantControllerBlockEntity plant ? plant.materials()
                : new ItemStacksResourceHandler(KINDS) {
                    @Override protected int getCapacity(int index, net.neoforged.neoforge.transfer.item.ItemResource resource) { return Integer.MAX_VALUE; }
                };
            for (int i = 0; i < KINDS; i++) addSlot(new StoreSlot(store, i, STORE_X + i % STORE_COLS * 18, STORE_Y + i / STORE_COLS * 18));
        }
        machineSlots = slots.size();
        addStandardInventorySlots(playerInventory, INVENTORY_X, inventoryY(kind));
        addDataSlot(status);
        addDataSlot(progress);
        addDataSlot(parallel);
        addDataSlot(length);
        for (int offset = 0; offset < 4; offset += 2) {
            for (var words : List.of(energyWords, capacityWords)) {
                addDataSlot(words[offset] = DataSlot.standalone());
                addDataSlot(words[offset + 1] = DataSlot.standalone());
            }
        }
        if (kind == Kind.ENERGY) { addDataSlot(hatchTier); addDataSlot(generator); }
        addDataSlot(kindCount);
        for (int i = 0; i < KINDS; i++) {
            addDataSlot(stored[i] = DataSlot.standalone());
            addDataSlot(fitted[i] = DataSlot.standalone());
            addDataSlot(wrong[i] = DataSlot.standalone());
        }
        addDataSlot(changeover);
        if (kind == Kind.CLOCK) {
            addDataSlot(clockMinute);
            addDataSlot(shiftStart);
            addDataSlot(shiftEnd);
        }
        if (kind == Kind.STORAGE) {
            for (int i = 0; i < storageReadings.length; i++) {
                var reading = storageReadings[i] = new DataSlot[5];
                for (int j = 0; j < reading.length; j++) addDataSlot(reading[j] = DataSlot.standalone());
            }
        }
        addDataSlot(missingInput);
        if (kind == Kind.FISSION) {
            addDataSlot(generationLow);
            addDataSlot(generationHigh);
            addDataSlot(thermalLoad);
            addDataSlot(coolantLevel);
            addDataSlot(steamLevel);
        }
        if (kind == Kind.DOCK) addDataSlot(unloading);
        updateReadings();
    }

    public static boolean isController(Kind kind) {
        return kind == Kind.PLANT || kind == Kind.MILL || kind == Kind.STORAGE || kind == Kind.CLOCK
            || kind == Kind.FISSION || kind == Kind.DOCK;
    }
    public static int height(Kind kind) {
        return kind == Kind.FISSION || kind == Kind.DOCK ? 211 : isController(kind) ? CONTROLLER_HEIGHT : HATCH_HEIGHT;
    }
    public static int inventoryY(Kind kind) { return height(kind) - 82; }

    private void updateReadings() {
        if (target instanceof PlantControllerBlockEntity plant) {
            Status current;
            if (plant.isScanning()) current = Status.CHECKING;
            else if (!plant.isFormed()) current = Status.INCOMPLETE;
            else if (plant.clock() != null) current = plant.clock().powered() ? Status.RUNNING : Status.LOW_POWER;
            else if (plant.isAurora() && plant.getLevel() instanceof net.minecraft.server.level.ServerLevel server) {
                current = !AuroraFields.night(server) ? Status.WAIT_NIGHT : plant.isWorking() ? Status.RUNNING : Status.LOW_POWER;
            }
            else if (plant.shiftPaused()) current = Status.OFF_SHIFT;
            else if (plant.isWaitingForRoute()) current = Status.NO_ROUTE;
            else if (plant.changeoverTicks() > 0) current = Status.CHANGEOVER;
            else if (plant.isWaitingForUtilities()) current = Status.NO_UTILITY;
            else if (plant.needsMainFeed()) current = Status.MAIN_FEED;
            else if (plant.isWorking()) current = plant.isBlocked() ? Status.BLOCKED : plant.isStarved() ? Status.LOW_POWER : Status.RUNNING;
            else current = plant.isMill() && plant.getMold().isEmpty() ? Status.NO_MOLD : Status.IDLE;
            changeover.set((plant.changeoverTicks() + 19) / 20);
            missingInput.set(plant.missingInput());
            status.set(current.ordinal());
            progress.set(plant.isAurora() ? (current == Status.RUNNING ? 100 : 0) : plant.progressPercent());
            parallel.set(plant.isFormed() && !plant.isAurora() ? plant.getParallel() : 0);
            length.set(PlantControllerBlockEntity.targetLength(plant.getBlockState()));
            long[] energy = plant.hatchEnergy();
            setEnergy(energy[0], energy[1]);
            if (kind == Kind.STORAGE && plant.bulkStorage() != null) updateStorage(plant.bulkStorage());
            if (kind == Kind.CLOCK && plant.getLevel() instanceof net.minecraft.server.level.ServerLevel server) {
                clockMinute.set(ClockTowerSchedule.minute(server.getOverworldClockTime()));
                shiftStart.set(plant.clock().start());
                shiftEnd.set(plant.clock().end());
            }
            if (kind == Kind.FISSION && plant.fission() != null) {
                int generation = plant.isFormed() && !plant.shiftPaused() ? (int) plant.fission().generated() : 0;
                generationLow.set(generation & 0xffff);
                generationHigh.set(generation >>> 16);
                thermalLoad.set(plant.fission().load());
                coolantLevel.set(plant.fissionTankLevel(true));
                steamLevel.set(plant.fissionTankLevel(false));
            }
            if (kind == Kind.DOCK && plant.dock() != null) unloading.set(plant.dock().unloading() ? 1 : 0);
            var store = plant.materials();
            kindCount.set(Math.min(KINDS, store.size()));
            int i = 0;
            for (var entry : plant.progressByKind().entrySet()) {
                if (i >= KINDS) break;
                stored[i].set(store.count(entry.getKey()));
                fitted[i].set(entry.getValue()[1]);
                wrong[i].set(entry.getValue()[2]);
                i++;
            }
        } else if (target instanceof EnergyHatchBlockEntity hatch) {
            hatchTier.set(hatch.storage().getVoltage().ordinal());
            generator.set(EnergyHatchBlockEntity.generates(hatch.getBlockState()) ? 1 : 0);
            parallel.set(hatch.parallel());
            setEnergy(hatch.getEnergyStorage().getEnergyStored(), hatch.getEnergyStorage().getMaxEnergyStored());
        }
    }

    private void updateStorage(BulkStorage storage) {
        var silo = storage.silo();
        if (silo != null) {
            setStorageReading(0, BuiltInRegistries.ITEM.getId(silo.getResource().getItem()), silo.getAmount(), silo.getCapacity());
        } else {
            for (int i = 0; i < storage.tanks().size(); i++) {
                var tank = storage.tanks().get(i);
                setStorageReading(i, BuiltInRegistries.FLUID.getId(tank.getResource().getFluid()), tank.getAmount(), tank.getCapacity());
            }
        }
    }

    private void setStorageReading(int i, int id, long amount, long capacity) {
        var reading = storageReadings[i];
        reading[0].set(id);
        reading[1].set((int) (amount & 0xffff));
        reading[2].set((int) (amount >>> 16));
        reading[3].set((int) (capacity & 0xffff));
        reading[4].set((int) (capacity >>> 16));
    }

    public int storageResource(int i) { return storageReadings[i][0].get() & 0xffff; }
    public long storageAmount(int i) { return storageNumber(i, 1); }
    public long storageCapacity(int i) { return storageNumber(i, 3); }

    private long storageNumber(int i, int part) {
        var reading = storageReadings[i];
        return (reading[part].get() & 0xffffL) | ((reading[part + 1].get() & 0xffffL) << 16);
    }

    private void setEnergy(long stored, long max) {
        for (int i=0;i<4;i++) {
            energyWords[i].set((int)(stored >>> (i*16)) & 0xffff);
            capacityWords[i].set((int)(max >>> (i*16)) & 0xffff);
        }
    }

    @Override
    public void broadcastChanges() {
        updateReadings();
        super.broadcastChanges();
    }

    public int stored(int kind) { return stored[kind].get() & 0xFFFF; }
    public int fitted(int kind) { return fitted[kind].get() & 0xFFFF; }
    public int wrong(int kind) { return wrong[kind].get() & 0xFFFF; }
    public net.minecraft.core.BlockPos pos() { return pos; }

    @Override
    public boolean clickMenuButton(Player player, int button) {
        if (!(target instanceof PlantControllerBlockEntity plant) || !(player instanceof ServerPlayer server)) return false;
        if (button >= CLOCK_START_DOWN && button <= CLOCK_MELODY) {
            var clock = plant.clock();
            if (clock == null || !stillValid(player)) return false;
            if (button == CLOCK_MELODY) clock.nextMelody();
            else clock.adjust(button <= CLOCK_START_UP, button == CLOCK_START_UP || button == CLOCK_END_UP ? 1 : -1);
            return true;
        }
        switch (button) {
            case BUILD -> {
                int[] r = plant.build(player);
                server.sendOverlayMessage(net.minecraft.network.chat.Component.translatable(
                    r[1] > 0 ? "message.iuce.plant.built_missing" : "message.iuce.plant.built", r[0], r[1]));
            }
            case DISMANTLE -> {
                int[] r = plant.dismantle(player);
                server.sendOverlayMessage(net.minecraft.network.chat.Component.translatable(
                    r[1] + r[2] > 0 ? "message.iuce.plant.dismantled_overflow" : "message.iuce.plant.dismantled", r[0], r[1], r[2]));
            }
            case SHORTER -> plant.stepLength(-1);
            case LONGER -> plant.stepLength(1);
            default -> {
                int index = button % 100, action = button - index;
                var kinds = new java.util.ArrayList<>(plant.needs().keySet());
                if (index >= kinds.size()) return false;
                var item = kinds.get(index);
                int stack = item.getDefaultMaxStackSize();
                switch (action) {
                    case DEPOSIT -> plant.deposit(player, item, stack);
                    case WITHDRAW -> plant.withdraw(player, item, stack);
                    case DEPOSIT_ALL -> plant.deposit(player, item, Integer.MAX_VALUE);
                    case WITHDRAW_ALL -> plant.withdraw(player, item, Integer.MAX_VALUE);
                    default -> { return false; }
                }
            }
        }
        return true;
    }

    public Kind kind() { return kind; }
    public Status status() { return Status.values()[status.get()]; }
    public int missingInput() { return missingInput.get(); }
    public int generated() { return generationHigh.get() << 16 | generationLow.get() & 0xffff; }
    public int thermalLoad() { return thermalLoad.get(); }
    public int coolantLevel() { return coolantLevel.get(); }
    public int steamLevel() { return steamLevel.get(); }
    public boolean unloading() { return unloading.get() != 0; }
    public int changeoverSeconds() { return changeover.get(); }
    public int progress() { return progress.get(); }
    public int parallel() { return parallel.get(); }
    public int length() { return length.get(); }
    private static long reading(DataSlot[] words) {
        long value = 0;
        for (int i=0;i<words.length;i++) value |= (words[i].get() & 0xffffL) << (i*16);
        return value;
    }
    public long energy() { return reading(energyWords); }
    public long capacity() { return reading(capacityWords); }
    public energy.EUVoltage hatchVoltage() { return energy.EUVoltage.values()[hatchTier.get()]; }
    public boolean generator() { return generator.get()!=0; }
    public int clockMinute() { return clockMinute.get(); }
    public int shiftStart() { return shiftStart.get(); }
    public int shiftEnd() { return shiftEnd.get(); }

    @Override
    public ItemStack quickMoveStack(Player player, int index) {
        Slot slot = slots.get(index);
        if (!slot.hasItem() || !slot.mayPickup(player)) return ItemStack.EMPTY;
        ItemStack moving = slot.getItem();
        ItemStack original = moving.copy();
        if (index < machineSlots) {
            if (!moveItemStackTo(moving, machineSlots, slots.size(), true)) return ItemStack.EMPTY;
        } else {
            if (isController(kind) && moveItemStackTo(moving, storeStart, machineSlots, false)) {
                // went into the material store
            } else if (kind == Kind.INPUT || kind == Kind.MILL || kind == Kind.CLOCK) {
                if (!moveItemStackTo(moving, 0, storeStart, false)) return ItemStack.EMPTY;
            } else {
                int hotbar = slots.size() - 9;
                if (!(index < hotbar ? moveItemStackTo(moving, hotbar, slots.size(), false)
                    : moveItemStackTo(moving, machineSlots, hotbar, false))) return ItemStack.EMPTY;
            }
        }
        slot.setByPlayer(moving.isEmpty() ? ItemStack.EMPTY : moving);
        slot.onTake(player, moving);
        return original;
    }

    @Override
    public boolean stillValid(Player player) {
        if (target == null) return true;
        var level = target.getLevel();
        var pos = target.getBlockPos();
        return level == player.level() && !target.isRemoved() && level.hasChunkAt(pos) && level.getBlockEntity(pos) == target
            && stillValid(ContainerLevelAccess.create(level, pos), player, target.getBlockState().getBlock());
    }
}
