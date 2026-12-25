package com.koolkatze.fm1offline;

import android.app.AlertDialog;
import android.content.Context;
import android.hardware.usb.UsbManager;
import android.media.midi.MidiDevice;
import android.media.midi.MidiDeviceInfo;
import android.media.midi.MidiInputPort;
import android.media.midi.MidiManager;
import android.media.midi.MidiOutputPort;
import android.media.midi.MidiReceiver;
import android.os.Handler;
import android.os.Looper;
import android.os.SystemClock;
import java.util.Arrays;
import android.util.Base64;
import android.util.Log;
import android.webkit.WebView;

import org.json.JSONObject;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.security.MessageDigest;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.Map;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.concurrent.ArrayBlockingQueue;
import java.util.concurrent.CountDownLatch;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.TimeUnit;

/**
 * EXPLICIT physical FM-1 firmware installer via USB MIDI, never BLE:
 *    selected .fwsc -> checksum / auto-detect FM-1 over USB MIDI ->
 *    probe current model -> user risk confirmation -> M-UPGRADE check ->
 *    loader re-enumeration -> block writing -> reboot identity verification.
 *
 * Ported from charlesvestal/fm1-base tools/fm1_install.py and web/fm1ota.js
 * (MPL-2.0, Charles Vestal, Leo Kuroshita and contributors).
 *
 * The app's in-emulator firmware updater never calls this code. Nothing is
 * written to hardware merely by selecting or starting a virtual firmware.
 */
final class PhysicalFm1Installer {
    private static final String TAG = "PhysicalFm1Installer";
    private static final int CHUNK_LIMIT = 48 * 1024;
    private static final long DISCOVERY_TIMEOUT_MS = 90_000L;
    private static final long REPROBE_INTERVAL_MS = 4_000L;
    // The device itself can retry a read 3 x 5 s; allow that entire window.
    private static final long CHECK_IDLE_MS = 22_000L, WRITE_IDLE_MS = 180_000L;

    private final MainActivity activity;
    private final MidiManager midi;
    private final WebView web;
    private final ExecutorService worker = Executors.newSingleThreadExecutor();
    private final Handler ui = new Handler(Looper.getMainLooper());
    private final Object uploadLock = new Object();

    private File stage;
    private FileOutputStream stageOutput;
    private MessageDigest stageDigest;
    private long stagedBytes;
    private int stagedParts;
    private int expectedBytes;
    private String expectedDigest, selectedName;
    private volatile boolean occupied;
    private volatile boolean writing;
    private volatile boolean flashing; // true only AFTER explicit risk consent
    private volatile boolean closed;
    private volatile int discoveryGeneration;
    private AlertDialog discoveryDialog;

    PhysicalFm1Installer(MainActivity activity, MidiManager midi, WebView web) {
        this.activity = activity;
        this.midi = midi;
        this.web = web;
    }

    boolean begin(String device, String name, int total, String hash) {
        synchronized (uploadLock) {
            if (closed || occupied || !"fm1".equals(device) || midi == null ||
                    total < 1024 || total > Fm1OtaProtocol.MAX_PACKAGE ||
                    hash == null || !hash.matches("[a-fA-F0-9]{64}"))
                return false;
            occupied = true;
            try {
                selectedName = name == null ? "Sin nombre" : name.replaceAll("[\\r\\n]", " ").substring(
                        0, Math.min(100, name.length()));
                stage = File.createTempFile("fm1-physical-", ".fwsc", activity.getCacheDir());
                stageOutput = new FileOutputStream(stage);
                stageDigest = MessageDigest.getInstance("SHA-256");
                stagedBytes = 0;
                stagedParts = 0;
                expectedBytes = total;
                expectedDigest = hash.toLowerCase(java.util.Locale.ROOT);
                return true;
            } catch (Exception error) {
                failUpload("No se pudo preparar el archivo: " + error.getMessage());
                return false;
            }
        }
    }

    boolean append(int sequence, String base64) {
        synchronized (uploadLock) {
            if (!occupied || closed || writing || stageOutput == null ||
                    sequence != stagedParts || base64 == null ||
                    base64.length() > (CHUNK_LIMIT * 4 / 3 + 8))
                return false;
            try {
                byte[] bytes = Base64.decode(base64, Base64.NO_WRAP);
                if (bytes.length == 0 || bytes.length > CHUNK_LIMIT ||
                        stagedBytes + bytes.length > expectedBytes)
                    throw new IOException("Tamaño de bloque inválido");
                stageOutput.write(bytes);
                stageDigest.update(bytes);
                stagedBytes += bytes.length;
                stagedParts++;
                return true;
            } catch (Exception error) {
                failUpload("Error al transferir firmware: " + error.getMessage());
                return false;
            }
        }
    }

