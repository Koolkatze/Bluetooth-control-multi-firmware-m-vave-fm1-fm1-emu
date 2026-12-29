// The page: the front panel (drawn by the same Rust code as the native window, in its own wasm
// instance), the pointer and keyboard input, the firmware and clock pickers, and the audio graph
// that runs the emulator. Every firmware boots from its whole update package (.fwsc), unpacked
// in the wasm: a catalog entry's fetched from its author's site, or one opened from this
// computer (M-VAVE's own: their server does not let other pages fetch it).
import { fetchPackage, appFromPackage } from "./fwsc.js";
import { ScreenAnalyzer, renderAdaptiveLCD } from "./screen-adapter.js";
import { drawMobileLCD } from "./mobile-lcd.js?v=lcd-live-20261031";
import { computeLCDSize, computeLCDRaster } from "./lcd-fit.js";
import { SaveStore, packageHash, changedSectors, packSectors, exportSave, importSave } from "./persistence.js";
import { panelLayout, paintPanel, createWorkbenchUI } from "./workbench-panel.js";

const CLOCKS = [60, 80, 100, 120, 160, 200, 240];
// The device this page is for: the FM-1 (index.html) or the SMK-37 (smk37/index.html, <html
// data-device="smk37">): its catalog, words and panel. A package says which board it runs on, and
// the panel follows it (an SMK-37 package opened on the FM-1 page gets the SMK-37's).
const DEVICE = document.documentElement.dataset.device === "smk37" ? "smk37" : "fm1";
const DEV = DEVICE === "smk37"
  ? { product: "M-VAVE SMK-37", board: 1, key: "smk37.", stock: "SMK-37 Pro_016.fwsc", stockFile: /^SMK-37 (Pro|Elite)_\d+( \(\d+\))?\.fwsc$/i,
      other: { name: "FM-1", href: "../" } }
  : { product: "M-VAVE FM-1", board: 0, key: "fm1.", stock: "FM-1.fwsc", stockFile: /^FM-1( \(\d+\))?\.fwsc$/i,
      other: { name: "SMK-37", href: "smk37/" } };
const nativeWindow = typeof window === "undefined" ? {} : window;
// Android APK uses native ARM64/x86-64 Rust synthesis + AAudio when the library
// is present. WebView only draws controls and the LCD. Browser mode and Android
// without the native library retain their existing AudioWorklet fallback.
const USE_NATIVE_SYNTH = Boolean(nativeWindow.FM1Android?.nativeAvailable?.());
const params = new URLSearchParams(location.search);
const WORKBENCH = DEVICE === "fm1" && document.documentElement.hasAttribute("data-workbench");
let launchPhase = "menu", launcherMessage = "", workbenchUI = null, panelGeometry = null;
function reportLauncherPhase(phase) {
  launchPhase=phase;
  nativeWindow.FM1Android?.workbenchPhase?.(phase);
}
let panelSource = null, panelSourceContext = null, lastMenuRender = -Infinity;
let SCREEN_ONLY = !WORKBENCH && params.get("screen") !== "0";
let ADAPTIVE_FIT = params.get("fit") !== "0";
const DEBUG_LAYOUT = params.get("layout") === "1";
const screenAnalyzer = new ScreenAnalyzer();
let latestLayoutAnalysis = null;
let latestLcdFrame = null;
if (SCREEN_ONLY) document.documentElement.setAttribute("data-screen-only", "");
const stored = (k) => { try { return localStorage.getItem(k); } catch { return null; } };
const store = (k, v) => { try { localStorage.setItem(k, v); } catch { /* private mode */ } };

const compatibilityLabel = (f) => {
  const c = f.compatibility;
  if (!c || c.version !== f.version) return "Compatibilidad aún no comprobada";
  const labels = {
    "boot-audio": "Arranque y audio comprobados",
    "boot-display": "Pantalla comprobada · audio no confirmado",
    "boot-silent-pcm": "Arranque comprobado · audio silencioso",
    "needs-manual": "Requiere prueba manual",
    "failed": "Fallo en prueba de emulación · experimental",
    "timeout": "Prueba agotada · experimental",
    "probe-error": "Prueba no concluyente",
    "source-only": "Ficha: necesita paquete propio",
    "download-error": "Paquete no disponible en la prueba",
  };
  return (labels[c.status] || "Compatibilidad aún no comprobada") + (c.clockMHz ? ` · ${c.clockMHz} MHz` : "");
};

const catalog = await (await fetch("firmwares.json", { cache: "no-store" })).json();
// Merge the LAST successfully fetched FW Hub feed from Android private
// storage before the selector/cards are constructed. The entire catalogue
// survives restarting Workbench; new firmware packages stay separate from
// the static APK's offline resources until verified and installed.
try {
  const saved = JSON.parse(nativeWindow.FM1Android?.installedFirmwareCatalog?.(
    DEVICE === "smk37" ? "smk37" : "fm1") || '{"entries":[]}');
  const known = new Set(catalog.firmwares.map((f) => f.id));
  for (const e of (Array.isArray(saved.entries) ? saved.entries : [])) {
    if (!e || !/^[a-zA-Z0-9_-]{1,90}$/.test(e.id || "") || known.has(e.id)) continue;
    const url = String(e.repo || "");
    catalog.firmwares.push({
      id: e.id, name: String(e.name || e.id).slice(0,120),
      version: String(e.version || "").slice(0,80),
      author: String(e.author || "community").slice(0,120),
      license: String(e.license || "see author").slice(0,80),
      about: String(e.about || "").slice(0,1000),
      repo: /^https:\/\//.test(url) ? url.slice(0,512) : "https://thefirmwarehub.com/",
      hub: e.hub || "", byo: !!e.byo, remoteOnly: true,
    });
    known.add(e.id);
  }
} catch { /* Corrupt or absent native metadata must never prevent boot. */ }
const byId = new Map(catalog.firmwares.map((f) => [f.id, f]));
// the FM-1 Firmware Hub's ids too, where they differ (its cards link here with ?fw=<its id>)
for (const f of catalog.firmwares) if (f.hub && !byId.has(f.hub)) byId.set(f.hub, f);
// ?embed=1: only the device and its controls, for a window on another site (the inline script in
// <head> set data-embed before the first paint; style.css hides the rest). It does not change the
// firmware this browser starts with on the full page.
const EMBED = document.documentElement.hasAttribute("data-embed");
let fw = byId.get(params.get("fw")) || byId.get(stored(DEV.key + "fw")) || byId.get(catalog.default) || catalog.firmwares[0];
let mhz = Number(params.get("mhz") || stored("fm1.mhz") || 160);
// the audio buffer: "interactive" (small: keys answer quickly) unless this device needed a larger
// one ("playback", offered when the sound drops out with time to spare; ?latency= overrides)
// The v0.1.1 APK could persist 'balanced' or 'playback', causing very long
// note-to-speaker delays. On first launch after this upgrade, reset the old
// choice to 'interactive' exactly once. The Audio menu can still store another
// choice and keep it on later launches. URL overrides remain explicit.
if (nativeWindow.FM1Android && stored("fm1.audio-v012-migrated") !== "1") {
  store("fm1.latency", "interactive");
  store("fm1.audio-v012-migrated", "1");
}
let latency = params.get("latency") || stored("fm1.latency") || "interactive";

const canvas = document.getElementById("panel");
let layoutExportButton = null;
if (DEBUG_LAYOUT) {
  layoutExportButton = document.createElement("button");
  layoutExportButton.type = "button";
  layoutExportButton.textContent = "Export frame";
  layoutExportButton.disabled = true;
  layoutExportButton.setAttribute("aria-label", "Export current firmware screen and layout analysis");
  layoutExportButton.style.cssText = "position:fixed;z-index:6;left:max(12px,env(safe-area-inset-left));bottom:max(12px,env(safe-area-inset-bottom));padding:8px 12px;border:1px solid #46505e;border-radius:999px;background:#171b22;color:#e3e7ed;font:12px system-ui,sans-serif";
  layoutExportButton.addEventListener("click", async () => {
    if (!latestLcdFrame || !latestLayoutAnalysis) return;
    const stamp = new Date().toISOString().replace(/[:.]/g, "-");
    const base = `fm1-${fw.id}-${stamp}`;
    const download = (blob, name) => {
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = name;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    };
    const report = {
      capturedAt: new Date().toISOString(),
      device: DEV.product,
      firmware: { id: fw.id, name: fw.name, version: fw.version || null },
      board,
      source: { width: 240, height: 240, format: "RGB565 framebuffer rendered as PNG" },
      options: { adaptiveFit: ADAPTIVE_FIT, screenOnly: SCREEN_ONLY },
      analysis: latestLayoutAnalysis,
    };
    download(new Blob([JSON.stringify(report, null, 2)], { type: "application/json" }), `${base}.json`);
    const rawCanvas = document.createElement("canvas");
    rawCanvas.width = 240;
    rawCanvas.height = 240;
    const rawContext = rawCanvas.getContext("2d");
    renderAdaptiveLCD(rawContext, latestLcdFrame, 240, 240, false);
    rawCanvas.toBlob((blob) => {
      if (blob) download(blob, `${base}.png`);
    }, "image/png");
  });
  document.body.append(layoutExportButton);
}
const ctx = canvas.getContext("2d");
const status = document.getElementById("status");
const startBtn = document.getElementById("start");
if (WORKBENCH) startBtn.hidden=true;
const fwSel = document.getElementById("fw");
const mhzSel = document.getElementById("mhz");
const about = document.getElementById("about");
const title = document.getElementById("title");
const viewToggle = document.getElementById("view-toggle");
const fitToggle = document.getElementById("fit-toggle");
const lcdStage = document.querySelector(".stage");

// The native root handles display cutouts and the expanded toolbar. Use the
// actual WebView size, not a fixed 16:9 surface or a permanently reserved strip.
let screenDirty = false;
function layoutWorkbench() {
  if (!WORKBENCH || SCREEN_ONLY) return;
  const w = lcdStage.clientWidth || nativeWindow.innerWidth || 1;
  const h = lcdStage.clientHeight || nativeWindow.innerHeight || 1;
  panelGeometry = panelLayout(w,h);
  const fit = Math.min(w/panelGeometry.width,h/panelGeometry.height);
  const width = panelGeometry.width*fit, height=panelGeometry.height*fit;
  const left=(w-width)/2, top=(h-height)/2;
  if (canvas.width!==panelGeometry.width || canvas.height!==panelGeometry.height) {
    canvas.width=panelGeometry.width; canvas.height=panelGeometry.height;
  }
  Object.assign(canvas.style,{width:width+"px",height:height+"px",left:left+"px",top:top+"px"});
  workbenchUI?.resize(panelGeometry,width,height,left,top);
}
function resizeAndroidLCD() {
  if (!nativeWindow.FM1Android) return;
  if (!SCREEN_ONLY) {
    lcdStage.style.removeProperty?.("width");
    lcdStage.style.removeProperty?.("height");
    if (WORKBENCH) layoutWorkbench();
    return;
  }
  if (WORKBENCH) {
    for (const prop of ["width","height","left","top"]) canvas.style.removeProperty?.(prop);
  }
  const vv = nativeWindow.visualViewport;
  const vw = nativeWindow.innerWidth || 1;
  const vh = nativeWindow.innerHeight || 1;
  const viewportWidth = Math.min(vw, document.documentElement.clientWidth || vw,
    vv?.width || vw);
  const viewportHeight = Math.min(vh, document.documentElement.clientHeight || vh,
    vv?.height || vh);
  const size = computeLCDSize(viewportWidth, viewportHeight, { original: !ADAPTIVE_FIT });
  lcdStage.style.setProperty("width", size.width + "px", "important");
  lcdStage.style.setProperty("height", size.height + "px", "important");
  const raster = computeLCDRaster(size.width, size.height, { original: !ADAPTIVE_FIT });
  if (canvas.width !== raster.width || canvas.height !== raster.height) {
    canvas.width = raster.width;
    canvas.height = raster.height;
    screenDirty = true; // repaint even if the firmware has not sent a new frame
  }
}
function syncNativeDisplay() {
  nativeWindow.FM1Android?.setLcdMode?.(SCREEN_ONLY, ADAPTIVE_FIT);
}
nativeWindow.addEventListener?.("resize", resizeAndroidLCD);
nativeWindow.visualViewport?.addEventListener?.("resize", resizeAndroidLCD);
nativeWindow.addEventListener?.("orientationchange", resizeAndroidLCD);

function showDisplayMode() {
  // Button text describes the next action, and aria-pressed exposes current mode.
  viewToggle.textContent = SCREEN_ONLY ? "Mostrar panel" : "Solo LCD";
  viewToggle.setAttribute("aria-pressed", String(SCREEN_ONLY));
  viewToggle.setAttribute("aria-label", SCREEN_ONLY ? "Mostrar panel completo" : "Mostrar únicamente la LCD");
  fitToggle.textContent = ADAPTIVE_FIT ? "Original" : "Horizontal";
  fitToggle.setAttribute("aria-pressed", String(ADAPTIVE_FIT));
}

