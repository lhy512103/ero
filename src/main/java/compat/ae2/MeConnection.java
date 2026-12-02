package compat.ae2;

import blockentity.MeCouplerBlockEntity;
import net.minecraft.world.level.storage.ValueInput;
import net.minecraft.world.level.storage.ValueOutput;
import net.neoforged.fml.ModList;

/** Common-side boundary. AE2 classes stay in the implementation loaded when AE2 is present. */
public interface MeConnection {
    static MeConnection create(MeCouplerBlockEntity coupler) {
        return ModList.get().isLoaded("ae2") ? new Ae2Connection(coupler) : null;
    }

    void load(ValueInput input);
    void save(ValueOutput output);
    void connect();
    void disconnect();
    void cancelCrafting();
    boolean online();
    void transfer();
}
