package client.gui;

import machine.process.DesignMenu;
import machine.process.ProgressStyle.Mode;
import net.minecraft.client.gui.GuiGraphicsExtractor;
import net.minecraft.client.gui.components.Button;
import net.minecraft.network.chat.Component;
import net.minecraft.world.entity.player.Inventory;
import recipe.ProcessRecipe;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

public final class DesignScreen extends MachineScreen<DesignMenu> {
    private static final String PICTURE = "process_design_table";
    private static final int LCD = 0xFFD3EFE0, DIM = 0xFFA4C6BB;
    private static final Window PLOTTER = new Window(45, 46, 35, 37, Mode.RIGHT, 8, false);
    private Button back, next, write, copy;

    public DesignScreen(DesignMenu menu, Inventory inventory, Component title) {
        super(menu, inventory, title, 176, DesignMenu.INVENTORY_Y + 82, PICTURE, DesignMenu.INVENTORY_Y);
    }

    @Override
    protected void init() {
        super.init();
        back = button(Component.literal("‹"), 8, 20, 18, DesignMenu.PREVIOUS);
        next = button(Component.literal("›"), 150, 20, 18, DesignMenu.NEXT);
        write = button(Component.translatable("gui.iuce.design.write"), 14, 91, 68, DesignMenu.WRITE);
        copy = button(Component.translatable("gui.iuce.design.copy"), 94, 91, 68, DesignMenu.COPY);
    }

    private Button button(Component label, int x, int y, int width, int action) {
        return addRenderableWidget(Button.builder(label, b -> minecraft.gameMode.handleInventoryButtonClick(menu.containerId, action))
            .bounds(leftPos + x, topPos + y, width, 15).build());
    }

    @Override
    protected void machine(GuiGraphicsExtractor g, int mouseX, int mouseY) {
        back.active = next.active = menu.choices.size() > 1;
        write.active = menu.canWrite();
        copy.active = menu.canCopy();
        hit(15, 43, 18, 18, List.of(Component.translatable("gui.iuce.design.blank_slot")));
        hit(15, 68, 18, 18, List.of(Component.translatable("gui.iuce.design.template_slot")));
        run(g, PICTURE + "_progress", PLOTTER, 0, 1, write.active, false);

        ProcessRecipe recipe = menu.selected();
        if (recipe == null) {
            clipped(g, Component.translatable("gui.iuce.design.no_cards"), 33, 23, 109, DIM);
            return;
        }

        var card = recipe.card().orElseThrow();
        var family = Component.translatableWithFallback("gui.iuce.design." + card.family(), card.family());
        var index = Component.literal((menu.selection() + 1) + "/" + menu.choices.size());
        int indexWidth = font.width(index);
        clipped(g, family, 32, 23, 108 - indexWidth, LCD);
        text(g, index, 143 - indexWidth, 23, DIM);

        List<Component> options = card.options().entrySet().stream().sorted(Comparator.comparing(e -> e.getKey()))
            .map(e -> (Component) Component.translatableWithFallback("gui.iuce.design." + e.getKey() + "." + e.getValue(),
                e.getKey() + " " + e.getValue())).toList();
        List<Component> all = new ArrayList<>();
        all.add(family);
        all.addAll(options);
        hit(28, 20, 120, 15, all);
        for (int i = 0; i < Math.min(2, options.size()); i++) clipped(g, options.get(i), 91, 44 + i * 10, 70, LCD);

        List<Component> results = new ArrayList<>();
        for (var output : recipe.results()) {
            var stack = output.create();
            results.add(Component.literal(stack.getCount() + " × ").append(stack.getHoverName()));
        }
        for (var output : recipe.fluidResults()) {
            results.add(Component.literal(output.amount() + " mB ").append(output.create().getHoverName()));
        }
        if (!results.isEmpty()) clipped(g, results.getFirst(), 91, 65, 70, LCD);
        var power = Component.literal(recipe.energyPerTick() + " EU/t");
        text(g, power, 91, 77, DIM);
        if (!results.isEmpty()) hit(87, 61, 77, 13, results);
    }

    private void clipped(GuiGraphicsExtractor g, Component value, int x, int y, int width, int color) {
        String name = value.getString();
        if (font.width(name) > width) name = font.plainSubstrByWidth(name, width - font.width("…")) + "…";
        text(g, Component.literal(name), x, y, color);
    }
}