function setDisplayMode(screenOnly, adaptiveFit = ADAPTIVE_FIT) {
  if (WORKBENCH && launchPhase !== "running") screenOnly = false;
  SCREEN_ONLY = screenOnly;
  ADAPTIVE_FIT = adaptiveFit;
  if (SCREEN_ONLY) document.documentElement.setAttribute("data-screen-only", "");
  else document.documentElement.removeAttribute("data-screen-only");
  if (SCREEN_ONLY && !ADAPTIVE_FIT)
    document.documentElement.setAttribute("data-lcd-original", "");
  else
    document.documentElement.removeAttribute("data-lcd-original");
  // Do not reboot the audio worklet or reload the page to change display mode.
  // The full panel is available only when explicitly requested.
  if (W > 0 && H > 0) {
    canvas.width = SCREEN_ONLY ? (ADAPTIVE_FIT ? 960 : 240) : W;
    canvas.height = SCREEN_ONLY ? (ADAPTIVE_FIT ? 540 : 240) : H;
  }
  resizeAndroidLCD();
  syncNativeDisplay();
  screenDirty = true;
  showDisplayMode();
  workbenchUI?.render(true);

  const next = new URLSearchParams(location.search);
  next.set("screen", SCREEN_ONLY ? "1" : "0");
  next.set("fit", ADAPTIVE_FIT ? "1" : "0");
  history.replaceState(null, "", `${location.pathname}?${next.toString()}${location.hash || ""}`);
}

showDisplayMode();
if (SCREEN_ONLY && !ADAPTIVE_FIT)
  document.documentElement.setAttribute("data-lcd-original", "");
else
  document.documentElement.removeAttribute("data-lcd-original");
resizeAndroidLCD();
syncNativeDisplay();
lcdStage.addEventListener("click", event => {
  if (SCREEN_ONLY && startBtn.hidden && (event.target === lcdStage || event.target === canvas)) nativeWindow.FM1Android?.toggleLcdControls?.();
});
fitToggle.addEventListener("click", () => {
  setDisplayMode(SCREEN_ONLY, !ADAPTIVE_FIT);
});
viewToggle.addEventListener("click", async () => {
  const enteringLCD = !SCREEN_ONLY;
  setDisplayMode(enteringLCD);
  if (nativeWindow.FM1Android) return; // Android owns the immersive window
  if (enteringLCD) {
    // This is a best-effort orientation request, not a prerequisite for LCD view.
    try {
      await document.documentElement.requestFullscreen?.();
      await screen.orientation?.lock?.("landscape");
    } catch { /* fullscreen or orientation lock may be blocked on mobile */ }
  } else {
    try { if (document.fullscreenElement) await document.exitFullscreen(); } catch {}
  }
});
const openInput = document.getElementById("open");
const bankInput = document.getElementById("bank");
const bankName = document.getElementById("bankname");
const saveStatus = document.getElementById("save-status");
const saveStore = new SaveStore();
const memoryRecords = new Map();
const saveMessage = (text, failed = false) => { saveStatus.textContent = text; saveStatus.dataset.error = String(failed); };
const saveFailure = error => saveMessage(`Not saved in browser: ${error.message}. Export a backup to keep your changes.`, true);

const wasm = await (await fetch("fm1_web.wasm")).arrayBuffer();   // the worklet gets its own copy
// (the panel's instance runs no machine: its JIT import is never called)
const ui = (await WebAssembly.instantiate(wasm, { env: { fm1_jit_compile: () => 0 } })).instance.exports;
// The APK alone uses Workbench's orange finish. No firmware or input mapping
// changes; the original desktop/web panels and the SMK-37 are unaffected.
ui.panel_theme?.(nativeWindow.FM1Android ? 1 : 0);
// the panel drawn: 0 the FM-1's, 1 the SMK-37's (setBoard; the canvas takes its size)
let W = 0, H = 0, board = -1;
const fitPanel = () => document.documentElement.style.setProperty("--above",
  `${Math.round(canvas.parentElement.getBoundingClientRect().top + scrollY)}px`);
{
  const ro = new ResizeObserver(fitPanel);
  const header = document.querySelector("header");
  const bar = document.querySelector(".bar");
  if (header) ro.observe(header);
  if (bar) ro.observe(bar);
  if (WORKBENCH) {
    const panelRO = new ResizeObserver(layoutWorkbench);
    panelRO.observe(lcdStage);
  }
}
fitPanel();

let node = null;
let frame = null;            // the latest LCD + LEDs from the audio thread
let screenFrame = null;       // the latest LCD frame, kept directly from the audio thread
const down = new Uint8Array(64);           // keys and buttons held (FM-1: matrix ids 0..40; SMK-37: keys 0..36, buttons 37..54)
const encClicks = new Int32Array(8);
const turning = new Uint32Array(9);
let pot = 900;
// SMK-37: its analog inputs as set (pads 0..15, faders 16..19, the pitch / mod wheel 20 / 21)
const PITCH_REST = 535, MOD_REST = 629;
const analog = new Uint16Array(23);
analog[20] = PITCH_REST;
analog[21] = MOD_REST;
function setBoard(b) {
  if (b === board) return;
  board = b;
  ui.panel_board(b);
  W = ui.panel_width();
  H = ui.panel_height();
  canvas.width = SCREEN_ONLY ? (ADAPTIVE_FIT ? 960 : 240) : W;
  canvas.height = SCREEN_ONLY ? (ADAPTIVE_FIT ? 540 : 240) : H;
  resizeAndroidLCD();
  screenDirty = true;
  // the synth's width follows the room left below the header and the bar (index.html's canvas rule)
  document.documentElement.style.setProperty("--aspect", String(W / H));
  document.documentElement.dataset.board = b ? "smk37" : "fm1";
  down.fill(0);
  encClicks.fill(0);
}
setBoard(DEV.board);

// ---------------------------------------------------------------- firmware and clock
for (const f of catalog.firmwares) fwSel.add(new Option(`${f.name} ${f.version}`, f.id));
for (const c of new Set([...CLOCKS, mhz].sort((a, b) => a - b))) mhzSel.add(new Option(`${c} MHz`, c));
fwSel.value = fw.id;
mhzSel.value = mhz;

