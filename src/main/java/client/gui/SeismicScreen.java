package client.gui;

import item.SeismicMenu;
import item.SeismicMenu.Survey;
import net.minecraft.ChatFormatting;
import net.minecraft.client.gui.GuiGraphicsExtractor;
import net.minecraft.client.renderer.RenderPipelines;
import net.minecraft.network.chat.Component;
import net.minecraft.resources.Identifier;
import net.minecraft.util.Mth;
import net.minecraft.world.entity.player.Inventory;
import world.OilReservoirData;

import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * The seismic scanner's map: the 9x9 chunks around the player, north up, one cell per chunk coloured
 * by the crude it holds and shaded by what is left. The survey sweeps outward ring by ring when the
 * screen opens; the centre shows the player's heading and the richest chunk blinks. On the right a
 * seismograph scrolls above the legend and the richest chunk's position.
 * <p>
 * Textures: {@code textures/gui/seismic/}, painted by tools/art/blockbench/seismic.js.
 * </p>
 */
public class SeismicScreen extends MachineScreen<SeismicMenu> {
    private static final Identifier MAP = gui("map"), CELLS = gui("cells"), TRACE = gui("trace");
    private static final int MX = 8, MY = 18, MAP_SIZE = 109, PITCH = 12, TILE = 11;
    private static final int RX = 124, RW = 124, TRACE_W = 128;
    /** Time the sweep spends on each ring. */
    private static final int REVEAL_MS = 90;
    private static final int[] TEXT = {0xFF8A5E00, 0xFF8A1E12, 0xFF0A6474};
    private static final ChatFormatting[] TIP = {ChatFormatting.YELLOW, ChatFormatting.RED, ChatFormatting.AQUA};

    private long opened;

    public SeismicScreen(SeismicMenu menu, Inventory inventory, Component title) {
        super(menu, inventory, title, 256, 146, null, 157);
        inventoryLabel = false;
    }

    private static Identifier gui(String name) {
        return Identifier.fromNamespaceAndPath("iuce", "textures/gui/seismic/" + name + ".png");
    }

    private static String oil(int type) {
        return "oil.iuce." + OilReservoirData.Type.values()[type].name().toLowerCase(Locale.ROOT);
    }

    @Override
    protected void init() {
        super.init();
        titleLabelX = MX;
        opened = System.currentTimeMillis();
    }

