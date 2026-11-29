package logistics;

import block.ModBlocks;
import blockentity.PlantControllerBlockEntity;
import com.mojang.serialization.Codec;
import com.mojang.serialization.codecs.RecordCodecBuilder;
import fluid.MachineTank;
import fluid.MachineTanksHandler;
import net.minecraft.core.component.DataComponentType;
import net.minecraft.world.level.block.state.BlockState;
import net.neoforged.neoforge.transfer.ResourceHandler;
import net.neoforged.neoforge.transfer.fluid.FluidResource;
import net.neoforged.neoforge.transfer.item.ItemResource;
import net.neoforged.neoforge.transfer.transaction.TransactionContext;

import javax.annotation.Nullable;
import java.util.ArrayList;
import java.util.List;
import java.util.function.Supplier;

/** Storage at the base of a formed silo or tank farm. Shell blocks never own the stock. */
public final class BulkStorage {
    public static final int TANK_COUNT = 4;
    public static final int TANK_CAPACITY = 256_000_000;
    public static final long MIN_SILO_CAPACITY = 16_000_000L * 64;
    public static final Supplier<DataComponentType<Contents>> COMPONENT =
        machine.process.ProcessCards.REGISTER.register("bulk_storage", () ->
            DataComponentType.<Contents>builder().persistent(Contents.CODEC).build());

    public static void initialize() {}

    public record TankContents(int bank, FluidResource fluid, int amount) {
        static final Codec<TankContents> CODEC = RecordCodecBuilder.create(i -> i.group(
            Codec.intRange(0, TANK_COUNT - 1).fieldOf("bank").forGetter(TankContents::bank),
            FluidResource.CODEC.fieldOf("fluid").forGetter(TankContents::fluid),
            Codec.intRange(1, TANK_CAPACITY).fieldOf("amount").forGetter(TankContents::amount)
        ).apply(i, TankContents::new));
    }

    public record Contents(ItemResource item, long amount, List<TankContents> tanks) {
        public static final Contents EMPTY = new Contents(ItemResource.EMPTY, 0, List.of());
        public static final Codec<Contents> CODEC = RecordCodecBuilder.create(i -> i.group(
            ItemResource.OPTIONAL_CODEC.optionalFieldOf("item", ItemResource.EMPTY).forGetter(Contents::item),
            Codec.LONG.optionalFieldOf("amount", 0L).forGetter(Contents::amount),
            TankContents.CODEC.listOf().optionalFieldOf("tanks", List.of()).forGetter(Contents::tanks)
        ).apply(i, Contents::new));

        public boolean isEmpty() { return amount == 0 && tanks.isEmpty(); }
    }

    @Nullable private final SiloInventory silo;
    private final List<MachineTank> tanks;
    @Nullable private final ResourceHandler<FluidResource> fluidHandler;

    @Nullable
    public static BulkStorage create(PlantControllerBlockEntity controller, BlockState state) {
        if (state.is(ModBlocks.SILO_TOWER.get())) return new BulkStorage(controller, true);
        if (state.is(ModBlocks.TANK_FARM.get())) return new BulkStorage(controller, false);
        return null;
    }

    private BulkStorage(PlantControllerBlockEntity controller, boolean itemStorage) {
        if (itemStorage) {
            silo = new SiloInventory(2 * MIN_SILO_CAPACITY, () -> siloCapacity(controller), controller::setChanged);
            tanks = List.of();
            fluidHandler = null;
        } else {
            silo = null;
            tanks = new ArrayList<>(TANK_COUNT);
            for (int i = 0; i < TANK_COUNT; i++) {
                boolean gas = i < 2;
                tanks.add(new MachineTank(TANK_CAPACITY, fluid -> fluid.getFluid().getFluidType().isLighterThanAir() == gas,
                    controller::setChanged));
            }
            fluidHandler = new MachineTanksHandler(tanks, TANK_COUNT) {
                @Override
                public int extract(int index, FluidResource resource, int amount, TransactionContext transaction) {
                    return tanks.get(index).extract(0, resource, amount, transaction);
                }
            };
        }
    }

    private static long siloCapacity(PlantControllerBlockEntity controller) {
        return switch (PlantControllerBlockEntity.targetLength(controller.getBlockState())) {
            case 33 -> 20_000_000L * 64;
            case 49 -> 24_000_000L * 64;
            case 65 -> 2 * MIN_SILO_CAPACITY;
            default -> MIN_SILO_CAPACITY;
        };
    }

    @Nullable public SiloInventory silo() { return silo; }
    @Nullable public ResourceHandler<FluidResource> fluids() { return fluidHandler; }
    public List<MachineTank> tanks() { return tanks; }

    public Contents contents() {
        if (silo != null) return new Contents(silo.getResource(), silo.getAmount(), List.of());
        var stored = new ArrayList<TankContents>(TANK_COUNT);
        for (int i = 0; i < tanks.size(); i++) {
            var tank = tanks.get(i);
            if (!tank.isEmpty()) stored.add(new TankContents(i, tank.getResource(), tank.getAmount()));
        }
        return new Contents(ItemResource.EMPTY, 0, List.copyOf(stored));
    }

    public void restore(Contents contents) {
        if (silo != null) {
            silo.set(contents.item(), contents.amount());
        } else {
            for (var tank : tanks) tank.set(0, FluidResource.EMPTY, 0);
            for (var stored : contents.tanks()) {
                var tank = tanks.get(stored.bank());
                if (tank.isValid(0, stored.fluid())) tank.set(0, stored.fluid(), stored.amount());
            }
        }
    }
}
