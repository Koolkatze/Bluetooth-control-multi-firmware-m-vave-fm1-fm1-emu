package com.koolkatze.fm1offline;

import android.Manifest;
import android.app.Activity;
import android.app.AlertDialog;
import android.bluetooth.BluetoothAdapter;
import android.bluetooth.BluetoothDevice;
import android.bluetooth.BluetoothManager;
import android.bluetooth.le.BluetoothLeScanner;
import android.bluetooth.le.ScanCallback;
import android.bluetooth.le.ScanResult;
import android.bluetooth.le.ScanSettings;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.content.pm.ActivityInfo;
import android.content.res.ColorStateList;
import android.graphics.drawable.GradientDrawable;
import android.graphics.drawable.StateListDrawable;
import android.content.res.Configuration;
import android.graphics.Insets;
import android.media.AudioManager;
import android.media.AudioDeviceInfo;
import android.media.AudioDeviceCallback;
import android.media.midi.MidiDevice;
import android.media.midi.MidiDeviceInfo;
import android.media.midi.MidiOutputPort;
import android.media.midi.MidiInputPort;
import android.media.midi.MidiManager;
import android.media.midi.MidiReceiver;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.ParcelUuid;
import android.util.Log;
import android.util.Base64;
import android.view.Gravity;
import android.view.View;
import android.view.ViewGroup;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.ConsoleMessage;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.webkit.WebResourceError;
import android.widget.LinearLayout;
import android.widget.TextView;
import org.json.JSONTokener;
import android.widget.Button;
import android.widget.FrameLayout;
import android.widget.Toast;

import androidx.webkit.WebViewAssetLoader;

import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.IOException;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import java.util.concurrent.ScheduledExecutorService;
import java.util.concurrent.TimeUnit;
import android.os.SystemClock;
import java.util.concurrent.atomic.AtomicBoolean;
import java.util.concurrent.atomic.AtomicLong;

/**
 * Fully offline FM-1 emulator shell.
 *
 * Only user-triggered firmware updates require Internet. WebViewAssetLoader serves Rust WASM and all
 * firmware packages from the APK. Android MidiManager provides native USB MIDI
 * and BLE MIDI input even on WebView builds without navigator.requestMIDIAccess.
 */
public final class MainActivity extends Activity {
    private static final String TAG = "FM1Mobile";
    private static final String HOST = "appassets.androidplatform.net";
    private static final String HOME = "https://" + HOST + "/assets/site/index.html?screen=0&fit=1";
    private static final int FILE_PICKER = 1001;
    private static final int BLUETOOTH_PERMISSIONS = 1002;
    private static final UUID BLE_MIDI_UUID = UUID.fromString("03B80E5A-EDE8-4B33-A751-6CE34EC4C700");

    private final Handler ui = new Handler(Looper.getMainLooper());
    private WebView web;
    private FirmwareUpdater firmwareUpdater;
    private PhysicalFm1Installer physicalFirmwareInstaller;
    private FrameLayout safeAreaRoot;
    private LinearLayout displayToolbar;
    private LinearLayout displayQuickActions;
    private FrameLayout.LayoutParams displayPageParams;
    private FrameLayout.LayoutParams displayQuickParams;
    private Button fitButton;
    private boolean lcdFullscreen;
    private ValueCallback<Uri[]> fileCallback;
    private MidiManager midiManager;
    private MidiDevice midiDevice;
    private boolean openingMidi, autoMidiSuppressed;
    private long midiOpeningSince, nextUsbAttempt;
    private boolean mirrorAutoStartRequested;
    private final Runnable usbMidiWatchdog = new Runnable() {
        @Override public void run() {
            if (shuttingDown) return;
            autoConnectUsbFm1();
            ui.postDelayed(this, 2000);
        }
    };
    private volatile MidiInputPort mirrorPort;
    private final BlackholeMirror mirror = new BlackholeMirror();
    private final ScheduledExecutorService mirrorWorker = Executors.newSingleThreadScheduledExecutor(r -> {
        Thread t = new Thread(r, "FM1-USB-LCD"); t.setDaemon(true); return t;
    });
    private MidiManager.DeviceCallback midiDeviceCallback;
    private volatile int midiConnectionGeneration = 0;
    private final List<MidiOutputPort> outputPorts = new ArrayList<>();
    /* Counters refer to the actual MIDI bytes RECEIVED by Workbench,
     * not just a Bluetooth pairing status. No allocations in note handler. */
    private final AtomicLong midiReceived = new AtomicLong();
    private final AtomicLong midiReceivedBytes = new AtomicLong();
    private volatile int midiLastStatus = 0;
    private volatile String midiRouteLabel = "Sin conexión";
    private static final String MIDI_MODE_PREF = "workbench.midi.mode";
    private final MidiPanelMapper midiPanelMapper = new MidiPanelMapper();
    private final AtomicLong mappedPanelEvents = new AtomicLong();
    private volatile String lastMappedPanelEvent = "ninguno";
    private static final String[] MIDI_PANEL_BUTTONS = {
            "OCT−", "OCT+", "FX", "SEL/SCL", "ENV", "LFO", "EDIT",
            "GLO", "HOME", "SAVE", "ARP", "SEQ", "PLAY/STOP", "REC"
    };
    private static final String[] MIDI_PANEL_ENCODERS = {
            "SELECT", "ALGORITHM", "KNOB1", "KNOB2",
            "KNOB3", "KNOB4", "PRESETS"
    };
    private final MidiPanelMapper.Sink midiSink = new MidiPanelMapper.Sink() {
        @Override public void midi(byte[] bytes) { deliverPerformanceMidi(bytes); }
        @Override public void remoteSignal(int cc, int value) {
            if (mirrorPort == null) return;
            if (cc == BlackholeMirror.CAPABILITY_CC && value == BlackholeMirror.CAPABILITY_VALUE) mirror.capability(SystemClock.elapsedRealtime());
            else if (cc == BlackholeMirror.ACK_CC) mirror.ack(value);
        }
        @Override public void panel(int kind, int id, int value) {
            mappedPanelEvents.incrementAndGet();
            String control = kind == 0 && id >= 0 && id < MIDI_PANEL_BUTTONS.length
                    ? MIDI_PANEL_BUTTONS[id]
                    : kind == 0 && id >= 14 && id <= 40 ? "TECLA " + (id - 14)
                    : kind == 1 && id >= 0 && id < MIDI_PANEL_ENCODERS.length
                    ? MIDI_PANEL_ENCODERS[id] : kind == 2 ? "MASTER" : "desconocido";
            lastMappedPanelEvent = control + (kind == 1 ? " giro " + value
                    : kind == 2 ? " posición " + value : value != 0 ? " pulsado" : " liberado");
            final boolean directlyNative = nativeActive && NativeSynth.AVAILABLE;
            // Send controls to Rust immediately, independently of WebView drawing.
            if (directlyNative) NativeSynth.control(kind, id, value);
            // Update the touchscreen's button/encoder feedback asynchronously.
            // In WASM mode this same call also sends the input to AudioWorklet.
            ui.post(() -> {
                if (web != null && webReady)
                    web.evaluateJavascript("window.fm1PhysicalControl&&window.fm1PhysicalControl("
                            + kind + "," + id + "," + value + ","
                            + directlyNative + ")", null);
            });
        }
    };
    private BluetoothLeScanner scanner;
    private ScanCallback scannerCallback;
    private final Map<String, BluetoothDevice> nearbyMidi = new LinkedHashMap<>();
    private boolean scanning;
    private Button midiButton;
    private Button startButton;
    private Button panelButton;
    private Button lcdButton;
    private Button audioButton;
    private TextView liveStatus;
    private Button toggleControlsButton;
    private Button infoButton;
    private boolean webReady = false;
    private int readyChecks = 0;
    private boolean shuttingDown = false;
    private volatile boolean nativeActive = false;

