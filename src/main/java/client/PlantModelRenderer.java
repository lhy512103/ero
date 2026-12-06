package client;

import com.mojang.blaze3d.vertex.PoseStack;
import com.mojang.blaze3d.vertex.VertexConsumer;
import com.mojang.math.Axis;
import net.minecraft.client.renderer.MultiBufferSource;
import net.minecraft.client.renderer.SubmitNodeCollector;
import net.minecraft.client.renderer.rendertype.RenderType;
import net.minecraft.client.renderer.rendertype.RenderTypes;
import net.minecraft.util.LightCoordsUtil;

import java.util.List;

/**
 * Draws a {@link PlantModel} in the controller's block space: the world renderer submits it through a
 * {@link SubmitNodeCollector}, the guide draws it straight into a buffer. Stretchable machines lay
 * their sections out for {@code length} the same way their block layout grows.
 */
public final class PlantModelRenderer {
    private PlantModelRenderer() {}

    /** Where quads go: a submit collector in the world, a plain buffer source in the guide. */
    public interface Sink {
        void draw(PoseStack poseStack, RenderType type, List<PlantModel.Quad> quads, int light);

        static Sink of(SubmitNodeCollector collector) {
            return (poseStack, type, quads, light) -> {
                if (!quads.isEmpty()) collector.submitCustomGeometry(poseStack, type,
                    (pose, consumer) -> PlantModel.emitList(quads, pose, consumer, light));
            };
        }

        static Sink of(MultiBufferSource buffers) {
            return (poseStack, type, quads, light) -> {
                if (quads.isEmpty()) return;
                VertexConsumer consumer = buffers.getBuffer(type);
                PlantModel.emitList(quads, poseStack.last(), consumer, light);
            };
        }
    }

    enum Parts { ALL, STATIC, MOVING_AND_TRANSLUCENT }

    public static void draw(PlantModel model, Sink sink, PoseStack poseStack, int length, float spin, boolean working, int light) {
        draw(model, sink, poseStack, length, spin, working, light, Parts.ALL);
    }

    static void draw(PlantModel model, Sink sink, PoseStack poseStack, int length, float spin, boolean working, int light, Parts parts) {
        PlantModel.Stretch stretch = model.stretch;
        section(model, sink, poseStack, "head", 0, spin, working, light, parts);
        if (stretch.baseLength() == 0) return;
        int extra = Math.max(0, length - stretch.baseLength());
        section(model, sink, poseStack, "tail", extra, spin, working, light, parts);
        // A stand is a complete slice of its own, so bays leave its depths free.
        for (int depth = stretch.bayFirst(); depth <= length - 1 - stretch.bayLast(); depth++) {
            boolean stand = stretch.standAt(depth, length);
            section(model, sink, poseStack, stand ? "stand" : "bay", depth - (stand ? stretch.standFirst() : stretch.bayFirst()),
                spin, working, light, parts);
        }
    }

    private static void section(PlantModel model, Sink sink, PoseStack poseStack, String name, float shift,
                                float spin, boolean working, int light, Parts parts) {
        PlantModel.Section section = model.sections.get(name);
        if (section == null) return;
        RenderType solid = RenderTypes.entityCutoutCull(model.texture);
        poseStack.pushPose();
        poseStack.translate(0, 0, shift);
        if (parts != Parts.MOVING_AND_TRANSLUCENT) {
            sink.draw(poseStack, solid, section.solid(), light);
            sink.draw(poseStack, solid, section.glow(), working ? LightCoordsUtil.FULL_BRIGHT : light);
        }
        if (parts == Parts.STATIC) {
            poseStack.popPose();
            return;
        }
        for (PlantModel.Spinner spinner : section.spinners()) {
            poseStack.pushPose();
            poseStack.translate(spinner.pivot().x, spinner.pivot().y, spinner.pivot().z);
            move(poseStack, spinner, spin * spinner.speed());
            sink.draw(poseStack, spinner.translucent() ? RenderTypes.entityTranslucent(model.texture) : solid, spinner.quads(), light);
            poseStack.popPose();
        }
        sink.draw(poseStack, RenderTypes.entityTranslucent(model.texture), section.translucent(), light);
        poseStack.popPose();
    }

