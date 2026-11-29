package compat.ae2;

import appeng.api.config.Actionable;
import appeng.api.networking.security.IActionSource;
import appeng.api.stacks.AEFluidKey;
import appeng.api.stacks.AEItemKey;
import appeng.api.stacks.AEKey;
import appeng.api.stacks.KeyCounter;
import appeng.api.storage.MEStorage;
import blockentity.PlantControllerBlockEntity;
import net.minecraft.network.chat.Component;
import net.neoforged.neoforge.transfer.ResourceHandler;
import net.neoforged.neoforge.transfer.resource.Resource;
import net.neoforged.neoforge.transfer.transaction.Transaction;

/** AE2's storage bus receives the full long count for each stock key. */
final class Ae2BulkStorage implements MEStorage {
    private final PlantControllerBlockEntity controller;

    Ae2BulkStorage(PlantControllerBlockEntity controller) { this.controller = controller; }

    private boolean accessible() { return !controller.isRemoved() && controller.isFormed(); }

    @Override public Component getDescription() { return controller.getBlockState().getBlock().getName(); }

    @Override public void getAvailableStacks(KeyCounter result) {
        if (!accessible()) return;
        var bulk = controller.bulkStorage();
        var silo = bulk.silo();
        if (silo != null && silo.getAmount() > 0) result.add(AEItemKey.of(silo.getResource()), silo.getAmount());
        for (var tank : bulk.tanks()) if (!tank.isEmpty()) result.add(AEFluidKey.of(tank.getResource()), tank.getAmount());
    }

    @Override public long insert(AEKey what, long amount, Actionable mode, IActionSource source) {
        return transfer(what, amount, mode, true);
    }

    @Override public long extract(AEKey what, long amount, Actionable mode, IActionSource source) {
        return transfer(what, amount, mode, false);
    }

    private long transfer(AEKey what, long amount, Actionable mode, boolean insert) {
        if (amount <= 0 || !accessible()) return 0;
        int count = (int) Math.min(Integer.MAX_VALUE, amount);
        var bulk = controller.bulkStorage();
        return switch (what) {
            case AEItemKey item -> transfer(bulk.silo(), item.toResource(), count, mode, insert);
            case AEFluidKey fluid -> transfer(bulk.fluids(), fluid.toResource(), count, mode, insert);
            default -> 0;
        };
    }

    private static <R extends Resource> int transfer(ResourceHandler<R> handler, R resource, int amount, Actionable mode, boolean insert) {
        if (handler == null) return 0;
        try (var tx = Transaction.openRoot()) {
            int moved = insert ? handler.insert(resource, amount, tx) : handler.extract(resource, amount, tx);
            if (mode == Actionable.MODULATE) tx.commit();
            return moved;
        }
    }
}
