package compat.jei;

import client.guide.GuideStructure;
import client.guide.GuideStructureRenderState;
import client.gui.MachineScreen;
import client.recipe.RecipePage;
import client.recipe.RecipePage.Mark;
import client.recipe.RecipePage.Role;
import item.StructureManualItem;
import mezz.jei.api.constants.VanillaTypes;
import mezz.jei.api.gui.builder.IRecipeLayoutBuilder;
import mezz.jei.api.gui.builder.ITooltipBuilder;
import mezz.jei.api.gui.ingredient.IRecipeSlotDrawable;
import mezz.jei.api.gui.ingredient.IRecipeSlotsView;
import mezz.jei.api.gui.inputs.IJeiGuiEventListener;
import mezz.jei.api.gui.widgets.IRecipeExtrasBuilder;
import mezz.jei.api.gui.widgets.IRecipeWidget;
import mezz.jei.api.helpers.IJeiHelpers;
import mezz.jei.api.ingredients.IIngredientRenderer;
import mezz.jei.api.recipe.IFocusGroup;
import mezz.jei.api.recipe.RecipeIngredientRole;
import mezz.jei.api.recipe.category.AbstractRecipeCategory;
import mezz.jei.api.recipe.types.IRecipeType;
import net.minecraft.ChatFormatting;
import net.minecraft.client.Minecraft;
import net.minecraft.client.gui.Font;
import net.minecraft.client.gui.GuiGraphicsExtractor;
import net.minecraft.client.gui.navigation.ScreenPosition;
import net.minecraft.client.gui.navigation.ScreenRectangle;
import net.minecraft.client.renderer.RenderPipelines;
import net.minecraft.client.resources.sounds.SimpleSoundInstance;
import net.minecraft.core.BlockPos;
import net.minecraft.network.chat.Component;
import net.minecraft.resources.Identifier;
import net.minecraft.sounds.SoundEvents;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.TooltipFlag;
import org.joml.Matrix4f;
import org.joml.Vector3f;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.WeakHashMap;

/**
 * The structure page of every large machine, in the look of the machine pages: one large dark
 * screen with the machine in it, a size selector where supported, a layer selector and formed toggle, then every block
 * the machine needs as inputs and a structure manual as the product. Scrolling over the screen
 * zooms, dragging turns it, and clicking a block outlines and names it. Encoding the page in an
 * AE2 pattern encoding terminal gives a processing pattern from the blocks to one manual, for
 * ordering a whole machine as one fake craft.
 */
final class StructureCategory extends AbstractRecipeCategory<StructureCategory.Page> {
    /** One large machine, by guide structure name. */
    record Page(String name, List<Integer> lengths, int defaultLength) {
        GuideStructure structure(int length) {
            return length < 0 ? GuideStructure.get(name) : GuideStructure.get(name, length);
        }

        /** Keep each material in the same slot as the machine changes size. */
        List<ItemStack> catalog() {
            Map<Item, ItemStack> kinds = new LinkedHashMap<>();
            for (ItemStack stack : materials(structure(defaultLength))) kinds.put(stack.getItem(), stack);
            for (int length : lengths) {
                if (length == defaultLength) continue;
                for (ItemStack stack : materials(structure(length))) kinds.putIfAbsent(stack.getItem(), stack);
            }
            return List.copyOf(kinds.values());
        }
    }

    static final IRecipeType<Page> TYPE = IRecipeType.create(Identifier.parse("iuce:structure"), Page.class);
    static final List<String> NAMES = List.of("ore_plant", "rolling_mill", "twin_screw_extruder", "bio_ethylene_plant",
        "carbide_furnace_plant", "coke_oven_battery", "waste_heat_power_plant", "pumpjack", "atmospheric_distillation_tower", "ethylene_cracker", "polyolefin_complex", "chlor_alkali_vcm_complex",
        "blown_film_tower", "extrusion_line", "injection_island", "polyester_complex", "ssp_tower",
        "biaxial_orientation_line", "spinning_tower", "coating_line", "recycling_center",
        "fission_power_plant", "aurora_tower", "container_dock");

