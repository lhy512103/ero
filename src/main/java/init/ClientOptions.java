package init;

import net.neoforged.neoforge.common.ModConfigSpec;

public final class ClientOptions {
    private ClientOptions() {}

    public static final ModConfigSpec SPEC;
    public static final ModConfigSpec.BooleanValue SHOW_AURORA;

    public static final ModConfigSpec.BooleanValue SHOW_STRUCTURE_PREVIEWS;
    public static final ModConfigSpec.BooleanValue SHOW_FORMED_MODELS;

    static {
        var builder = new ModConfigSpec.Builder();
        SHOW_AURORA = builder.comment("Show the powered Aurora Tower's night sky effect").define("showAurora", true);
        SHOW_STRUCTURE_PREVIEWS = builder.comment("Draw unfinished structures in the world").define("showStructurePreviews", true);
        SHOW_FORMED_MODELS = builder.comment("Draw assembled multiblock models in the world").define("showFormedModels", true);
        SPEC = builder.build();
    }
}
