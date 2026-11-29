package block;

import com.mojang.serialization.MapCodec;
import net.minecraft.core.BlockPos;
import net.minecraft.core.Direction;
import net.minecraft.server.level.ServerLevel;
import net.minecraft.world.entity.Entity;
import net.minecraft.world.entity.InsideBlockEffectApplier;
import net.minecraft.world.entity.item.ItemEntity;
import net.minecraft.world.entity.player.Player;
import net.minecraft.world.item.ItemStack;
import net.minecraft.world.item.context.BlockPlaceContext;
import net.minecraft.world.level.BlockGetter;
import net.minecraft.world.level.Level;
import net.minecraft.world.level.block.Block;
import net.minecraft.world.level.block.state.BlockBehaviour;
import net.minecraft.world.level.block.state.BlockState;
import net.minecraft.world.level.block.state.StateDefinition;
import net.minecraft.world.level.block.state.properties.BlockStateProperties;
import net.minecraft.world.level.block.state.properties.BooleanProperty;
import net.minecraft.world.level.block.state.properties.EnumProperty;
import net.minecraft.world.phys.Vec3;
import net.minecraft.world.phys.shapes.CollisionContext;
import net.minecraft.world.phys.shapes.Shapes;
import net.minecraft.world.phys.shapes.VoxelShape;
import net.neoforged.neoforge.capabilities.Capabilities;
import net.neoforged.neoforge.transfer.item.ItemResource;
import net.neoforged.neoforge.transfer.transaction.Transaction;

import java.util.EnumMap;
import java.util.Map;

/**
 * Conveyor I: carries loose items (and nudges mobs) along its facing and feeds them into the
 * machine or container at its end. It has no block entity and needs no power.
 * <ul>
 * <li>Turns: a belt simply hands its items to the next belt, whichever way that one faces; a belt fed
 * only from one side shows a curved surface.</li>
 * <li>Climbing: a belt whose next belt sits one block higher turns into a ramp by itself.</li>
 * <li>Descending: a belt fed by a belt one block higher behind it turns into a down ramp.</li>
 * </ul>
 */
public class ConveyorBlock extends Block {
    public static final MapCodec<ConveyorBlock> CODEC = BlockBehaviour.simpleCodec(ConveyorBlock::new);
    public static final EnumProperty<Direction> FACING = BlockStateProperties.HORIZONTAL_FACING;
    /** True when the belt it feeds is one block higher: this belt is a ramp. */
    public static final BooleanProperty ASCENDING = BooleanProperty.create("ascending");
    /** True when the belt feeding it sits one block higher behind it: this belt is a down ramp. */
    public static final BooleanProperty DESCENDING = BooleanProperty.create("descending");
    /** Straight, or curved because items only arrive from the left or right. */
    public static final EnumProperty<ConveyorShape> SHAPE = EnumProperty.create("shape", ConveyorShape.class);
    /** Blocks per tick the belt asks for (ground friction makes the real speed about 1.5 blocks per second). */
    public static final double SPEED = 0.125;
    private final java.util.Map<Level, java.util.Map<BlockPos,Long>> nextUnit = new java.util.WeakHashMap<>();
    private record Throughput(long tick, int units) {}
    private final Map<Level, Map<BlockPos, Throughput>> fastTransfers = new java.util.WeakHashMap<>();

    private static final VoxelShape FLAT = Block.box(0, 0, 0, 16, 4, 16);
    private static final Map<Direction, VoxelShape> RAMPS = new EnumMap<>(Direction.class);
    private static final Map<Direction, VoxelShape> DOWN_RAMPS = new EnumMap<>(Direction.class);

    static {
        int[] tops = {2, 5, 8, 11};
        for (Direction direction : Direction.Plane.HORIZONTAL) {
            VoxelShape shape = Shapes.empty();
            for (int step = 0; step < 4; step++) {
                // defined for north (rising towards z = 0), then turned to the facing
                double x1 = 0, x2 = 16, z1 = 12 - step * 4, z2 = 16 - step * 4, y = tops[step];
                shape = Shapes.or(shape, switch (direction) {
                    case SOUTH -> Block.box(16 - x2, 0, 16 - z2, 16 - x1, y, 16 - z1);
                    case WEST -> Block.box(z1, 0, 16 - x2, z2, y, 16 - x1);
                    case EAST -> Block.box(16 - z2, 0, x1, 16 - z1, y, x2);
                    default -> Block.box(x1, 0, z1, x2, y, z2);
                });
            }
            RAMPS.put(direction, shape);
        }
        // a down ramp is the up ramp of the opposite direction
        for (Direction direction : Direction.Plane.HORIZONTAL) DOWN_RAMPS.put(direction, RAMPS.get(direction.getOpposite()));
    }