    private static final int PAD = RecipePage.PAD, WIDTH = 178, VIEW_W = WIDTH - 2 * PAD, VIEW_H = 126;
    private static final int TOP = PAD, BAR_Y = TOP + VIEW_H + 3, BAR_H = 12, PER_ROW = 7;
    private static final int TITLE_H = 16, SIZE_Y = TOP + TITLE_H + 1, SIZE_H = BAR_H + 2;
    private static final int GRID_X = PAD + 2, GRID_Y = BAR_Y + BAR_H + 5;
    private static final int OUT_X = WIDTH - PAD - 2 - 16;
    private static final float PITCH = 30;
    private static final Identifier BTN = Identifier.parse("iuce:jei/button"), BTN_HOVER = Identifier.parse("iuce:jei/button_hover"),
        BTN_ON = Identifier.parse("iuce:jei/button_on"), BTN_OFF = Identifier.parse("iuce:jei/button_off");
    private static final int TEXT = 0xFFE0E6EA, ACCENT = 0xFFFFD84A;

    // the controls under the screen: [<] layer [>] [auto] ......... [formed]
    private static final int PREV_X = PAD, BTN_W = 12, LABEL_W = 60;
    private static final int NEXT_X = PREV_X + BTN_W + LABEL_W, AUTO_X = NEXT_X + BTN_W + 3, AUTO_W = 30;
    private static final int FORM_W = 44, FORM_X = WIDTH - PAD - FORM_W;
    private static final int SIZE_NEXT_X = WIDTH - PAD - 5 - BTN_W;

    private final int rows;
    private final IIngredientRenderer<ItemStack> materialRenderer;
    private final Map<IRecipeSlotDrawable, ItemStack> selectedMaterials = new WeakHashMap<>();

    StructureCategory(IJeiHelpers helpers) {
        this(helpers, rows());
    }

    private StructureCategory(IJeiHelpers helpers, int rows) {
        super(TYPE, Component.translatable("jei.iuce.structure"),
            helpers.getGuiHelper().createDrawableItemStack(new ItemStack(item.ModItems.STRUCTURE_MANUAL.get())),
            WIDTH, GRID_Y + rows * 18 + PAD);
        this.rows = rows;
        this.materialRenderer = new MaterialRenderer(helpers.getIngredientManager().getIngredientRenderer(VanillaTypes.ITEM_STACK));
    }

    static List<Page> pages() {
        List<Page> pages = new ArrayList<>();
        for (String name : NAMES) {
            if (GuideStructure.get(name) == null) continue;
            int[] range = GuideStructure.lengths(name);
            if (range == null) {
                pages.add(new Page(name, List.of(-1), -1));
                continue;
            }
            List<Integer> lengths = new ArrayList<>();
            for (int length = range[0]; length <= range[1]; length += range[3]) {
                if (GuideStructure.buildable(name, length)) lengths.add(length);
            }
            if (!lengths.isEmpty()) {
                int defaultLength = lengths.contains(range[2]) ? range[2] : lengths.getFirst();
                pages.add(new Page(name, List.copyOf(lengths), defaultLength));
            }
        }
        return pages;
    }

    private static int rows() {
        int kinds = 1;
        for (Page page : pages()) kinds = Math.max(kinds, page.catalog().size());
        return Math.max(1, (kinds + PER_ROW - 1) / PER_ROW);
    }

    /** Every block of the machine, controller included, with its count. */
    private static List<ItemStack> materials(GuideStructure structure) {
        return structure == null ? List.of() : structure.materials(structure.sizeY);
    }

    private int outY() { return GRID_Y + (rows * 18 - 18) / 2; }

    @Override
    public boolean needsRecipeBorder() {
        return false;
    }

