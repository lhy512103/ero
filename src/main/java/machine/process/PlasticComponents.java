package machine.process;

import net.minecraft.core.component.DataComponentType;
import net.minecraft.resources.Identifier;
import net.minecraft.util.Unit;
import java.util.function.Supplier;

public final class PlasticComponents {
    private static final Identifier OLD_PE = Identifier.fromNamespaceAndPath("iuce", "bio_pe_pellet");
    private static final Identifier HDPE = Identifier.fromNamespaceAndPath("iuce", "hdpe_injection_pellet");
    public static final Supplier<DataComponentType<Unit>> DRIED = ProcessCards.REGISTER.register("dried",
        () -> DataComponentType.<Unit>builder().persistent(Unit.CODEC).build());
    public static final Supplier<DataComponentType<Identifier>> SOURCE = ProcessCards.REGISTER.register("sprue_source",
        () -> DataComponentType.<Identifier>builder().persistent(Identifier.CODEC).build());
    public static final Supplier<DataComponentType<Identifier>> PAIL_FLUID = ProcessCards.REGISTER.register("pail_fluid",
        () -> DataComponentType.<Identifier>builder().persistent(Identifier.CODEC).build());
    public static final Supplier<DataComponentType<Identifier>> STRAND_PRODUCT = ProcessCards.REGISTER.register("strand_product",
        () -> DataComponentType.<Identifier>builder()
            .persistent(Identifier.CODEC.xmap(PlasticComponents::strandProduct, PlasticComponents::strandProduct))
            .build());

    private static Identifier strandProduct(Identifier id) {
        return OLD_PE.equals(id) ? HDPE : id;
    }

    public static void initialize() {}
}