    boolean abortUpload() {
        synchronized (uploadLock) {
            if (!occupied || writing) return false;
            cleanupUpload();
            return true;
        }
    }

    boolean finish() {
        final Fm1OtaProtocol.Package pkg;
        synchronized (uploadLock) {
            if (closed || !occupied || stageOutput == null || writing) return false;
            try {
                stageOutput.close();
                stageOutput = null;
                if (stagedBytes != expectedBytes)
                    throw new IOException("Archivo incompleto: " + stagedBytes + "/" + expectedBytes);
                if (!Fm1OtaProtocol.hex(stageDigest.digest()).equals(expectedDigest))
                    throw new IOException("El checksum SHA-256 del archivo no coincide");
                byte[] raw = Files.readAllBytes(stage.toPath());
                pkg = Fm1OtaProtocol.readPackage(raw); // FM-1 identity + loader validation
            } catch (Exception error) {
                failUpload("Archivo rechazado: " + error.getMessage());
                return false;
            }
            writing = true; // no second transfer while picker, confirmation, or write is active
        }
        ui.post(() -> detectPhysicalFm1(pkg));
        return true;
    }

    private void failUpload(String message) {
        Log.w(TAG, message);
        notifyPage("error", message, -1);
        cleanupUpload();
    }

    boolean isBusy() { synchronized (uploadLock) { return occupied; } }

    private void cleanupUpload() {
        synchronized (uploadLock) {
            if (stageOutput != null) {
                try { stageOutput.close(); } catch (IOException ignored) {}
                stageOutput = null;
            }
            if (stage != null) {
                if (!stage.delete()) Log.w(TAG, "Unable to remove temporary FWSC file");
                stage = null;
            }
            stagedBytes = 0;
            stageDigest = null;
            writing = false;
            occupied = false;
        }
        if (!closed) activity.resumeMidiAfterPhysicalInstall();
    }

    private void notifyPage(String kind, String message, int percent) {
        try {
            JSONObject event = new JSONObject();
            event.put("kind", kind);
            event.put("message", message);
            event.put("percent", percent);
            String js = "window.fm1PhysicalFirmwareProgress?.(" + event.toString() + ")";
            ui.post(() -> {
                if (!closed && !activity.isFinishing()) {
                    web.evaluateJavascript(js, null);
                    activity.updateStatusForPhysicalFirmware(message);
                }
            });
        } catch (Exception error) {
            Log.w(TAG, "Cannot report physical firmware progress", error);
        }
    }

    /**
     * Detect a USB-MIDI FM-1 already connected or connected after the install
     * button is pressed. Never use the name alone as proof that the device is
     * an FM-1: the device must answer the non-destructive SysEx identity
     * handshake. A user must still approve the risk dialog after discovery.
     */
    private void detectPhysicalFm1(Fm1OtaProtocol.Package pkg) {
        if (closed) { cleanupUpload(); return; }
        if (midi == null) {
            notifyPage("error", "Este Android no ofrece el servicio MIDI USB.", -1);
            cleanupUpload();
            return;
        }
        // Release Workbench's existing MIDI performance stream to the FM-1,
        // otherwise the USB host might not grant exclusive input/output ports.
        activity.releaseMidiForPhysicalInstall();
        final int generation = ++discoveryGeneration;
        AlertDialog dialog = new AlertDialog.Builder(activity)
                .setTitle("Detectando FM-1 por USB automáticamente")
                .setMessage("Si el M-VAVE FM-1 ya está conectado, Workbench "
                        + "buscará su puerto MIDI y comprobará su identidad. "
                        + "Si aún no lo está, conecta ahora un cable USB de datos.\\n\\n"
                        + "No hace falta seleccionar manualmente un dispositivo. "
                        + "No se instalará nada sin tu confirmación posterior. "
                        + "Para salir de la búsqueda pulsa Cancelar.")
                .setNegativeButton("Cancelar", (d, which) -> cancelDiscovery(generation))
                .create();
        dialog.setOnCancelListener(d -> cancelDiscovery(generation));
        discoveryDialog = dialog;
        dialog.show();
        notifyPage("searching", "Buscando FM-1 USB-MIDI, conectado o recién enchufado…", 0);
        worker.execute(() -> searchUntilConnected(pkg, generation));
    }