    public ConveyorBlock(Properties properties) {
        super(properties);
        registerDefaultState(defaultBlockState().setValue(FACING, Direction.NORTH).setValue(ASCENDING, false)
            .setValue(DESCENDING, false).setValue(SHAPE, ConveyorShape.STRAIGHT));
    }

    @Override
    protected MapCodec<? extends Block> codec() { return CODEC; }

    @Override
    protected void createBlockStateDefinition(StateDefinition.Builder<Block, BlockState> builder) {
        builder.add(FACING, ASCENDING, DESCENDING, SHAPE);
    }

    /** Runs the way the player looks; sneaking reverses it. */
    @Override
    public BlockState getStateForPlacement(BlockPlaceContext context) {
        Direction facing = context.getHorizontalDirection();
        if (context.getPlayer() != null && context.getPlayer().isShiftKeyDown()) facing = facing.getOpposite();
        return shaped(context.getLevel(), context.getClickedPos(), defaultBlockState().setValue(FACING, facing));
    }

    private static boolean feedsHigherBelt(BlockGetter level, BlockPos pos, Direction facing) {
        return level.getBlockState(pos.relative(facing).above()).getBlock() instanceof ConveyorBlock;
    }

    /** True when a belt next to {@code pos} on that side (level with it, or the ramp one below) runs towards it. */
    private static boolean fedFrom(BlockGetter level, BlockPos pos, Direction side) {
        BlockPos neighbour = pos.relative(side);
        for (BlockPos candidate : new BlockPos[]{neighbour, neighbour.below(), neighbour.above()}) {
            BlockState state = level.getBlockState(candidate);
            if (state.getBlock() instanceof ConveyorBlock && state.getValue(FACING) == side.getOpposite()) return true;
        }
        return false;
    }

    /** The state a belt facing like {@code state} takes at {@code pos}, given the belts around it. */
    public static BlockState shaped(BlockGetter level, BlockPos pos, BlockState state) {
        Direction facing = state.getValue(FACING);
        ConveyorShape shape = ConveyorShape.STRAIGHT;
        if (!fedFrom(level, pos, facing.getOpposite())) {
            boolean left = fedFrom(level, pos, facing.getCounterClockWise());
            boolean right = fedFrom(level, pos, facing.getClockWise());
            if (left != right) shape = left ? ConveyorShape.LEFT : ConveyorShape.RIGHT;
        }
        boolean ascending = feedsHigherBelt(level, pos, facing);
        BlockState behindAbove = level.getBlockState(pos.relative(facing.getOpposite()).above());
        boolean descending = !ascending && behindAbove.getBlock() instanceof ConveyorBlock && behindAbove.getValue(FACING) == facing;
        return state.setValue(ASCENDING, ascending).setValue(DESCENDING, descending).setValue(SHAPE, shape);
    }

    /** Recomputes ramp and curve of the belt at {@code pos}. */
    private static void refresh(Level level, BlockPos pos) {
        BlockState state = level.getBlockState(pos);
        if (!(state.getBlock() instanceof ConveyorBlock)) return;
        BlockState updated = shaped(level, pos, state);
        if (updated != state) level.setBlock(pos, updated, Block.UPDATE_ALL);
    }

    /** A belt appearing, turning or disappearing changes the belts beside it, one step below and one step above. */
    private static void refreshAround(Level level, BlockPos pos) {
        for (Direction direction : Direction.Plane.HORIZONTAL) {
            BlockPos side = pos.relative(direction);
            refresh(level, side);
            refresh(level, side.below());
            refresh(level, side.above());
        }
    }

    @Override
    protected void onPlace(BlockState state, Level level, BlockPos pos, BlockState oldState, boolean movedByPiston) {
        super.onPlace(state, level, pos, oldState, movedByPiston);
        if (level.isClientSide()) return;
        refresh(level, pos);
        refreshAround(level, pos);
    }

    @Override
    protected void affectNeighborsAfterRemoval(BlockState state, ServerLevel level, BlockPos pos, boolean movedByPiston) {
        super.affectNeighborsAfterRemoval(state, level, pos, movedByPiston);
        refreshAround(level, pos);
        var access = nextUnit.get(level);
        if (access != null) access.remove(pos);
        var fast = fastTransfers.get(level);
        if (fast != null) fast.remove(pos);
    }