    /**
     * Applies a group's motion for cycle angle {@code turn} in degrees. Every motion leaves the group
     * where it was modelled when {@code turn} is 0, so a stopped machine shows its Blockbench pose.
     * An orbit point starts at angle {@code phase} on its circle and turns the same way a spinning
     * group about the same axis does, so a rod on a crank pin stays on the pin.
     */
    private static void move(PoseStack poseStack, PlantModel.Spinner spinner, float turn) {
        if (turn == 0) return;
        switch (spinner.motion()) {
            case SPIN -> poseStack.mulPose(spinner.axis().rotationDegrees(turn));
            case SWING -> {
                double phase = Math.toRadians(spinner.phase());
                float angle = (float) (spinner.amplitude() * (Math.sin(phase + Math.toRadians(turn)) - Math.sin(phase)));
                poseStack.mulPose(spinner.axis().rotationDegrees(angle));
            }
            case ORBIT -> {
                double phase = Math.toRadians(spinner.phase());
                double now = phase + Math.toRadians(turn);
                float u = (float) (spinner.amplitude() * (Math.cos(now) - Math.cos(phase)));
                float v = (float) (spinner.amplitude() * (Math.sin(now) - Math.sin(phase)));
                // Circle axes chosen so that a positive turn matches rotationDegrees about the same axis.
                translate(poseStack, spinner.axis(), u, v);
            }
            case ROCKER, ROD, HANGER, ROPE -> linkage(poseStack, spinner, turn);
        }
    }

    /**
     * Solves the four-bar linkage of a rocker, rod or hanger group for crank angle {@code turn}. Points are
     * taken in the plane of the axis as (a, b), the same circle axes {@link #translate} uses, so a crank
     * spinning about that axis carries its pin through (cos, sin) of its angle.
     */
    private static void linkage(PoseStack poseStack, PlantModel.Spinner spinner, float turn) {
        PlantModel.Linkage k = spinner.linkage();
        if (k == null) return;
        int ia = spinner.axis() == Axis.XP ? 1 : spinner.axis() == Axis.YP ? 2 : 0, ib = (ia + 1) % 3;
        double oa = k.rocker().get(ia), ob = k.rocker().get(ib);
        double ta = k.pin().get(ia), tb = k.pin().get(ib);
        double phase = Math.toRadians(spinner.phase()), now = phase + Math.toRadians(turn);
        double p0a = k.crank().get(ia) + k.radius() * Math.cos(phase), p0b = k.crank().get(ib) + k.radius() * Math.sin(phase);
        double pa = k.crank().get(ia) + k.radius() * Math.cos(now), pb = k.crank().get(ib) + k.radius() * Math.sin(now);
        double rocker = Math.hypot(ta - oa, tb - ob), rod = Math.hypot(ta - p0a, tb - p0b);
        // The rod top stays on the side of the rocker-to-pin line it was modelled on.
        double side = Math.signum((p0a - oa) * (tb - ob) - (p0b - ob) * (ta - oa));
        double da = pa - oa, db = pb - ob, d = Math.hypot(da, db);
        if (d < 1e-6) return;
        double x = (d * d + rocker * rocker - rod * rod) / (2 * d), h = Math.sqrt(Math.max(0, rocker * rocker - x * x));
        double ua = da / d, ub = db / d;
        double na = oa + x * ua - side * h * ub, nb = ob + x * ub + side * h * ua;
        double swing = Math.atan2(nb - ob, na - oa) - Math.atan2(tb - ob, ta - oa);
        swing = Math.atan2(Math.sin(swing), Math.cos(swing));
        switch (spinner.motion()) {
            case ROCKER -> poseStack.mulPose(spinner.axis().rotation((float) swing));
            case HANGER -> translate(poseStack, spinner.axis(), (float) (spinner.amplitude() * swing), 0);
            case ROPE -> {
                // The lower end rises with the hanger, so the rope hanging below the pivot shortens by that much.
                if (spinner.length() <= 0) return;
                float stretch = (float) Math.max(0.05, (spinner.length() - spinner.amplitude() * swing) / spinner.length());
                Axis axis = spinner.axis();
                if (axis == Axis.XP) poseStack.scale(1, stretch, 1);
                else if (axis == Axis.YP) poseStack.scale(1, 1, stretch);
                else poseStack.scale(stretch, 1, 1);
            }
            default -> {
                double tilt = Math.atan2(pb - nb, pa - na) - Math.atan2(p0b - tb, p0a - ta);
                translate(poseStack, spinner.axis(), (float) (na - ta), (float) (nb - tb));
                poseStack.mulPose(spinner.axis().rotation((float) Math.atan2(Math.sin(tilt), Math.cos(tilt))));
            }
        }
    }

    /** Moves by (a, b) in the plane of the axis: (y, z) about x, (z, x) about y and (x, y) about z. */
    private static void translate(PoseStack poseStack, Axis axis, float a, float b) {
        if (axis == Axis.XP) poseStack.translate(0, a, b);
        else if (axis == Axis.YP) poseStack.translate(b, 0, a);
        else poseStack.translate(a, b, 0);
    }
}