    private void dismissDiscoveryDialog() {
        if (discoveryDialog != null) {
            AlertDialog dialog = discoveryDialog;
            discoveryDialog = null;
            if (dialog.isShowing()) dialog.dismiss();
        }
    }

    private void cancelDiscovery(int generation) {
        if (generation != discoveryGeneration) return;
        ++discoveryGeneration;
        dismissDiscoveryDialog();
        notifyPage("cancelled", "Búsqueda USB cancelada: no se ha escrito ningún firmware.", -1);
        cleanupUpload();
    }

    private void searchUntilConnected(Fm1OtaProtocol.Package pkg, int generation) {
        final long startedAt = SystemClock.elapsedRealtime();
        final Map<Integer, Long> probeTimes = new HashMap<>();
        boolean foundAnotherUsbDevice = false;
        boolean reportedNotMidi = false;
        try {
            while (!closed && discoveryGeneration == generation
                    && SystemClock.elapsedRealtime() - startedAt < DISCOVERY_TIMEOUT_MS) {
                List<MidiDeviceInfo> devices = usbDevices();
                if (devices.isEmpty()) {
                    // Android may see a USB data device without exposing any
                    // MIDI ports. Explain this rather than showing a useless
                    // manual picker or claiming the controller was detected.
                    UsbManager usb = (UsbManager)activity.getSystemService(Context.USB_SERVICE);
                    boolean usbAttached = usb != null && !usb.getDeviceList().isEmpty();
                    if (usbAttached && !reportedNotMidi) {
                        notifyPage("searching", "Se detecta un USB, pero aún no aparece "
                                + "un dispositivo MIDI bidireccional. Revisa cable OTG "
                                + "y permisos USB del FM-1; conexión USB-MIDI del teléfono "
                                + "no equivale a USB-MIDI del controlador.", 0);
                        reportedNotMidi = true;
                    }
                } else {
                    MidiDeviceInfo selected = null;
                    Fm1OtaProtocol.Identity selectedIdentity = null;
                    int matched = 0;
                    long now = SystemClock.elapsedRealtime();
                    for (MidiDeviceInfo info : devices) {
                        if (closed || generation != discoveryGeneration) return;
                        long last = probeTimes.containsKey(info.getId())
                                ? probeTimes.get(info.getId()) : 0;
                        if (now - last < REPROBE_INTERVAL_MS) continue;
                        probeTimes.put(info.getId(), now);
                        // The handshake is read-only. Device names are a
                        // discovery hint, not a trust or compatibility check.
                        try (Link link = Link.open(midi, info, ui)) {
                            Fm1OtaProtocol.Identity id = handshake(link, 2);
                            if (id == null) continue;
                            if (!"FM-1".equals(id.model)) continue;
                            if (selected == null) {
                                selected = info;
                                selectedIdentity = id;
                            }
                            matched++;
                        } catch (Exception error) {
                            Log.d(TAG, "USB-MIDI identity probing failed", error);
                        }
                    }
                    if (matched > 1) {
                        notifyPage("searching", "Se detectaron varios FM-1. "
                                + "Desconecta todos salvo el que quieras actualizar.", 0);
                    } else if (matched == 1) {
                        final MidiDeviceInfo verifiedDevice = selected;
                        final Fm1OtaProtocol.Identity verifiedIdentity = selectedIdentity;
                        ui.post(() -> {
                            if (closed || discoveryGeneration != generation) return;
                            dismissDiscoveryDialog();
                            try {
                                validateTarget(verifiedIdentity, pkg);
                                notifyPage("detected", "FM-1 detectado por USB: "
                                        + verifiedIdentity.text + ". Esperando confirmación.", 0);
                                confirmInstall(verifiedDevice, verifiedIdentity, pkg);
                            } catch (IOException error) {
                                notifyPage("error", "Firmware no compatible: "
                                        + error.getMessage(), -1);
                                cleanupUpload();
                            }
                        });
                        return;
                    } else if (!foundAnotherUsbDevice) {
                        foundAnotherUsbDevice = true;
                        notifyPage("searching", "Buscando respuesta del FM-1 por USB-MIDI. "
                                + "No se instalará nada hasta reconocer su identidad.", 0);
                    }
                }
                Thread.sleep(700L);
            }
            ui.post(() -> {
                if (closed || discoveryGeneration != generation) return;
                dismissDiscoveryDialog();
                notifyPage("error", "No se detectó un M-VAVE FM-1 con MIDI USB "
                        + "bidireccional. Comprueba cable USB de datos/OTG, "
                        + "permisos y que el firmware físico exponga USB MIDI. "
                        + "No se ha escrito nada.", -1);
                cleanupUpload();
            });
        } catch (InterruptedException error) {
            Thread.currentThread().interrupt();
            ui.post(() -> {
                if (closed || discoveryGeneration != generation) return;
                dismissDiscoveryDialog();
                notifyPage("cancelled", "Búsqueda USB interrumpida; no se escribió firmware.", -1);
                cleanupUpload();
            });
        } catch (Exception error) {
            Log.e(TAG, "USB discovery could not continue", error);
            ui.post(() -> {
                if (closed || discoveryGeneration != generation) return;
                dismissDiscoveryDialog();
                notifyPage("error", "No se pudo detectar FM-1 por USB: "
                        + error.getMessage() + ". Revisa los permisos USB de Android. "
                        + "No se ha escrito ningún firmware.", -1);
                cleanupUpload();
            });
        }
    }