    @Override
    public void setRecipe(IRecipeLayoutBuilder builder, Page page, IFocusGroup focus) {
        List<ItemStack> catalog = page.catalog();
        for (int i = 0; i < catalog.size(); i++) {
            builder.addInputSlot(GRID_X + (i % PER_ROW) * 18, GRID_Y + (i / PER_ROW) * 18)
                .setCustomRenderer(VanillaTypes.ITEM_STACK, materialRenderer).add(catalog.get(i))
                .addRichTooltipCallback((slot, tooltip) -> slot.getDisplayedItemStack().ifPresent(stack ->
                    tooltip.add(Component.translatable("jei.iuce.structure.required", stack.getCount()).withStyle(ChatFormatting.GRAY))));
        }
        builder.addOutputSlot(OUT_X, outY()).add(StructureManualItem.of(page.name()))
            .addRichTooltipCallback((view, tooltip) ->
                tooltip.add(Component.translatable("jei.iuce.structure.manual").withStyle(ChatFormatting.AQUA)));
    }

    @Override
    public void createRecipeExtras(IRecipeExtrasBuilder builder, Page page, IFocusGroup focus) {
        if (page.structure(page.defaultLength()) == null) return;
        Viewer viewer = new Viewer(page, builder.getRecipeSlots().getSlots(RecipeIngredientRole.INPUT), focus);
        builder.addWidget(viewer);
        builder.addGuiEventListener(viewer);
    }

    @Override
    public void onDisplayedIngredientsUpdate(Page page, List<IRecipeSlotDrawable> slots, IFocusGroup focus) {
        // JEI clears display overrides when it cycles ingredients. Restore this layout's material counts.
        for (IRecipeSlotDrawable slot : slots) {
            ItemStack selected = selectedMaterials.get(slot);
            if (selected != null) applyMaterial(slot, selected);
        }
    }

    private static void applyMaterial(IRecipeSlotDrawable slot, ItemStack stack) {
        if (ItemStack.matches(slot.getDisplayedItemStack().orElse(ItemStack.EMPTY), stack)) return;
        slot.clearDisplayOverrides();
        var display = slot.createDisplayOverrides();
        if (!stack.isEmpty()) display.add(stack);
    }

    @Override
    public void draw(Page page, IRecipeSlotsView slots, GuiGraphicsExtractor g, double mouseX, double mouseY) {
        RecipePage.panel(g, getWidth(), getHeight());
        List<Mark> marks = new ArrayList<>();
        int kinds = slots.getSlotViews(RecipeIngredientRole.INPUT).size();
        for (int i = 0; i < kinds; i++) marks.add(new Mark(GRID_X + (i % PER_ROW) * 18, GRID_Y + (i / PER_ROW) * 18, Role.INPUT));
        marks.add(new Mark(OUT_X, outY(), Role.OUTPUT));
        RecipePage.slots(g, marks);
        // an arrow from the blocks to the manual
        int ax = GRID_X + PER_ROW * 18 + 2, end = OUT_X - 5, ay = outY() + 7;
        if (end - ax > 6) {
            g.fill(ax, ay, end - 3, ay + 2, MachineScreen.LABEL);
            for (int i = 0; i < 4; i++) g.fill(end - 4 + i, ay - 3 + i, end - 3 + i, ay + 5 - i, MachineScreen.LABEL);
        }
    }

    private static float fit(Vector3f size, int width, int height) {
        float diagonal = (float) Math.sqrt(size.x * size.x + size.z * size.z);
        float tall = size.y + diagonal * 0.5f;
        return Math.min((width - 6) / diagonal, (height - 6) / tall);
    }

    /** Fit the exact block count inside the slot even for the largest structures. */
    private record MaterialRenderer(IIngredientRenderer<ItemStack> vanilla) implements IIngredientRenderer<ItemStack> {
        @Override
        public void render(GuiGraphicsExtractor g, ItemStack stack) {
            Font font = vanilla.getFontRenderer(Minecraft.getInstance(), stack);
            String count = Integer.toString(stack.getCount());
            int width = font.width(count);
            if (width <= 16) {
                vanilla.render(g, stack);
                return;
            }
            g.fakeItem(stack, 0, 0);
            var pose = g.pose();
            pose.pushMatrix();
            pose.translate(1, 9);
            pose.scale(16f / width);
            g.text(font, count, 0, 0, 0xFFFFFFFF, true);
            pose.popMatrix();
        }

