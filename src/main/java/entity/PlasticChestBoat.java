package entity;

import item.ModItems;
import net.minecraft.world.entity.EntityType;
import net.minecraft.world.entity.MobCategory;
import net.minecraft.world.entity.MoverType;
import net.minecraft.world.entity.vehicle.boat.ChestBoat;
import net.minecraft.world.level.Level;
import net.minecraft.world.phys.Vec3;
import net.neoforged.neoforge.registries.DeferredRegister;

public final class PlasticChestBoat extends ChestBoat {
    public static final DeferredRegister.Entities ENTITIES = DeferredRegister.createEntities("iuce");
    public static final java.util.function.Supplier<EntityType<PlasticChestBoat>> TYPE = ENTITIES.registerEntityType(
        "plastic_chest_boat", PlasticChestBoat::new, MobCategory.MISC,
        builder -> builder.noLootTable().sized(1.375F, 0.5625F).eyeHeight(0.5625F).clientTrackingRange(10));

    private boolean rowing;

    private PlasticChestBoat(EntityType<? extends ChestBoat> type, Level level) {
        super(type, level, ModItems.PLASTIC_CHEST_BOAT::get);
    }

    @Override
    public void setInput(boolean left, boolean right, boolean up, boolean down) {
        super.setInput(left, right, up, down);
        rowing = up || down;
    }

    @Override
    public void move(MoverType type, Vec3 delta) {
        if (type == MoverType.SELF && rowing && isVehicle() && isInWater()) delta = delta.multiply(1.25,1,1.25);
        super.move(type,delta);
    }
}
