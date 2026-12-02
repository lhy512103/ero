package client.gui;

import factory.OrderBoardMenu;
import net.minecraft.client.gui.GuiGraphicsExtractor;
import net.minecraft.client.gui.components.Button;
import net.minecraft.network.chat.Component;
import net.minecraft.world.entity.player.Inventory;
import net.minecraft.world.item.ItemStack;

public final class OrderBoardScreen extends MachineScreen<OrderBoardMenu> {
    private Button deliver;

    public OrderBoardScreen(OrderBoardMenu menu, Inventory inventory, Component title) {
        super(menu, inventory, title, 196, 190, "order_board", OrderBoardMenu.INVENTORY_Y);
    }

    @Override protected void init() {
        super.init();
        titleLabelX = 20;
        deliver = addRenderableWidget(Button.builder(Component.translatable("gui.iuce.order_board.deliver"),
            button -> minecraft.gameMode.handleInventoryButtonClick(menu.containerId, 0))
            .bounds(leftPos + 53, topPos + 64, 90, 18).build());
    }

    @Override protected void containerTick() {
        super.containerTick();
        deliver.active = menu.ready();
    }

    @Override protected void machine(GuiGraphicsExtractor graphics, int mouseX, int mouseY) {
        var order = menu.order();
        var product = new ItemStack(order.product().get());
        graphics.item(product, leftPos + 16, topPos + 27);
        text(graphics, product.getHoverName(), 39, 24, 0xFFE1F6EF);
        text(graphics, Component.translatable(order.units() == 64 ? "gui.iuce.order_board.quantity" : "gui.iuce.order_board.containers",
                order.cases(), order.points()),
            39, 37, 0xFF97C9BC);
        var points = Component.translatable("gui.iuce.order_board.points", menu.points());
        text(graphics, points, 184 - font.width(points), 51, 0xFF97C9BC);
        var message = Component.translatable(switch (menu.status()) {
            case 0 -> "gui.iuce.order_board.locked";
            case 2 -> "gui.iuce.order_board.complete";
            case 3 -> "gui.iuce.order_board.recycle_full";
            default -> order.scrap() > 0 ? "gui.iuce.order_board.scrap" : "gui.iuce.order_board.supply";
        }, order.scrap());
        text(graphics, message, 12, 85, 0xFFE1F6EF);
    }
}