// the guide's firmware list, one card per catalog entry; "Play" picks it like the select does
const NO_NOTE = "MIDI: no sound from a plain note-on";
const MIDI_NOTES = {
  mvave: "MIDI: channel 2 in the emulator (not yet checked on a real FM-1)",
  felucca: "MIDI: its parts play on channels 1–4",
  choralroot: NO_NOTE, hortator: NO_NOTE, "sloop-alg": NO_NOTE, x0x: NO_NOTE,
};
const cards = new Map();
let addFirmwareCard = null; // reused when native update discovers new Hub records
const hubCard = (f) => `https://thefirmwarehub.com/#fw-${f.hub}`;
// the FM-1 page: which entries have an SMK-37 build (that catalog names them)
const twins = new Map();
if (DEVICE === "fm1" && !WORKBENCH) {
  try {
    for (const s of (await (await fetch("smk37/firmwares.json")).json()).firmwares) if (s.fm1) twins.set(s.fm1, s.id);
  } catch { /* (no SMK-37 catalog next to this page: no links) */ }
}
{
  const el = (tag, cls, ...kids) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    e.append(...kids);
    return e;
  };
  const link = (href, text) => Object.assign(document.createElement("a"), { href, textContent: text });
  const list = document.getElementById("fwlist");
  addFirmwareCard = (f) => {
    const linkOnly = !!f.byo && !((DEVICE === "fm1" && f.id === "mvave") || (DEVICE === "smk37" && f.id === "stock"));
    const play = el("button", "", linkOnly ? "Solo ficha" : "Play");
    if (linkOnly) {
      play.disabled = true;
      play.title = f.unavailable || "No hay un .fwsc verificado en el catálogo";
    }
    play.type = "button";
    play.setAttribute("aria-label", `Play ${f.name}`);
    play.addEventListener("click", () => {
      if (fw.id !== f.id) {
        fwSel.value = f.id;
        fwSel.dispatchEvent(new Event("change"));
      }
      scrollTo({ top: 0, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
    });
    const links = el("div", "links");
    if (f.byo && !linkOnly)
      links.append(link(f.download, `download ${DEV.stock}`), link(f.repo, "notes ↗"));
    else if (linkOnly) {
      links.append(link(f.repo || hubCard(f), "autor / fuente ↗"));
      if (f.hub) links.append(link(hubCard(f), "ver en FW Hub ↗"));
      else if (f.installer) links.append(link(f.installer, "publicación del autor ↗"));
    }
    else {
      links.append(link(f.repo, `source · ${f.license} ↗`));
      // the Hub's card has the details and installs it on a real FM-1; the author's installer otherwise
      if (f.hub) links.append(link(hubCard(f), "details & install on the Hub ↗"));
      else if (f.installer) links.append(link(f.installer, "install ↗"));
    }
    // the same firmware on the other device (an SMK-37 build's `fm1`, or an FM-1 entry it names)
    const twin = DEVICE === "smk37" ? f.fm1 : twins.get(f.id);
    if (twin) links.append(link(`${DEV.other.href}?fw=${twin}`, `also on the ${DEV.other.name}`));
    const by = [f.author + (f.base ? ` (${f.base})` : ""), f.porter && `SMK-37 port: ${f.porter}`].filter(Boolean).join(" · ");
    const card = el("li", "",
      el("div", "head", el("b", "", f.name), el("span", "dim", f.version), play),
      el("div", "by", by),
      el("p", "what", linkOnly ? "Ficha informativa: sin paquete .fwsc verificado para emulación. " + (f.about || "") :
        f.byo && DEVICE === "fm1" ? "The firmware the FM-1 ships with: a DX7-style FM synth, both cores running. " +
        "Bring your own copy (see below)." : f.about));
    if (DEVICE === "fm1") card.append(el("p", "dim compatibility", compatibilityLabel(f)));
    if (DEVICE === "fm1" && MIDI_NOTES[f.id]) card.append(el("div", "midi", MIDI_NOTES[f.id]));
    card.append(links);
    list.append(card);
    cards.set(f.id, card);
  };
  if (WORKBENCH) addFirmwareCard = () => {};
  else for (const f of catalog.firmwares) addFirmwareCard(f);
}

// Cached packages are pinned to their exact bytes. Checking for updates is explicit.
const packages = new Map();
const updateSelectedBtn = document.getElementById("update-selected-firmware");
const updateAllBtn = document.getElementById("update-all-firmwares");
const updateLine = document.getElementById("firmware-update-status");
const installSelectedPhysicalBtn = document.getElementById("install-selected-physical-firmware");
const physicalInstallRow = document.getElementById("physical-firmware-install-row");
const physicalInstallStatus = document.getElementById("physical-firmware-install-status");
const physicalInstallSupported = DEVICE === "fm1" &&
  typeof nativeWindow.FM1Android?.preparePhysicalFirmware === "function";
if (physicalInstallRow) {
  physicalInstallRow.hidden = !physicalInstallSupported;
  // An author .row {display:flex} rule must not override the HTML hidden
  // attribute on the browser-only page.
  physicalInstallRow.style.display = physicalInstallSupported ? "" : "none";
}
const updateDevice = DEVICE === "smk37" ? "smk37" : "fm1";
let updatingFirmwares = false;
let preparingPhysicalFirmware = false;
let physicalFirmwareBusy = false;
// Native packages persist in Android-private storage and take precedence over
// the APK's original files AND previously saved IndexedDB package records.
const installedUpdates = (() => {
  try { return JSON.parse(nativeWindow.FM1Android?.installedFirmwareUpdates?.(updateDevice) || "{}"); }
  catch { return {}; }
})();
/* The APK's bundled catalog never changes when an update is downloaded.
 * A native update is authoritative across WebView/page restarts only when
 * its version is at least as new as the bundled firmware version. */
function installedUpdateIsNewer(f) {
  const item = installedUpdates[f.id];
  if (!item?.version) return false;
  if (f.remoteOnly) return true;
  const digits = (value) => /^\d+(?:\.\d+)*$/.test(String(value || ""))
    ? String(value).split(".").map(Number) : null;
  const a = digits(item.version), b = digits(f.version);
  if (a && b) {
    for (let i = 0; i < Math.max(a.length, b.length); i++) {
      if ((a[i] || 0) !== (b[i] || 0)) return (a[i] || 0) > (b[i] || 0);
    }
    return true;
  }
  return item.version !== f.version || !!item.url;
}
function updateButtonsState() {
  if (updateSelectedBtn) updateSelectedBtn.disabled = updatingFirmwares || physicalFirmwareBusy ||
    fw.id === "local" || !!fw.byo;
  if (updateAllBtn) updateAllBtn.disabled = updatingFirmwares || physicalFirmwareBusy;
  if (installSelectedPhysicalBtn) {
    installSelectedPhysicalBtn.disabled = !physicalInstallSupported || updatingFirmwares || physicalFirmwareBusy;
  }
  if (fwSel) fwSel.disabled = physicalFirmwareBusy;
}
async function loadInstalledUpdate(f) {
  const entry = installedUpdates[f.id];
  if (!entry || !/^[a-zA-Z0-9_-]{1,90}$/.test(f.id)) return null;
  const res = await fetch("/updates/" + updateDevice + "/" + f.id + ".fwsc");
  if (!res.ok) throw new Error("No se pudo abrir la actualización guardada");
  const bytes = new Uint8Array(await res.arrayBuffer());
  if (bytes.length < 1024 || bytes.length > 15 * 1024 * 1024 ||
      appFromPackage(bytes).length < 512)
    throw new Error("Paquete .fwsc actualizado inválido");
  const got = { bytes, url: null, version: entry.version || f.version };
  packages.set(f.id, got);
  noteVersion(f, got.version);
  return got;
}
let localFw = null;
class NeedFile extends Error {}
async function keptEntry(id) {
  try { return await saveStore.entry(DEV.key + id); }
  catch (error) { saveFailure(error); return null; }
}
async function packageOf(f) {
  if (f.id === "local") return { bytes: f.bytes, url: null };
  if (f.remoteOnly && !installedUpdates[f.id]?.version)
    throw new Error("Firmware nuevo de FW Hub: pulsa Actualizar seleccionado antes de iniciarlo.");
  if (packages.has(f.id)) return packages.get(f.id);
  if (installedUpdateIsNewer(f) && !f.byo) {
    /* Never silently boot a stale 0.3.4 IndexedDB snapshot if the
     * persistent 0.3.9 Android update is missing/corrupt. */
    try { return await loadInstalledUpdate(f); }
    catch (error) {
      updateLine.textContent = "Actualización " + f.name + " dañada: " + error.message;
      throw new Error("No se pudo cargar el firmware instalado " +
        installedUpdates[f.id]?.version + ": " + error.message +
        ". Utiliza Actualizar seleccionado para repararlo.");
    }
  }
  const kept = await keptEntry(f.id);
  if (kept) {
    const got = { bytes: kept.package, url: kept.url };
    packages.set(f.id, got);
    return got;
  }
  if (f.byo) {
    // Migration: old versions stored only uploaded stock packages, by catalog ID.
    let bytes;
    try { bytes = await saveStore.get("packages", f.id); } catch (error) { saveFailure(error); }
    if (!bytes) throw new NeedFile();
    const got = { bytes, url: null };
    packages.set(f.id, got);
    return got;
  }
  const got = await fetchPackage(f);
  packages.set(f.id, got);
  noteVersion(f, got.version);
  return got;
}
// A package that had gone came as the one the Hub lists now: show the version that runs.
function noteVersion(f, version) {
  if (!version || version === f.version) return;
  f.version = version;
  const opt = [...fwSel.options].find((o) => o.value === f.id);
  if (opt) opt.text = `${f.name} ${f.version}`;
  cards.get(f.id)?.querySelector(".head .dim")?.replaceChildren(f.version);
  if (DEVICE === "fm1") cards.get(f.id)?.querySelector(".compatibility")?.replaceChildren(compatibilityLabel(f));
  if (f === fw) showFirmware();
}
const keptLocal = await keptEntry("local");
if (keptLocal) {
  localFw = { id: "local", name: keptLocal.name, version: "", bytes: keptLocal.package };
  fwSel.add(new Option(`${localFw.name} (your file)`, "local"), 0);
  if (params.get("fw") === "local" || (!params.has("fw") && stored(DEV.key + "fw") === "local")) { fw = localFw; fwSel.value = "local"; }
}
for (const f of catalog.firmwares.filter(f => f.byo)) {
  try { await packageOf(f); } catch { /* user has not opened a stock package yet */ }
}
let bank = null;                           // a DX7 32-voice bank for the stock firmware, or null

let loadedUrl = null;                      // the package the running machine came from

function showFirmware() {
  title.textContent = `${DEV.product} · ${fw.name} (emulated)`;
  for (const [id, card] of cards) {
    card.classList.toggle("on", id === fw.id);
    card.querySelector("button").textContent =
      byId.get(id)?.byo && !((DEVICE === "fm1" && id === "mvave") || (DEVICE === "smk37" && id === "stock")) ? "Solo ficha" :
      id === fw.id ? "Selected" : "Play";
  }
  const b = document.createElement("b");
  b.textContent = `${fw.name} ${fw.version}`.trim();
  let parts;
  if (fw.id === "local") {
    parts = [b, "Opened from this computer; kept with its saved flash after Start."];
  } else if (fw.byo && !((DEVICE === "fm1" && fw.id === "mvave") || (DEVICE === "smk37" && fw.id === "stock"))) {
    const h = document.createElement("a");
    h.href = fw.hub ? hubCard(fw) : fw.installer || fw.repo;
    h.textContent = "Ver firmware en FW Hub / web del autor ↗";
    parts = [b, "Este firmware figura en el catálogo, pero no tiene .fwsc disponible para cargar en el emulador. ", h];
  } else if (fw.byo) {
    const dl = document.createElement("a");
    dl.href = fw.download;
    dl.textContent = `download ${DEV.stock} from M-VAVE`;
    const doc = document.createElement("a");
    doc.href = fw.repo;
    doc.textContent = "how it runs";
    const have = packages.has(fw.id) ? " Your copy is kept in this browser; open another .fwsc to replace it." :
      " Then click \u201cOpen .fwsc\u2026\u201d (or drop the file on the synth); this browser keeps it for next time.";
    parts = [b, "M-VAVE's own firmware. This page does not host it and cannot fetch it: ", dl, "." + have +
      (DEVICE === "fm1" ? " It starts with a small patch bank of the emulator's own; \u201cDX7 bank\u2026\u201d loads a 32-voice .syx · " :
        " (A MIDI controller: its notes go to USB / Bluetooth MIDI, so no sound here; slower than real time in the browser so far.) · "), doc];
  } else {
    const links = document.createElement("span");
    links.className = "links";
    const a = document.createElement("a");
    a.href = fw.repo;
    a.textContent = `source · ${fw.license} ↗`;
    links.append(a);
    if (fw.hub) {
      const h = document.createElement("a");
      h.href = hubCard(fw);
      h.textContent = "on the Hub ↗";
      links.append(h);
    }
    const what = document.createElement("span");
    what.className = "what";
    what.textContent = fw.about;
    parts = [b, `by ${fw.author}`, links, what];
  }
  if (loadedUrl) {
    const p = document.createElement("a");
    p.href = loadedUrl;
    p.textContent = loadedUrl.replace(/\/$/, "").split("/").pop();   // April OS: its installer page
    parts.push(" Running ", p, ".");
  }
  about.replaceChildren(...parts);
  const q = new URLSearchParams(location.search);
  q.set("fw", fw.id);
  q.set("mhz", mhz);
  history.replaceState(null, "", `?${q}`);
  const fullpage = document.getElementById("fullpage");
  if (fullpage) fullpage.href = fw.id === "local" ? "./" : `./?fw=${fw.id}`;
  updateButtonsState();
}
showFirmware();
/* On *every* Android launch, hydrate version badges from the native
 * installed.json before any firmware boot. Otherwise the UI always
 * displays the stale catalog version embedded in the original APK. */
for (const item of catalog.firmwares) {
  if (!item.byo && installedUpdateIsNewer(item))
    noteVersion(item, installedUpdates[item.id].version);
}

// Install changed packages only in the emulator cache; never flash hardware.
// The currently playing synth is not interrupted. It will use the update the
// next time its firmware is started or selected.
/* The Android APK cannot update its own embedded index, but its native
 * updater may discover new FW Hub firmwares. Add them to the visible
 * selector and cards immediately. Their .fwsc is still downloaded through
 * the controlled native updater and loaded only from /updates/. */
function applyRemoteFirmwareCatalog(entries) {
  if (!Array.isArray(entries)) return;
  let additions = 0;
  for (const e of entries) {
    if (!e || !/^[a-zA-Z0-9_-]{1,90}$/.test(e.id || "")) continue;
    if (byId.has(e.id)) continue; // never overwrite the bundled package
    const f = {
      id: e.id, name: String(e.name || e.id).slice(0,120),
      version: String(e.version || "").slice(0,80),
      author: String(e.author || "community").slice(0,120),
      license: String(e.license || "see author").slice(0,80),
      about: String(e.about || "").slice(0,1000),
      repo: String(e.repo || "https://thefirmwarehub.com/").slice(0,512),
      hub: e.hub || "", byo: !!e.byo, remoteOnly: true,
    };
    if (e.unavailable) f.unavailable = String(e.unavailable);
    catalog.firmwares.push(f);
    byId.set(f.id, f);
    if (f.hub && !byId.has(f.hub)) byId.set(f.hub, f);
    fwSel.add(new Option(`${f.name} ${f.version}`, f.id));
    addFirmwareCard(f);
    additions++;
  }
  if (additions) {
    updateLine.textContent = `Encontrados ${additions} firmwares nuevos en FW Hub. Usa Actualizar todos para descargar los compatibles.`;
    updateButtonsState();
  }
}
nativeWindow.fm1FirmwareUpdateProgress = async (event) => {
  if (!event || typeof event !== "object") return;
  if (event.kind === "catalog" && event.device === updateDevice) {
    applyRemoteFirmwareCatalog(event.entries);
    return;
  }
  if (event.kind === "updated" && byId.has(event.id)) {
    const item = byId.get(event.id);
    if (item && !item.byo) {
      installedUpdates[event.id] = { version: event.version };
      packages.delete(event.id);
      try { await loadInstalledUpdate(item); }
      catch (error) { updateLine.textContent = item.name + ": " + error.message; return; }
    }
  }
  if (event.kind === "summary") {
    updateLine.textContent = event.message + ". Reinicia o vuelve a seleccionar un firmware actualizado para aplicarlo.";
  } else if (event.kind === "finished") {
    updatingFirmwares = false;
    updateButtonsState();
  } else if (event.message) {
    updateLine.textContent = event.message;
  }
};

async function updateCatalogFirmwares(selectedId = "") {
  if (updatingFirmwares) return;
  if (selectedId && (fw.id === "local" || fw.byo)) {
    updateLine.textContent = "Este firmware se actualiza importando un archivo .fwsc propio.";
    return;
  }
  updatingFirmwares = true;
  updateButtonsState();
  updateLine.textContent = selectedId ? "Comprobando firmware seleccionado…" :
    "Comprobando actualizaciones de todos los firmwares…";
  if (nativeWindow.FM1Android?.updateFirmwares) {
    const started = nativeWindow.FM1Android.updateFirmwares(updateDevice, selectedId);
    if (!started) {
      updatingFirmwares = false;
      updateButtonsState();
      updateLine.textContent = "No se pudo comenzar la actualización.";
    }
    return;
  }
  // The hosted website still uses the authors' public download URLs.
  const entries = selectedId ? [byId.get(selectedId)] : catalog.firmwares;
  let changed = 0, checked = 0, failed = 0;
  for (const item of entries) {
    if (!item || item.byo || !item.package) continue;
    checked++;
    updateLine.textContent = `Comprobando ${checked}/${entries.length}: ${item.name}…`;
    try {
      const fresh = await fetchPackage(item);
      const old = packages.get(item.id);
      const oldHash = old ? await packageHash(old.bytes) : null;
      const newHash = await packageHash(fresh.bytes);
      if (newHash !== oldHash) changed++;
      packages.set(item.id, fresh);
      noteVersion(item, fresh.version);
    } catch (error) {
      failed++;
      updateLine.textContent = item.name + ": " + error.message;
    }
  }
  updatingFirmwares = false;
  updateButtonsState();
  updateLine.textContent = `Comprobados ${checked}; nuevos paquetes ${changed}; errores ${failed}. Reinicia el firmware para aplicar los cambios.`;
}
updateSelectedBtn?.addEventListener("click", () => updateCatalogFirmwares(fw.id));
updateAllBtn?.addEventListener("click", () => updateCatalogFirmwares(""));

// PHYSICAL FM-1 FLASHING (USB-MIDI ONLY). This is separate from the previous
// emulator-only firmware updater, and only appears inside Android Workbench.
// Any selected available .fwsc can be used: bundled, updated from FW Hub or
// imported by the user. Native Android validates its identity, probes the
// actual USB device, and asks the user to consent BEFORE writing to hardware.
// No firmware upload is automatically triggered on selection or synth boot.
nativeWindow.fm1PhysicalFirmwareProgress = (event) => {
  if (!physicalInstallStatus || !event || typeof event !== "object") return;
  const msg = String(event.message || "").slice(0, 500);
  physicalInstallStatus.textContent = msg;
  physicalInstallStatus.dataset.error = String(event.kind === "error");
  if (event.kind === "done" || event.kind === "error" || event.kind === "cancelled") {
    preparingPhysicalFirmware = false;
    physicalFirmwareBusy = false;
    updateButtonsState();
  }
};

async function installSelectedPhysicalFirmware() {
  if (!physicalInstallSupported || physicalFirmwareBusy || updatingFirmwares) return;
  physicalFirmwareBusy = true;
  preparingPhysicalFirmware = true;
  updateButtonsState();
  const selectedFirmware = fw;
  let uploadStarted = false;
  try {
    physicalInstallStatus.textContent = "Abriendo archivo .fwsc seleccionado…";
    const loaded = await packageOf(selectedFirmware);
    if (!loaded?.bytes) throw new Error("No hay un archivo .fwsc descargado. "
      + "Utiliza Actualizar seleccionado o importa tu archivo .fwsc.");
    if (fw !== selectedFirmware) throw new Error("Cambió el firmware seleccionado. Inténtalo de nuevo.");
    const bytes = loaded.bytes instanceof Uint8Array ? loaded.bytes : new Uint8Array(loaded.bytes);
    if (bytes.byteLength < 1024 || bytes.byteLength > 15 * 1024 * 1024)
      throw new Error("El firmware seleccionado tiene un tamaño no admitido (1 KB a 15 MB).");
    // Do not reject a valid FM-1 physical package merely because the
    // browser emulator cannot execute its custom firmware variant.
    // Native Android checks product markers, loader, SHA and USB identity.
    physicalInstallStatus.textContent = "Calculando SHA-256 antes de instalar…";
    const sha256 = await packageHash(bytes);
    const android = nativeWindow.FM1Android;
    if (!android.preparePhysicalFirmware("fm1",
          String(selectedFirmware.name || "Firmware FM-1"), bytes.byteLength, sha256)) {
      throw new Error("El instalador físico está ocupado o no está disponible.");
    }
    uploadStarted = true;
    const chunkSize = 24 * 1024;
    let part = 0;
    for (let offset = 0; offset < bytes.length; offset += chunkSize, part++) {
      const chunk = bytes.subarray(offset, Math.min(bytes.length, offset + chunkSize));
      const base64 = btoa(String.fromCharCode(...chunk));
      if (!android.physicalFirmwareChunk(part, base64))
        throw new Error("Error al transferir el archivo al instalador Android.");
      if (part % 8 === 0) {
        physicalInstallStatus.textContent = "Preparando firmware seleccionado: "
          + Math.round((offset + chunk.length) * 100 / bytes.length) + "%";
        // Yield periodically so the WebView remains responsive.
        await new Promise(resolve => requestAnimationFrame(resolve));
      }
    }
    if (!android.confirmPhysicalFirmwareUpload())
      throw new Error("El instalador rechazó el firmware .fwsc: comprueba el diagnóstico.");
    uploadStarted = false;
    preparingPhysicalFirmware = false;
    physicalInstallStatus.textContent = "Buscando automáticamente el FM-1 por USB-MIDI. "
      + "Si aún no está conectado, enchúfalo con un cable de datos. "
      + "Tras verificar su identidad, se te pedirá confirmar los riesgos.";
  } catch (error) {
    if (uploadStarted) nativeWindow.FM1Android?.abortPhysicalFirmwareUpload?.();
    physicalInstallStatus.textContent = "Instalación no iniciada: " + (error?.message || String(error));
    physicalInstallStatus.dataset.error = "true";
    preparingPhysicalFirmware = false;
    physicalFirmwareBusy = false;
  } finally {
    updateButtonsState();
  }
}
installSelectedPhysicalBtn?.addEventListener("click", installSelectedPhysicalFirmware);

function selectFirmwareFromPicker() {
  const selected = byId.get(fwSel.value) || (fwSel.value === "local" ? localFw : null);
  if (!selected) return;
  fw = selected;
  loadedUrl = null;
  if (!EMBED) store(DEV.key + "fw", fw.id);
  showFirmware();
  fwSel.blur();                 // back to playing from the keyboard
  if (WORKBENCH) { launcherMessage = ""; return; }
  if (node || nativeRunning) boot();
  else if (USE_NATIVE_SYNTH && nativeWindow.FM1Android?.mirrorAvailable?.() && !startBtn.disabled) startBtn.click();
}
fwSel.addEventListener("change", selectFirmwareFromPicker);
function selectClockFromPicker() {
  mhz = Number(mhzSel.value);
  store("fm1.mhz", mhz);
  showFirmware();
  mhzSel.blur();
  if (WORKBENCH) { launcherMessage = ""; return; }
  if (node) boot();
}
mhzSel.addEventListener("change", selectClockFromPicker);

// a package from this computer: the file picker or a drop on the panel. With M-VAVE's entry
// chosen, or a file named like theirs, it is that entry's copy and is kept for next time.
async function openLocal(file) {
  if (!file) return;
  const mv = catalog.firmwares.find((f) => f.id === (DEVICE === "fm1" ? "mvave" : "stock"));
  if (mv && (fw.id === mv.id || DEV.stockFile.test(file.name))) {
    const bytes = new Uint8Array(await file.arrayBuffer());
    packages.set(mv.id, { bytes, url: null });
    fw = mv;
    fwSel.value = mv.id;
    if (!EMBED) store(DEV.key + "fw", mv.id);
    loadedUrl = null;
    showFirmware();
    if (node && (!WORKBENCH || launchPhase === "running")) boot();
    else status.textContent = `${file.name} ready: click Start`;
    return;
  }
  localFw = { id: "local", name: file.name.replace(/\.fwsc$/i, ""), version: "", bytes: new Uint8Array(await file.arrayBuffer()) };
  let opt = [...fwSel.options].find((o) => o.value === "local");
  if (!opt) fwSel.add(opt = new Option("", "local"), 0);
  opt.text = `${localFw.name} (your file)`;
  fwSel.value = "local";
  fw = localFw;
  if (!EMBED) store(DEV.key + "fw", "local");
  loadedUrl = null;
  showFirmware();
  if (node && (!WORKBENCH || launchPhase === "running")) boot();
  else status.textContent = `${file.name} ready: click Start`;
}
openInput.addEventListener("change", () => { openLocal(openInput.files[0]); openInput.value = ""; });
bankInput.addEventListener("change", async () => {
  const file = bankInput.files[0];
  bankInput.value = "";
  if (!file) return;
  bank = new Uint8Array(await file.arrayBuffer());
  bankName.textContent = file.name;
  if (node) boot();
});
const stage = document.querySelector(".stage");
stage.addEventListener("dragover", (e) => { e.preventDefault(); });
stage.addEventListener("drop", (e) => {
  e.preventDefault();
  const file = [...e.dataTransfer.files].find((f) => /\.(fwsc|syx)$/i.test(f.name));
  if (!file) return;
  if (/\.syx$/i.test(file.name)) {
    file.arrayBuffer().then((b) => { bank = new Uint8Array(b); bankName.textContent = file.name; if (node) boot(); });
  } else {
    openLocal(file);
  }
});

// ---------------------------------------------------------------- drawing
// Android's panel is large: a full WASM render + ImageData allocation every
// requestAnimationFrame can block input handling and MIDI delivery. The audio
// still runs at full rate in AudioWorklet; only the *visual* rendering is capped.
let previousPaintAt = -Infinity;
let panelCache = null, panelBytes = null, panelWasmBuffer = null, panelPointer = -1;
let lastMirrorWasmAt = -1000;
function draw(timestamp) {
  if (nativeWindow.FM1Android && Number.isFinite(timestamp)) {
    const interval = SCREEN_ONLY ? 45 : 34; // LCD ~22 fps, panel ~29 fps
    if (timestamp - previousPaintAt < interval) {
      requestAnimationFrame(draw);
      return;
    }
    previousPaintAt = timestamp;
  }
  const mem = () => ui.memory.buffer;
  if (frame) {
    if (frame.lcd) {
      screenFrame = frame.lcd;
      if (DEBUG_LAYOUT) {
        latestLcdFrame = frame.lcd.slice();
        latestLayoutAnalysis = screenAnalyzer.analyze(frame.lcd);
        if (layoutExportButton) layoutExportButton.disabled = false;
      }
      new Uint16Array(mem(), ui.panel_lcd(), 240 * 240).set(frame.lcd);
      screenDirty = true;
      frame.lcd = null;
    }
    new Float32Array(mem(), ui.panel_leds(), 41).set(frame.leds);
    if (frame.pads) for (let p = 0; p < 16; p++) ui.panel_set(5, p, frame.pads[p]);
  }
  // WASM fallback: keep the current frame alive even when it is unchanged.
  if (!USE_NATIVE_SYNTH && board === 0 && screenFrame && !booting
      && performance.now() - lastMirrorWasmAt >= 150
      && nativeWindow.FM1Android?.mirrorAvailable?.()) {
    lastMirrorWasmAt = performance.now();
    nativeWindow.FM1Android.wasmMirrorFrame(encodeNativeFirmware(
      new Uint8Array(screenFrame.buffer, screenFrame.byteOffset, screenFrame.byteLength)));
  }
  for (let i = 0; i < 64; i++) ui.panel_set(0, i, down[i]);
  for (let i = 0; i < 8; i++) ui.panel_set(1, i, encClicks[i]);
  ui.panel_set(2, 0, pot);
  for (let i = 0; i < 9; i++) {
    ui.panel_set(3, i, turning[i]);
    if (turning[i]) turning[i]--;
  }
  if (board === 1) for (let i = 0; i < 23; i++) ui.panel_set(4, i, analog[i]);
  if (SCREEN_ONLY) {
    // The screen-only route NEVER draws the virtual instrument or its bezel.
    // RGB565 frames come straight from the emulated 240x240 LCD controller.
    if (screenFrame) {
      if (screenDirty) {
        drawMobileLCD(ctx, screenFrame, canvas.width, canvas.height, { horizontal: ADAPTIVE_FIT });
        screenDirty = false;
      }
    } else {
      ctx.fillStyle = "#06080c";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.fillStyle = "#aeb8c6";
      ctx.font = "22px system-ui, sans-serif";
      ctx.textAlign = "center";
      ctx.fillText("Inicia el firmware para ver la pantalla LCD", canvas.width / 2, canvas.height / 2);
    }
    requestAnimationFrame(draw);
    return;
  }
  const p = ui.panel_draw();
  const memory = mem(), length = W * H * 4;
  if (!panelCache || panelCache.width !== W || panelCache.height !== H) {
    panelCache = new ImageData(W, H);
    panelBytes = null;
  }
  if (!panelBytes || memory !== panelWasmBuffer || p !== panelPointer || panelBytes.length !== length) {
    panelBytes = new Uint8ClampedArray(memory, p, length);
    panelWasmBuffer = memory;
    panelPointer = p;
  }
  panelCache.data.set(panelBytes); // stable backing store; avoid huge GC per frame
  if (WORKBENCH && board === 0 && panelGeometry) {
    if (!panelSource) {
      panelSource = document.createElement("canvas");
      panelSource.width=W; panelSource.height=H;
      panelSourceContext=panelSource.getContext("2d");
    }
    panelSourceContext.putImageData(panelCache,0,0);
    paintPanel(ctx,panelSource,panelGeometry);
    if (timestamp-lastMenuRender>180) { lastMenuRender=timestamp; workbenchUI?.render(); }
  } else ctx.putImageData(panelCache, 0, 0);
  requestAnimationFrame(draw);
}
requestAnimationFrame(draw);

// ---------------------------------------------------------------- input to the machine
const send = (m) => {
  if (USE_NATIVE_SYNTH && nativeRunning) {
    const native = nativeWindow.FM1Android;
    if (m.type === "key") native.nativeControl(0, m.id, Number(m.down));
    else if (m.type === "enc") native.nativeControl(1, m.enc, m.clicks);
    else if (m.type === "pot") native.nativeControl(2, 0, m.value);
    else if (m.type === "analog") native.nativeControl(3, m.idx, m.value);
    else if (m.type === "vel") native.nativeControl(4, 0, m.us);
    else if (m.type === "midi") native.nativeMidi(m.bytes);
    return;
  }
  if (node) node.port.postMessage(m);
};
function setKey(id, on) {
  if (down[id] === (on ? 1 : 0)) return;
  down[id] = on ? 1 : 0;
  if (WORKBENCH && launchPhase !== "running") {
    if (on && launchPhase === "menu") {
      if (id === 12) void startSelectedFirmware(); // PLAY/STOP at the launcher
      else if (id === 3) workbenchUI?.activate(); // physical SEL/SCL confirmation
    }
    return;
  }
  send({ type: "key", id, down: on });
}
function turn(i, clicks) {
  encClicks[i] += clicks;
  turning[i] = 10;
  const enc = ui.panel_enc_id(i);
  if (WORKBENCH && launchPhase !== "running") {
    workbenchUI?.turn(enc,clicks);
    return;
  }
  send({ type: "enc", enc, clicks });
}
function setPot(v) {
  pot = Math.max(0, Math.min(1023, Math.round(v)));
  turning[7] = 10;                           // (the FM-1's knob 7: its pot; the SMK-37's K8)
  if (!WORKBENCH || launchPhase === "running") send({ type: "pot", value: pot });
}

// Android's MIDI-panel mapper sends the same hardware IDs as the touch panel.
// When Rust/AAudio already received the control directly, this only updates
// the drawn feedback; in the WASM fallback it sends one control to AudioWorklet.
// In particular, physical knob changes never wait for a WebView repaint.
nativeWindow.fm1PhysicalControl = (kind, id, value, echoOnly = false) => {
  if (board !== 0 || !Number.isInteger(kind) || !Number.isInteger(id)
      || !Number.isFinite(value)) return false;
  if (kind === 0 && id >= 0 && id <= 40) {
    if (echoOnly) down[id] = value ? 1 : 0;
    else setKey(id, Boolean(value));
  } else if (kind === 1 && id >= 0 && id <= 6) {
    // Reverse the ENCS hardware mapping in crates/fm1-live/src/panel.rs.
    const visual = [0, 2, 3, 4, 5, 6, 1][id];
    if (echoOnly) {
      encClicks[visual] += value;
      turning[visual] = 10;
    } else turn(visual, value);
  } else if (kind === 2 && id === 0) {
    if (echoOnly) {
      pot = Math.max(0, Math.min(1023, Math.round(value)));
      turning[7] = 10;
    } else setPot(value);
  } else return false;
  return true;
};
// SMK-37: an analog input (a pad's force, a fader, a wheel)
function setAnalog(i, v) {
  v = Math.max(0, Math.min(1023, Math.round(v)));
  if (analog[i] === v) return;
  analog[i] = v;
  send({ type: "analog", idx: i, value: v });
}
// SMK-37: the velocity of the next keys, as the time between a key's two contacts: 0 (softest)
// .. 1 (hardest) -> 80 ms .. 2 ms (the stock curve: full below ~4 ms, the least above ~100 ms)
function setVelocity(f) {
  send({ type: "vel", us: Math.round(Math.exp(Math.log(80000) + (Math.log(2000) - Math.log(80000)) * Math.max(0, Math.min(1, f)))) });
}
const NKEY = 37, BTN0 = 37;

// pointer: keys and buttons held while pressed (drag across keys: glissando), knobs dragged
// up / down or scrolled, MASTER as a pot. Every pointer on its own, so on a touch screen
// several fingers play a chord, or hold a key while one turns a knob.
const at = (e) => {
  const r = canvas.getBoundingClientRect();
  const y=(e.clientY-r.top)*(H/r.height);
  const x=(e.clientX-r.left)*((WORKBENCH && panelGeometry ? panelGeometry.width : W)/r.width);
  return [WORKBENCH && panelGeometry ? panelGeometry.sourceX(x,y) : x,y];
};
const holds = new Uint8Array(64);          // pointers holding each key / button
function press(id) { if (holds[id]++ === 0) setKey(id, true); }
function unpress(id) { if (holds[id] && --holds[id] === 0) setKey(id, false); }
const pointers = new Map();                // pointerId -> { grab, lastY, acc, held }
canvas.addEventListener("pointerdown", (e) => {
  const [x, y] = at(e);
  const p = { grab: ui.panel_hit(x, y), lastY: y, startY:y, moved:false, acc: 0, held: -1 };
  pointers.set(e.pointerId, p);
  canvas.setPointerCapture(e.pointerId);
  if (p.grab >= 100 && p.grab < 200) {
    p.held = p.grab - 100;
    // SMK-37: a key hit further down sounds harder
    if (board === 1 && p.held < NKEY) setVelocity(ui.panel_hit_y());
    press(p.held);
  } else if (board === 1 && p.grab >= 200) slide(p, y);
});
// SMK-37: a pad pressed (harder the lower it is hit), a fader or a wheel dragged
function slide(p, y) {
  if (p.grab < 300) setAnalog(p.grab - 200, 700);
  else if (p.grab < 400) setAnalog(16 + p.grab - 300, ui.panel_slide(p.grab - 300, y));
  else setAnalog(p.grab === 400 ? 20 : 21, ui.panel_slide(p.grab === 400 ? 4 : 5, y));
}
canvas.addEventListener("pointermove", (e) => {
  const p = pointers.get(e.pointerId);
  if (!p || p.grab < 0) return;
  const [x, y] = at(e);
  if (Math.abs(y-p.startY)>5) p.moved=true;
  const keys = board === 1 ? [0, NKEY] : [14, 41];
  if (p.grab >= 100 && p.grab < 200 && p.held >= keys[0] && p.held < keys[1]) {
    const h = ui.panel_hit(x, y);              // glissando over the note keys
    if (h >= 100 + keys[0] && h < 100 + keys[1] && h - 100 !== p.held) {
      unpress(p.held);
      p.held = h - 100;
      if (board === 1) setVelocity(ui.panel_hit_y());
      press(p.held);
    }
  } else if (board === 1 && p.grab >= 300) {
    slide(p, y);
  } else if (p.grab >= 0 && p.grab < (board === 1 ? 8 : 7)) {
    p.acc += p.lastY - y;
    while (p.acc >= 12) { p.acc -= 12; turn(p.grab, 1); }
    while (p.acc <= -12) { p.acc += 12; turn(p.grab, -1); }
  } else if (board === 0 && p.grab === 7) {
    setPot(pot + (p.lastY - y) * 4);
  }
  p.lastY = y;
});
const release = (e) => {
  const p = pointers.get(e.pointerId);
  if (!p) return;
  if (p.held >= 0) unpress(p.held);
  if (WORKBENCH && launchPhase === "menu" && e.type === "pointerup" && p.grab === 0 && !p.moved)
    workbenchUI?.activate(); // tap the virtual SELECT knob to confirm
  if (board === 1 && p.grab >= 200 && p.grab < 216) setAnalog(p.grab - 200, 0);   // a pad let go
  if (board === 1 && p.grab === 400) setAnalog(20, PITCH_REST);                   // the pitch wheel springs back
  pointers.delete(e.pointerId);
};
canvas.addEventListener("pointerup", release);
canvas.addEventListener("pointercancel", release);
canvas.addEventListener("lostpointercapture", release);
let wheelAcc = 0;
canvas.addEventListener("wheel", (e) => {
  const [x, y] = at(e);
  const h = ui.panel_hit(x, y);
  if (board === 1 && h >= 300 && h < 304) {          // SMK-37: a fader scrolled
    e.preventDefault();
    setAnalog(16 + h - 300, analog[16 + h - 300] - e.deltaY * 2);
    return;
  }
  if (h < 0 || h > 7) return;
  e.preventDefault();
  if (board === 0 && h === 7) { setPot(pot - e.deltaY * 0.5); return; }
  wheelAcc -= e.deltaY;
  while (wheelAcc >= 40) { wheelAcc -= 40; turn(h, 1); }
  while (wheelAcc <= -40) { wheelAcc += 40; turn(h, -1); }
}, { passive: false });

// computer keyboard: A W S E D F T G Y H U J K O L P ; ' = C4..F5, Z X OCT- OCT+, Space PLAY,
// R REC, 1..0 FX SCL ENV LFO EDIT GLO HOME SAVE ARP SEQ, arrows / , . encoders. SMK-37: the same
// notes (keys 12..29), Z X OCTAVE- / +, Space SEQ PLAY, R SEQ REC, 1..8 the top pads, arrows K1 / K2,
// , . K3
const PIANO = "awsedftgyhujkolp;'";
const BUTTONS = [
  { z: 0, x: 1, " ": 12, r: 13, 1: 2, 2: 3, 3: 4, 4: 5, 5: 6, 6: 7, 7: 8, 8: 9, 9: 10, 0: 11 },
  { z: BTN0 + 4, x: BTN0 + 5, " ": BTN0 + 16, r: BTN0 + 17 },
];
const ENC_KEYS = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowDown: [1, -1], ArrowUp: [1, 1], ",": [2, -1], ".": [2, 1] };
function keyId(k) {
  const i = PIANO.indexOf(k.toLowerCase());
  if (i >= 0) return (board === 1 ? 12 : 21) + i;
  const b = BUTTONS[board === 1 ? 1 : 0][k.toLowerCase()];
  return b === undefined ? -1 : b;
}
const padKey = (k) => (board === 1 && /^[1-8]$/.test(k) ? Number(k) - 1 : -1);
addEventListener("keydown", (e) => {
  if (e.metaKey || e.ctrlKey || e.target instanceof HTMLSelectElement) return;
  if (ENC_KEYS[e.key]) { e.preventDefault(); turn(...ENC_KEYS[e.key]); return; }
  const pad = padKey(e.key);
  if (pad >= 0) { e.preventDefault(); if (!e.repeat) setAnalog(pad, 700); return; }
  const id = keyId(e.key);
  if (id < 0 || e.repeat) return;
  e.preventDefault();
  if (board === 1 && id < NKEY) setVelocity(0.75);
  setKey(id, true);
});
addEventListener("keyup", (e) => {
  const pad = padKey(e.key);
  if (pad >= 0) { setAnalog(pad, 0); return; }
  const id = keyId(e.key);
  if (id >= 0) setKey(id, false);
});