        @Override
        public List<Component> getTooltip(ItemStack stack, TooltipFlag flags) {
            return vanilla.getTooltip(stack, flags);
        }
    }

    /**
     * The machine screen of one shown page and its controls. JEI builds one per recipe layout, so
     * the chosen layer, zoom, turn and outlined block last while the page is open.
     */
    private final class Viewer implements IRecipeWidget, IJeiGuiEventListener {
        private final Page page;
        private final Component title;
        private final String sizeKey;
        private final List<IRecipeSlotDrawable> materialSlots;
        private final List<Item> materialItems;
        private GuideStructure structure;
        private int sizeIndex;
        private int totalBlocks;
        /** Layers shown, or 0 for the automatic build-up. */
        private int layers;
        private boolean formed;
        private float zoom = 1;
        /** Turn set by dragging, or NaN while the view still turns by itself. */
        private float yaw = Float.NaN;
        private float pitch = PITCH;
        private boolean dragged;
        private BlockPos picked;
        private float displayedYaw;
        private int displayedLayers;
        Viewer(Page page, List<IRecipeSlotDrawable> materialSlots, IFocusGroup focus) {
            this.page = page;
            this.title = switch (page.name()) {
                case "ore_plant", "rolling_mill" -> Component.translatable("jei.iuce.structure." + page.name());
                default -> StructureManualItem.controller(page.name()).getHoverName();
            };
            this.sizeKey = GuideStructure.growsUpward(page.name()) ? "jei.iuce.structure.height" : "jei.iuce.structure.length";
            this.materialSlots = materialSlots;
            this.materialItems = materialSlots.stream().map(slot -> slot.getItemStacks().findFirst().orElseThrow().getItem()).toList();

            int initial = page.lengths().indexOf(page.defaultLength());
            List<Item> focused = focus.getItemStackFocuses(RecipeIngredientRole.INPUT)
                .map(entry -> entry.getTypedValue().getIngredient().getItem()).toList();
            if (!focused.isEmpty() && !containsMaterial(initial, focused)) {
                for (int i = 0; i < page.lengths().size(); i++) {
                    if (containsMaterial(i, focused)) {
                        initial = i;
                        break;
                    }
                }
            }
            selectSize(initial);
        }

        private boolean containsMaterial(int index, List<Item> focused) {
            return materials(page.structure(page.lengths().get(index))).stream().anyMatch(stack -> focused.contains(stack.getItem()));
        }

        private boolean adjustable() { return page.lengths().size() > 1; }

        private void selectSize(int index) {
            boolean allLayers = structure != null && layers == structure.sizeY;
            sizeIndex = index;
            structure = page.structure(page.lengths().get(index));
            layers = allLayers ? structure.sizeY : Math.min(layers, structure.sizeY);
            formed = formed && canForm();
            displayedLayers = shownLayers();
            picked = null;

            Map<Item, ItemStack> counts = new LinkedHashMap<>();
            totalBlocks = 0;
            for (ItemStack stack : materials(structure)) {
                counts.put(stack.getItem(), stack);
                totalBlocks += stack.getCount();
            }
            for (int i = 0; i < materialSlots.size(); i++) {
                IRecipeSlotDrawable slot = materialSlots.get(i);
                ItemStack stack = counts.getOrDefault(materialItems.get(i), ItemStack.EMPTY);
                selectedMaterials.put(slot, stack);
                applyMaterial(slot, stack);
            }
        }

        private boolean canForm() { return structure.model() != null; }

        private int shownLayers() {
            if (formed) return structure.sizeY;
            if (layers > 0) return layers;
            // the build-up adds one layer a second and holds the finished machine for two
            int cycle = structure.sizeY + 2;
            return Math.min(structure.sizeY, (int) ((System.currentTimeMillis() / 1000L) % cycle) + 1);
        }

        private float currentYaw() {
            return Float.isNaN(yaw) ? 225 + (System.currentTimeMillis() % 24000L) * 0.015f : yaw;
        }