    private static void validateTarget(Fm1OtaProtocol.Identity target,
                                       Fm1OtaProtocol.Package pkg) throws IOException {
        if (!"FM-1".equals(target.model))
            throw new IOException("Modelo incompatible: " + target.text);
        if (target.open && !pkg.stock)
            throw new IOException("El FM-1 tiene firmware Open de M-VAVE. "
                    + "Primero restaura un paquete stock válido; no admite firmware personalizado directamente.");
    }

    private void confirmInstall(MidiDeviceInfo selected, Fm1OtaProtocol.Identity target,
                                Fm1OtaProtocol.Package pkg) {
        if (closed) { cleanupUpload(); return; }
        String text = "¿Seguro que quieres instalar firmware personalizado?\n\n"
                + "Firmware seleccionado: " + selectedName + "\n"
                + "Identidad del paquete: " + pkg.product + "\n"
                + "FM-1 detectado: " + target.text + "\n"
                + "Transporte: USB MIDI (nunca Bluetooth)\n\n"
                + (pkg.expectsBlackholeMirror() ? "Blackhole Mirror se comprobará por capacidad de pantalla, además de su identidad.\n\n" : "")
                + "ATENCIÓN: esta operación modifica la memoria del FM-1 físico. "
                + "Un corte de conexión o un firmware defectuoso puede dejarlo inutilizable. "
                + "El procedimiento será bajo tu propia responsabilidad. "
                + "Necesitas tener preparado un método de recuperación.\n\n"
                + "IMPORTANTE: al sustituir Workbench Remote por otro firmware, "
                + "el FM-1 perderá el control completo de la pantalla y los "
                + "knobs del móvil hasta reinstalar Workbench Remote.\n\n"
                + "No desconectes el USB ni apagues el FM-1 hasta la verificación final.";
        new AlertDialog.Builder(activity)
                .setTitle("CONFIRMAR INSTALACIÓN · BAJO TU RESPONSABILIDAD")
                .setMessage(text)
                .setPositiveButton("Sí, instalar bajo mi responsabilidad", (dialog, which) -> {
                    flashing = true;
                    notifyPage("starting", "Iniciando instalación física USB de " + pkg.product, 0);
                    worker.execute(() -> install(selected, pkg));
                })
                .setNegativeButton("Cancelar (no instalar)", (dialog, which) -> cancel())
                .setOnCancelListener(dialog -> cancel())
                .show();
    }

    private void cancel() {
        ++discoveryGeneration;
        dismissDiscoveryDialog();
        notifyPage("cancelled", "Instalación física cancelada. No se escribió firmware.", -1);
        cleanupUpload();
    }