// ---------------------------------------------------------------- MIDI in (Web MIDI)
// The chosen input(s) play the synth through its MIDI IN jack (UART1 at 31250 baud in the
// emulator). Access is asked for only once an input is picked (Chrome asks the visitor), and on
// Start when one was picked on an earlier visit. Channel: channel messages rewritten to one
// channel (0 = as sent).
const midiSel = document.getElementById("midi");
const midiChSel = document.getElementById("midich");
const midiAct = document.getElementById("midiact");
let midi = null, midiAsked = null, midiActOff = 0;
let midiCh = Number(stored("fm1.midich") || 0);
for (let c = 1; c <= 16; c++) midiChSel.add(new Option(String(c), c));
midiChSel.value = midiCh;
const midiWant = () => stored("fm1.midi") || "";
if (!navigator.requestMIDIAccess) {
  midiSel.disabled = true;
  midiChSel.disabled = !nativeWindow.FM1Android;
  document.getElementById("midiin").title = nativeWindow.FM1Android
    ? "Usa el botón MIDI de Android para conectar dispositivos USB o Bluetooth; el canal se configura aquí."
    : "this browser has no Web MIDI (Chrome, Edge and Firefox do)";
}
function midiMessage(e) {
  const d = e.data;
  if (!d.length || !node) return;
  const bytes = Array.from(d);
  if (midiCh && bytes[0] >= 0x80 && bytes[0] < 0xf0) bytes[0] = (bytes[0] & 0xf0) | (midiCh - 1);
  if (board === 1) {
    // the SMK-37 has no MIDI in jack: notes C3..C6 play its keys (the velocity as the time between
    // the contacts), the pitch bend and the mod wheel its wheels
    const st = bytes[0] & 0xf0, k = bytes[1] - 48;
    if ((st === 0x90 || st === 0x80) && k >= 0 && k < NKEY) {
      const on = st === 0x90 && bytes[2] > 0;
      if (on) setVelocity((bytes[2] - 1) / 126);
      setKey(k, on);
    } else if (st === 0xe0) {
      const bend = ((bytes[2] << 7) | bytes[1]) - 8192;
      setAnalog(20, PITCH_REST + (bend >= 0 ? bend / 8191 * (640 - PITCH_REST) : bend / 8192 * (PITCH_REST - 445)));
    } else if (st === 0xb0 && bytes[1] === 1) {
      setAnalog(21, MOD_REST - bytes[2] / 127 * (MOD_REST - 474));
    }
  } else {
    send({ type: "midi", bytes });
  }
  if (bytes[0] < 0xf8) {
    midiAct.classList.add("on");
    clearTimeout(midiActOff);
    midiActOff = setTimeout(() => midiAct.classList.remove("on"), 120);
  }
}
// Android offline app: its native MidiManager owns USB and BLE-MIDI devices.
// Deliver byte arrays through the same path as Web MIDI, respecting channel selection.
// Keep the bridge one-way: no firmware or page needs network permission.
nativeWindow.fm1NativeMidi = (values) => {
  if (!Array.isArray(values) || values.length < 1 || values.length > 1024 ||
      !values.every(v => Number.isInteger(v) && v >= 0 && v <= 255)) return;
  midiMessage({ data: Uint8Array.from(values) });
};
// listen to the wanted inputs only; the list follows devices coming and going
function midiConnect() {
  if (!midi) return;
  const want = midiSel.value;
  const names = [...midi.inputs.values()].map((i) => i.name);
  for (const o of [...midiSel.options]) if (o.value !== "" && o.value !== "*" && !names.includes(o.value)) o.remove();
  for (const n of names) if (![...midiSel.options].some((o) => o.value === n)) midiSel.add(new Option(n, n));
  if ([...midiSel.options].some((o) => o.value === want)) midiSel.value = want;
  for (const input of midi.inputs.values())
    input.onmidimessage = want === "*" || want === input.name ? midiMessage : null;
}
async function midiOpen() {
  if (midi || !navigator.requestMIDIAccess) return midiConnect();
  midiAsked ||= navigator.requestMIDIAccess().then((m) => {
    midi = m;
    midi.onstatechange = midiConnect;
  }, () => {
    midiAsked = null;
    midiSel.value = "";
    status.textContent = "MIDI: access was not given";
  });
  await midiAsked;
  midiConnect();
}
{
  const want = midiWant();
  if (want && want !== "*") midiSel.add(new Option(want, want));
  midiSel.value = want;
}
midiSel.addEventListener("change", () => {
  store("fm1.midi", midiSel.value);
  if (midiSel.value) midiOpen(); else midiConnect();
});
midiChSel.addEventListener("change", () => {
  midiCh = Number(midiChSel.value);
  store("fm1.midich", midiCh);
});

