package client.gui;

import blockentity.SortingStationBlockEntity;
import logistics.SortingStationMenu;
import net.minecraft.client.gui.GuiGraphicsExtractor;
import net.minecraft.client.input.MouseButtonEvent;
import net.minecraft.client.renderer.RenderPipelines;
import net.minecraft.network.chat.Component;
import net.minecraft.resources.Identifier;
import net.minecraft.world.entity.player.Inventory;

public final class SortingStationScreen extends MachineScreen<SortingStationMenu> {
    private static final Identifier PICTURE = texture("sorting_station");

    public SortingStationScreen(SortingStationMenu menu, Inventory inventory, Component title) {
        super(menu, inventory, title, 176, 230, null, SortingStationMenu.INVENTORY_Y);
    }

    @Override
    protected void machine(GuiGraphicsExtractor graphics, int mouseX, int mouseY) {
        graphics.blit(RenderPipelines.GUI_TEXTURED, PICTURE, leftPos, topPos + TOP, 0, 0, 176, 100, 176, 100);
        for (int row = 0; row < SortingStationBlockEntity.RULES; row++) {
            boolean right = menu.right(row);
            int y = topPos + 28 + row * 18;
            graphics.text(font, Component.translatable(right ? "gui.iuce.sorting.right" : "gui.iuce.sorting.left"),
                leftPos + 48, y, 0xFFD4E7EC, false);
            graphics.fill(leftPos + 98, y + 1, leftPos + 103, y + 7, right ? 0xFF72B2D0 : 0xFF7FC585);
        }
        graphics.text(font, Component.translatable("gui.iuce.sorting.input"),
            leftPos + 32, topPos + 124, LABEL, false);
    }

    @Override
    public boolean mouseClicked(MouseButtonEvent event, boolean doubleClick) {
        double x = event.x() - leftPos, y = event.y() - topPos;
        if (event.button() == 0 && x >= 44 && x <= 106 && y >= 26 && y < 114 && minecraft.gameMode != null) {
            int rule = (int) (y - 26) / 18;
            minecraft.gameMode.handleInventoryButtonClick(menu.containerId, rule);
            return true;
        }
        return super.mouseClicked(event, doubleClick);
    }
}