    @Override
    protected VoxelShape getShape(BlockState state, BlockGetter level, BlockPos pos, CollisionContext context) {
        if (state.getValue(ASCENDING)) return RAMPS.get(state.getValue(FACING));
        return state.getValue(DESCENDING) ? DOWN_RAMPS.get(state.getValue(FACING)) : FLAT;
    }

    @Override
    protected void entityInside(BlockState state, Level level, BlockPos pos, Entity entity, InsideBlockEffectApplier effectApplier, boolean isPrecise) {
        Direction facing = state.getValue(FACING);
        boolean ascending = state.getValue(ASCENDING);
        boolean descending = state.getValue(DESCENDING);
        if (!ascending && !descending && entity.getY() > pos.getY() + 0.5) return;
        Vec3 motion = entity.getDeltaMovement();
        if (!(entity instanceof ItemEntity item)) {
            if (entity instanceof Player player && player.isShiftKeyDown()) return;
            entity.setDeltaMovement(motion.add(facing.getStepX() * 0.03, 0, facing.getStepZ() * 0.03));
            return;
        }
        boolean tier3 = state.is(ModBlocks.CONVEYOR_III.get());
        boolean tier2 = state.is(ModBlocks.CONVEYOR_II.get());
        double speed = tier3 ? 0.42 : tier2 ? 0.25 : SPEED;
        boolean alongX = facing.getAxis() == Direction.Axis.X;
        double along = alongX ? entity.getX() - pos.getX() : entity.getZ() - pos.getZ();
        if (facing.getAxisDirection() == Direction.AxisDirection.NEGATIVE) along = 1 - along;
        // pull towards the belt's centre line
        double sideways = alongX ? pos.getZ() + 0.5 - entity.getZ() : pos.getX() + 0.5 - entity.getX();

        if (ascending) {
            // ride the slope; near the top, step onto the higher belt
            double step = along >= 0.8 ? 0.35 : speed;
            double y = along >= 0.8 ? pos.getY() + 1.3 : pos.getY() + 0.3 + Math.max(0, along + speed) * 0.7;
            item.setPos(entity.getX() + facing.getStepX() * step + (alongX ? 0 : sideways * 0.2), y,
                entity.getZ() + facing.getStepZ() * step + (alongX ? sideways * 0.2 : 0));
            item.setDeltaMovement(facing.getStepX() * speed, 0, facing.getStepZ() * speed);
            return;
        }

        if (descending && along < 0.85) {
            // glide down the slope; the last stretch is handled like a flat belt
            item.setPos(entity.getX() + facing.getStepX() * speed + (alongX ? 0 : sideways * 0.2),
                pos.getY() + 0.3 + Math.max(0, 0.85 - along - speed) * 0.75,
                entity.getZ() + facing.getStepZ() * speed + (alongX ? sideways * 0.2 : 0));
            item.setDeltaMovement(facing.getStepX() * speed, 0, facing.getStepZ() * speed);
            return;
        }

        if (!level.isClientSide() && along >= 0.75) {
            var target = level.getCapability(Capabilities.Item.BLOCK, pos.relative(facing), facing.getOpposite());
            if (target != null) {
                ItemStack stack = item.getItem();
                long tick = level.getGameTime();
                var access = tier2 ? nextUnit.computeIfAbsent(level, l -> new java.util.HashMap<>()) : null;
                var fast = tier3 ? fastTransfers.computeIfAbsent(level, l -> new java.util.HashMap<>()) : null;
                Throughput previous = fast == null ? null : fast.get(pos);
                int used = previous != null && previous.tick() == tick ? previous.units() : 0;
                if (used >= 2 || (access != null && access.getOrDefault(pos, 0L) > tick)) {
                    item.setDeltaMovement(0, motion.y, 0);
                    return;
                }
                int moved;
                try (Transaction transaction = Transaction.openRoot()) {
                    moved = target.insert(ItemResource.of(stack), stack.getCount(), transaction);
                    transaction.commit();
                }
                if (moved > 0) {
                    if (access != null) access.put(pos.immutable(), tick + 2);
                    if (fast != null) fast.put(pos.immutable(), new Throughput(tick, used + 1));
                }
                if (moved >= stack.getCount()) {
                    item.discard();
                } else {
                    if (moved > 0) {
                        ItemStack rest = stack.copy();
                        rest.shrink(moved);
                        item.setItem(rest);
                    }
                    item.setDeltaMovement(0, motion.y, 0);   // wait in front of a full target
                }
                return;
            }
        }
        item.setDeltaMovement(alongX ? facing.getStepX() * speed : sideways * 0.2, motion.y,
            alongX ? sideways * 0.2 : facing.getStepZ() * speed);
    }
}