// ---------------------------------------------------------------- is the device keeping up?
// Two measures, per second: the load (the share of the audio thread's time the emulation takes,
// timed in the worklet; over ~100% and the sound must break up) and the drift of the audio
// clock against the wall clock (getOutputTimestamp: the output falls behind when quanta come
// late, also with a load below 100% when the buffer is too small for this device's hiccups).
// Some seconds of either, once the JIT has warmed up, bring up a warning that offers the fix.
// The speed shown is the emulator's own: emulated time per time spent emulating (as
// `node web/bench.mjs` and `fm1-live --bench` print it); at 1x a device just keeps up.
const warnBox = document.getElementById("perfwarn");
const perf = {
  reset() {
    this.busy = 0; this.span = 0; this.emulated = 0; this.idle = 0; this.idleShare = 0; this.worst = 0;
    this.secs = 0; this.bad = 0; this.good = 0; this.drops = 0; this.loads = []; this.speeds = []; this.drift = 0;
    this.lastShort = 0; this.shortRecent = 0; this.startupShort = 0;
    this.stamp = null; this.jit = null; this.dismissed = false;
    warnBox.hidden = true;
  },
  add(m) {
    this.busy += m.busy;
    // Frames/quanta describe OUTPUT samples, which may be native 48 kHz on Android.
    this.span += (m.quanta * m.frames) * 1000 / (m.outputRate || ac?.sampleRate || 44100);
    this.emulated += m.emulated ?? 0;              // ms of emulated time they ran
    this.idle += m.idle ?? 0;                      // of which idle skipping jumped over
    if (m.worst > this.worst) this.worst = m.worst;
    this.jit = m.jit;
    this.startupShort = m.shortStartup ?? this.startupShort;
  },
  load() { return this.loads.length ? this.loads[this.loads.length - 1] : 0; },
  loadText() { return this.loads.length ? `${Math.round(100 * this.load())}%` : "…"; },
  speed() { return this.speeds.length ? this.speeds[this.speeds.length - 1] : NaN; },
  speedText() { return Number.isFinite(this.speed()) ? `${this.speed().toFixed(this.speed() < 10 ? 1 : 0)}x real time` : "…"; },
  // once a second: close the window, judge it
  second(m) {
    if (this.span > 0) this.loads.push(this.busy / this.span);
    // (a whole-millisecond worklet clock: a second's quanta still add up to a fair figure)
    if (this.busy > 0 && this.emulated > 0) this.speeds.push(this.emulated / this.busy);
    if (this.emulated > 0) this.idleShare = Math.min(1, this.idle / this.emulated);
    if (this.loads.length > 30) this.loads.shift();
    if (this.speeds.length > 30) this.speeds.shift();
    this.busy = 0; this.span = 0; this.emulated = 0; this.idle = 0;
    const ts = ac.getOutputTimestamp?.();
    let drift = 0;
    if (ts && ts.contextTime > 0) {
      if (this.stamp) {
        const wall = (ts.performanceTime - this.stamp.performanceTime) / 1000;
        if (wall > 0.5) drift = 1 - (ts.contextTime - this.stamp.contextTime) / wall;
      }
      this.stamp = ts;
    }
    this.drift = drift;
    // The firmware's initial silent boot quanta are NOT audio dropouts.
    // short is cumulative only after playback begins (reported by the worklet).
    const totalShort = Number.isFinite(m.short) ? m.short : this.lastShort;
    this.shortRecent = Math.max(0, totalShort - this.lastShort);
    this.lastShort = totalShort;
    if (++this.secs <= 3 || m.halted) return;      // startup/JIT warming
    const over = this.load() > 0.95, late = drift > 0.02;
    const shortAudio = this.shortRecent >= 2;
    if (late) this.drops++;
    this.bad = over || late || shortAudio ? this.bad + 1 : 0;
    const recovered = this.load() < 0.85 && drift < 0.01 &&
      this.shortRecent === 0 && this.speed() > 1.15;
    this.good = recovered ? this.good + 1 : 0;
    // Do not retain a stale overload warning after Android's JIT has warmed.
    // If new glitches return later, a fresh warning can appear.
    if (this.good >= 6 && !warnBox.hidden) {
      warnBox.hidden = true;
      this.bad = 0;
    }
    if (this.bad >= 3 && warnBox.hidden && !this.dismissed) this.warn(over);
  },
  // A lower clock that brings the load down to ~80%, if one does. The cost of emulating a
  // second is a fixed part (about a quarter at the clocks offered: the peripherals, the audio, the
  // JIT's dispatch) and the cycles the firmware runs, which a lower clock cuts only where the
  // firmware runs more of them than the lower clock has: the time it idles is skipped (fm1_soc's
  // skip_idle), so a firmware that mostly idles (M-VAVE's: 70-80% of the time at 120-240 MHz)
  // does the same work at any clock, and a lower one does not help it (measured: 2.6x real time
  // at 60 MHz, 2.4x at 240; Felucca 5.0x at 60 MHz, 2.0x at 240).
  lowerClock(load) {
    const FIXED = 0.25, busy = mhz * (1 - this.idleShare);   // MHz of cycles the firmware runs
    const at = (c) => load * (FIXED + (1 - FIXED) * Math.min(busy, c) / Math.max(busy, 1));
    const lower = CLOCKS.filter((c) => c < mhz && at(c) <= 0.8);
    const pick = lower.length ? lower[lower.length - 1] : CLOCKS.find((c) => c < mhz);
    return pick && at(pick) < 0.85 * load ? pick : null;     // only where it clearly helps
  },
  warn(over) {
    const load = this.load();
    const pick = over ? this.lowerClock(load) : null;
    const text = document.getElementById("perfwarn-text");
    const fix = document.getElementById("perfwarn-fix");
    // (a debugger attached, as DevTools open, runs the WebAssembly 3-4x slower)
    const devtools = " If the browser's developer tools are open, close them: they slow the emulator down 3-4x.";
    fix.hidden = false;
    if (over && pick) {
      text.textContent = `This device can't run ${fw.name} at ${mhz} MHz in real time (it needs ${Math.round(100 * load)}% ` +
        `of the audio thread), so the sound breaks up. It needs less at a lower clock.` + devtools;
      fix.textContent = `Use ${pick} MHz`;
      fix.onclick = () => { setClock(pick); };
    } else if (over) {
      // (a lower clock exists but would not help: say why)
      const why = !CLOCKS.some((c) => c < mhz) ? "" : this.idleShare >= 0.3
        ? " A lower clock would not help: the emulator skips the time this firmware idles, so it costs about the same at any clock."
        : " A lower clock would help only a little.";
      text.textContent = `This device can't run ${fw.name} at ${mhz} MHz in real time (it needs ` +
        `${Math.round(100 * load)}% of the audio thread), so the sound breaks up.` + why + devtools +
        ` A faster device or the desktop version will play it.`;
      fix.hidden = true;
    } else if (latency !== "playback") {
      text.textContent = `The sound drops out although the emulator has time to spare (load ${Math.round(100 * load)}%): ` +
        `this device's audio buffer is too small for it. A larger one adds a little delay to the keys.`;
      fix.textContent = "Use a larger audio buffer";
      fix.onclick = () => { setLatency("playback"); };
    } else {
      text.textContent = `The sound drops out on this device, even with the larger audio buffer (load ${Math.round(100 * load)}%).`;
      fix.hidden = true;
    }
    warnBox.hidden = false;
  },
  // for a bug report: what the device is and how it kept up
  report() {
    const r = (v, d = 0) => (Number.isFinite(v) ? v.toFixed(d) : "?");
    const loads = this.loads.map((l) => Math.round(100 * l)), jit = this.jit;
    return [
      `FM-1 emulator report (${location.origin}${location.pathname})`,
      `firmware: ${fw.id} ${fw.version || ""} · clock ${mhz} MHz · JIT ${params.get("jit") === "0" ? "off" : "on"}`,
      `browser: ${navigator.userAgent}`,
      `cores: ${navigator.hardwareConcurrency ?? "?"} · memory: ${navigator.deviceMemory ?? "?"} GB`,
      `audio: ${ac ? `${ac.sampleRate} Hz output (44.1 kHz firmware source), buffer "${latency}", base latency ${r(1000 * (ac.baseLatency ?? NaN), 1)} ms, ` +
        `output latency ${r(1000 * (ac.outputLatency ?? NaN), 1)} ms` : "not started"}`,
      `speed (emulated time per time spent emulating, last ${this.speeds.length} s): ${this.speeds.map((v) => r(v, 2)).join(" ")}x real time`,
      `load (last ${loads.length} s): ${loads.join(" ")}% · worst quantum since the audio started ${r(this.worst, 1)} ms of ${r(1000 * 128 / (ac?.sampleRate || 44100), 1)}`,
      `audio clock drift: ${r(100 * this.drift, 1)}% · seconds with drops: ${this.drops} · idle skipped: ${r(100 * this.idleShare)}% of the time`,
      `jit: ${jit ? `${jit.regions} regions compiled, ${jit.failed} failed${jit.error ? ` (${jit.error})` : ""} · ` +
        `compiling took ${r(jit.compileMs)} ms, the longest ${r(jit.compileMaxMs, 1)} ms` : "?"}`,
      `emulated: ${frame ? r(frame.ms / 1000, 1) : "?"} s · short audio quanta after playback began: ${frame?.short ?? "?"} · silent startup quanta: ${frame?.shortStartup ?? "?"} · short quanta in last second: ${this.shortRecent}`,
    ].join("\n");
  },
};
document.getElementById("perfwarn-copy").addEventListener("click", async (e) => {
  const b = e.currentTarget;
  try {
    await navigator.clipboard.writeText(perf.report());
    b.textContent = "Copied";
  } catch {
    prompt("Copy this report:", perf.report());     // (no clipboard access: let them copy it)
  }
  setTimeout(() => { b.textContent = "Copy a report"; }, 2000);
});
document.getElementById("perfwarn-close").addEventListener("click", () => {
  warnBox.hidden = true;
  perf.dismissed = true;
});
function setClock(c) {
  mhz = c;
  if (![...mhzSel.options].some((o) => Number(o.value) === c)) mhzSel.add(new Option(`${c} MHz`, c));
  mhzSel.value = c;
  store("fm1.mhz", c);
  showFirmware();
  boot();
}
async function setLatency(l) {
  if (USE_NATIVE_SYNTH) {
    status.textContent = "AAudio nativo administra el búfer; no utiliza AudioContext.";
    return;
  }
  await bootQueue;
  await flushRunning(true);
  latency = l;
  store("fm1.latency", l);
  // a larger buffer needs a new audio context: rebuild the graph, boot again
  node.port.onmessage = null;
  node.disconnect();
  running = null;
  await ac.close();
  await startAudio();
  await boot();
  await ac.resume();
}