    private void install(MidiDeviceInfo selected, Fm1OtaProtocol.Package pkg) {
        String phase = "identificación";
        Link link = null;
        Fm1OtaProtocol.Identity target = null;
        boolean initialMirror = false, writeConfirmed = false;
        Set<Integer> usbBaseline = new HashSet<>();
        for (MidiDeviceInfo dev : usbDevices()) usbBaseline.add(dev.getId());
        try {
            link = Link.open(midi, selected, ui);
            target = handshake(link, 2);
            if (target == null) throw new IOException("El FM-1 dejó de responder antes de comenzar.");
            validateTarget(target, pkg);
            if (!target.loader && pkg.expectsBlackholeMirror()) initialMirror = link.awaitMirror(1800);
            if (target.open && !target.loader) armStockUpdate(link, pkg);
            if (!target.loader) {
                phase = "comprobación";
                notifyPage("checking", "FM-1 comprobando el firmware seleccionado…", 1);
                link.send(Fm1OtaProtocol.UPGRADE);
                // Read the first request immediately, including requests that arrive before
                // the progress page redraws. Never wait 2 seconds before servicing USB.
                Exception checkError = null;
                try { serve(link, pkg.image, Fm1OtaProtocol.FINISH_CHECK, CHECK_IDLE_MS, false); }
                catch (Exception err) { checkError = err; Log.w(TAG, "OTA check interrupted", err); }
                link.close(); link = null;
                phase = "cambio al cargador";
                notifyPage("loader", "Comprobando si el FM-1 ha entrado al cargador…", 8);
                // A reset can remove the USB endpoint BEFORE Android receives the last
                // acknowledgement. Read-only identify the re-enumerated device.
                link = waitFor(id -> id.loader, checkError == null ? 30000 : 10000, selected, usbBaseline);
                if (link == null) {
                    if (checkError instanceof Fm1OtaTransfer.InterruptedTransfer) {
                        Fm1OtaTransfer.Stats st = ((Fm1OtaTransfer.InterruptedTransfer) checkError).stats;
                        if (st.served == 0 && st.ignored == 0 && st.lastAddress < 0) {
                            phase = "inicio de comprobación";
                            String hint = "";
                            if ("FM-1_9100".equals(target.text))
                                hint = " Blackhole antiguo solo admite el chip Puya P25Q80. "
                                    + "En FM-1 nuevos (UC25HQ80) el firmware vuelve a su interfaz sin entrar al cargador. "
                                    + "Comprueba el JEDEC y haz una copia de flash completa por modo ROM con FM-1 Flasher para Android; "
                                    + "no repitas esta instalación MIDI a ciegas.";
                            throw new IOException("El FM-1 no solicitó ningún bloque y no apareció el cargador. "
                                    + "No se transfirieron datos del firmware seleccionado." + hint, checkError);
                        }
                    }
                    if (checkError != null) throw new IOException("Comprobación: " + checkError.getMessage()
                            + ". No apareció el cargador; no se ha confirmado una instalación.", checkError);
                    throw new IOException("No apareció el cargador USB de actualización.");
                }
            } else {
                // An already identified loader needs only the write phase. Do not close
                // and reopen it or discard the requests made during identification.
                notifyPage("loader", "FM-1 ya está en modo actualización: reanudando…", 8);
            }
            phase = "escritura";
            notifyPage("writing", "Escribiendo firmware en FM-1. NO desconectes el cable.", 10);
            Exception writeError = null;
            try {
                link.send(Fm1OtaProtocol.UPGRADE);
                serve(link, pkg.image, Fm1OtaProtocol.FINISH_WRITE, WRITE_IDLE_MS, true);
                writeConfirmed = true;
            } catch (Exception err) {
                writeError = err;
                Log.w(TAG, "OTA write interrupted; verifying read-only", err);
            }
            link.close(); link = null;
            phase = "verificación tras reinicio";
            notifyPage("reboot", "Esperando el reinicio y verificando la identidad…", 99);
            try (Link restarted = waitFor(id -> !id.loader, writeConfirmed ? 40000 : 12000, selected, usbBaseline)) {
                if (restarted == null) {
                    if (writeError != null) throw new IOException("Escritura: " + writeError.getMessage()
                            + ". El cargador no confirmó el reinicio.", writeError);
                    throw new IOException("El FM-1 no volvió a conectarse. No se puede confirmar la instalación.");
                }
                Fm1OtaProtocol.Identity actual = restarted.identity;
                if (actual == null || !pkg.product.equals(actual.text))
                    throw new IOException("El FM-1 regresó pero la identidad no coincide: "
                            + (actual == null ? "sin respuesta" : actual.text) + "; esperada: " + pkg.product);
                boolean mirror = pkg.expectsBlackholeMirror() && restarted.awaitMirror(2500);
                if (pkg.expectsBlackholeMirror() && !mirror)
                    throw new IOException("El FM-1 vuelve a mostrar Blackhole, pero no anuncia la capacidad Mirror. "
                            + "La identidad 9100 también corresponde a versiones anteriores; no se confirma la actualización"
                            + (writeError == null ? "." : ". " + writeError.getMessage()));
                if (!writeConfirmed && !(mirror && !initialMirror && target != null && !target.loader))
                    throw new IOException("El FM-1 está arrancado (" + actual.text + "), pero la escritura no fue confirmada"
                            + (writeError == null ? "." : ": " + writeError.getMessage()));
                notifyPage("done", "Instalado y verificado: " + pkg.product
                        + (mirror ? " · Blackhole Mirror activo" : ""), 100);
            }
        } catch (Exception error) {
            Log.e(TAG, "Physical FM-1 USB update failed at " + phase, error);
            if (link != null) { link.close(); link = null; }
            // Do not automatically repeat a destructive operation. Determine whether
            // the actual device returned to its normal firmware or is still the loader.
            String current = "";
            try (Link observed = waitFor(id -> true, 6000, selected, usbBaseline)) {
                if (observed != null && observed.identity != null) {
                    if (observed.identity.loader) current = " El FM-1 sigue en modo cargador; conserva alimentación y reintenta solo con el mismo .fwsc.";
                    else {
                        current = " El FM-1 está arrancado: " + observed.identity.text + ".";
                        if (pkg.expectsBlackholeMirror() && observed.awaitMirror(2500))
                            current += " Mirror está disponible; prueba duplicar la LCD antes de volver a instalar.";
                        else current += " No vuelvas a flashear hasta revisar este diagnóstico.";
                    }
                }
            } catch (Exception ignored) {}
            notifyPage("error", "Instalación física no confirmada · " + phase + ": " + error.getMessage()
                    + (current.isEmpty() ? " No se detectó el FM-1 tras el fallo; evita apagarlo si está en actualización." : current), -1);
        } finally {
            if (link != null) link.close();
            flashing = false;
            cleanupUpload();
        }
    }

