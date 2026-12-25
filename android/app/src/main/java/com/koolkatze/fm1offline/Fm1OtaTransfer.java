package com.koolkatze.fm1offline;

import java.io.IOException;

/** Host side of the FM-1 pull-based update. No Android dependency.
 * Never generates speculative block requests, repeats UPGRADE, nor writes
 * beyond the verified image. A retry of a device request is idempotent. */
final class Fm1OtaTransfer {
    interface Link {
        byte[] read(long millis) throws Exception;
        void send(byte[] data) throws Exception;
        boolean connected();
    }
    interface Clock { long now(); void pause(long ms) throws Exception; }
    interface Progress { void received(Stats stats); }
    static final class Stats {
        int served, repeated, ignored;
        long lastAddress = -1;
        int lastLength;
        String describe() {
            return served + " bloques respondidos, " + repeated + " repetidos, "
                + ignored + " mensajes no válidos"
                + (lastAddress < 0 ? "" : ", último 0x" + Long.toHexString(lastAddress) + "+" + lastLength);
        }
    }
    static final class InterruptedTransfer extends IOException {
        final Stats stats;
        InterruptedTransfer(String description, Stats stats) {
            super(description + " (" + stats.describe() + ")");
            this.stats = stats;
        }
    }
    private static final byte[] SUCCESS = {'s','u','c','c','e','s','s',0};
    static Stats serve(Link link, byte[] image, long expectedFinish, long idleMs,
                       Clock clock, Progress progress) throws Exception {
        Stats stats = new Stats();
        long last = clock.now();
        while (true) {
            if (clock.now() - last >= idleMs)
                throw new InterruptedTransfer("FM-1 dejó de solicitar bloques por USB MIDI", stats);
            byte[] message = link.read(Math.min(850L, Math.max(1L, idleMs - (clock.now() - last))));
            if (message == null) {
                if (!link.connected()) throw new InterruptedTransfer("El puerto MIDI USB desapareció", stats);
                continue;
            }
            Fm1OtaProtocol.ReadRequest req = Fm1OtaProtocol.readRequest(message);
            if (req == null) { stats.ignored++; continue; }
            if (req.address == Fm1OtaProtocol.FINISH_CHECK || req.address == Fm1OtaProtocol.FINISH_WRITE) {
                // Commit acknowledgement only in the stage the user authorized.
                if (req.address != expectedFinish)
                    throw new InterruptedTransfer("El FM-1 pidió finalizar una fase diferente", stats);
                // The M-UPGRADE reference sends the finish response with flag 0.
                link.send(Fm1OtaProtocol.response(req.address, SUCCESS, 0, SUCCESS.length, 0));
                return stats;
            }
            if (req.length <= 0 || req.length > Fm1OtaProtocol.MAX_REQUEST ||
                req.address > image.length || req.length > (long)image.length - req.address)
                throw new InterruptedTransfer("El FM-1 solicitó un bloque fuera del archivo .fwsc", stats);
            last = clock.now();
            if (req.address == stats.lastAddress && req.length == stats.lastLength) stats.repeated++;
            stats.lastAddress = req.address; stats.lastLength = req.length;
            clock.pause(10L);
            link.send(Fm1OtaProtocol.response(req.address, image, (int)req.address, req.length, req.flags));
            stats.served++;
            if (progress != null) progress.received(stats);
        }
    }
    private Fm1OtaTransfer() {}
}