// ---------------------------------------------------------------- audio: start on a click
let ac = null, last = null, bootSeq = 0, booting = 0;
let nativeRunning = false, nativePoll = null;
let nativeAudioLast = null;

// Only once when switching a firmware. No base64 processing on the AAudio
// callback: bytes are decoded before the Rust synth thread is started.
function encodeNativeFirmware(bytes) {
  let binary = "";
  for (let i = 0; i < bytes.length; i += 8192)
    binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(binary);
}

function startNativeLCDPoll() {
  if (nativePoll !== null) clearInterval(nativePoll);
  nativeAudioLast = null;
  const native = nativeWindow.FM1Android;
  nativePoll = setInterval(() => {
    if (!nativeRunning) return;
    try {
      const raw = native.nativeLcdForBoard ? native.nativeLcdForBoard(board === 0) : native.nativeLcd();
      if (!raw) return;
      const binary = atob(raw);
      if (binary.length !== 240 * 240 * 2) return;
      const lcd = new Uint16Array(240 * 240);
      for (let i = 0; i < lcd.length; i++) {
        const p = i * 2;
        lcd[i] = binary.charCodeAt(p) | (binary.charCodeAt(p + 1) << 8);
      }
      frame = { lcd, leds: new Float32Array(41), pads: null };
      const stats = Number(native.nativeStats());
      const underruns = Math.floor(stats / 8);
      const halted = (stats & 4) !== 0;
      const playing = (stats & 2) !== 0;
      const [emulatedMs, pcmFrames, ringFill] =
        (native.nativeDiagnostics?.() || "0,0,0").split(",").map(Number);
      const current = { t: performance.now(), underruns, emulatedMs, pcmFrames };
      let rate = "?";
      let speed = "?";
      let produced = "?";
      if (nativeAudioLast && current.t - nativeAudioLast.t >= 750) {
        const seconds = (current.t - nativeAudioLast.t) / 1000;
        rate = Math.round(Math.max(0, underruns - nativeAudioLast.underruns) / seconds);
        speed = ((emulatedMs - nativeAudioLast.emulatedMs) / (seconds * 1000)).toFixed(2);
        produced = Math.round((pcmFrames - nativeAudioLast.pcmFrames) / seconds);
        nativeAudioLast = current;
      } else if (!nativeAudioLast) {
        nativeAudioLast = current;
      }
      // Show RECENT xruns and actual native synth progress instead of only an
      // alarming ever-growing total. The full count remains visible too.
      status.textContent = halted ? `${fw.name}: CPU nativa detenida` :
        `${fw.name} · Rust + AAudio · ${playing ? "reproduciendo" : "iniciando"}` +
        ` · fallos recientes ${rate} muestras/s · total ${underruns}` +
        ` · motor ${speed}× · PCM ${produced}/s · cola ${ringFill}`;
    } catch (error) {
      status.textContent = "Error LCD nativa: " + String(error?.message || error);
    }
  }, 120);
}

