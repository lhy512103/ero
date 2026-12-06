package compat.jei;

import appeng.api.parts.PartHelper;
import appeng.api.stacks.AEItemKey;
import appeng.api.stacks.GenericStack;
import appeng.core.definitions.AEParts;
import appeng.menu.MenuOpener;
import appeng.menu.locator.MenuLocators;
import appeng.menu.me.items.PatternEncodingTermMenu;
import appeng.menu.slot.FakeSlot;
import mezz.jei.api.gui.IRecipeLayoutDrawable;
import mezz.jei.api.recipe.RecipeIngredientRole;
import mezz.jei.common.Internal;
import mezz.jei.common.input.InputPhase;
import mezz.jei.common.input.UserInput;
import mezz.jei.gui.recipes.RecipesGui;
import net.minecraft.client.Minecraft;
import net.minecraft.client.MouseHandler;
import net.minecraft.client.Screenshot;
import net.minecraft.client.input.MouseButtonEvent;
import net.minecraft.client.input.MouseButtonInfo;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.network.chat.Component;
import net.minecraft.sounds.SoundEvents;
import net.minecraft.world.item.Item;
import net.minecraft.world.item.ItemStack;
import net.neoforged.fml.ModList;
import net.neoforged.neoforge.client.event.ClientTickEvent;
import net.neoforged.neoforge.client.event.sound.PlaySoundEvent;
import net.neoforged.neoforge.common.NeoForge;

import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.stream.Collectors;

/** Runs with -PguideShots=structure-interactions on a JEI-enabled test world. */
public final class StructureChecks {
    private static int ticks, step, clicks;
    private static RecipesGui gui;
    private static List<StructureCategory.Page> pages;
    private static volatile BlockPos terminalPos;

    private StructureChecks() {}

    public static void register() {
        NeoForge.EVENT_BUS.addListener(StructureChecks::tick);
        NeoForge.EVENT_BUS.addListener(StructureChecks::sound);
    }

    private static void sound(PlaySoundEvent event) {
        if (event.getOriginalSound().getIdentifier().equals(SoundEvents.UI_BUTTON_CLICK.value().location())) clicks++;
    }

    private static void tick(ClientTickEvent.Post event) {
        Minecraft minecraft = Minecraft.getInstance();
        minecraft.options.pauseOnLostFocus = false;
        require(step == 0 || minecraft.player != null, "Client disconnected during structure checks");
        if (minecraft.player == null || ++ticks < 100 || ticks % 24 != 0) return;
        switch (step++) {
            case 0 -> {
                var runtime = Internal.getJeiRuntime();
                gui = (RecipesGui) runtime.getRecipesGui();
                pages = runtime.getRecipeManager().createRecipeLookup(StructureCategory.TYPE).get().toList();
                require(pages.size() == StructureCategory.NAMES.size()
                    && pages.stream().map(StructureCategory.Page::name).distinct().count() == StructureCategory.NAMES.size(),
                    "JEI must register one page per machine");
                gui.showTypes(List.of(StructureCategory.TYPE));
                movePointerOffPreview(minecraft);
            }
            case 1 -> {
                var layout = layout();
                require(layout.getRecipe() instanceof StructureCategory.Page page && page.lengths().equals(List.of(-1)),
                    "First structure should be fixed-size");
                checkMaterials(-1);
                int before = clicks;
                click(163, 26);
                require(clicks == before, "Fixed-size preview should have no size button");
                shot(minecraft, "jei_structure_fixed");
                open("atmospheric_distillation_tower");
            }
            case 2 -> {
                checkMaterials(17);
                require(!click(heightPreviousX(minecraft), 26), "Minimum height should disable the left arrow");
                shot(minecraft, "jei_structure_tower_17");
                expectClick(163, 26);
                checkMaterials(25);
                expectClick(163, 26);
                checkMaterials(33);
                expectClick(163, 26);
                checkMaterials(49);
                expectClick(135, 138); // Formed
            }
            case 3 -> {
                checkMaterials(49); // JEI cycles its slots between test steps.
                require(!click(163, 26), "Maximum height should disable the right arrow");
                shot(minecraft, "jei_structure_tower_49_formed");
                expectClick(heightPreviousX(minecraft), 26);
                checkMaterials(33);
                expectClick(135, 138); // Parts
                expectClick(9, 138);   // Previous layer
                expectClick(81, 138);  // Next layer
                expectClick(104, 138); // Auto
                open("extrusion_line");
            }
            case 4 -> {
                checkMaterials(17);
                expectClick(163, 26);
                checkMaterials(21);
            }
            case 5 -> {
                checkMaterials(21);
                shot(minecraft, "jei_structure_extrusion_21");
                System.out.println("[StructureChecks] PASS " + pages.size() + " unique pages, fixed layout, supported heights and lengths, material counts, click sounds");
                if (ModList.get().isLoaded("ae2")) placeTerminal(minecraft);
                else minecraft.stop();
            }
            case 6 -> {
                require(terminalPos != null && PartHelper.getPart(minecraft.level, terminalPos, Direction.DOWN) != null,
                    "AE2 pattern terminal did not sync to the client");
                openTerminal(minecraft);
            }
            case 7 -> {
                require(minecraft.player.containerMenu instanceof PatternEncodingTermMenu, "AE2 pattern terminal did not open");
                open("atmospheric_distillation_tower");
            }
            case 8 -> {
                expectClick(163, 26);
                expectClick(163, 26);
                expectClick(163, 26);
                transferPattern(minecraft);
            }
            case 9 -> {
                // AE2 sends the selected materials to the server and syncs the resulting slots back.
                checkEncodedPattern(minecraft, 49);
                System.out.println("[StructureChecks] PASS AE2 pattern terminal received the selected height's exact materials");
                var world = minecraft.getSingleplayerServer();
                var playerId = minecraft.player.getUUID();
                world.execute(() -> world.getPlayerList().getPlayer(playerId).level().removeBlock(terminalPos, false));
            }
            case 10 -> minecraft.stop();
            default -> {}
        }
    }