    private void armStockUpdate(Link link, Fm1OtaProtocol.Package pkg) throws Exception {
        if (!pkg.stock) throw new IOException("El firmware M-VAVE Open solo admite restaurar stock");
        byte[] cap = query(link, 49, new byte[0]);
        if (cap == null || cap.length != 47 || cap[0] != 'F' ||
                cap[1] != 'M' || cap[2] != 'C' || cap[3] != '1' || cap[6] != 0)
            throw new IOException("Firmware Open: el FM-1 no autorizó una restauración stock");
        byte[] request = new byte[38];
        request[0] = 1;
        request[1] = cap[5];
        for (int i = 0; i < 4; i++) request[2 + i] = (byte)(pkg.image.length >>> (8 * i));
        System.arraycopy(pkg.digest, 0, request, 6, 32);
        byte[] ack = query(link, 50, request);
        if (ack == null || ack.length != 1 || ack[0] != 0)
            throw new IOException("Firmware Open: restauración rechazada por el FM-1");
    }

    private static byte[] query(Link link, int command, byte[] request) throws Exception {
        link.clear();
        link.send(Fm1OtaProtocol.frame(command, request));
        long until = SystemClock.elapsedRealtime() + 1500L;
        while (SystemClock.elapsedRealtime() < until) {
            byte[] response = link.read(Math.max(1, until - SystemClock.elapsedRealtime()));
            if (response == null) continue;
            byte[] payload = Fm1OtaProtocol.queryPayload(response, command);
            if (payload != null) return payload;
        }
        return null;
    }

    private void serve(Link link, byte[] image, long expectedFinish,
                       long timeoutIdle, boolean writePhase) throws Exception {
        Fm1OtaTransfer.serve(link, image, expectedFinish, timeoutIdle,
                new Fm1OtaTransfer.Clock() {
                    public long now() { return SystemClock.elapsedRealtime(); }
                    public void pause(long ms) throws InterruptedException { sleep(ms); }
                }, stats -> {
                    if (stats.served == 1 || stats.served % 12 == 0) {
                        if (writePhase) {
                            int percent = (int)Math.min(98L, 10L + (stats.lastAddress + stats.lastLength) * 88L / image.length);
                            notifyPage("writing", "Escribiendo firmware físico: " + percent
                                    + "% · " + stats.describe() + " · NO desconectes el USB", percent);
                        } else notifyPage("checking", "Comprobando paquete: " + stats.describe(), 1);
                    }
                });
    }

