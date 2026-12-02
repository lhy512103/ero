package init;

import net.neoforged.neoforge.common.ModConfigSpec;

public final class ClientOptions {
    private ClientOptions() {}

    public static final ModConfigSpec SPEC;
    public static final ModConfigSpec.BooleanValue SHOW_AURORA;

    static {
        var builder = new ModConfigSpec.Builder();
        SHOW_AURORA = builder.comment("Show the powered Aurora Tower's night sky effect").define("showAurora", true);
        SPEC = builder.build();
    }
}
