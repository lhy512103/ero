package compat.jei;

import appeng.client.integrations.jei.transfer.EncodePatternTransferHandler;
import appeng.menu.me.items.PatternEncodingTermMenu;
import mezz.jei.api.gui.ingredient.IRecipeSlotsView;
import mezz.jei.api.recipe.RecipeIngredientRole;
import mezz.jei.api.recipe.transfer.IRecipeTransferError;
import mezz.jei.api.recipe.transfer.IRecipeTransferHandler;
import mezz.jei.api.recipe.transfer.IRecipeTransferHandlerHelper;
import mezz.jei.api.recipe.types.IRecipeType;
import mezz.jei.api.registration.IRecipeTransferRegistration;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.inventory.MenuType;

import java.util.Optional;

/** Supplies AE2 with the materials for the size selected in the JEI layout. */
final class StructurePatternTransfer implements IRecipeTransferHandler<PatternEncodingTermMenu, StructureCategory.Page> {
    private final IRecipeTransferHandlerHelper helper;
    private final EncodePatternTransferHandler<PatternEncodingTermMenu> encoder;

    private StructurePatternTransfer(IRecipeTransferHandlerHelper helper) {
        this.helper = helper;
        this.encoder = new EncodePatternTransferHandler<>(PatternEncodingTermMenu.TYPE, PatternEncodingTermMenu.class, helper);
    }

    static void register(IRecipeTransferRegistration registration) {
        registration.addRecipeTransferHandler(new StructurePatternTransfer(registration.getTransferHelper()), StructureCategory.TYPE);
    }

    @Override public Class<PatternEncodingTermMenu> getContainerClass() { return PatternEncodingTermMenu.class; }
    @Override public Optional<MenuType<PatternEncodingTermMenu>> getMenuType() { return Optional.of(PatternEncodingTermMenu.TYPE); }
    @Override public IRecipeType<StructureCategory.Page> getRecipeType() { return StructureCategory.TYPE; }

    @Override
    @SuppressWarnings("removal")
    public IRecipeTransferError transferRecipe(PatternEncodingTermMenu menu, StructureCategory.Page page, IRecipeSlotsView slots,
                                               Player player, boolean maxTransfer, boolean doTransfer) {
        // AE2 reads each slot's ingredient list when encoding, including when JEI overrides its display.
        var selected = slots.getSlotViews().stream()
            .filter(slot -> slot.getRole() != RecipeIngredientRole.INPUT || slot.getDisplayedItemStack().isPresent())
            .map(slot -> slot.getRole() == RecipeIngredientRole.INPUT
                ? helper.copyWithIngredients(slot, slot.getDisplayedItemStack().stream().toList()) : slot)
            .toList();
        return encoder.transferRecipe(menu, page, helper.createRecipeSlotsView(selected), player, maxTransfer, doTransfer);
    }
}