let bootQueue = Promise.resolve(), running = null, requestId = 0;
const sessions = new Map(), bootWaiters = new Map(), snapshotWaiters = new Map();

function sameSectors(a, b) {
  return a.length === b.length && a.every((s, i) => {
    if (s.at !== b[i].at) return false;
    const left = new DataView(s.data.buffer, s.data.byteOffset, s.data.byteLength);
    const right = new DataView(b[i].data.buffer, b[i].data.byteOffset, b[i].data.byteLength);
    for (let at = 0; at < s.data.length; at += 4) if (left.getUint32(at) !== right.getUint32(at)) return false;
    return true;
  });
}
function saveSnapshot(session, flash, flashRevision) {
  session.flash = flash;
  const sectors = changedSectors(session.base, flash);
  session.record = { ...session.record, sectors };
  memoryRecords.set(session.record.hash, session.record);
  if (!session.forceSave && session.revision && sameSectors(session.persistedSectors || [], sectors)) {
    session.pending = Promise.resolve(session.pending).then(() => saveStore.remember(session.record.hash, session.entry));
    session.pending.then(() => { if (running === session) saveMessage("Saved in this browser"); })
      .catch(error => { if (running === session) saveFailure(error); });
    return session.pending;
  }
  session.record.unsaved = true;
  if (running === session) saveMessage("Saving…");
  const record = session.record;
  session.pending = (session.pending || Promise.resolve()).catch(() => {}).then(async () => {
    const { unsaved: _unsaved, ...stored } = record;
    const revision = await saveStore.save({ ...stored, revision: session.revision }, session.entry);
    session.revision = revision;
    record.unsaved = false;
    session.persistedSectors = record.sectors;
    session.forceSave = false;
    session.record.revision = revision;
    // Keep the newest memory snapshot, even when an earlier transaction has just completed.
    const latest = memoryRecords.get(record.hash);
    if (latest) latest.revision = revision;
    if (running === session && session.record === record && session.observedRevision === flashRevision) saveMessage("Saved in this browser");
  });
  session.pending.catch(error => { if (running === session) saveFailure(error); });
  return session.pending;
}

async function flushRunning(pause = false) {
  const session = running;
  if (!session) return;
  if (USE_NATIVE_SYNTH) return; // native Rust stores flash in Android private storage
  if (ac.state === "suspended") await ac.resume();
  const request = ++requestId;
  const response = new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      snapshotWaiters.delete(request);
      node?.port.postMessage({ type: "cancel-snapshot", request });
      reject(new Error("flash snapshot timed out"));
    }, 10000);
    snapshotWaiters.set(request, { seq: session.seq, resolve, reject, timer });
  });
  node.port.postMessage({ type: "snapshot", seq: session.seq, request, pause });
  await response;
  // A storage failure leaves the snapshot in memory, available for export and retry.
  await session.pending?.catch(() => {});
}

// Serialize machine replacement, including the snapshot of the old machine. Requests that
// became obsolete while downloading are skipped; every actual boot receives an acknowledgement.
function boot(options = {}) {
  const seq = ++bootSeq, f = fw, clock = mhz;
  const task = async () => {
    if (seq !== bootSeq) return false;
    const importedBank = bank;
    let got;
    try {
      got = await packageOf(f);
      nativeWindow.FM1Android?.nativeMirrorReset?.();
      if (USE_NATIVE_SYNTH) {
        if (seq !== bootSeq) return false;
        const hash = await packageHash(got.bytes);
        // This runs in a Java bridge worker, outside both audio threads.
        const result = nativeWindow.FM1Android.bootNative(
          encodeNativeFirmware(got.bytes), clock, hash);
        if (!result?.startsWith("OK:")) throw new Error(result || "Error del motor nativo");
        nativeRunning = true;
        down.fill(0); holds.fill(0); pointers.clear(); encClicks.fill(0);
        running = { native: true, seq, entry: DEV.key + f.id };
        screenFrame = frame = null; screenDirty = true;
        setBoard(DEV.board);
        loadedUrl = got.url;
        startNativeLCDPoll();
        status.textContent = `${f.name} · motor nativo Rust · AAudio ${result.slice(3)} Hz`;
        if (bank) {
          status.textContent += " · la importación .syx al motor nativo aún no está disponible";
        }
        return true;
      }
      const hash = await packageHash(got.bytes);
      let record = memoryRecords.get(hash);
      if (!record) {
        try { record = await saveStore.load(hash); } catch (error) { saveFailure(error); }
      }
      if (seq !== bootSeq) return false;
      await flushRunning(true);
      // flushRunning may have updated this firmware's most recent snapshot.
      record = options.imported
        ? { ...options.imported, revision: memoryRecords.get(hash)?.revision || options.imported.revision }
        : memoryRecords.get(hash) || record;
      if (options.reset) record = { ...record, sectors: [] };
      const sectors = record?.sectors || [];
      const session = { seq, forceSave: !!(options.reset || options.imported || record?.unsaved),
        persistedSectors: record?.sectors || [], entry: DEV.key + f.id, revision: record?.revision || 0,
        record: { version: 1, hash, name: f.name, byo: !!(f.byo || record?.byo), device: DEVICE, package: got.bytes, url: got.url,
          sectors, revision: record?.revision || 0 } };
      sessions.set(seq, session);
      loadedUrl = got.url;
      showFirmware();
      down.fill(0); holds.fill(0); pointers.clear(); encClicks.fill(0);
      frame = last = null;
      booting = seq;
      perf.reset();
      const ready = new Promise((resolve, reject) => {
        const timer = setTimeout(() => {
          bootWaiters.delete(seq);
          running = null;
          node?.port.postMessage({ type: "cancel-boot", seq });
          reject(new Error("firmware boot timed out"));
        }, 30000);
        bootWaiters.set(seq, { resolve, reject, timer });
      });
      node.port.postMessage({ type: "boot", seq, wasm: wasm.slice(0), package: got.bytes.slice().buffer,
        sectors: packSectors(sectors).buffer, syx: importedBank ? importedBank.slice().buffer : null,
        mhz: clock, jit: params.get("jit") !== "0",
        androidOptimized: Boolean(nativeWindow.FM1Android),
        // (?ahead=0: each quantum emulates only for its own frames, as before the even pace)
        ahead: params.has("ahead") ? Number(params.get("ahead")) : undefined });
      status.textContent = `booting ${f.name}…`;
      await ready;
      if (bank === importedBank) bank = null; // imports seed flash once; saved edits win on later boots
      return true;
    } catch (error) {
      if (bank === importedBank) bank = null;
      booting = 0;
      if (!USE_NATIVE_SYNTH) node?.port.postMessage({ type: "resume" });
      if (seq === bootSeq) status.textContent = error instanceof NeedFile
        ? `${f.name}: open your ${DEV.stock} to boot it` : `${f.name}: ${error.message}`;
      return false;
    }
  };
  bootQueue = bootQueue.then(task, task);
  return bootQueue;
}

// the audio graph: a context with the chosen buffer, the emulator's worklet node in it
async function startAudio() {
  // Android usually outputs at 48 kHz. Forcing 44.1 kHz on a 48 kHz device can
  // select a slower Android audio path. The worklet keeps firmware I2S at its
  // original 44.1 kHz, and resamples to the native AudioContext output rate.
  const audioOptions = nativeWindow.FM1Android ? { latencyHint: latency }
    : { sampleRate: 44100, latencyHint: latency };
  ac = new AudioContext(audioOptions);
  await ac.audioWorklet.addModule("worklet.js");
  node = new AudioWorkletNode(ac, "fm1", { numberOfInputs: 0, outputChannelCount: [2] });
  node.connect(ac.destination);
  node.port.onmessage = onWorklet;
  perf.reset();
  // Boot now waits for a worklet acknowledgement; let its thread run even on browsers
  // that create an AudioContext suspended until the Start gesture is resumed explicitly.
  await ac.resume();
}

// what the audio thread sends: the screen and LEDs with its timing, boot and error news
function onWorklet(e) {
  const m = e.data;
  if (m.type === "error") {
    if (m.fatal && running?.seq === m.seq) {
      running = null;
      for (const [id, pending] of snapshotWaiters) if (pending.seq === m.seq) {
        clearTimeout(pending.timer); snapshotWaiters.delete(id); pending.resolve();
      }
    }
    const waiter = bootWaiters.get(m.seq);
    if (waiter) { clearTimeout(waiter.timer); bootWaiters.delete(m.seq); waiter.reject(new Error(m.message)); }
    if (m.seq === bootSeq) status.textContent = `${fw.name}: ${m.message}`;
    return;
  }
  if (m.type === "flash-changed") {
    const session = sessions.get(m.seq);
    if (session) session.observedRevision = m.revision;
    if (session === running) saveMessage("Saving…");
    return;
  }
  if (m.type === "snapshot") {
    const session = sessions.get(m.seq);
    if (session && m.flash) {
      session.observedRevision = m.revision;
      saveSnapshot(session, m.flash, m.revision);
    }
    const waiter = snapshotWaiters.get(m.request);
    if (waiter?.seq === m.seq) {
      clearTimeout(waiter.timer); snapshotWaiters.delete(m.request);
      if (m.error) waiter.reject(new Error(m.error)); else waiter.resolve();
    }
    return;
  }
  if (m.type === "booted") {
    const session = sessions.get(m.seq), waiter = bootWaiters.get(m.seq);
    if (!session || !waiter) return;
    running = session;
    screenFrame = null;
    screenDirty = true;
    for (const key of sessions.keys()) if (key !== m.seq) sessions.delete(key);
    session.base = m.base;
    session.observedRevision = m.revision;
    saveSnapshot(session, m.flash, m.revision);
    clearTimeout(waiter.timer); bootWaiters.delete(m.seq); waiter.resolve();
    if (m.seq === bootSeq) {
      booting = 0;
      setBoard(m.board);
      if (m.board === 1) for (let i = 16; i < 22; i++) send({ type: "analog", idx: i, value: analog[i] });
    }
    return;
  }
  if (m.type !== "frame" || booting || m.seq !== bootSeq) return;
  // Preserve an update not yet drawn when a status-only message arrives.
  if (!m.lcd && frame?.lcd) m.lcd = frame.lcd;
  frame = m;
  perf.add(m);
  const now = performance.now();
  if (!last || now - last.t > 1000) {
    perf.second(m);
    status.textContent = m.halted ? `${fw.name}: the emulated CPU halted` :
      `${fw.name} · ${mhz} MHz · ${perf.speedText()} · load ${perf.loadText()} · ` +
      `${(m.ms / 1000).toFixed(1)} s`;
    // (hover: what the figures mean, the JIT's work in the audio thread, and the audio's health)
    status.title = [`speed: how much faster than real time the emulator runs this firmware on this device ` +
      `(emulated time per time spent emulating; below 1x the sound breaks up)`,
      `load: the share of the audio thread's time the emulator takes (over 100%: the sound breaks up)`,
      m.jit ? `JIT: ${m.jit.regions} regions compiled, ${m.jit.failed} failed${m.jit.error ? ` (${m.jit.error})` : ""}` : "",
      `${m.short} short audio quanta after playback began (${m.shortStartup ?? "?"} silent startup quanta)`].filter(Boolean).join("\n");
    last = { t: now };
  }
}

async function startSelectedFirmware() {
  if (WORKBENCH && (launchPhase !== "menu" || physicalFirmwareBusy || preparingPhysicalFirmware)) return false;
  if (startBtn.disabled) return false;
  if (WORKBENCH) {
    reportLauncherPhase("starting"); launcherMessage="Iniciando " + fw.name + "…";
    workbenchUI?.render(true);
  }
  startBtn.disabled = true;
  status.textContent = USE_NATIVE_SYNTH ? "Iniciando motor Rust/AAudio…" : "starting audio…";
  try {
    if (!USE_NATIVE_SYNTH && !node) await startAudio();
    const started = await boot();
    if (!started) throw new Error(status.textContent || "No se pudo iniciar");
    if (midiSel.value && !USE_NATIVE_SYNTH) midiOpen();
    if (!USE_NATIVE_SYNTH) await ac.resume();
    startBtn.hidden = true;
    if (WORKBENCH) {
      reportLauncherPhase("running"); launcherMessage="";
      workbenchUI?.render(true);
    } else if (matchMedia("(orientation: landscape) and (max-height: 560px)").matches)
      canvas.scrollIntoView({ block: "center" });
    return true;
  } catch (error) {
    startBtn.disabled = false;
    if (WORKBENCH) {
      // A failure leaves the user in the menu without an orphan audio graph.
      if (node && !running) { node.port.onmessage=null; node.disconnect(); await ac?.close().catch(()=>{}); node=ac=null; }
      reportLauncherPhase("menu"); launcherMessage=String(error?.message || error);
      workbenchUI?.render(true);
    } else status.textContent=String(error?.message || error);
    return false;
  }
}
startBtn.addEventListener("click", startSelectedFirmware);