        private float scale() {
            Vector3f[] e = structure.extent(formed);
            return fit(new Vector3f(e[1]).sub(e[0]), VIEW_W - 2, TOP + VIEW_H - 1 - modelTop()) * zoom;
        }

        private Vector3f centre() {
            Vector3f[] e = structure.extent(formed);
            return new Vector3f(e[0]).add(e[1]).mul(0.5f);
        }

        private int modelTop() { return TOP + TITLE_H + (adjustable() ? SIZE_H : 0); }

        private boolean inView(double x, double y) {
            return RecipePage.over(x, y, PAD + 1, modelTop(), VIEW_W - 2, TOP + VIEW_H - 1 - modelTop());
        }

        private Component sizeLabel(int index) {
            return Component.translatable(sizeKey, page.lengths().get(index));
        }

        private int sizeLabelWidth(Font font) {
            return Math.max(font.width(sizeLabel(0)), font.width(sizeLabel(page.lengths().size() - 1))) + 10;
        }

        @Override
        public ScreenPosition getPosition() {
            return new ScreenPosition(0, 0);
        }

        @Override
        public ScreenRectangle getArea() {
            // JEI passes listener coordinates relative to this area's origin.
            return new ScreenRectangle(0, 0, WIDTH, BAR_Y + BAR_H);
        }

        @Override
        public void drawWidget(GuiGraphicsExtractor g, double mouseX, double mouseY) {
            MachineScreen.inset(g, PAD, TOP, VIEW_W, VIEW_H, MachineScreen.SCREEN);
            g.fillGradient(PAD + 1, modelTop(), PAD + VIEW_W - 1, TOP + VIEW_H - 1, 0xFF34424D, 0xFF161B20);
            int shown = shownLayers();
            displayedLayers = shown;
            displayedYaw = currentYaw();
            float spin = formed ? (System.currentTimeMillis() % 36000L) * 0.06f : 0;
            // picture-in-picture views are placed in screen space, so the page's offset is added here
            var pose = g.pose();
            int ox = Math.round(pose.m20()), oy = Math.round(pose.m21());
            g.submitPictureInPictureRenderState(new GuideStructureRenderState(structure, shown, formed, centre(),
                displayedYaw, pitch, spin, ox + PAD + 1, oy + modelTop(), ox + PAD + VIEW_W - 1, oy + TOP + VIEW_H - 1,
                scale(), !formed && picked != null && picked.getY() < shown ? picked : null, g.peekScissorStack()));

            Font font = Minecraft.getInstance().font;
            String name = title.getString();
            int titleWidth = VIEW_W - 10;
            if (font.width(name) > titleWidth) name = font.plainSubstrByWidth(name, titleWidth - font.width("…")) + "…";
            g.text(font, name, PAD + 5, TOP + 4, TEXT, true);
            g.fill(PAD + 1, SIZE_Y - 2, PAD + VIEW_W - 1, SIZE_Y - 1, 0xFF394653);
            if (picked != null && !formed) {
                var state = structure.stateAt(picked);
                if (state != null) g.text(font, state.getBlock().getName(), PAD + 4, TOP + VIEW_H - 11, ACCENT, true);
            }
            if (adjustable()) {
                int labelWidth = sizeLabelWidth(font);
                int left = SIZE_NEXT_X - labelWidth - BTN_W;
                button(g, font, left, SIZE_Y, BTN_W, Component.literal("<"), false, mouseX, mouseY, sizeIndex > 0);
                Component size = sizeLabel(sizeIndex);
                g.text(font, size, left + BTN_W + (labelWidth - font.width(size)) / 2, SIZE_Y + 2, ACCENT, true);
                button(g, font, SIZE_NEXT_X, SIZE_Y, BTN_W, Component.literal(">"), false, mouseX, mouseY, sizeIndex + 1 < page.lengths().size());
            }

            button(g, font, PREV_X, BAR_Y, BTN_W, Component.literal("<"), false, mouseX, mouseY, !formed);
            Component label = Component.translatable("jei.iuce.structure.layer", shown, structure.sizeY);
            g.text(font, label, PREV_X + BTN_W + (LABEL_W - font.width(label)) / 2, BAR_Y + 2, MachineScreen.LABEL, false);
            button(g, font, NEXT_X, BAR_Y, BTN_W, Component.literal(">"), false, mouseX, mouseY, !formed);
            button(g, font, AUTO_X, BAR_Y, AUTO_W, Component.translatable("jei.iuce.structure.auto"), layers == 0 && !formed,
                mouseX, mouseY, !formed);
            if (canForm()) {
                button(g, font, FORM_X, BAR_Y, FORM_W, Component.translatable("jei.iuce.structure.formed"), formed,
                    mouseX, mouseY, true);
            }
        }