    @Override
    protected void machine(GuiGraphicsExtractor g, int mouseX, int mouseY) {
        long now = System.currentTimeMillis(), elapsed = now - opened;
        Survey survey = menu.survey();
        int n = Survey.SIZE, r = n / 2;

        inset(g, leftPos + MX, topPos + MY, MAP_SIZE, MAP_SIZE, SCREEN);
        g.blit(RenderPipelines.GUI_TEXTURED, MAP, leftPos + MX, topPos + MY, 0, 0, MAP_SIZE, MAP_SIZE, MAP_SIZE, MAP_SIZE);
        int hovered = -1;
        for (int j = 0; j < n; j++) for (int i = 0; i < n; i++) {
            int ring = Math.max(Math.abs(i - r), Math.abs(j - r));
            int x = cellX(i), y = cellY(j), index = survey.index(i, j);
            if (elapsed >= (ring + 1L) * REVEAL_MS) {
                int type = survey.type(index);
                if (type >= 0) tile(g, x, y, TILE * survey.tier(index), TILE * type);
            } else if (elapsed >= (long) ring * REVEAL_MS) {
                tile(g, x, y, 66, 0);
            }
            hit(x, y, TILE, TILE, lines(survey, i, j));
            if (mouseX >= leftPos + x && mouseX < leftPos + x + TILE && mouseY >= topPos + y && mouseY < topPos + y + TILE) hovered = index;
        }
        int best = survey.best();
        boolean swept = elapsed >= (r + 1L) * REVEAL_MS;
        if (best >= 0 && swept && now / 400 % 2 == 0) tile(g, cellX(best % n), cellY(best / n), 44, 0);
        if (minecraft != null && minecraft.player != null) {
            int heading = Math.floorMod(Math.round((Mth.wrapDegrees(minecraft.player.getYRot()) + 180f) / 45f), 8);
            tile(g, cellX(r), cellY(r), TILE * heading, 33);
        }
        if (hovered >= 0) tile(g, cellX(hovered % n), cellY(hovered / n), 55, 0);
        text(g, Component.translatable("gui.iuce.seismic_scanner.centre", survey.cx(), survey.cz()), MX, MY + MAP_SIZE + 4, LABEL);

        trace(g, now);
        for (int type = 0; type < 3; type++) {
            tile(g, RX, 38 + 12 * type, TILE * 3, TILE * type);
            text(g, Component.translatable(oil(type)), RX + 15, 40 + 12 * type, TEXT[type]);
        }
        text(g, Component.translatable("gui.iuce.seismic_scanner.reserve"), RX, 76, LABEL);
        for (int tier = 0; tier < 4; tier++) tile(g, RX + 13 * tier, 86, TILE * tier, 0);

        if (best < 0) {
            text(g, Component.translatable("gui.iuce.seismic_scanner.none"), RX, 102, LABEL);
        } else {
            int type = survey.type(best), bx = survey.cx() + best % n - r, bz = survey.cz() + best / n - r;
            text(g, Component.translatable("gui.iuce.seismic_scanner.best"), RX, 102, LABEL);
            text(g, Component.translatable(oil(type)), RX, 112, TEXT[type]);
            text(g, Component.translatable("gui.iuce.seismic_scanner.position", bx * 16 + 8, bz * 16 + 8), RX, 122, LABEL);
            text(g, Component.translatable("gui.iuce.seismic_scanner.amount", survey.amount(best) / 1000), RX, 132, LABEL);
        }
    }

    private static int cellX(int i) { return MX + 1 + PITCH * i; }

    private static int cellY(int j) { return MY + 1 + PITCH * j; }

    /** A tile of the cell atlas at panel position x, y. */
    private void tile(GuiGraphicsExtractor g, int x, int y, int u, int v) {
        g.blit(RenderPipelines.GUI_TEXTURED, CELLS, leftPos + x, topPos + y, u, v, TILE, TILE, 88, 44);
    }

    /** The seismograph strip, scrolling left and wrapping around its 128 px texture. */
    private void trace(GuiGraphicsExtractor g, long now) {
        int x = leftPos + RX, y = topPos + MY;
        inset(g, x, y, RW, 16, SCREEN);
        int offset = (int) (now / 30 % TRACE_W), first = Math.min(RW, TRACE_W - offset);
        g.blit(RenderPipelines.GUI_TEXTURED, TRACE, x, y, offset, 0, first, 16, TRACE_W, 16);
        if (first < RW) g.blit(RenderPipelines.GUI_TEXTURED, TRACE, x + first, y, 0, 0, RW - first, 16, TRACE_W, 16);
    }

    private static List<Component> lines(Survey survey, int i, int j) {
        int r = Survey.SIZE / 2, x = survey.cx() + i - r, z = survey.cz() + j - r, index = survey.index(i, j);
        List<Component> lines = new ArrayList<>();
        lines.add(Component.translatable("gui.iuce.seismic_scanner.chunk", x, z));
        lines.add(Component.translatable("gui.iuce.seismic_scanner.blocks", x * 16, x * 16 + 15, z * 16, z * 16 + 15).withStyle(ChatFormatting.GRAY));
        int type = survey.type(index);
        if (type < 0) {
            lines.add(Component.translatable("gui.iuce.seismic_scanner.empty").withStyle(ChatFormatting.DARK_GRAY));
        } else {
            lines.add(Component.translatable(oil(type)).withStyle(TIP[type]));
            lines.add(Component.translatable("gui.iuce.seismic_scanner.left",
                survey.amount(index) / 1000, survey.floor(index) / 1000).withStyle(ChatFormatting.GRAY));
        }
        if (i == r && j == r) lines.add(Component.translatable("gui.iuce.seismic_scanner.you").withStyle(ChatFormatting.GREEN));
        return lines;
    }
}