async function returnToWorkbenchMenu() {
  if (!WORKBENCH || launchPhase !== "running") return false;
  reportLauncherPhase("stopping");
  launcherMessage="Guardando ajustes y cerrando firmware…";
  setDisplayMode(false);
  workbenchUI?.render(true);
  try {
    await bootQueue;
    if (nativeRunning) {
      nativeWindow.FM1Android.stopNative();
      nativeRunning=false;
    } else if (node) {
      await flushRunning(true);
      node.port.onmessage=null; node.disconnect();
      await ac.close(); node=ac=null;
    }
    if (nativePoll!==null) { clearInterval(nativePoll); nativePoll=null; }
    running=null; frame=screenFrame=null; booting=0; loadedUrl=null;
    down.fill(0); holds.fill(0); pointers.clear(); encClicks.fill(0); turning.fill(0);
    startBtn.disabled=false; startBtn.hidden=true;
    // No firmware frame or held key is allowed to survive returning to the launcher.
    if (ui.memory) {
      new Uint16Array(ui.memory.buffer,ui.panel_lcd(),240*240).fill(0);
      new Float32Array(ui.memory.buffer,ui.panel_leds(),41).fill(0);
    }
    reportLauncherPhase("menu"); launcherMessage="Firmware cerrado";
    showFirmware(); workbenchUI?.reset();
    return true;
  } catch (error) {
    reportLauncherPhase("running");
    status.textContent="No se pudo guardar/salir: "+String(error?.message || error);
    nativeWindow.FM1Android?.workbenchNativeAction?.("info");
    workbenchUI?.render(true);
    return false;
  }
}

// Native controls in LCD-only mode use the same lifecycle as the panel keys.
nativeWindow.fm1StartFirmware = () => {
  if (WORKBENCH) return startSelectedFirmware();
  if ((!node && !nativeRunning) || !startBtn.hidden) startBtn.click();
  else boot();
};
nativeWindow.fm1ReturnToMenu = returnToWorkbenchMenu;
// A connected Blackhole remote can mirror the running firmware, but the
// launcher now requires an explicit PLAY/STOP and never auto-starts on USB.
nativeWindow.fm1AutoMirrorStart = () => {
  if (WORKBENCH || DEVICE !== "fm1") return;
  if (USE_NATIVE_SYNTH && !nativeRunning && !node && !startBtn.disabled) startBtn.click();
};
nativeWindow.fm1SetDisplayMode = (lcd) => setDisplayMode(Boolean(lcd));
nativeWindow.fm1ToggleLcdFit = () => setDisplayMode(true, !ADAPTIVE_FIT);
// Android native audio controls: the low-latency mode remains the recommended
// default; larger buffers are optional rather than silently forced on users.
nativeWindow.fm1SetAudioProfile = (profile) => {
  if (!["interactive", "balanced", "playback"].includes(profile)) return false;
  if (profile === latency) return true;
  if (!node) {
    latency = profile;
    store("fm1.latency", profile);
    return true;
  }
  status.textContent = "Cambiando audio a " + profile + " (reiniciando firmware)…";
  setLatency(profile).catch(error => {
    status.textContent = "Error al cambiar audio: " + String(error?.message || error);
  });
  return true;
};
nativeWindow.fm1NativeStatus = () => ({
  ready: true, playing: Boolean(running), lcd: Boolean(screenFrame),
  engine: USE_NATIVE_SYNTH ? "Rust + AAudio" : "WebAssembly + AudioWorklet",
  firmware: fw?.name || "", mode: WORKBENCH && launchPhase !== "running" ? "menu" : SCREEN_ONLY ? "lcd" : "panel",
  phase: WORKBENCH ? launchPhase : null,
  booting: Boolean(booting), startVisible: !startBtn.hidden,
  sampleRate: ac?.sampleRate || null,
  audioProfile: USE_NATIVE_SYNTH ? "native-low-latency" : latency,
  status: status.textContent || ""
});


// Persistence controls use the running machine's identity, even while another firmware is selected.
const action = fn => async () => { try { await fn(); } catch (error) { saveFailure(error); } };
document.getElementById("save-now").addEventListener("click", action(async () => {
  if (!running) throw new Error("start a firmware first");
  if (USE_NATIVE_SYNTH) throw new Error("El motor nativo guarda automáticamente sus ajustes en Android. Exportación .fm1save en desarrollo.");
  await flushRunning();
}));
document.getElementById("export-save").addEventListener("click", action(async () => {
  if (!running) throw new Error("start a firmware first");
  if (USE_NATIVE_SYNTH) throw new Error("El motor nativo guarda automáticamente sus ajustes en Android. Exportación .fm1save en desarrollo.");
  await flushRunning();
  const record = running.record;
  const url = URL.createObjectURL(new Blob([exportSave(record)], { type: "application/json" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = `${record.name.replace(/[^a-z0-9_-]/gi, '_')}.fm1save`;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}));
document.getElementById("import-save").addEventListener("change", action(async () => {
  const input = document.getElementById("import-save"), file = input.files[0];
  input.value = "";
  if (!file) return;
  if (file.size > 16 << 20) throw new Error("backup too large");
  const record = await importSave(await file.text(), async hash => {
    const kept = memoryRecords.get(hash) || await saveStore.load(hash);
    if (kept) return kept.package;
    if (localFw?.bytes && await packageHash(localFw.bytes) === hash) return localFw.bytes;
    for (const got of packages.values()) if (await packageHash(got.bytes) === hash) return got.bytes;
    return null;
  });
  if (!confirm(`Import “${record.name}”? This replaces any saved flash for the same firmware package.`)) return;
  await bootQueue;
  await flushRunning();
  let existing;
  try { existing = await saveStore.load(record.hash); } catch (error) { saveFailure(error); }
  record.byo ||= memoryRecords.get(record.hash)?.byo || existing?.byo || false;
  record.revision = memoryRecords.get(record.hash)?.revision || existing?.revision || 0;
  memoryRecords.set(record.hash, record);
  // Explicit imports are always a local entry, independent of the currently selected stock firmware.
  localFw = { id: "local", name: record.name, version: "", bytes: record.package };
  let opt = [...fwSel.options].find(o => o.value === "local");
  if (!opt) fwSel.add(opt = new Option("", "local"), 0);
  opt.text = `${record.name} (your file)`;
  fw = localFw; fwSel.value = "local";
  if (!EMBED) store(DEV.key + "fw", "local");
  bank = null;
  loadedUrl = null;
  showFirmware();
  if (node) await boot({ imported: record });
  else status.textContent = `${record.name} backup ready: click Start`;
}));
document.getElementById("reset-save").addEventListener("click", action(async () => {
  if (!running || running.entry !== DEV.key + fw.id) throw new Error("start the selected firmware first");
  if (!confirm(`Reset saved settings and patches for “${running.record.name}”? Export a backup first if you want to keep them.`)) return;
  bank = null;
  await boot({ reset: true });
}));
document.getElementById("update-firmware").addEventListener("click", action(async () => {
  if (fw.id === "local" || fw.byo) throw new Error("open a new .fwsc file to update this firmware");
  const selected = fw;
  saveMessage(`Checking ${selected.name}…`);
  const got = await fetchPackage(selected);
  const hash = await packageHash(got.bytes);
  packages.set(selected.id, got);
  noteVersion(selected, got.version);
  if (fw !== selected) return;
  if (running?.record.hash === hash) { saveMessage("Firmware is up to date"); return; }
  if (node) await boot();
  else saveMessage("Firmware ready: click Start");
}));
document.addEventListener("visibilitychange", () => {
  if (document.visibilityState === "hidden" && running) flushRunning().catch(saveFailure);
});

// Closing a tab is best effort: the browser may terminate the worklet before its reply.
// Frequent quiet autosaves remain the durable fallback.
addEventListener("pagehide", () => {
  if (running) flushRunning().catch(saveFailure);
});

// Saved hashes remain accessible after catalog updates and subsequent local-file imports.
const savedVersions = document.getElementById("saved-versions");
document.getElementById("browse-saves").addEventListener("click", action(async () => {
  const records = new Map((await saveStore.list()).map(r => [r.hash, r]));
  for (const [hash, record] of memoryRecords) records.set(hash, record);
  savedVersions.replaceChildren();
  for (const record of records.values()) {
    if (record.device && record.device !== DEVICE) continue;
    savedVersions.add(new Option(`${record.name} · ${record.hash.slice(0, 12)}`, record.hash));
  }
  saveMessage(records.size ? "Choose a saved firmware, then Open saved firmware" : "No saved firmwares yet");
}));
document.getElementById("open-saved-version").addEventListener("click", action(async () => {
  const hash = savedVersions.value;
  const record = memoryRecords.get(hash) || await saveStore.load(hash);
  if (!record) throw new Error("choose a saved firmware first");
  await bootQueue;
  await flushRunning();
  localFw = { id: "local", name: record.name, version: "", bytes: record.package };
  let opt = [...fwSel.options].find(o => o.value === "local");
  if (!opt) fwSel.add(opt = new Option("", "local"), 0);
  opt.text = `${record.name} (saved version)`;
  fw = localFw; fwSel.value = "local";
  if (!EMBED) store(DEV.key + "fw", "local");
  bank = null; loadedUrl = null; showFirmware();
  if (node) await boot();
  else status.textContent = `${record.name} saved version ready: click Start`;
}));

// The APK's only visible settings surface is the FM-1 LCD. Existing hidden
// controls are retained solely as adapters to the proven file/update logic.
if (WORKBENCH) {
  const rows = page => {
    if (page === "files") return [
      {id:"open",label:"Importar .fwsc"},
      {id:"bank",label:"Importar DX7 .syx"},
      {id:"physical",label:"Instalar en FM-1 físico",disabled:!physicalInstallSupported || physicalFirmwareBusy || updatingFirmwares},
      ...(!USE_NATIVE_SYNTH ? [{id:"import-save",label:"Importar copia .fm1save"},{id:"browse-saves",label:"Buscar firmwares guardados"},{id:"saved-versions",label:"Versiones guardadas",options:true,value:savedVersions.options.length?String(savedVersions.options.length):"—"},{id:"open-saved-version",label:"Abrir versión"}] : []),
      {id:"back",label:"Volver",page:"main"},
    ];
    return [
      {id:"fw",label:"Firmware",options:true,value:fw.name,disabled:physicalFirmwareBusy},
      {id:"update-selected-firmware",label:"Actualizar seleccionado",disabled:updateSelectedBtn.disabled},
      {id:"update-all-firmwares",label:"Actualizar todos",disabled:updateAllBtn.disabled},
      {id:"mhz",label:"Clock",options:true,value:mhz+" MHz"},
      {id:"files",label:"Archivos / más",page:"files"},
    ];
  };
  const selects={"fw":fwSel,"mhz":mhzSel,"saved-versions":savedVersions};
  workbenchUI=createWorkbenchUI(document,lcdStage,{
    state:()=>({
      phase:launchPhase,screenOnly:SCREEN_ONLY,name:(fw.name+" "+(fw.version||"")).trim(),
      message:launchPhase==="menu" ? (physicalFirmwareBusy ? physicalInstallStatus?.textContent :
        updatingFirmwares ? updateLine?.textContent : launcherMessage || updateLine?.textContent || "Listo · PLAY para iniciar") :
        launcherMessage,
    }),
    rows,
    options:id=>Array.from(selects[id]?.options||[]).map(o=>({value:String(o.value),label:o.text||o.textContent||String(o.value)})),
    value:id=>String(selects[id]?.value||""),
    change(id,value) {
      if (!selects[id] || launchPhase!=="menu") return;
      selects[id].value=value;
      if (id==="fw") selectFirmwareFromPicker();
      if (id==="mhz") selectClockFromPicker();
    },
    action(id) {
      launcherMessage="";
      if (id==="update-selected-firmware") void updateCatalogFirmwares(fw.id);
      else if (id==="update-all-firmwares") void updateCatalogFirmwares("");
      else if (id==="physical") void installSelectedPhysicalFirmware();
      else document.getElementById(id)?.click();
    },
    native:id=>nativeWindow.FM1Android?.workbenchNativeAction?.(id),
    display:adaptive=>setDisplayMode(true,adaptive),
    exit:()=>void returnToWorkbenchMenu(),
  });
  document.getElementById("workbench-loading")?.setAttribute("hidden","");
  layoutWorkbench();
  workbenchUI.render(true);
  reportLauncherPhase("menu");
}
nativeWindow.FM1Android?.ready?.();