        private static void button(GuiGraphicsExtractor g, Font font, int x, int y, int w, Component text, boolean on,
                                   double mx, double my, boolean enabled) {
            boolean hover = enabled && RecipePage.over(mx, my, x, y, w, BAR_H);
            Identifier sprite = !enabled ? BTN_OFF : on ? BTN_ON : hover ? BTN_HOVER : BTN;
            g.blitSprite(RenderPipelines.GUI_TEXTURED, sprite, x, y, w, BAR_H);
            int dy = on ? 3 : 2;
            g.text(font, text, x + (w - font.width(text) + 1) / 2, y + dy, !enabled ? 0xFF7A7F86 : on ? 0xFFFFFFFF : MachineScreen.LABEL, on);
        }

        @Override
        public void getTooltip(ITooltipBuilder tooltip, double mouseX, double mouseY) {
            if (RecipePage.over(mouseX, mouseY, PAD, TOP, VIEW_W, TITLE_H)
                && Minecraft.getInstance().font.width(title) > VIEW_W - 10) tooltip.add(title);
            if (!inView(mouseX, mouseY)) return;
            tooltip.add(Component.translatable("jei.iuce.structure.size", structure.sizeX, structure.sizeY, structure.sizeZ)
                .withStyle(ChatFormatting.GRAY));
            tooltip.add(Component.translatable("jei.iuce.structure.blocks", totalBlocks).withStyle(ChatFormatting.GRAY));
            tooltip.add(Component.translatable("jei.iuce.structure.controls").withStyle(ChatFormatting.DARK_GRAY));
            tooltip.add(Component.translatable("jei.iuce.structure.hint").withStyle(ChatFormatting.AQUA));
        }

        @Override
        public boolean mouseScrolled(double mouseX, double mouseY, double dx, double dy) {
            if (!inView(mouseX, mouseY) || dy == 0) return false;
            zoom = Math.max(0.5f, Math.min(6f, zoom * (dy > 0 ? 1.15f : 1 / 1.15f)));
            return true;
        }

        @Override
        public boolean mouseDragged(double mouseX, double mouseY, int button, double dx, double dy) {
            if (button != 0 || !inView(mouseX, mouseY)) return false;
            if (Float.isNaN(yaw)) yaw = currentYaw();
            yaw += (float) dx * 1.5f;
            pitch = Math.max(-89f, Math.min(89f, pitch - (float) dy * 1.5f));
            if (Math.abs(dx) > 0.5 || Math.abs(dy) > 0.5) dragged = true;
            return true;
        }