    private static Fm1OtaProtocol.Identity handshake(Link link, int tries) throws Exception {
        link.identities.clear();
        for (int n = 0; n < tries; ++n) {
            link.send(Fm1OtaProtocol.HANDSHAKE);
            long until = SystemClock.elapsedRealtime() + 1000L;
            while (SystemClock.elapsedRealtime() < until) {
                Fm1OtaProtocol.Identity id = link.identities.poll(Math.max(1L, until - SystemClock.elapsedRealtime()), TimeUnit.MILLISECONDS);
                if (id != null) { link.identity = id; return id; }
            }
        }
        return null;
    }

    private interface IdentityFilter {
        boolean accepts(Fm1OtaProtocol.Identity identity);
    }

    private Link waitFor(IdentityFilter filter, long timeout, MidiDeviceInfo selected,
                         Set<Integer> usbBaseline) throws Exception {
        long until = SystemClock.elapsedRealtime() + timeout;
        while (SystemClock.elapsedRealtime() < until) {
            for (MidiDeviceInfo candidate : usbDevices()) {
                // Only a user-selected USB FM-1 and devices appearing at the
                // same USB port during reboot are allowed. Identity validation
                // below remains mandatory before any firmware bytes are sent.
                if (candidate.getId() != selected.getId()
                        && usbBaseline.contains(candidate.getId())) continue;
                try {
                    Link link = Link.open(midi, candidate, ui);
                    Fm1OtaProtocol.Identity id;
                    try { id = handshake(link, 1); }
                    catch (Exception err) { link.close(); continue; }
                    if (id != null && filter.accepts(id)) return link;
                    link.close();
                } catch (Exception error) {
                    Log.d(TAG, "Waiting for USB re-enumeration", error);
                }
            }
            sleep(750);
        }
        return null;
    }

    private List<MidiDeviceInfo> usbDevices() {
        List<MidiDeviceInfo> result = new ArrayList<>();
        if (midi == null) return result;
        for (MidiDeviceInfo info : midi.getDevices()) {
            if (info.getType() == MidiDeviceInfo.TYPE_USB &&
                    info.getInputPortCount() > 0 && info.getOutputPortCount() > 0)
                result.add(info);
        }
        return result;
    }

    private static void sleep(long ms) throws InterruptedException { Thread.sleep(ms); }

    void close() {
        closed = true;
        ++discoveryGeneration;
        // Only the user-confirmed flash must continue safely after the UI
        // closes. Waiting for a USB device can be stopped without risk.
        dismissDiscoveryDialog();
        worker.shutdown();
        if (!flashing) cleanupUpload();
    }

    /**
     * A MIDI port pair. Android's physical MIDI device's output port goes
     * TO the phone; its input port receives our SysEx FROM the phone.
     */
    private static final class Link implements AutoCloseable, Fm1OtaTransfer.Link {
        final MidiManager manager;
        Fm1OtaProtocol.Identity identity;
        final ArrayBlockingQueue<Fm1OtaProtocol.Identity> identities = new ArrayBlockingQueue<>(8);
        volatile boolean mirrorAdvertised;
        final MidiPanelMapper signalParser = new MidiPanelMapper();
        final MidiPanelMapper.Sink signalSink = new MidiPanelMapper.Sink() {
            public void midi(byte[] bytes) {}
            public void panel(int kind, int id, int value) {}
            public void remoteSignal(int cc, int value) {
                if (cc == BlackholeMirror.CAPABILITY_CC && value == BlackholeMirror.CAPABILITY_VALUE) mirrorAdvertised = true;
            }
        };
        final MidiDevice device;
        final MidiInputPort input;
        final MidiOutputPort output;
        final ArrayBlockingQueue<byte[]> messages = new ArrayBlockingQueue<>(256);
        final ByteArrayOutputStream partial = new ByteArrayOutputStream();
        boolean inSysex;
        final MidiReceiver receiver = new MidiReceiver() {
            @Override
            public void onSend(byte[] bytes, int offset, int count, long timestamp) {
                signalParser.accept(Arrays.copyOfRange(bytes, offset, offset + count), signalSink);
                synchronized (partial) {
                    for (int i = offset; i < offset + count; i++) {
                        int value = bytes[i] & 255;
                        if (value >= 0xf8) continue;
                        if (value == 0xf0) {
                            partial.reset();
                            partial.write(value);
                            inSysex = true;
                        } else if (inSysex && value == 0xf7) {
                            partial.write(value);
                            byte[] frame = partial.toByteArray();
                            Fm1OtaProtocol.Identity id = Fm1OtaProtocol.identity(frame);
                            if (id != null) {
                                if (!identities.offer(id)) { identities.poll(); identities.offer(id); }
                            } else if (!messages.offer(frame)) {
                                messages.poll();
                                messages.offer(frame);
                            }
                            partial.reset();
                            inSysex = false;
                        } else if (inSysex && value < 0x80) {
                            if (partial.size() < 8192) partial.write(value);
                            else { partial.reset(); inSysex = false; }
                        } else if (value >= 0x80) {
                            partial.reset();
                            inSysex = false;
                        }
                    }
                }
            }
        };

