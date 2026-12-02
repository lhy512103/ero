package multiblock;

import blockentity.EnergyHatchBlockEntity;
import blockentity.PlantTankEntity;
import energy.EUVoltage;
import fluid.MachineTank;
import init.ModFluids;
import item.ModItems;
import net.minecraft.world.level.storage.ValueInput;
import net.minecraft.world.level.storage.ValueOutput;
import net.neoforged.neoforge.transfer.fluid.FluidResource;
import net.neoforged.neoforge.transfer.item.ItemResource;
import net.neoforged.neoforge.transfer.item.ItemStacksResourceHandler;
import net.neoforged.neoforge.transfer.transaction.Transaction;
import net.neoforged.neoforge.transfer.transaction.TransactionContext;

import java.util.List;

/** Gameplay fuel and coolant accounting for a formed fission power plant. */
public final class FissionCycle {
    private static final int FUEL_TICKS = 2400;
    private int fuelTicks;
    private int thermalLoad;
    private long generated;

    public static EUVoltage voltage(int size) {
        return switch (size) {
            case 17 -> EUVoltage.IV;
            case 25 -> EUVoltage.ZPM;
            case 33 -> EUVoltage.UV;
            default -> throw new IllegalArgumentException("Invalid fission plant size " + size);
        };
    }

    public long generated() { return generated; }
    public int load() { return thermalLoad; }
    public int progress() { return fuelTicks * 100 / FUEL_TICKS; }

    public void tick(int size, EnergyHatchBlockEntity output,
                     List<ItemStacksResourceHandler> fuel, List<ItemStacksResourceHandler> waste,
                     List<PlantTankEntity> coolant, List<PlantTankEntity> steam) {
        generated = 0;
        long rated = voltage(size).getMaxVoltage();
        var power = output.storage();
        long room = power.getMaxEnergyStored() - power.getEnergyStored();
        if (room == 0) {
            thermalLoad = Math.max(0, thermalLoad - 1);
            return;
        }
        if (fuelTicks == 0 && !takeFuel(fuel)) {
            thermalLoad = Math.max(0, thermalLoad - 1);
            return;
        }
        if (fuelTicks == 1 && !storeWaste(waste)) return;

        long dry = rated / 8;
        int flow = (int) (rated / EUVoltage.IV.getMaxVoltage()) * 2;
        boolean cooled = room > dry && exchange(coolant, steam, flow);
        long delivered = Math.min(room, cooled ? rated : dry);
        generated = power.addEnergy(delivered);
        output.setChanged();
        fuelTicks--;
        int target = cooled ? 55 : 90;
        thermalLoad += Integer.signum(target - thermalLoad);
    }

    /** Charges the coolant and steam sides together so a full outlet stops cooling without losing water. */
    private boolean exchange(List<PlantTankEntity> coolant, List<PlantTankEntity> steam, int amount) {
        var water = FluidResource.of(ModFluids.chemical("process_water"));
        var vapor = FluidResource.of(ModFluids.chemical("high_pressure_steam"));
        try (var tx = Transaction.openRoot()) {
            if (move(coolant, water, amount, true, tx) != 0 || move(steam, vapor, amount, false, tx) != 0) return false;
            tx.commit();
            return true;
        }
    }

    private static int move(List<PlantTankEntity> ports, FluidResource resource, int left, boolean extract, TransactionContext tx) {
        for (PlantTankEntity port : ports) {
            for (MachineTank tank : port.getTanks()) {
                if (left <= 0) return 0;
                left -= extract ? tank.extract(0, resource, left, tx) : tank.insert(0, resource, left, tx);
            }
        }
        return left;
    }

    private boolean takeFuel(List<ItemStacksResourceHandler> fuel) {
        var rod = ItemResource.of(ModItems.FUEL_ROD.get());
        try (var tx = Transaction.openRoot()) {
            for (var hatch : fuel) {
                for (int slot = 0; slot < hatch.size(); slot++) {
                    if (hatch.extract(slot, rod, 1, tx) == 1) {
                        tx.commit();
                        fuelTicks = FUEL_TICKS;
                        return true;
                    }
                }
            }
        }
        return false;
    }

    private static boolean storeWaste(List<ItemStacksResourceHandler> waste) {
        var rod = ItemResource.of(ModItems.SPENT_FUEL_ROD.get());
        try (var tx = Transaction.openRoot()) {
            for (var hatch : waste) {
                if (hatch.insert(rod, 1, tx) == 1) {
                    tx.commit();
                    return true;
                }
            }
        }
        return false;
    }

    public void save(ValueOutput out) {
        out.putInt("FissionFuel", fuelTicks);
        out.putInt("FissionLoad", thermalLoad);
    }

    public void load(ValueInput in) {
        fuelTicks = Math.clamp(in.getIntOr("FissionFuel", 0), 0, FUEL_TICKS);
        thermalLoad = Math.clamp(in.getIntOr("FissionLoad", 0), 0, 100);
    }
}