        @Override
        public boolean mouseClicked(double mouseX, double mouseY, int button) {
            if (button != 0) return false;
            dragged = false;
            if (adjustable() && mouseY >= SIZE_Y && mouseY < SIZE_Y + BAR_H) {
                int left = SIZE_NEXT_X - sizeLabelWidth(Minecraft.getInstance().font) - BTN_W;
                if (sizeIndex > 0 && RecipePage.over(mouseX, mouseY, left, SIZE_Y, BTN_W, BAR_H)) {
                    selectSize(sizeIndex - 1);
                    return click();
                }
                if (sizeIndex + 1 < page.lengths().size() && RecipePage.over(mouseX, mouseY, SIZE_NEXT_X, SIZE_Y, BTN_W, BAR_H)) {
                    selectSize(sizeIndex + 1);
                    return click();
                }
            }
            if (canForm() && RecipePage.over(mouseX, mouseY, FORM_X, BAR_Y, FORM_W, BAR_H)) {
                formed = !formed;
                return click();
            }
            if (!formed) {
                int now = layers == 0 ? shownLayers() : layers;
                if (RecipePage.over(mouseX, mouseY, PREV_X, BAR_Y, BTN_W, BAR_H)) {
                    layers = Math.max(1, now - 1);
                    return click();
                }
                if (RecipePage.over(mouseX, mouseY, NEXT_X, BAR_Y, BTN_W, BAR_H)) {
                    layers = Math.min(structure.sizeY, now + 1);
                    return click();
                }
                if (RecipePage.over(mouseX, mouseY, AUTO_X, BAR_Y, AUTO_W, BAR_H)) {
                    layers = layers == 0 ? structure.sizeY : 0;
                    return click();
                }
            }
            return inView(mouseX, mouseY);
        }

        private static boolean click() {
            Minecraft.getInstance().getSoundManager().play(SimpleSoundInstance.forUI(SoundEvents.UI_BUTTON_CLICK, 1.0f));
            return true;
        }

        @Override
        public boolean mouseReleased(double mouseX, double mouseY, int button) {
            if (button != 0 || dragged || formed || !inView(mouseX, mouseY)) return false;
            BlockPos hit = pick(mouseX, mouseY);
            picked = hit != null && hit.equals(picked) ? null : hit;
            return true;
        }

        private Matrix4f view() {
            Vector3f c = centre();
            return new Matrix4f().rotateZ((float) Math.PI)
                .rotateX((float) Math.toRadians(-pitch)).rotateY((float) Math.toRadians(displayedYaw))
                .translate(-c.x, -c.y, -c.z);
        }

        /**
         * The shown block the mouse ray hits first: the ray through the mouse is taken back into
         * layout space and tested against each block's box, once per click and never per frame.
         */
        private BlockPos pick(double mouseX, double mouseY) {
            float s = scale();
            Matrix4f inv = view().invert();
            float vx = (float) (mouseX - (PAD + VIEW_W / 2f)) / s;
            float vy = (float) (mouseY - (modelTop() + TOP + VIEW_H - 1) / 2f) / s;
            // PictureInPictureRenderer negates the pose Z scale, so smaller view Z is nearer.
            Vector3f o = inv.transformPosition(vx, vy, -1000f, new Vector3f());
            Vector3f d = inv.transformPosition(vx, vy, 1000f, new Vector3f()).sub(o);
            int shown = displayedLayers;
            BlockPos best = null;
            float bestT = Float.MAX_VALUE;
            for (GuideStructure.Cell cell : structure.cells) {
                BlockPos p = cell.pos();
                if (p.getY() >= shown) continue;
                float t = hit(o, d, p.getX(), p.getY(), p.getZ());
                if (t >= 0 && t < bestT) {
                    bestT = t;
                    best = p;
                }
            }
            return best;
        }

        /** Entry distance of the ray o + t d into the unit box at x, y, z, or -1 for a miss. */
        private static float hit(Vector3f o, Vector3f d, int x, int y, int z) {
            float t0 = 0, t1 = Float.MAX_VALUE;
            float[] os = {o.x, o.y, o.z}, ds = {d.x, d.y, d.z}, lo = {x, y, z};
            for (int i = 0; i < 3; i++) {
                if (Math.abs(ds[i]) < 1e-7f) {
                    if (os[i] < lo[i] || os[i] > lo[i] + 1) return -1;
                    continue;
                }
                float a = (lo[i] - os[i]) / ds[i], b = (lo[i] + 1 - os[i]) / ds[i];
                if (a > b) { float k = a; a = b; b = k; }
                t0 = Math.max(t0, a);
                t1 = Math.min(t1, b);
                if (t0 > t1) return -1;
            }
            return t0;
        }
    }
}