        private Link(MidiManager manager, MidiDevice device, MidiInputPort input, MidiOutputPort output) {
            this.manager = manager; this.device = device; this.input = input; this.output = output;
            signalParser.setMode(MidiPanelMapper.Mode.REMOTE);
            output.connect(receiver);
        }

        static Link open(MidiManager manager, MidiDeviceInfo info, Handler callback)
                throws Exception {
            CountDownLatch ready = new CountDownLatch(1);
            MidiDevice[] opened = new MidiDevice[1];
            java.util.concurrent.atomic.AtomicBoolean expired = new java.util.concurrent.atomic.AtomicBoolean();
            manager.openDevice(info, d -> {
                synchronized (opened) {
                    if (expired.get()) {
                        if (d != null) try { d.close(); } catch (IOException ignored) {}
                    } else opened[0] = d;
                }
                ready.countDown();
            }, callback);
            if (!ready.await(4500, TimeUnit.MILLISECONDS)) {
                synchronized (opened) {
                    expired.set(true);
                    if (opened[0] != null) try { opened[0].close(); } catch (IOException ignored) {}
                }
                throw new IOException("Android tardó demasiado al abrir MIDI USB");
            }
            if (opened[0] == null) throw new IOException("Android no pudo abrir el FM-1 como MIDI USB");
            MidiInputPort input = opened[0].openInputPort(0);
            MidiOutputPort output = opened[0].openOutputPort(0);
            if (input == null || output == null) {
                if (input != null) input.close();
                if (output != null) output.close();
                opened[0].close();
                throw new IOException("El dispositivo USB no tiene puertos MIDI bidireccionales");
            }
            Link link = new Link(manager, opened[0], input, output);
            // Some USB-MIDI stacks drop SysEx immediately after a fresh
            // port opens. fm1_install.py waits 300 ms for exactly this.
            Thread.sleep(300L);
            return link;
        }

        @Override public void send(byte[] message) throws IOException, InterruptedException {
            // SysEx is a byte stream. Limit the USB burst to 64 USB-MIDI
            // event packets (192 MIDI bytes), preserving F0/F7 and 3-byte boundaries.
            for (int at = 0; at < message.length;) {
                int n = Math.min(192, message.length - at);
                input.send(message, at, n);
                at += n;
                if (at < message.length) Thread.sleep(2L);
            }
        }

        @Override public boolean connected() {
            for (MidiDeviceInfo info : manager.getDevices())
                if (device.getInfo().getId() == info.getId()) return true;
            return false;
        }

        boolean awaitMirror(long millis) throws InterruptedException {
            long until = SystemClock.elapsedRealtime() + millis;
            while (!mirrorAdvertised && connected() && SystemClock.elapsedRealtime() < until) Thread.sleep(100);
            return mirrorAdvertised;
        }

        @Override public byte[] read(long millis) throws InterruptedException {
            return messages.poll(Math.max(1L, millis), TimeUnit.MILLISECONDS);
        }

        void clear() { messages.clear(); }

        @Override public void close() {
            try { output.disconnect(receiver); }
            catch (RuntimeException ignored) { /* USB may have disappeared */ }
            try { output.close(); } catch (IOException ignored) {}
            try { input.close(); } catch (IOException ignored) {}
            try { device.close(); } catch (IOException ignored) {}
            messages.clear(); identities.clear();
        }
    }
}
