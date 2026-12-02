package compat.ae2;

import appeng.api.config.Actionable;
import appeng.api.networking.IGrid;
import appeng.api.networking.IGridNode;
import appeng.api.networking.IManagedGridNode;
import appeng.api.networking.crafting.CalculationStrategy;
import appeng.api.networking.crafting.ICraftingLink;
import appeng.api.networking.crafting.ICraftingPlan;
import appeng.api.networking.crafting.ICraftingRequester;
import appeng.api.networking.security.IActionSource;
import appeng.api.stacks.AEItemKey;
import appeng.api.stacks.AEKey;
import appeng.api.storage.StorageHelper;
import blockentity.MeCouplerBlockEntity;
import com.google.common.collect.ImmutableSet;
import net.minecraft.core.BlockPos;
import net.minecraft.world.level.storage.ValueInput;
import net.minecraft.world.level.storage.ValueOutput;
import net.neoforged.neoforge.transfer.fluid.FluidResource;
import net.neoforged.neoforge.transfer.item.ItemResource;

import java.util.Objects;
import java.util.concurrent.CancellationException;
import java.util.concurrent.ExecutionException;
import java.util.concurrent.Future;

final class Ae2StockRequest implements ICraftingRequester {
    private final MeCouplerBlockEntity coupler;
    private final IManagedGridNode node;
    private final IActionSource source;
    private Future<ICraftingPlan> planning;
    private IGrid planningGrid;
    private ICraftingLink link;
    private ItemResource sample = ItemResource.EMPTY;
    private BlockPos destination;
    private int limit;
    private long retryAfter;

    Ae2StockRequest(MeCouplerBlockEntity coupler, IManagedGridNode node, IActionSource source) {
        this.coupler = coupler;
        this.node = node;
        this.source = source;
        node.addService(ICraftingRequester.class, this);
    }

    void configure(ItemResource nextSample, BlockPos nextDestination, int nextLimit) {
        if (sample.equals(nextSample) && Objects.equals(destination, nextDestination) && limit == nextLimit) return;
        cancel();
        sample = nextSample;
        destination = nextDestination;
        limit = nextLimit;
        retryAfter = 0;
    }

    boolean inProgress() { return link != null && !link.isCanceled() && !link.isDone(); }

    void request(IGrid grid, int amount) {
        if (inProgress() || amount <= 0 || sample.isEmpty()) return;
        var level = coupler.getLevel();
        if (level == null) return;
        var service = grid.getCraftingService();
        var key = AEItemKey.of(sample);
        if (planning != null && planningGrid != grid) cancelPlanning();
        if (planning != null) {
            if (!planning.isDone()) return;
            try {
                var plan = planning.get();
                if (!plan.simulation() && plan.finalOutput().amount() <= amount) {
                    var submitted = service.submitJob(plan, this, null, false, source);
                    if (submitted.successful()) {
                        link = submitted.link();
                        coupler.setChanged();
                    }
                }
            } catch (InterruptedException interrupted) {
                Thread.currentThread().interrupt();
            } catch (ExecutionException | CancellationException failedPlan) {
                // The next attempt can use the updated ME inventory and patterns.
            } finally {
                cancelPlanning();
                retryAfter = level.getGameTime() + 40;
            }
        } else if (level.getGameTime() >= retryAfter) {
            retryAfter = level.getGameTime() + 40;
            if (service.isCraftable(key)) {
                planningGrid = grid;
                planning = service.beginCraftingCalculation(level, () -> source, key, amount, CalculationStrategy.CRAFT_LESS);
            }
        }
    }

    void cancelPlanning() {
        if (planning != null) planning.cancel(true);
        planning = null;
        planningGrid = null;
    }

    void cancel() {
        cancelPlanning();
        if (link == null) return;
        var old = link;
        link = null;
        old.cancel();
        coupler.setChanged();
    }

    @Override public IGridNode getActionableNode() { return node.getNode(); }
    @Override public ImmutableSet<ICraftingLink> getRequestedJobs() { return inProgress() ? ImmutableSet.of(link) : ImmutableSet.of(); }

    @Override public long insertCraftedItems(ICraftingLink job, AEKey key, long amount, Actionable mode) {
        if (job != link || !(key instanceof AEItemKey item) || !sample.equals(item.toResource())) return 0;
        var cargo = coupler.cargo();
        if (!cargo.isEmpty() && (!cargo.incoming() || !cargo.item().equals(sample))) return 0;
        int accepted = (int) Math.clamp(amount, 0, Ae2Connection.ITEM_RATE - cargo.amount());
        if (mode == Actionable.MODULATE && accepted > 0) {
            coupler.setCargo(new MeCouplerBlockEntity.Cargo(sample, FluidResource.EMPTY, cargo.amount() + accepted, true));
        }
        return accepted;
    }

    @Override public void jobStateChange(ICraftingLink job) {
        if (job != link) return;
        link = null;
        coupler.setChanged();
    }

    void load(ValueInput input) {
        input.child("StockJob").ifPresent(saved -> {
            sample = saved.read("Sample", ItemResource.OPTIONAL_CODEC).orElse(ItemResource.EMPTY);
            destination = saved.read("Destination", BlockPos.CODEC).orElse(null);
            limit = saved.getIntOr("Limit", 0);
            if (!sample.isEmpty() && destination != null && limit > 0) {
                link = saved.child("Link").map(tag -> StorageHelper.loadCraftingLink(tag, this)).orElse(null);
            }
        });
    }

    void save(ValueOutput output) {
        if (!inProgress() || destination == null) return;
        var saved = output.child("StockJob");
        saved.store("Sample", ItemResource.OPTIONAL_CODEC, sample);
        saved.store("Destination", BlockPos.CODEC, destination);
        saved.putInt("Limit", limit);
        link.writeToNBT(saved.child("Link"));
    }
}
