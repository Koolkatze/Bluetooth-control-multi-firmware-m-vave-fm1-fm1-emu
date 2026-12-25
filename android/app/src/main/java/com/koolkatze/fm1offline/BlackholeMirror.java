package com.koolkatze.fm1offline;

import java.io.ByteArrayOutputStream;
import java.util.Arrays;

/** USB-only, acknowledged 16x16 RGB565 tiles. No flash or audio commands.
 * One in-flight SysEx fits the FM-1's 640-byte receive buffer. */
public final class BlackholeMirror {
    public static final int WIDTH = 240, TILE = 16, TILES = 225, FRAME_BYTES = 115200;
    public static final int CAPABILITY_CC = 104, CAPABILITY_VALUE = 43, ACK_CC = 103;

    private byte[] latest;
    private final byte[][] shown = new byte[TILES][];
    private byte[] pending, pendingPixels;
    private int pendingTile = -1, seq = 0, cursor = 0;
    private long sentAt, lastWrite, lastFrame, lastCapability;
    private boolean started, capable, enabled = true, dirtySession = true;
    private int retries, ackedTiles;
    private String status = "Esperando Blackhole Mirror";

    public synchronized void capability(long now) { capable = true; lastCapability = now; }
    public synchronized boolean capable() { return capable; }
    public synchronized void setEnabled(boolean enabled) {
        this.enabled = enabled;
        if (enabled) dirtySession = true;
    }
    public synchronized void frame(byte[] pixels, long now) {
        if (pixels != null && pixels.length == FRAME_BYTES) { latest = pixels; lastFrame = now; }
    }
    public synchronized void clearFrame() { latest = null; dirtySession = true; }
    public synchronized void reset() {
        capable = started = false; dirtySession = true;
        pending = pendingPixels = null; latest = null;
        Arrays.fill(shown, null); cursor = 0; retries = ackedTiles = 0;
        status = "Esperando Blackhole Mirror";
    }
    public synchronized String status() { return status + " · bloques confirmados: " + ackedTiles; }
    public synchronized void ack(int value) {
        if (pending == null || value != seq) return;
        if (pendingTile >= 0) { shown[pendingTile] = pendingPixels; ackedTiles++; }
        else if (pending[4] == 1) { started = true; Arrays.fill(shown, null); cursor = 0; }
        else if (pending[4] == 2) started = false;
        pending = pendingPixels = null; pendingTile = -1; retries = 0;
    }
    /** Called on a dedicated USB worker, never the audio or MIDI receiver thread. */
    public synchronized byte[] tick(long now) {
        if (!capable) return null;
        // Blackhole advertises every 1.5 s. Stop sending if it no longer
        // advertises, even if Android retained a stale USB session.
        if (now - lastCapability > 7500) { reset(); return null; }
        boolean active = enabled && latest != null && now - lastFrame < 2500;
        if (pending != null) {
            if (now - sentAt < 220) return null;
            if (++retries > 4) {
                pending = pendingPixels = null; pendingTile = -1; retries = 0;
                started = false; dirtySession = true; lastWrite = now;
                status = "Sin respuesta LCD; reintentando";
                return null;
            }
            sentAt = now; lastWrite = now; return pending;
        }
        if (!active) {
            status = enabled ? "Esperando pantalla del emulador" : "Duplicación desactivada";
            return started ? transmit(packet(2, nextSeq(), 0, null), -1, null, now) : null;
        }
        if (dirtySession || !started) {
            if (now - lastWrite < 40) return null;
            dirtySession = false;
            return transmit(packet(1, nextSeq(), 0, null), -1, null, now);
        }
        // Round-robin scan ensures an animated corner cannot starve the rest.
        for (int i = 0; i < TILES; i++) {
            int tile = (cursor + i) % TILES;
            if (!matches(latest, tile, shown[tile])) {
                byte[] pixels = extract(latest, tile);
                cursor = (tile + 1) % TILES;
                status = "LCD USB sincronizando";
                return transmit(packet(4, nextSeq(), tile, pixels), tile, pixels, now);
            }
        }
        status = "LCD USB sincronizada";
        return now - lastWrite >= 650 ? transmit(packet(3, nextSeq(), 0, null), -1, null, now) : null;
    }
    private int nextSeq() { seq = (seq + 1) & 127; return seq; }
    private byte[] transmit(byte[] bytes, int tile, byte[] pixels, long now) {
        pending = bytes; pendingTile = tile; pendingPixels = pixels; sentAt = lastWrite = now;
        return bytes;
    }
    private static boolean matches(byte[] frame, int tile, byte[] raw) {
        if (raw == null) return false;
        int x = (tile % 15) * 16, y = (tile / 15) * 16;
        for (int row = 0; row < 16; row++) {
            int at = ((y + row) * WIDTH + x) * 2;
            for (int col = 0; col < 32; col++) if (frame[at+col] != raw[row*32+col]) return false;
        }
        return true;
    }
    static byte[] extract(byte[] frame, int tile) {
        byte[] raw = new byte[512];
        int x = (tile % 15) * 16, y = (tile / 15) * 16;
        for (int row = 0; row < 16; row++)
            System.arraycopy(frame, ((y + row) * WIDTH + x) * 2, raw, row * 32, 32);
        return raw;
    }
    static byte[] packet(int op, int seq, int tile, byte[] raw) {
        ByteArrayOutputStream out = new ByteArrayOutputStream(600);
        out.write(0xf0); out.write(0x7d); out.write(0x42); out.write(0x48);
        out.write(op); out.write(seq);
        if (op == 4) {
            out.write(tile & 127); out.write(tile >> 7);
            // RLE: one run byte (1..127), then RGB565 split into 3 7-bit bytes.
            ByteArrayOutputStream runs = new ByteArrayOutputStream();
            for (int p = 0; p < 512;) {
                int lo = raw[p] & 255, hi = raw[p+1] & 255, count = 1;
                while (count < 127 && p + 2 * count < 512 &&
                        raw[p + 2 * count] == raw[p] && raw[p + 2 * count + 1] == raw[p+1]) count++;
                int color = lo | hi << 8;
                runs.write(count); runs.write(color & 127); runs.write(color >> 7 & 127); runs.write(color >> 14);
                p += 2 * count;
            }
            if (runs.size() < 586) {
                out.write(1); byte[] encoded = runs.toByteArray(); out.write(encoded, 0, encoded.length);
            } else {
                out.write(0);
                for (int p = 0; p < raw.length; p += 7) {
                    int n = Math.min(7, raw.length - p), high = 0;
                    for (int j = 0; j < n; j++) high |= (raw[p+j] & 128) >> (7-j);
                    out.write(high);
                    for (int j = 0; j < n; j++) out.write(raw[p+j] & 127);
                }
            }
        }
        out.write(0xf7); return out.toByteArray();
    }
}