    private static void movePointerOffPreview(Minecraft minecraft) {
        try {
            var onMove = MouseHandler.class.getDeclaredMethod("onMove", long.class, double.class, double.class);
            onMove.setAccessible(true);
            onMove.invoke(minecraft.mouseHandler, minecraft.getWindow().handle(), 12.0, 200.0);
        } catch (ReflectiveOperationException error) {
            throw new IllegalStateException(error);
        }
    }

    private static void open(String name) {
        var category = Internal.getJeiRuntime().getRecipeManager().getRecipeCategory(StructureCategory.TYPE);
        var page = pages.stream().filter(entry -> entry.name().equals(name)).findFirst().orElseThrow();
        gui.showRecipes(category, List.of(page), List.of());
    }

    public static void captureStage4(Minecraft minecraft, int step) {
        if (step == 1) {
            var runtime = Internal.getJeiRuntime();
            gui = (RecipesGui) runtime.getRecipesGui();
            pages = runtime.getRecipeManager().createRecipeLookup(StructureCategory.TYPE).get().toList();
            require(pages.size() == StructureCategory.NAMES.size(), "Every structure must have a JEI page");
            open("biaxial_orientation_line");
            movePointerOffPreview(minecraft);
        } else if (step == 12) {
            checkMaterials(65);
            require(click(163, 26), "Could not select the 97-block biaxial layout");
            checkMaterials(97);
            require(click(163, 26), "Could not select the 129-block biaxial layout");
            checkMaterials(129);
            require(click(135, 138), "Could not display the formed biaxial layout");
        } else if (step == 20) {
            checkMaterials(129);
            shot(minecraft, "jei_stage4_biaxial_129");
            System.out.println("[StructureChecks] PASS Stage 4 structures and biaxial lengths 65, 97 and 129");
        }
    }

    private static void placeTerminal(Minecraft minecraft) {
        var world = minecraft.getSingleplayerServer();
        var playerId = minecraft.player.getUUID();
        world.execute(() -> {
            var player = world.getPlayerList().getPlayer(playerId);
            var level = player.level();
            BlockPos pos = player.blockPosition().above(2);
            while (!level.isEmptyBlock(pos)) pos = pos.above();
            require(PartHelper.setPart(level, pos, Direction.DOWN, player, AEParts.PATTERN_ENCODING_TERMINAL.asItem()) != null,
                "Failed to place the AE2 terminal");
            terminalPos = pos;
        });
    }

    private static void openTerminal(Minecraft minecraft) {
        var world = minecraft.getSingleplayerServer();
        var playerId = minecraft.player.getUUID();
        world.execute(() -> {
            var player = world.getPlayerList().getPlayer(playerId);
            var part = PartHelper.getPart(AEParts.PATTERN_ENCODING_TERMINAL.asItem(), player.level(), terminalPos, Direction.DOWN);
            require(MenuOpener.open(PatternEncodingTermMenu.TYPE, player, MenuLocators.forPart(part)), "Failed to open the AE2 terminal");
        });
    }

