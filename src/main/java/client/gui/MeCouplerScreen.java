package client.gui;

import blockentity.MeCouplerBlockEntity;
import logistics.MeCouplerMenu;
import net.minecraft.client.gui.GuiGraphicsExtractor;
import net.minecraft.client.gui.components.Button;
import net.minecraft.network.chat.Component;
import net.minecraft.world.entity.player.Inventory;

import java.util.List;
import java.util.Locale;

public final class MeCouplerScreen extends MachineScreen<MeCouplerMenu> {
    private Button lower, raise;
    public MeCouplerScreen(MeCouplerMenu menu, Inventory inventory, Component title) {
        super(menu, inventory, title, MeCouplerMenu.WIDTH, MeCouplerMenu.HEIGHT, "me_coupler", MeCouplerMenu.INVENTORY_Y);
    }

    @Override protected void init() {
        super.init();
        lower = addRenderableWidget(Button.builder(Component.literal("−"), button -> minecraft.gameMode.handleInventoryButtonClick(menu.containerId, 0))
            .bounds(leftPos + 68, topPos + 53, 16, 12).build());
        raise = addRenderableWidget(Button.builder(Component.literal("+"), button -> minecraft.gameMode.handleInventoryButtonClick(menu.containerId, 1))
            .bounds(leftPos + 145, topPos + 53, 16, 12).build());
        updateControls();
    }

    @Override protected void containerTick() {
        super.containerTick();
        updateControls();
    }

    private void updateControls() {
        lower.visible = raise.visible = menu.target() == MeCouplerBlockEntity.Target.STOCK;
        lower.active = menu.linkState() > 0 && menu.stockLimit() > 0;
        raise.active = menu.linkState() > 0 && menu.stockLimit() < 4096;
    }

    @Override protected void machine(GuiGraphicsExtractor g, int mouseX, int mouseY) {
        var status = Component.translatable("gui.iuce.me.link." + menu.linkState());
        var target = Component.translatable("gui.iuce.me.target." + menu.target().name().toLowerCase(Locale.ROOT));
        text(g, status, 69, 25, menu.linkState() == 2 ? 0xFFA0FFCB : 0xFFFFCD83);
        text(g, target, 69, 42, 0xFFD3EAE9);
        if (menu.target() == MeCouplerBlockEntity.Target.STOCK) {
            int limit = menu.stockLimit();
            var stock = limit == 0 ? Component.translatable("gui.iuce.me.stock.off") : Component.literal(Integer.toString(limit));
            text(g, stock, 115 - font.width(stock) / 2, 55, 0xFFA0FFCB);
        } else if (menu.linkState() >= 2) {
            int phase = (int) (System.currentTimeMillis() / 110 % 7);
            g.fill(leftPos + 70 + phase * 11, topPos + 56, leftPos + 75 + phase * 11, topPos + 58, 0xFF8FDADC);
        }
        hit(MeCouplerMenu.SAMPLE_X - 1, MeCouplerMenu.SAMPLE_Y - 1, 18, 18,
            List.of(Component.translatable("gui.iuce.me.sample")));
    }
}
