package client;

import com.mojang.blaze3d.buffers.GpuBuffer;
import com.mojang.blaze3d.systems.RenderSystem;
import com.mojang.blaze3d.vertex.VertexFormat;
import org.lwjgl.system.MemoryUtil;

/** Quad and expanded-line indices owned by the renderer that requested them. */
final class PlantIndices implements AutoCloseable {
    private GpuBuffer buffer;
    private int capacity;
    private VertexFormat.IndexType type;

    GpuBuffer get(int count, boolean lines) {
        if (buffer != null && count <= capacity) return buffer;
        VertexFormat.IndexType nextType = VertexFormat.IndexType.least(count / 6 * 4);
        var bytes = MemoryUtil.memAlloc(Math.multiplyExact(count, nextType.bytes));
        try {
            int[] order = lines ? new int[]{0, 1, 2, 3, 2, 1} : new int[]{0, 1, 2, 2, 3, 0};
            for (int base = 0; bytes.hasRemaining(); base += 4) {
                for (int index : order) {
                    if (nextType == VertexFormat.IndexType.SHORT) bytes.putShort((short)(base + index));
                    else bytes.putInt(base + index);
                }
            }
            var next = RenderSystem.getDevice().createBuffer(() -> "IUCE plant indices", GpuBuffer.USAGE_INDEX, bytes.flip());
            close();
            buffer = next;
            capacity = count;
            type = nextType;
            return next;
        } finally {
            MemoryUtil.memFree(bytes);
        }
    }

    VertexFormat.IndexType type() { return type; }
    boolean allocated() { return buffer != null; }
    long bytes() { return buffer == null ? 0 : buffer.size(); }

    @Override public void close() {
        if (buffer != null) buffer.close();
        buffer = null;
        capacity = 0;
    }
}