    @SuppressWarnings("removal")
    private static void transferPattern(Minecraft minecraft) {
        var menu = (PatternEncodingTermMenu) minecraft.player.containerMenu;
        var layout = layout();
        var runtime = Internal.getJeiRuntime();
        var category = runtime.getRecipeManager().getRecipeCategory(StructureCategory.TYPE);
        var handler = runtime.getRecipeTransferManager().getRecipeTransferHandler(menu, category).orElseThrow();
        var page = (StructureCategory.Page) layout.getRecipe();
        require(handler instanceof StructurePatternTransfer, "JEI did not select the structure-specific transfer handler");
        require(handler.transferRecipe(menu, page, layout.getRecipeSlotsView(), minecraft.player, false, true) == null,
            "JEI could not send materials to the terminal");
    }

    private static void checkEncodedPattern(Minecraft minecraft, int length) {
        var menu = (PatternEncodingTermMenu) minecraft.player.containerMenu;
        var page = (StructureCategory.Page) layout().getRecipe();
        var expected = page.structure(length).materials(length).stream()
            .collect(Collectors.toMap(stack -> AEItemKey.of(stack), stack -> (long) stack.getCount()));
        var encoded = Arrays.stream(menu.getProcessingInputSlots()).map(FakeSlot::getItem)
            .map(GenericStack::fromItemStack).filter(Objects::nonNull)
            .collect(Collectors.toMap(stack -> (AEItemKey) stack.what(), GenericStack::amount));
        require(expected.equals(encoded), "Pattern transfer sent " + encoded + ", expected " + expected);
        require(Arrays.stream(menu.getProcessingOutputSlots()).map(FakeSlot::getItem).map(GenericStack::fromItemStack)
            .filter(Objects::nonNull).anyMatch(stack -> stack.amount() == 1
                && stack.what().equals(AEItemKey.of(item.StructureManualItem.of(page.name())))), "Pattern transfer did not send the manual");
    }

    private static IRecipeLayoutDrawable<?> layout() {
        var area = gui.getArea();
        int x = area.getX() + area.getWidth() / 2;
        for (int y = area.getY(); y < area.getY() + area.getHeight(); y++) {
            var found = gui.getRecipeLayoutUnderMouse(x, y);
            if (found.isPresent()) return found.orElseThrow().getRecipeLayout();
        }
        throw new IllegalStateException("[StructureChecks] No visible JEI recipe layout");
    }

    private static void checkMaterials(int length) {
        var layout = layout();
        var page = (StructureCategory.Page) layout.getRecipe();
        var structure = page.structure(length);
        Map<Item, Integer> expected = structure.materials(structure.sizeY).stream()
            .collect(Collectors.toMap(ItemStack::getItem, ItemStack::getCount));
        var slots = layout.getRecipeSlotsView();
        Map<Item, Integer> shown = slots.getSlotViews(RecipeIngredientRole.INPUT).stream()
            .flatMap(slot -> slot.getDisplayedItemStack().stream())
            .collect(Collectors.toMap(ItemStack::getItem, ItemStack::getCount));
        require(expected.equals(shown), page.name() + " materials differ at " + length + ": " + shown);
        require(slots.getSlotViews(RecipeIngredientRole.OUTPUT).stream().anyMatch(slot -> !slot.isEmpty()),
            "Missing structure manual");
    }

    private static int heightPreviousX(Minecraft minecraft) {
        var font = minecraft.font;
        String key = "jei.iuce.structure.height";
        return 141 - Math.max(font.width(Component.translatable(key, 17)), font.width(Component.translatable(key, 49)));
    }

    private static boolean click(int x, int y) {
        var rect = layout().getRect();
        var mouse = new MouseButtonEvent(rect.getX() + x, rect.getY() + y, new MouseButtonInfo(0, 0));
        var press = UserInput.fromVanilla(mouse, false, InputPhase.PRESS).orElseThrow();
        var release = UserInput.fromVanilla(mouse, false, InputPhase.RELEASE).orElseThrow();
        var interaction = gui.getRecipeLayouts().beginInput(gui, press, Internal.getKeyMappings());
        interaction.ifPresent(input -> input.complete(release));
        return interaction.isPresent();
    }

    private static void expectClick(int x, int y) {
        int before = clicks;
        require(click(x, y), "Button click at " + x + ", " + y + " was ignored");
        require(clicks == before + 1, "Button at " + x + ", " + y + " should play one click sound");
    }

    private static void shot(Minecraft minecraft, String name) {
        Screenshot.grab(minecraft.gameDirectory, name + ".png", minecraft.getMainRenderTarget(), 1, message -> {});
    }

    private static void require(boolean condition, String message) {
        if (!condition) throw new IllegalStateException("[StructureChecks] " + message);
    }
}