    // A Bluetooth/USB route switch invalidates an AAudio stream, NOT the
    // FM-1 firmware. Recover the audio stream on a background thread so
    // Bluetooth and dialogs cannot block the main UI or firmware worker.
    private AudioManager outputAudioManager;
    private AudioDeviceCallback outputDeviceCallback;
    private final ExecutorService routeWorker = Executors.newSingleThreadExecutor(task -> {
        Thread thread = new Thread(task, "FM1-AAudio-Route-Recovery");
        thread.setDaemon(true);
        return thread;
    });
    private final AtomicBoolean recoveringAudio = new AtomicBoolean(false);
    private long lastAudioCallbackCount = -1L;
    private int stoppedAudioChecks = 0;
    private int audioRecoveryFailures = 0;
    private long lastAudioRecoveryAttemptMs = 0L;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        // Keep both landscape rotations available, including on launch.
        setRequestedOrientation(ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE);
        getWindow().setStatusBarColor(0xff08090b);
        getWindow().setNavigationBarColor(0xff08090b);
        getWindow().addFlags(android.view.WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        // Android 15+/17 draws targetSdk 35 apps edge-to-edge, so the system
        // clock/battery/notch can cover the HTML header unless the *native*
        // root handles WindowInsets. Make the behavior consistent on older
        // Android versions, too: reserve the system-bar area in our root.
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            getWindow().setDecorFitsSystemWindows(false);
        } else {
            getWindow().getDecorView().setSystemUiVisibility(
                    View.SYSTEM_UI_FLAG_LAYOUT_STABLE |
                    View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN |
                    View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
        midiManager = (MidiManager) getSystemService(MIDI_SERVICE);
        registerMidiDisconnectMonitor();
        mirrorWorker.scheduleWithFixedDelay(() -> {
            MidiInputPort port = mirrorPort;
            if (port == null) return;
            try {
                byte[] bytes = mirror.tick(SystemClock.elapsedRealtime());
                if (bytes != null && mirrorPort == port) port.send(bytes, 0, bytes.length);
            }
            catch (Exception e) {
                Log.w(TAG, "USB LCD transfer", e);
                ui.post(() -> {
                    if (mirrorPort != port) return;
                    mirrorPort = null;
                    try { port.close(); } catch (IOException ignored) {}
                    mirror.reset(); // the watchdog reopens only the reverse port
                });
            }
        }, 20, 6, TimeUnit.MILLISECONDS);
        ui.postDelayed(usbMidiWatchdog, 900);
        outputAudioManager = (AudioManager) getSystemService(AUDIO_SERVICE);
        registerOutputDeviceMonitor();
        Log.i(TAG, "Rust AAudio native library loaded: " + NativeSynth.AVAILABLE);
        setVolumeControlStream(AudioManager.STREAM_MUSIC);

        FrameLayout root = new FrameLayout(this);
        safeAreaRoot = root;
        root.setBackgroundColor(0xff08090b);
        // The whole instrument and LCD are immersive. Reserve only the
        // actual cutout and IME, not an empty status/navigation bar strip.
        root.setPadding(0, 0, 0, 0);
        root.setOnApplyWindowInsetsListener((view, insets) -> {
            int left, top, right, bottom;
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                Insets safe = insets.getInsets(WindowInsets.Type.displayCutout());
                left = safe.left;
                top = safe.top;
                right = safe.right;
                // Keep text fields visible when the Android keyboard appears.
                // Root consumes insets, so it must handle the IME as well.
                bottom = Math.max(safe.bottom,
                        insets.getInsets(WindowInsets.Type.ime()).bottom);
            } else {
                left = top = right = bottom = 0;
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P &&
                        insets.getDisplayCutout() != null) {
                    android.view.DisplayCutout cutout = insets.getDisplayCutout();
                    left = Math.max(left, cutout.getSafeInsetLeft());
                    top = Math.max(top, cutout.getSafeInsetTop());
                    right = Math.max(right, cutout.getSafeInsetRight());
                    bottom = Math.max(bottom, cutout.getSafeInsetBottom());
                }
            }
            view.setPadding(left, top, right, bottom);
            // We've applied these insets to the parent: don't apply them
            // again inside WebView via CSS env(safe-area-inset-top).
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R)
                return WindowInsets.CONSUMED;
            WindowInsets consumed = insets.consumeSystemWindowInsets();
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P)
                consumed = consumed.consumeDisplayCutout();
            return consumed;
        });
        web = new WebView(this);
        web.setBackgroundColor(0xff08090b);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setAllowFileAccess(false);
        settings.setAllowContentAccess(true); // The user selects .fwsc/.syx via Android's document picker.
        settings.setAllowFileAccessFromFileURLs(false);
        settings.setAllowUniversalAccessFromFileURLs(false);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        // User initiates the audio via the native Start toolbar.
        settings.setMediaPlaybackRequiresUserGesture(false);
        settings.setSupportMultipleWindows(false);
        // The WebView remains fully local. Only native, explicit updater
        // requests can reach the public firmware sources over HTTPS.
        File updateFolder = getDir("fm1_firmware_updates", MODE_PRIVATE);
        firmwareUpdater = new FirmwareUpdater(this, web, updateFolder);
        physicalFirmwareInstaller = new PhysicalFm1Installer(this, midiManager, web);
        web.addJavascriptInterface(new NativeBridge(), "FM1Android");

        WebViewAssetLoader localAssets = new WebViewAssetLoader.Builder()
                .addPathHandler("/assets/", new WebViewAssetLoader.AssetsPathHandler(this))
                .addPathHandler("/updates/",
                        new WebViewAssetLoader.InternalStoragePathHandler(this, updateFolder))
                .build();
        web.setWebViewClient(new WebViewClient() {
            @Override
            public void onPageStarted(WebView view, String url, android.graphics.Bitmap favicon) {
                super.onPageStarted(view, url, favicon);
                if (lcdFullscreen) setLcdFullscreen(false, true);
            }

            @Override
            public void onPageFinished(WebView view, String url) {
                super.onPageFinished(view, url);
                // The browser's sound/CPU status remains up to date, but the
                // Android shell presents it through the small info button.
                // Apply this to FM-1, SMK-37, and all local subpages.
                view.evaluateJavascript("(function(){"
                        + "if(document.getElementById('fm1-android-status-style'))return;"
                        + "var css=document.createElement('style');"
                        + "css.id='fm1-android-status-style';"
                        + "css.textContent='#status{display:none!important}';"
                        + "document.head.appendChild(css);"
                        + "})()", null);
                updateStatus("Cargando emulador y firmwares locales…");
                webReady = false;
                mirrorAutoStartRequested = false;
                readyChecks = 0;
                ui.postDelayed(() -> checkWebReady(), 600);
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                super.onReceivedError(view, request, error);
                if (isLocal(request.getUrl())) {
                    String msg = "No se pudo cargar " + request.getUrl().getLastPathSegment()
                            + ": " + error.getDescription();
                    Log.e(TAG, msg);
                    runOnUiThread(() -> updateStatus(msg));
                }
            }

            @Override
            public void onReceivedHttpError(WebView view, WebResourceRequest request,
                                            WebResourceResponse response) {
                super.onReceivedHttpError(view, request, response);
                if (isLocal(request.getUrl())) {
                    String msg = "Archivo local no disponible: "
                            + request.getUrl().getLastPathSegment() + " (" + response.getStatusCode() + ")";
                    Log.e(TAG, msg);
                    runOnUiThread(() -> updateStatus(msg));
                }
            }

            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                if (!"https".equals(uri.getScheme()) || !HOST.equals(uri.getHost())
                        || !(uri.getPath().startsWith("/assets/site/")
                             || uri.getPath().startsWith("/updates/"))) {
                    // Blobs and data: URLs are internal WebView primitives.
                    if ("blob".equals(uri.getScheme()) || "data".equals(uri.getScheme())) return null;
                    return denied();
                }
                WebResourceResponse response = localAssets.shouldInterceptRequest(uri);
                return response != null ? response : denied();
            }

            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                Uri uri = request.getUrl();
                return !"https".equals(uri.getScheme()) || !HOST.equals(uri.getHost())
                        || !uri.getPath().startsWith("/assets/site/");
            }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback,
                                             FileChooserParams params) {
                if (fileCallback != null) fileCallback.onReceiveValue(null);
                fileCallback = callback;
                try {
                    Intent intent = new Intent(Intent.ACTION_OPEN_DOCUMENT);
                    intent.addCategory(Intent.CATEGORY_OPENABLE);
                    intent.setType("*/*");
                    startActivityForResult(intent, FILE_PICKER);
                    return true;
                } catch (Exception e) {
                    fileCallback = null;
                    callback.onReceiveValue(null);
                    show("No hay selector de archivos: " + e.getMessage());
                    return false;
                }
            }

            @Override
            public boolean onConsoleMessage(ConsoleMessage message) {
                if (message.messageLevel() == ConsoleMessage.MessageLevel.ERROR) {
                    Log.e(TAG, "WebView: " + message.message() + " (" + message.lineNumber() + ")");
                    runOnUiThread(() -> updateStatus("Error web: " + message.message()));
                }
                return true;
            }
        });

        // The emulated LCD uses the ENTIRE usable display. Native controls
        // float above the bottom edge only when explicitly expanded.
        FrameLayout.LayoutParams pageParams = new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT);
        displayPageParams = pageParams;
        root.addView(web, pageParams);

        LinearLayout controls = new LinearLayout(this);
        displayToolbar = controls;
        controls.setOrientation(LinearLayout.VERTICAL);
        controls.setBackground(instrumentSurface(0xf0241e19, 0xf0181512, 0xffb76b32, 7));
        controls.setPadding(dp(7), dp(3), dp(7), dp(3));
        LinearLayout buttons = new LinearLayout(this);
        buttons.setOrientation(LinearLayout.HORIZONTAL);
        buttons.setGravity(Gravity.CENTER_VERTICAL);
        startButton = toolbarButton("Menú firmware", 13);
        startButton.setContentDescription("Salir al menú de firmware");
        startButton.setBackground(instrumentKey(true, false));
        startButton.setTextColor(0xff291509);
        panelButton = toolbarButton("Panel", 12);
        lcdButton = toolbarButton("Pantalla", 12);
        lcdButton.setVisibility(View.GONE);
        fitButton = toolbarButton("Original", 12);
        fitButton.setContentDescription("Cambiar formato de LCD");
        fitButton.setVisibility(View.GONE);
        midiButton = toolbarButton("MIDI", 12);
        audioButton = toolbarButton("Audio", 12);
        buttons.addView(startButton, new LinearLayout.LayoutParams(0, dp(46), 2.0f));
        buttons.addView(panelButton, new LinearLayout.LayoutParams(0, dp(46), 0.8f));
        buttons.addView(lcdButton, new LinearLayout.LayoutParams(0, dp(46), 1.0f));
        buttons.addView(fitButton, new LinearLayout.LayoutParams(0, dp(46), 1.0f));
        buttons.addView(midiButton, new LinearLayout.LayoutParams(0, dp(46), 0.8f));
        buttons.addView(audioButton, new LinearLayout.LayoutParams(0, dp(46), 0.9f));
        for (int i = 0; i < buttons.getChildCount(); i++) {
            LinearLayout.LayoutParams params = (LinearLayout.LayoutParams) buttons.getChildAt(i).getLayoutParams();
            params.setMargins(dp(2), 0, dp(2), 0);
        }
        controls.addView(buttons);
        controls.setVisibility(View.GONE);
        FrameLayout.LayoutParams controlsParams = new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT,
                Gravity.BOTTOM);
        controlsParams.bottomMargin = dp(45);
        root.addView(controls, controlsParams);

        // Keep diagnostics in memory without taking LCD space.
        liveStatus = new TextView(this);
        liveStatus.setText("Preparando emulador local…");

        // Two small, translucent, permanently reachable floating buttons.
        LinearLayout quickActions = new LinearLayout(this);
        displayQuickActions = quickActions;
        quickActions.setOrientation(LinearLayout.HORIZONTAL);
        quickActions.setGravity(Gravity.CENTER);
        quickActions.setPadding(dp(3), 0, dp(3), 0);
        toggleControlsButton = toolbarButton("▲", 17);
        toggleControlsButton.setContentDescription("Mostrar controles");
        toggleControlsButton.setBackground(instrumentKey(false, true));
        toggleControlsButton.setTextColor(0xffffb16d);
        infoButton = toolbarButton("ⓘ", 19);
        infoButton.setContentDescription("Datos de sonido");
        infoButton.setBackground(instrumentKey(false, true));
        infoButton.setTextColor(0xffffb16d);
        LinearLayout.LayoutParams quickButtonParams =
                new LinearLayout.LayoutParams(dp(42), dp(38));
        quickButtonParams.setMargins(dp(2), 0, dp(2), 0);
        quickActions.addView(toggleControlsButton, quickButtonParams);
        LinearLayout.LayoutParams infoParams =
                new LinearLayout.LayoutParams(dp(42), dp(38));
        infoParams.setMargins(dp(2), 0, dp(2), 0);
        quickActions.addView(infoButton, infoParams);
        FrameLayout.LayoutParams quickParams = new FrameLayout.LayoutParams(
                ViewGroup.LayoutParams.WRAP_CONTENT, dp(40),
                Gravity.BOTTOM | Gravity.END);
        quickParams.bottomMargin = dp(4);
        displayQuickParams = quickParams;
        root.addView(quickActions, quickParams);
        quickActions.setVisibility(View.GONE); // panel has its own integrated keys

        toggleControlsButton.setOnClickListener(v ->
                setToolbarExpanded(controls.getVisibility() != View.VISIBLE));
        infoButton.setOnClickListener(v -> showSoundDiagnostics());

        startButton.setOnClickListener(v -> invokeInWeb(
                "window.fm1ReturnToMenu ? (window.fm1ReturnToMenu(), 'ok') : 'notready'",
                "Volviendo al menú de firmware…"));
        panelButton.setOnClickListener(v -> invokeInWeb(
                "window.fm1SetDisplayMode ? (window.fm1SetDisplayMode(false), 'ok') : 'notready'",
                "Mostrando panel…"));
        lcdButton.setOnClickListener(v -> invokeInWeb(
                "window.fm1SetDisplayMode ? (window.fm1SetDisplayMode(true), 'ok') : 'notready'",
                "Mostrando LCD del firmware…"));
        fitButton.setOnClickListener(v -> invokeInWeb(
                "window.fm1ToggleLcdFit ? (window.fm1ToggleLcdFit(), 'ok') : 'notready'",
                "Ajustando LCD…"));
        midiButton.setOnClickListener(v -> showMidiPicker());
        audioButton.setOnClickListener(v -> {
            if (nativeActive) {
                new AlertDialog.Builder(this).setTitle("Audio nativo AAudio")
                        .setMessage("El motor Rust nativo utiliza AAudio en modo baja latencia. "
                                + "La latencia de un altavoz Bluetooth sigue dependiendo del dispositivo. "
                                + "Para tocar utiliza USB-C o salida de audio por cable.")
                        .setPositiveButton("Aceptar", null).show();
            } else {
                showAudioOptions();
            }
        });
        setContentView(root);
        applyLcdWindowMode();
        root.requestApplyInsets();

        // Browser location is local HTTPS backed by packaged assets; no network is used.
        web.loadUrl(HOME);
    }

    /** The panel and LCD both use the whole safe phone display. */
    private void applyLcdWindowMode() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
            WindowManager.LayoutParams attrs = getWindow().getAttributes();
            int cutoutMode = WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES;
            if (attrs.layoutInDisplayCutoutMode != cutoutMode) {
                attrs.layoutInDisplayCutoutMode = cutoutMode;
                getWindow().setAttributes(attrs);
            }
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            WindowInsetsController controller = getWindow().getInsetsController();
            if (controller != null) {
                controller.setSystemBarsBehavior(
                        WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                controller.hide(WindowInsets.Type.systemBars());
            }
        } else {
            int flags = View.SYSTEM_UI_FLAG_LAYOUT_STABLE |
                    View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION;
            flags |= View.SYSTEM_UI_FLAG_FULLSCREEN |
                    View.SYSTEM_UI_FLAG_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY;
            getWindow().getDecorView().setSystemUiVisibility(flags);
        }
        if (safeAreaRoot != null) safeAreaRoot.requestApplyInsets();
    }

    private void refreshDisplayLayout() {
        if (displayPageParams == null || displayToolbar == null || web == null) return;
        // Only an open toolbar takes layout space. Collapsed controls float at
        // the corner, and a tap on the LCD can hide even these two buttons.
        int bottom = displayToolbar.getVisibility() == View.VISIBLE ? dp(98) : 0;
        if (displayPageParams.bottomMargin != bottom) {
            displayPageParams.bottomMargin = bottom;
            web.setLayoutParams(displayPageParams);
        }
        displayQuickParams.gravity = Gravity.BOTTOM | Gravity.END;
        displayQuickActions.setLayoutParams(displayQuickParams);
    }

    private void setToolbarExpanded(boolean expanded) {
        displayToolbar.setVisibility(expanded ? View.VISIBLE : View.GONE);
        toggleControlsButton.setText(expanded ? "▼" : "▲");
        toggleControlsButton.setContentDescription(
                expanded ? "Ocultar controles" : "Mostrar controles");
        refreshDisplayLayout();
    }

    private void setLcdFullscreen(boolean enabled, boolean adaptive) {
        boolean changed = lcdFullscreen != enabled;
        lcdFullscreen = enabled;
        if (panelButton != null) panelButton.setActivated(!enabled);
        if (lcdButton != null) lcdButton.setActivated(enabled);
        if (fitButton != null) {
            fitButton.setText(adaptive ? "Original" : "Adaptar");
            fitButton.setVisibility(enabled ? View.VISIBLE : View.GONE);
        }
        if (changed) {
            // Enter with the toolbar closed; the waveform/LCD stays live.
            if (displayQuickActions != null) displayQuickActions.setVisibility(enabled ? View.VISIBLE : View.GONE);
            if (displayToolbar != null) setToolbarExpanded(false);
            applyLcdWindowMode();
        }
        if (!enabled && displayQuickActions != null) displayQuickActions.setVisibility(View.GONE);
        refreshDisplayLayout();
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) applyLcdWindowMode();
    }

    @Override
    public void onConfigurationChanged(Configuration configuration) {
        super.onConfigurationChanged(configuration);
        // Status and navigation bars can change sides in landscape/rotation.
        if (safeAreaRoot != null) safeAreaRoot.requestApplyInsets();
    }

    private boolean isLocal(Uri uri) {
        return "https".equals(uri.getScheme()) && HOST.equals(uri.getHost())
                && uri.getPath() != null && uri.getPath().startsWith("/assets/site/");
    }

    private Button toolbarButton(String label, int fontSize) {
        Button button = new Button(this);
        button.setText(label);
        button.setTextColor(new ColorStateList(
                new int[][] { new int[] { android.R.attr.state_activated }, new int[] {} },
                new int[] { 0xff291509, 0xffffeee1 }));
        button.setTextSize(fontSize);
        button.setAllCaps(false);
        button.setMinWidth(0);
        button.setMinHeight(0);
        button.setPadding(0, 0, 0, 0);
        button.setBackgroundTintList(null);
        button.setBackground(instrumentKey(false, false));
        return button;
    }

    private GradientDrawable instrumentSurface(int top, int bottom, int edge, int radius) {
        GradientDrawable surface = new GradientDrawable(
                GradientDrawable.Orientation.TOP_BOTTOM, new int[] {top, bottom});
        surface.setCornerRadius(dp(radius));
        surface.setStroke(dp(1), edge);
        return surface;
    }

    /** Physical-style keycaps; pressed and selected states remain distinct.
     *  These are ordinary accessible Android buttons, not decorative images. */
    private StateListDrawable instrumentKey(boolean primary, boolean floating) {
        int upper = floating ? 0xb83c3027 : 0xff3d342d;
        int lower = floating ? 0xb81c1713 : 0xff251f1a;
        int edge = floating ? 0xcaa17448 : 0xff70543d;
        StateListDrawable states = new StateListDrawable();
        states.addState(new int[] {-android.R.attr.state_enabled},
                instrumentSurface(0xff292521, 0xff1e1a17, 0xff45382c, 5));
        states.addState(new int[] {android.R.attr.state_pressed},
                instrumentSurface(primary ? 0xffd4772a : 0xff211914,
                        primary ? 0xfff8a052 : 0xff3c2b1d, 0xffffb46b, 5));
        states.addState(new int[] {android.R.attr.state_activated},
                instrumentSurface(0xffffae58, 0xffe68129, 0xffffc080, 5));
        states.addState(new int[] {},
                primary ? instrumentSurface(0xffffae58, 0xffe68129, 0xffffc080, 5)
                        : instrumentSurface(upper, lower, edge, 5));
        return states;
    }

    private void updateStatus(String message) {
        if (liveStatus != null && !shuttingDown) liveStatus.setText(message);
    }

    void updateStatusForPhysicalFirmware(String message) {
        updateStatus(message);
    }

    void releaseMidiForPhysicalInstall() {
        // USB-MIDI hardware updater needs exclusive ports, not the existing
        // performance MIDI session used by the emulated synthesizer.
        closeMidi();
    }

    void resumeMidiAfterPhysicalInstall() { ui.postDelayed(this::autoConnectUsbFm1, 800); }

    private void showSoundDiagnostics() {
        StringBuilder details = new StringBuilder();
        details.append(liveStatus != null ? liveStatus.getText() : "Sin datos")
                .append("\n\nMotor: ")
                .append(NativeSynth.AVAILABLE ? "Rust / AAudio nativo" : "WebAssembly")
                .append("\nMIDI: ").append(midiRouteLabel)
                .append("\nPantalla FM-1 automática: ").append(mirrorStatus());
        if (NativeSynth.AVAILABLE) {
            try {
                details.append("\nEstado nativo: ").append(NativeSynth.stats());
                details.append("\nDiagnóstico PCM: ").append(NativeSynth.diagnostics());
            } catch (Exception | UnsatisfiedLinkError e) {
                details.append("\nNo se pudo consultar AAudio: ").append(e.getMessage());
            }
        }
        if (web == null) {
            new AlertDialog.Builder(this).setTitle("Información y datos de sonido")
                    .setMessage(details.toString())
                    .setPositiveButton("Cerrar", null).show();
            return;
        }
        web.evaluateJavascript("(function(){var s=document.getElementById('status');"
                + "return s ? (s.textContent || '') : '';})()", result -> {
            if (shuttingDown || isFinishing()) return;
            String webStatus = "";
            try {
                Object parsed = new JSONTokener(result).nextValue();
                if (parsed instanceof String) webStatus = (String) parsed;
            } catch (Exception ignored) {
                // The native diagnostic remains useful even without the page.
            }
            if (!webStatus.trim().isEmpty()) {
                details.append("\n\nEmulador: ").append(webStatus);
            }
            new AlertDialog.Builder(this).setTitle("Información y datos de sonido")
                    .setMessage(details.toString())
                    .setPositiveButton("Cerrar", null).show();
        });
    }

    private void checkWebReady() {
        if (web == null || shuttingDown || webReady) return;
        web.evaluateJavascript("typeof window.fm1NativeStatus === 'function'", answer -> {
            if (web == null || shuttingDown) return;
            if ("true".equals(answer)) {
                webReady = true;
                updateStatus(NativeSynth.AVAILABLE
                        ? "Preparado. Motor Rust + AAudio nativo. Pulsa PLAY/STOP en el menú."
                        : "Preparado. Motor WebAssembly de reserva. Pulsa PLAY/STOP en el menú.");
            } else if (++readyChecks < 35) {
                ui.postDelayed(this::checkWebReady, 500);
            } else {
                updateStatus("Error: interfaz no iniciada. Revisa el motor WebView de Android.");
            }
        });
    }

    private void invokeInWeb(String js, String message) {
        if (web == null) return;
        if (!webReady) {
            updateStatus("El emulador no está preparado. Comprueba el mensaje de diagnóstico.");
            checkWebReady();
            return;
        }
        web.evaluateJavascript(js, value -> {
            if ("\"ok\"".equals(value)) {
                updateStatus(message);
                ui.postDelayed(this::reportRunningStatus, 1300);
            } else {
                updateStatus("No se pudo ejecutar: " + value);
            }
        });
    }

    private void reportRunningStatus() {
        if (web == null || !webReady || shuttingDown) return;
        String js = "(function(){var s=window.fm1NativeStatus?.();"
                + "return s ? (s.firmware + ' · ' + s.mode + ' · '"
                + "+ (s.playing ? 'sonando' : 'sin iniciar') + ' · ' + s.status)"
                + " : 'Motor no preparado';})()";
        web.evaluateJavascript(js, value -> {
            if (shuttingDown || web == null) return;
            try {
                String statusText = String.valueOf(new JSONTokener(value).nextValue());
                updateStatus(statusText);
            } catch (Exception e) {
                updateStatus("Diagnóstico: " + value);
            }
        });
    }

    private static WebResourceResponse denied() {
        return new WebResourceResponse("text/plain", "UTF-8", 403, "Offline only",
                Collections.singletonMap("Cache-Control", "no-store"),
                new ByteArrayInputStream(new byte[0]));
    }

    private int dp(int n) {
        return Math.round(n * getResources().getDisplayMetrics().density);
    }

    private void show(String message) {
        Toast.makeText(this, message, Toast.LENGTH_LONG).show();
    }

    /** BLE MIDI connections use a different Android device API from
     * AAudio routes. A BLE-MIDI disconnect should close ONLY its stale
     * input ports, never the synthesizer or any AAudio stream. */
    private void registerMidiDisconnectMonitor() {
        if (midiManager == null) return;
        midiDeviceCallback = new MidiManager.DeviceCallback() {
            @Override public void onDeviceAdded(MidiDeviceInfo info) {
                if (isFm1Usb(info)) { autoMidiSuppressed = false; nextUsbAttempt = 0; ui.postDelayed(MainActivity.this::autoConnectUsbFm1, 250); }
            }
            @Override
            public void onDeviceRemoved(MidiDeviceInfo info) {
                if (info == null || midiDevice == null) return;
                if (midiDevice.getInfo().getId() != info.getId()) return;
                Log.i(TAG, "Bluetooth/USB MIDI disconnected: " + info.getId());
                closeMidi();
                // No firmware reboot, no sound stream close, no reset.
                updateStatus("MIDI desconectado; firmware y audio siguen activos.");
                ui.postDelayed(MainActivity.this::autoConnectUsbFm1, 350);
            }
        };
        midiManager.registerDeviceCallback(midiDeviceCallback, ui);
    }

    /** Register once: Android reports audio output additions/removals when
     * Bluetooth A2DP, SCO, USB DAC and speaker routes change. The callback
     * only posts a DEBOUNCED request; it never restarts the whole emulator. */
    private void registerOutputDeviceMonitor() {
        if (!NativeSynth.AVAILABLE || outputAudioManager == null) return;
        outputDeviceCallback = new AudioDeviceCallback() {
            @Override
            public void onAudioDevicesAdded(AudioDeviceInfo[] devices) {
                if (containsOutput(devices)) scheduleAudioRouteRecovery("salida de audio conectada");
            }
            @Override
            public void onAudioDevicesRemoved(AudioDeviceInfo[] devices) {
                if (containsOutput(devices)) scheduleAudioRouteRecovery("salida de audio desconectada");
            }
        };
        outputAudioManager.registerAudioDeviceCallback(outputDeviceCallback, ui);
        ui.postDelayed(audioRouteWatchdog, 1000);
    }

    private static boolean containsOutput(AudioDeviceInfo[] devices) {
        if (devices == null) return false;
        for (AudioDeviceInfo device : devices)
            if (device != null && device.isSink()) return true;
        return false;
    }

    private void scheduleAudioRouteRecovery(String reason) {
        if (shuttingDown || !nativeActive || !NativeSynth.AVAILABLE) return;
        Log.i(TAG, "AAudio route change: " + reason);
        ui.removeCallbacks(reopenAudioRoute);
        // Bluetooth negotiates A2DP/SCO routes asynchronously. Wait for the
        // new output to stabilize, then reopen without rebooting firmware.
        ui.postDelayed(reopenAudioRoute, 650);
    }

    // Java rejects directly capturing a lambda field from its own initializer.
    private void retryAudioRouteAfter(long delayMs) {
        ui.postDelayed(reopenAudioRoute, delayMs);
    }

    private final Runnable reopenAudioRoute = () -> {
        if (shuttingDown || !nativeActive || !NativeSynth.AVAILABLE) return;
        if (!recoveringAudio.compareAndSet(false, true)) {
            retryAudioRouteAfter(550);
            return;
        }
        lastAudioRecoveryAttemptMs = android.os.SystemClock.uptimeMillis();
        routeWorker.execute(() -> {
            String result;
            try {
                result = NativeSynth.recoverAudio();
            } catch (Throwable error) {
                result = "ERROR:" + error;
            }
            final String response = result;
            ui.post(() -> {
                recoveringAudio.set(false);
                if (shuttingDown || !nativeActive) return;
                if (response != null && response.startsWith("OK:")) {
                    audioRecoveryFailures = 0;
                    stoppedAudioChecks = 0;
                    lastAudioCallbackCount = -1;
                    Log.i(TAG, "AAudio route restored at " + response.substring(3)
                            + " Hz; FM-1 firmware session preserved");
                    updateStatus("Salida de audio reconectada (" +
                            response.substring(3) + " Hz). Firmware intacto.");
                } else {
                    audioRecoveryFailures++;
                    Log.w(TAG, "AAudio device switch failed; retry "
                            + audioRecoveryFailures + ": " + response);
                    updateStatus("Reconectando audio… " + response);
                    // Bluetooth can take several seconds to finish negotiating.
                    if (audioRecoveryFailures <= 6)
                        retryAudioRouteAfter(Math.min(3000, 500 * audioRecoveryFailures));
                }
            });
        });
    };

    // Some Android versions stop calling AAudio without notifying the
    // AudioDeviceCallback. Also watch its native error flag and actual
    // callback activity. No busy loop or audio-thread calls are involved.
    private final Runnable audioRouteWatchdog = new Runnable() {
        @Override public void run() {
            if (shuttingDown) return;
            if (nativeActive && NativeSynth.AVAILABLE) {
                try {
                    long health = NativeSynth.audioHealth();
                    long callbacks = health >>> 2;
                    boolean badStream = (health & 3L) != 0;
                    if (callbacks == lastAudioCallbackCount) stoppedAudioChecks++;
                    else {
                        lastAudioCallbackCount = callbacks;
                        stoppedAudioChecks = 0;
                    }
                    if (badStream || stoppedAudioChecks >= 4) {
                        long now = android.os.SystemClock.uptimeMillis();
                        // Prevent an error loop from constantly churning
                        // streams on a device without a usable output.
                        if (!recoveringAudio.get() &&
                                now - lastAudioRecoveryAttemptMs >=
                                (audioRecoveryFailures > 6 ? 10000L : 1200L)) {
                            scheduleAudioRouteRecovery(
                                    badStream ? "AAudio desconectado" :
                                            "sin llamadas de audio durante 4 s");
                            stoppedAudioChecks = 0;
                        }
                    }
                } catch (UnsatisfiedLinkError error) {
                    Log.w(TAG, "AAudio watchdog unavailable", error);
                }
            } else {
                lastAudioCallbackCount = -1L;
                stoppedAudioChecks = 0;
            }
            ui.postDelayed(this, 1000);
        }
    };

    /** This bridge is available only to the packaged, origin-restricted local page. */
    public final class NativeBridge {
        @JavascriptInterface
        public void setLcdMode(boolean enabled, boolean adaptive) {
            Log.i(TAG, "Workbench display: " + (enabled ? (adaptive ? "adaptive" : "original") : "panel"));
            runOnUiThread(() -> setLcdFullscreen(enabled, adaptive));
        }

        @JavascriptInterface
        public void workbenchPhase(String phase) {
            if ("menu".equals(phase) || "starting".equals(phase) ||
                    "running".equals(phase) || "stopping".equals(phase))
                Log.i(TAG, "Workbench phase: " + phase);
        }

        @JavascriptInterface
        public void toggleLcdControls() {
            runOnUiThread(() -> {
                if (!lcdFullscreen || displayQuickActions == null) return;
                boolean show = displayQuickActions.getVisibility() != View.VISIBLE;
                if (!show) setToolbarExpanded(false);
                displayQuickActions.setVisibility(show ? View.VISIBLE : View.GONE);
            });
        }

        /** Native settings are explicitly invoked by the physical-style keys
         *  drawn on the Workbench instrument itself. */
        @JavascriptInterface
        public void workbenchNativeAction(String action) {
            runOnUiThread(() -> {
                if (shuttingDown) return;
                if ("midi".equals(action)) showMidiPicker();
                else if ("audio".equals(action) && audioButton != null) audioButton.performClick();
                else if ("info".equals(action)) showSoundDiagnostics();
            });
        }

        @JavascriptInterface
        public void ready() {
            Log.i(TAG, "Local emulator UI ready");
            runOnUiThread(() -> {
                webReady = true;
                updateStatus(NativeSynth.AVAILABLE
                        ? "Preparado. Motor Rust/AAudio nativo disponible. Pulsa PLAY/STOP en el menú."
                        : "Preparado. Motor WebAssembly de reserva. Pulsa PLAY/STOP en el menú.");
            });
        }

        @JavascriptInterface
        public String installedFirmwareUpdates(String device) {
            return firmwareUpdater == null ? "{}" : firmwareUpdater.installedJson(device);
        }
        @JavascriptInterface
        public String installedFirmwareCatalog(String device) {
            return firmwareUpdater == null ? "{\"entries\":[]}" : firmwareUpdater.catalogJson(device);
        }

        @JavascriptInterface
        public boolean updateFirmwares(String device, String selectedId) {
            return firmwareUpdater != null
                    && firmwareUpdater.start(device, selectedId == null ? "" : selectedId);
        }

        /**
         * Upload one user-selected FM-1 .fwsc (including imported custom files)
         * to private temporary storage. This does NOT start a flash. The native
         * installer first checks the file and the USB device's identity, then
         * prompts for explicit human consent before touching the device.
         */
        @JavascriptInterface
        public boolean preparePhysicalFirmware(String device, String name,
                                               int length, String sha256) {
            return physicalFirmwareInstaller != null
                    && physicalFirmwareInstaller.begin(device, name, length, sha256);
        }
        @JavascriptInterface
        public boolean physicalFirmwareChunk(int sequence, String base64) {
            return physicalFirmwareInstaller != null
                    && physicalFirmwareInstaller.append(sequence, base64);
        }
        @JavascriptInterface
        public boolean confirmPhysicalFirmwareUpload() {
            return physicalFirmwareInstaller != null && physicalFirmwareInstaller.finish();
        }

        @JavascriptInterface
        public boolean abortPhysicalFirmwareUpload() {
            return physicalFirmwareInstaller != null && physicalFirmwareInstaller.abortUpload();
        }

        @JavascriptInterface
        public boolean nativeAvailable() { return NativeSynth.AVAILABLE; }

        /**
         * Firmware was loaded from bundled APK resources or the Android document
         * picker by the offline web selector. This is called once per boot, NOT
         * from the audio callback. Synth boot itself needs no network access.
         */
        @JavascriptInterface
        public String bootNative(String base64, int clockMhz, String fingerprint) {
            if (!NativeSynth.AVAILABLE) return "ERROR:Biblioteca AAudio no disponible";
            if (base64 == null || base64.length() > 24000000) return "ERROR:Firmware demasiado grande";
            try {
                mirror.clearFrame();
                nativeActive = false;
                byte[] packageBytes = Base64.decode(base64, Base64.DEFAULT);
                String result = NativeSynth.boot(packageBytes, clockMhz, fingerprint,
                        getFilesDir().getAbsolutePath());
                nativeActive = result != null && result.startsWith("OK:");
                if (nativeActive) {
                    midiPanelMapper.replay(midiSink);
                    lastAudioCallbackCount = -1L;
                    stoppedAudioChecks = 0;
                    audioRecoveryFailures = 0;
                }
                runOnUiThread(() -> {
                    if (nativeActive) {
                        updateStatus("Rust + AAudio: " + result.substring(3) + " Hz · audio nativo activo");
                        audioButton.setText("AAudio");
                    } else {
                        updateStatus(result);
                        audioButton.setText("Audio");
                    }
                });
                return result;
            } catch (Throwable error) {
                nativeActive = false;
                Log.e(TAG, "Native synth start failed", error);
                return "ERROR:" + error.getMessage();
            }
        }

        @JavascriptInterface
        public String nativeLcd() { return nativeLcdForBoard(true); }

        @JavascriptInterface
        public String nativeLcdForBoard(boolean fm1) {
            if (!nativeActive || !NativeSynth.AVAILABLE) return "";
            try {
                byte[] pixels = NativeSynth.lcd();
                if (pixels == null || pixels.length != BlackholeMirror.FRAME_BYTES) return "";
                if (fm1 && mirrorPort != null && mirror.capable()) mirror.frame(pixels, SystemClock.elapsedRealtime());
                return Base64.encodeToString(pixels, Base64.NO_WRAP);
            } catch (Throwable error) {
                return "";
            }
        }

        @JavascriptInterface
        public void wasmMirrorFrame(String encoded) {
            if (mirrorPort == null || !mirror.capable() || encoded == null || encoded.length() != 153600) return;
            try { mirror.frame(Base64.decode(encoded, Base64.DEFAULT), SystemClock.elapsedRealtime()); }
            catch (IllegalArgumentException ignored) {}
        }

        @JavascriptInterface
        public boolean mirrorAvailable() { return mirrorPort != null && mirror.capable(); }

        @JavascriptInterface
        public void nativeMirrorReset() { mirror.clearFrame(); }

        @JavascriptInterface
        public String nativeStats() {
            if (!nativeActive || !NativeSynth.AVAILABLE) return "0";
            return Long.toString(NativeSynth.stats());
        }

        @JavascriptInterface
        public String nativeDiagnostics() {
            if (!nativeActive || !NativeSynth.AVAILABLE) return "0,0,0";
            return NativeSynth.diagnostics();
        }

        @JavascriptInterface
        public void nativeControl(int kind, int key, int value) {
            if (nativeActive && NativeSynth.AVAILABLE)
                NativeSynth.control(kind, key, value);
        }

        @JavascriptInterface
        public void nativeMidi(int[] values) {
            if (!nativeActive || !NativeSynth.AVAILABLE || values == null
                    || values.length == 0 || values.length > 3) return;
            byte[] b = new byte[values.length];
            for (int i = 0; i < b.length; i++) b[i] = (byte) values[i];
            NativeSynth.midi(b);
        }

        @JavascriptInterface
        public void stopNative() {
            mirror.clearFrame();
            ui.removeCallbacks(reopenAudioRoute);
            nativeActive = false;
            if (NativeSynth.AVAILABLE) NativeSynth.stop();
            runOnUiThread(() -> {
                if (audioButton != null) audioButton.setText("Audio");
            });
        }

        @JavascriptInterface
        public void error(String message) {
            Log.e(TAG, "JavaScript: " + message);
            runOnUiThread(() -> updateStatus("Error: " + message));
        }
    }

    @Override
    protected void onActivityResult(int requestCode, int resultCode, Intent data) {
        super.onActivityResult(requestCode, resultCode, data);
        if (requestCode == FILE_PICKER && fileCallback != null) {
            fileCallback.onReceiveValue(
                    WebChromeClient.FileChooserParams.parseResult(resultCode, data));
            fileCallback = null;
        }
    }

    private boolean canUseBluetooth() {
        if (Build.VERSION.SDK_INT >= 31) {
            if (checkSelfPermission(Manifest.permission.BLUETOOTH_SCAN)
                    != PackageManager.PERMISSION_GRANTED ||
                    checkSelfPermission(Manifest.permission.BLUETOOTH_CONNECT)
                            != PackageManager.PERMISSION_GRANTED) {
                requestPermissions(new String[] {
                        Manifest.permission.BLUETOOTH_SCAN,
                        Manifest.permission.BLUETOOTH_CONNECT
                }, BLUETOOTH_PERMISSIONS);
                return false;
            }
        } else if (checkSelfPermission(Manifest.permission.ACCESS_FINE_LOCATION)
                != PackageManager.PERMISSION_GRANTED) {
            requestPermissions(new String[]{Manifest.permission.ACCESS_FINE_LOCATION},
                    BLUETOOTH_PERMISSIONS);
            return false;
        }
        return true;
    }

    @Override
    public void onRequestPermissionsResult(int requestCode, String[] permissions, int[] grants) {
        super.onRequestPermissionsResult(requestCode, permissions, grants);
        if (requestCode != BLUETOOTH_PERMISSIONS) return;
        boolean granted = grants.length > 0;
        for (int g : grants) if (g != PackageManager.PERMISSION_GRANTED) granted = false;
        if (granted) startBleScan();
        else show("Permiso Bluetooth denegado");
    }

    private void showAudioOptions() {
        AudioManager manager = (AudioManager) getSystemService(AUDIO_SERVICE);
        String nativeRate = manager != null
                ? manager.getProperty(AudioManager.PROPERTY_OUTPUT_SAMPLE_RATE) : null;
        StringBuilder description = new StringBuilder("Salida nativa Android: ")
                .append(nativeRate == null ? "automática" : nativeRate + " Hz")
                .append(".\n");
        boolean bluetooth = false;
        boolean usb = false;
        if (manager != null) {
            for (AudioDeviceInfo device : manager.getDevices(AudioManager.GET_DEVICES_OUTPUTS)) {
                final int type = device.getType();
                bluetooth |= type == AudioDeviceInfo.TYPE_BLUETOOTH_A2DP
                        || type == AudioDeviceInfo.TYPE_BLUETOOTH_SCO;
                usb |= type == AudioDeviceInfo.TYPE_USB_DEVICE || type == AudioDeviceInfo.TYPE_USB_HEADSET;
            }
        }
        if (usb) description.append("Hay un dispositivo de audio USB disponible.\n");
        if (bluetooth) description.append("Hay audio Bluetooth disponible; puede añadir mucha latencia.\n");
        description.append("Para tocar en directo, usa cable/USB-C y perfil rápido. ")
                .append("Cambiar el perfil reinicia el firmware, preservando sus ajustes guardados.");
        String[] profiles = {
                "Rápido — baja latencia (recomendado)",
                "Equilibrado — más estabilidad, más retraso",
                "Reproducción — búfer grande, NO para tocar en directo"
        };
        String[] ids = { "interactive", "balanced", "playback" };
        new AlertDialog.Builder(this)
                .setTitle("Audio del sintetizador")
                .setMessage(description.toString())
                .setItems(profiles, (dialog, index) -> {
                    String expression = "window.fm1SetAudioProfile ? (window.fm1SetAudioProfile('"
                            + ids[index] + "') ? 'ok' : 'invalid') : 'notready'";
                    invokeInWeb(expression, "Perfil de audio: " + ids[index]);
                })
                .setNegativeButton("Cancelar", null)
                .show();
    }

    private static String midiName(MidiDeviceInfo info) {
        StringBuilder name = new StringBuilder();
        for (String prop : new String[]{MidiDeviceInfo.PROPERTY_NAME,
                MidiDeviceInfo.PROPERTY_MANUFACTURER, MidiDeviceInfo.PROPERTY_PRODUCT}) {
            String value = info.getProperties().getString(prop);
            if (value != null && !value.isEmpty() && name.indexOf(value) < 0) name.append(value).append(' ');
        }
        try {
            Object usb = info.getProperties().get(MidiDeviceInfo.PROPERTY_USB_DEVICE);
            if (usb instanceof android.hardware.usb.UsbDevice) {
                android.hardware.usb.UsbDevice device = (android.hardware.usb.UsbDevice) usb;
                for (String value : new String[]{device.getManufacturerName(), device.getProductName()})
                    if (value != null && !value.isEmpty() && name.indexOf(value) < 0) name.append(value).append(' ');
            }
        } catch (RuntimeException ignored) {}
        return name.length() == 0 ? "MIDI #" + info.getId() : name.toString().trim();
    }

    private static boolean isFm1Usb(MidiDeviceInfo info) {
        if (info == null || info.getType() != MidiDeviceInfo.TYPE_USB || info.getOutputPortCount() == 0) return false;
        String name = midiName(info).toLowerCase(java.util.Locale.ROOT);
        // Leave the updater loader exclusively for the explicit physical installer.
        if (name.contains("ota-") || name.contains("bootloader") || name.contains("update loader")) return false;
        return name.contains("blackhole") || name.contains("fm-1") || name.contains("fm1") || name.contains("ctl-1");
    }

    private void autoConnectUsbFm1() {
        if (shuttingDown || midiManager == null || scanning || autoMidiSuppressed
            || (physicalFirmwareInstaller != null && physicalFirmwareInstaller.isBusy())) return;
        long now = SystemClock.elapsedRealtime();
        if (openingMidi) {
            if (now - midiOpeningSince < 10000) return;
            closeMidi(); // invalidate a delayed open callback before retrying
        }
        if (midiDevice != null) {
            if (midiDevice.getInfo().getType() == MidiDeviceInfo.TYPE_USB) {
                // Android may briefly hold the reverse port during enumeration.
                // Retry it without interrupting the working controls or audio.
                if (mirrorPort == null && now >= nextUsbAttempt) {
                    nextUsbAttempt = now + 2000;
                    openMirrorPort(midiDevice);
                }
                // A negotiated mirror is automatic, including the first native
                // firmware when the app is opened with a compatible FM-1.
                if (mirror.capable() && webReady && !mirrorAutoStartRequested && web != null) {
                    mirrorAutoStartRequested = true;
                    web.evaluateJavascript("window.fm1AutoMirrorStart&&window.fm1AutoMirrorStart()", null);
                }
            }
            return;
        }
        if (now < nextUsbAttempt) return;
        MidiDeviceInfo found = null;
        for (MidiDeviceInfo info : midiManager.getDevices()) if (isFm1Usb(info)) {
            if (found != null) return; // never choose between two physical controllers
            found = info;
        }
        if (found != null) {
            nextUsbAttempt = now + 2000;
            openMidiDevice(found, true);
        }
    }

    private void showMidiPicker() {
        if (midiManager == null) {
            show("Este Android no dispone del servicio MIDI");
            return;
        }
        List<MidiDeviceInfo> devices = new ArrayList<>();
        List<String> labels = new ArrayList<>();
        for (MidiDeviceInfo info : midiManager.getDevices()) {
            if (info.getOutputPortCount() <= 0) continue; // Output *from* keyboard to Android.
            devices.add(info);
            String name = info.getProperties().getString(MidiDeviceInfo.PROPERTY_NAME);
            if (name == null || name.isEmpty()) name = "Dispositivo MIDI #" + info.getId();
            labels.add(name + " • " + info.getOutputPortCount() + " salida(s)");
        }
        int scanIndex = labels.size();
        labels.add("Buscar MIDI Bluetooth (BLE)");
        int mappingIndex = labels.size();
        labels.add("Modo de mapeo: " + midiPanelMapper.getMode().name());
        int tableIndex = labels.size();
        labels.add("Ver botones y knobs mapeados");
        int diagnosticIndex = labels.size();
        labels.add("Diagnóstico: recepción MIDI y conexión");
        int mirrorIndex = labels.size();
        labels.add("Pantalla FM-1 automática: " + mirrorStatus());
        int disconnectIndex = labels.size();
        labels.add("Desconectar MIDI");
        labels.add("Audio externo: selecciona salida en Android");
        new AlertDialog.Builder(this)
                .setTitle("Entrada MIDI • FM-1 Mobile")
                .setItems(labels.toArray(new String[0]), (dialog, item) -> {
                    if (item < devices.size()) openMidiDevice(devices.get(item));
                    else if (item == scanIndex) startBleScan();
                    else if (item == mappingIndex) showMidiModePicker();
                    else if (item == tableIndex) showMidiMappingTable();
                    else if (item == diagnosticIndex) showMidiDiagnostics();
                    else if (item == mirrorIndex) showMirrorPicker();
                    else if (item == disconnectIndex) { autoMidiSuppressed = true; closeMidi(); }
                    else show("Empareja el altavoz Bluetooth o conecta un DAC USB-C desde Android.");
                })
                .setNegativeButton("Cerrar", null)
                .show();
    }

    private String mirrorStatus() {
        if (midiDevice == null) return "Esperando FM-1 por USB";
        if (midiDevice.getInfo().getType() != MidiDeviceInfo.TYPE_USB) return "LCD requiere USB";
        if (mirrorPort == null) return "USB conectado; esperando puerto de pantalla";
        if (!mirror.capable()) return "USB conectado; Blackhole Mirror aún no detectado";
        return mirror.status();
    }

    private void showMirrorPicker() {
        new AlertDialog.Builder(this).setTitle("Pantalla física FM-1 · USB")
            .setMessage(mirrorStatus() + "\n\nLa pantalla se duplica automáticamente por USB y sigue al firmware emulado. "
                + "Requiere Blackhole Remote Mirror (beta 4 o posterior). "
                + "No se instala ni cambia firmware al mostrar el LCD. El móvil sigue generando el audio.")
            .setPositiveButton("Cerrar", null).show();
    }

    private void showMidiModePicker() {
        final String[] names = {
                "Automático — detecta Blackhole Remote por MIDI",
                "Solo instrumento MIDI — notas, CC y reloj",
                "CTL-1 original — compatibilidad limitada",
                "Blackhole Remote — firmware físico obligatorio",
                "ℹ Requisitos: móvil como pantalla + FM-1 controlador"
        };
        final String[] ids = { "auto", "midi", "ctl1", "remote" };
        String selected = getPreferences(MODE_PRIVATE).getString(MIDI_MODE_PREF, "auto");
        int checked = Arrays.asList(ids).indexOf(selected);
        new AlertDialog.Builder(this)
                .setTitle("MIDI · Control completo requiere Blackhole Remote en FM-1")
                .setSingleChoiceItems(names, Math.max(0, checked), (dialog, which) -> {
                    if (which == names.length - 1) {
                        dialog.dismiss();
                        showMidiMappingTable();
                        return;
                    }
                    getPreferences(MODE_PRIVATE).edit().putString(MIDI_MODE_PREF, ids[which]).apply();
                    mirror.reset();
                    midiPanelMapper.releaseKeys(midiSink);
                    midiPanelMapper.setMode(modeForName(ids[which], midiRouteLabel),
                            "auto".equals(ids[which]));
                    dialog.dismiss();
                    show("Modo MIDI: " + names[which]);
                })
                .setNegativeButton("Cerrar", null).show();
    }

    private static MidiPanelMapper.Mode modeForName(String chosen, String device) {
        if ("remote".equals(chosen)) return MidiPanelMapper.Mode.REMOTE;
        if ("ctl1".equals(chosen)) return MidiPanelMapper.Mode.CTL1;
        if ("auto".equals(chosen) && device != null) {
            String lower = device.toLowerCase(java.util.Locale.ROOT);
            if (lower.contains("blackhole")) return MidiPanelMapper.Mode.REMOTE;
            if (lower.contains("fm-1") || lower.contains("ctl-1")
                    || lower.contains("m-vave")) return MidiPanelMapper.Mode.CTL1;
        }
        return MidiPanelMapper.Mode.MIDI_ONLY;
    }

    private void showMidiMappingTable() {
        new AlertDialog.Builder(this)
                .setTitle("M-VAVE FM-1 → Workbench")
                .setMessage("REQUISITO para móvil = pantalla + FM-1 = controlador completo:\n"
                        + "Instala Blackhole Remote en el FM-1 físico y la APK "
                        + "Workbench en el móvil. Sin ese firmware físico, "
                        + "SELECT, ALGORITHM y muchos botones NO funcionarán 1:1.\n\n"
                        + "Móvil: pantalla y audio del firmware emulado; "
                        + "FM-1: controles físicos vía USB/BLE; Blackhole Mirror duplica por USB el LCD del emulador.\n\n"
                        + "Blackhole Remote (protocolo Workbench Remote v1):\n"
                        + "SELECT → SELECT (encoder 0)\n"
                        + "PRESETS → PRESETS (encoder 6)\n"
                        + "ALGORITHM → ALGORITHM (encoder 1)\n"
                        + "KNOB 1–4 → KNOB 1–4\n"
                        + "MASTER → MASTER\n"
                        + "FX, SEL/SCL, ENV, LFO, EDIT, GLO, HOME, SAVE, ARP, "
                        + "SEQ, PLAY/STOP y REC → botones virtuales de igual nombre\n"
                        + "OCT− y OCT+ → botones de octava\n"
                        + "27 teclas → 27 teclas virtuales\n\n"
                        + "Se transmiten pulsación, liberación y giros relativos. "
                        + "Las pulsaciones largas las interpreta el propio firmware emulado.\n\n"
                        + "CTL-1 original: NO transmite todos esos eventos. "
                        + "CC64 es sustain, CC123 es All Notes Off y Start/Stop es "
                        + "transporte MIDI: NO son botones ENV/REC/PLAY.\n\n"
                        + "Para el control íntegro instala voluntariamente un "
                        + "firmware físico Blackhole Remote / compatible con Workbench Remote. "
                        + "La APK detecta su saludo MIDI automáticamente.")
                .setPositiveButton("Cerrar", null).show();
    }

    private void showMidiDiagnostics() {
        String text = "Ruta: " + midiRouteLabel
                + "\nEstado: " + (midiDevice == null ? "sin sesión MIDI" : "sesión abierta")
                + "\nMensajes MIDI recibidos: " + midiReceived.get()
                + "\nBytes recibidos: " + midiReceivedBytes.get()
                + "\nLCD USB automático: " + mirrorStatus()
                + "\nPuerto hacia FM-1: " + (mirrorPort == null ? "cerrado" : "abierto")
                + "\nModo de mapeo: " + midiPanelMapper.getMode()
                + "\nAcciones de panel: " + mappedPanelEvents.get()
                + "\nÚltimo control del panel: " + lastMappedPanelEvent
                + "\nÚltimo status: 0x" + Integer.toHexString(midiLastStatus).toUpperCase(java.util.Locale.ROOT)
                + "\n\nCTL-1: GLO → Setup MIDI muestra USB/Bluetooth in/out."
                + "\nEn Android utiliza MIDI → Buscar MIDI Bluetooth (BLE), NO el emparejamiento de Ajustes."
                + "\nSi los contadores del FM-1 suben y aquí no llegan mensajes, el enlace MIDI sigue sin funcionar.";
        new AlertDialog.Builder(this).setTitle("Diagnóstico MIDI del Workbench")
                .setMessage(text).setPositiveButton("Cerrar", null).show();
    }

    private void openMidiDevice(MidiDeviceInfo info) { openMidiDevice(info, false); }

    private void openMidiDevice(MidiDeviceInfo info, boolean automatic) {
        if (midiManager == null) return;
        if (physicalFirmwareInstaller != null && physicalFirmwareInstaller.isBusy()) return;
        closeMidi(); // invalidate previous callbacks BEFORE opening a new port
        autoMidiSuppressed = false;
        openingMidi = true;
        midiOpeningSince = SystemClock.elapsedRealtime();
        final int request = midiConnectionGeneration;
        midiRouteLabel = "Abriendo dispositivo USB/MIDI #" + info.getId();
        try { midiManager.openDevice(info, device -> {
            if (request != midiConnectionGeneration) {
                if (device != null) try { device.close(); } catch (IOException ignored) {}
                return; // outdated response from a previous connection
            }
            openingMidi = false;
            if (device == null) {
                midiRouteLabel = "Error abriendo USB/MIDI #" + info.getId();
                if (!automatic) show("No se pudo abrir el dispositivo MIDI");
                return;
            }
            connectMidi(device, midiName(info) + " • USB", automatic);
        }, ui); } catch (RuntimeException error) {
            openingMidi = false;
            midiRouteLabel = "Error abriendo USB/MIDI #" + info.getId();
            Log.w(TAG, "USB MIDI open", error);
            if (!automatic) show("No se pudo abrir el dispositivo MIDI");
        }
    }

    private void openMirrorPort(MidiDevice device) {
        if (mirrorPort != null || device.getInfo().getType() != MidiDeviceInfo.TYPE_USB) return;
        for (int i = 0; i < device.getInfo().getInputPortCount(); i++) {
            try {
                MidiInputPort port = device.openInputPort(i);
                if (port != null) { mirrorPort = port; break; }
            } catch (RuntimeException e) { Log.w(TAG, "USB LCD port unavailable", e); }
        }
    }

    private void connectMidi(MidiDevice device, String name) { connectMidi(device, name, false); }

    private void connectMidi(MidiDevice device, String name, boolean automatic) {
        // Caller has closed the previous session. Closing here would invalidate
        // an asynchronous BLE open callback which just succeeded.
        midiDevice = device;
        midiRouteLabel = name;
        String mappingPreference =
                getPreferences(MODE_PRIVATE).getString(MIDI_MODE_PREF, "auto");
        midiPanelMapper.setMode(modeForName(mappingPreference, name),
                "auto".equals(mappingPreference));
        final int generation = midiConnectionGeneration;
        // The LCD needs the opposite direction: Android -> physical USB device.
        openMirrorPort(device);
        int connected = 0;
        for (int i = 0; i < device.getInfo().getOutputPortCount(); i++) {
            MidiOutputPort port;
            try { port = device.openOutputPort(i); }
            catch (RuntimeException e) { Log.w(TAG, "MIDI output port unavailable", e); continue; }
            if (port == null) continue;
            port.connect(new MidiReceiver() {
                @Override
                public void onSend(byte[] bytes, int offset, int count, long timestamp) {
                    if (generation != midiConnectionGeneration ||
                            count < 1 || count > 4096 || offset < 0 ||
                            offset > bytes.length || count > bytes.length - offset) return;
                    byte[] copy = Arrays.copyOfRange(bytes, offset, offset + count);
                    midiReceived.incrementAndGet();
                    midiReceivedBytes.addAndGet(count);
                    midiLastStatus = copy[0] & 255;
                    if (nativeActive && NativeSynth.AVAILABLE) {
                        // Native MIDI should never queue behind JavaScript/UI painting.
                        synchronized (midiPanelMapper) {
                            if (generation == midiConnectionGeneration) deliverMidi(copy);
                        }
                    } else {
                        ui.post(() -> { if (generation == midiConnectionGeneration) deliverMidi(copy); });
                    }
                }
            });
            outputPorts.add(port);
            connected++;
        }
        if (connected == 0) {
            closeMidi();
            if (!automatic) show("El dispositivo no expone salidas MIDI");
        } else {
            midiButton.setText("MIDI ✓");
            if (!automatic) show("MIDI listo en " + name + ": " + connected +
                 " puerto(s). Toca una tecla y consulta Diagnóstico MIDI para comprobar recepción.");
        }
    }

    private void deliverMidi(byte[] bytes) {
        midiPanelMapper.accept(bytes, midiSink);
    }

    private void deliverPerformanceMidi(byte[] bytes) {
        if (nativeActive && NativeSynth.AVAILABLE) {
            // Pass MIDI directly from Android MidiManager to the Rust worker.
            // No JavaScript/main-thread scheduling is involved in note delivery.
            for (int i = 0; i < bytes.length;) {
                int status = bytes[i] & 0xff;
                if (status < 0x80) { i++; continue; }
                int len = status >= 0xf8 ? 1 :
                        status == 0xf1 || status == 0xf3 ? 2 :
                        status == 0xf2 ? 3 :
                        status >= 0xf0 ? 1 :
                        (status & 0xf0) == 0xc0 || (status & 0xf0) == 0xd0 ? 2 : 3;
                if (i + len > bytes.length) break;
                NativeSynth.midi(Arrays.copyOfRange(bytes, i, i + len));
                i += len;
            }
            return;
        }
        if (web == null) return;
        StringBuilder js = new StringBuilder("window.fm1NativeMidi&&window.fm1NativeMidi([");
        for (int i = 0; i < bytes.length; i++) {
            if (i > 0) js.append(',');
            js.append(bytes[i] & 0xff);
        }
        js.append("]);");
        web.evaluateJavascript(js.toString(), null);
    }

    private void closeMidi() {
        // Prevent stuck notes if a USB cable or BLE link drops mid-keypress.
        // Invalidate queued callbacks before releasing held keys.
        midiConnectionGeneration++;
        synchronized (midiPanelMapper) {
            midiPanelMapper.releaseKeys(midiSink);
            midiPanelMapper.reset();
        }
        // Delayed Android BLE callbacks from the previous connection must
        // not reach the emulated UART after a disconnect/reconnect.
        openingMidi = false;
        MidiInputPort mirrorOut = mirrorPort;
        mirrorPort = null;
        if (mirrorOut != null) try { mirrorOut.close(); } catch (IOException ignored) {}
        mirror.reset();
        mirrorAutoStartRequested = false;
        for (MidiOutputPort port : outputPorts) {
            try { port.close(); } catch (IOException ignored) {}
        }
        outputPorts.clear();
        if (midiDevice != null) {
            try { midiDevice.close(); } catch (IOException ignored) {}
            midiDevice = null;
        }
        midiRouteLabel = "Sin conexión";
        if (midiButton != null) midiButton.setText("MIDI");
    }

    private void startBleScan() {
        if (!canUseBluetooth()) return;
        if (scanning) return;
        BluetoothManager bluetooth = (BluetoothManager) getSystemService(BLUETOOTH_SERVICE);
        BluetoothAdapter adapter = bluetooth != null ? bluetooth.getAdapter() : null;
        if (adapter == null || !adapter.isEnabled()) {
            show("Activa Bluetooth en Android antes de buscar");
            return;
        }
        scanner = adapter.getBluetoothLeScanner();
        if (scanner == null) {
            show("Escáner BLE no disponible");
            return;
        }
        nearbyMidi.clear();
        scanning = true;
        scannerCallback = new ScanCallback() {
            @Override
            public void onScanResult(int callbackType, ScanResult result) {
                BluetoothDevice device = result.getDevice();
                if (device == null) return;
                try {
                    String key = device.getAddress();
                    String label = null;
                    try { label = device.getName(); } catch (SecurityException ignored) {}
                    if ((label == null || label.isEmpty()) && result.getScanRecord() != null)
                        label = result.getScanRecord().getDeviceName();
                    /* The FM-1 BLE stack can advertise the MIDI service in a
                     * scan-response frame instead of its main advertisement.
                     * A strict service-UUID ScanFilter dropped such devices
                     * before Android could open their GATT MIDI service. */
                    boolean midiService = result.getScanRecord() != null &&
                            result.getScanRecord().getServiceUuids() != null &&
                            result.getScanRecord().getServiceUuids().contains(new ParcelUuid(BLE_MIDI_UUID));
                    boolean fm1 = label != null && (
                            label.equalsIgnoreCase("FM-1") ||
                            label.toLowerCase(java.util.Locale.ROOT).contains("fm-1") ||
                            label.toLowerCase(java.util.Locale.ROOT).contains("ctl-1") ||
                            label.toLowerCase(java.util.Locale.ROOT).contains("midi"));
                    if (midiService || fm1) ui.post(() -> nearbyMidi.put(key, device));
                } catch (SecurityException ignored) {}
            }

            @Override
            public void onScanFailed(int errorCode) {
                ui.post(() -> {
                    stopBleScan();
                    show("Error de búsqueda MIDI BLE: " + errorCode);
                });
            }
        };
        try {
            ScanSettings options = new ScanSettings.Builder()
                    .setScanMode(ScanSettings.SCAN_MODE_LOW_LATENCY).build();
            // Do not require the 128-bit MIDI UUID in the initial advertisement.
            // Filter candidates in onScanResult instead; CTL-1/Felucca may
            // expose the service only after the scan response or GATT discovery.
            scanner.startScan(null, options, scannerCallback);
            show("Buscando controladores Bluetooth MIDI…");
            ui.postDelayed(this::showBleResults, 9000);
        } catch (SecurityException | IllegalStateException ex) {
            stopBleScan();
            show("No se pudo iniciar Bluetooth MIDI: " + ex.getMessage());
        }
    }

    private void stopBleScan() {
        if (!scanning) return;
        scanning = false;
        try {
            if (scanner != null && scannerCallback != null) scanner.stopScan(scannerCallback);
        } catch (SecurityException | IllegalStateException ignored) {}
        scannerCallback = null;
    }

    private void showBleResults() {
        if (!scanning) return;
        stopBleScan();
        List<BluetoothDevice> choices = new ArrayList<>(nearbyMidi.values());
        if (choices.isEmpty()) {
            show("FM-1 no encontrado: CTL-1 GLO → Setup Bluetooth (tercera página) → activar con KNOB 4. Conecta desde esta app, no desde Ajustes Bluetooth.");
            return;
        }
        List<String> labels = new ArrayList<>();
        for (BluetoothDevice d : choices) {
            String name = null;
            try { name = d.getName(); } catch (SecurityException ignored) {}
            labels.add((name == null || name.isEmpty() ? "Controlador BLE MIDI" : name)
                    + " • " + d.getAddress());
        }
        new AlertDialog.Builder(this)
                .setTitle("Elegir Bluetooth MIDI")
                .setItems(labels.toArray(new String[0]), (dialog, which) -> {
                    if (!canUseBluetooth()) return;
                    BluetoothDevice chosen = choices.get(which);
                    closeMidi(); // release stale connection before re-opening GATT
                    final int request = midiConnectionGeneration;
                    midiRouteLabel = "Conectando BLE MIDI…";
                    openingMidi = true;
                    midiOpeningSince = SystemClock.elapsedRealtime();
                    midiManager.openBluetoothDevice(chosen, device -> {
                        if (request != midiConnectionGeneration) {
                            if (device != null) try { device.close(); } catch (IOException ignored) {}
                            return;
                        }
                        openingMidi = false;
                        if (device == null) {
                            midiRouteLabel = "Falló BLE MIDI";
                            show("No se pudo abrir BLE MIDI. Comprueba GLO → Setup Bluetooth y reinicia CTL-1.");
                        } else {
                            connectMidi(device, "Bluetooth MIDI • " + labels.get(which));
                        }
                    }, ui);
                })
                .setNegativeButton("Cancelar", null)
                .show();
    }

    @Override
    protected void onDestroy() {
        shuttingDown = true;
        ui.removeCallbacks(usbMidiWatchdog);
        if (firmwareUpdater != null) firmwareUpdater.close();
        if (physicalFirmwareInstaller != null) physicalFirmwareInstaller.close();
        ui.removeCallbacks(reopenAudioRoute);
        ui.removeCallbacks(audioRouteWatchdog);
        if (outputAudioManager != null && outputDeviceCallback != null)
            outputAudioManager.unregisterAudioDeviceCallback(outputDeviceCallback);
        routeWorker.shutdown();
        if (NativeSynth.AVAILABLE) NativeSynth.stop();
        nativeActive = false;
        stopBleScan();
        closeMidi();
        mirrorWorker.shutdownNow();
        if (midiManager != null && midiDeviceCallback != null)
            midiManager.unregisterDeviceCallback(midiDeviceCallback);
        if (fileCallback != null) {
            fileCallback.onReceiveValue(null);
            fileCallback = null;
        }
        if (web != null) {
            web.loadUrl("about:blank");
            web.destroy();
            web = null;
        }
        super.onDestroy();
    }
}
