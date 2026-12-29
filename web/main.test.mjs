// Page lifecycle regression tests with deterministic DOM, storage and audio boundaries.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import * as persistence from './persistence.js';
import * as screenAdapter from './screen-adapter.js';
import { computeLCDSize, computeLCDRaster } from './lcd-fit.js';
import * as workbenchPanel from "./workbench-panel.js";
const settle = () => new Promise(resolve => setImmediate(resolve));
class Element {
  constructor(text = '', value = '') {
    this.text = this.textContent = text; this.value = String(value); this.options = []; this.listeners = {};
    this.dataset = {}; this.style = { setProperty() {}, removeProperty() {} }; this.classList = { add() {}, remove() {}, toggle() {} };
    this.parentElement = this;
  }
  add(e, at = this.options.length) { this.options.splice(at, 0, e); }
  addEventListener(type, fn) { this.listeners[type] = fn; }
  append() {} replaceChildren() {} blur() {} click() {}
  setAttribute(name, value) { (this.attributes ??= new Map()).set(name, String(value)); }
  removeAttribute(name) { this.attributes?.delete(name); }
  hasAttribute(name) { return this.attributes?.has(name) || false; }
  querySelector() { return new Element(); }
  getBoundingClientRect() { return { top: 0 }; }
  getContext() { return {}; }
}
function storage() {
  return { records: new Map(), entries: new Map(), writes: [], fail: false,
    async entry(key) { return this.load(this.entries.get(key)); },
    async load(hash) { return structuredClone(this.records.get(hash) || null); },
    async get() { return null; },
    async remember(hash, entry) { this.entries.set(entry, hash); },
    async list() { return structuredClone([...this.records.values()]); },
    async save(record, entry) {
      if (this.fail) throw new Error('quota exceeded');
      assert.equal(record.revision, this.records.get(record.hash)?.revision || 0, 'stale write');
      const revision = record.revision + 1;
      this.records.set(record.hash, structuredClone({ ...record, revision }));
      this.entries.set(entry, record.hash); this.writes.push({ entry, record: structuredClone(record) });
      return revision;
    } };
}
async function page(disk = storage(), initialSearch = '', selected = '', manualBootTimeout = false, nativeAndroid = false, workbench = false, nativeEngine = false) {
  let bootTimer;
  const elements = new Map();
  const document = { documentElement: new Element(),
    getElementById(id) { if (!elements.has(id)) elements.set(id, new Element()); return elements.get(id); },
    createElement() { return new Element(); }, querySelector(selector) { return this.getElementById(selector); }, addEventListener() {} };
  if (workbench) document.documentElement.setAttribute("data-workbench","");
  const cat = { default: 'a', firmwares: ['a', 'b'].map(id => ({ id, name: id, version: '1',
    package: `https://example.test/${id}.fwsc`, author: 'test', license: 'MIT', about: '' })) };
  let audio, audioContext;
  class AudioContext {
    constructor(options = {}) { audioContext = this; this.latencyHint = options.latencyHint; this.sampleRate = options.sampleRate || 48000; this.state = 'running'; this.audioWorklet = { addModule: async () => {} }; }
    async resume() { this.state = 'running'; } async close() { this.state = 'closed'; }
  }
  class AudioWorkletNode {
    constructor() {
      audio = this; this.messages = [];
      this.port = { postMessage: message => {
        this.messages.push(message);
        queueMicrotask(() => {
          if (message.type === 'boot') {
            if (this.hangBoot) return;
            this.seq = message.seq;
            this.base = new Uint8Array(persistence.FLASH_SIZE).fill(170);
            this.flash = this.base.slice();
            const packed = new Uint8Array(message.sectors), view = new DataView(packed.buffer);
            for (let o = 0; o < packed.length; o += 4100) this.flash.set(packed.subarray(o + 4, o + 4100), view.getUint32(o, true));
            if (message.syx) this.flash.set(new Uint8Array(message.syx), 0x90000);
            this.port.onmessage({ data: { type: 'booted', seq: this.seq, base: this.base, flash: this.flash.slice(), board: 0 } });
          } else if (message.type === 'snapshot') {
            this.port.onmessage({ data: { type: 'snapshot', seq: this.seq, request: message.request, flash: this.flash.slice() } });
          }
        });
      } };
    }
    connect() {} disconnect() {}
  }
  const local = new Map(selected ? [['fm1.fw', selected]] : []);
  const location = { search: initialSearch, origin: 'http://localhost', pathname: '/' };
  const firmwareUpdateCalls = [], nativeBoots = [], nativeStops = [];
  const displayModes = [], viewportListeners = {}, lcdControlToggles = [], panelThemes = [];
  const environment = {
    setTimeout(fn, ms) { if (manualBootTimeout && ms === 30000) { bootTimer = fn; return 'boot-timer'; } return setTimeout(fn, ms); },
    clearTimeout(id) { if (id !== 'boot-timer') clearTimeout(id); },
    document, location, window: nativeAndroid ? { FM1Android: {
      ready() {}, nativeAvailable:()=>nativeEngine,
      bootNative(bytes,clock,hash) { nativeBoots.push({bytes,clock,hash}); return "OK:48000"; },
      stopNative() { nativeStops.push(true); }, nativeLcd() {return "";}, nativeControl() {},
      installedFirmwareUpdates() { return "{}"; },
      setLcdMode(lcd, adaptive) { displayModes.push({ lcd, adaptive }); },
      toggleLcdControls() { lcdControlToggles.push(true); },
      updateFirmwares(device, selected) { firmwareUpdateCalls.push({ device, selected }); return true; },
    }, innerWidth: 1000, innerHeight: 520, addEventListener(type, cb) { viewportListeners[type] = cb; } } : undefined,
    history: { replaceState(_a, _b, url) { location.search = url; } },
    localStorage: { getItem: key => local.get(key), setItem: (key, value) => local.set(key, value) },
    ResizeObserver: class { observe() {} }, scrollY: 0, Option: Element, navigator: {},
    fetch: async url => ({ json: async () => url === 'smk37/firmwares.json' ? { firmwares: [] } : cat,
      arrayBuffer: async () => new ArrayBuffer(0) }),
    WebAssembly: { instantiate: async () => ({ instance: { exports: { panel_board() {}, panel_theme(theme) { panelThemes.push(theme); }, panel_width: () => 100, panel_height: () => 100, panel_enc_id: i => [0,6,1,2,3,4,5][i] } } }) },
    requestAnimationFrame() {}, addEventListener() {}, AudioContext, AudioWorkletNode,
    matchMedia: () => ({ matches: false }), confirm: () => true,
    fetchPackage: async f => ({ bytes: new Uint8Array(960).fill(f.id === 'a' ? 1 : 2), url: f.package }),
    ...screenAdapter, computeLCDSize, computeLCDRaster, ...workbenchPanel, ...persistence, SaveStore: class { constructor() { return disk; } } };
  const source = readFileSync(new URL('./main.js', import.meta.url), 'utf8').replace(/^import .*;$/gm, '');
  const run = new Function(...Object.keys(environment), `return (async () => { ${source}\nreturn {
    startAudio, boot, flushRunning, setLatency, get running() { return running; },
    setFirmware(id) { fw = byId.get(id); fwSel.value = id; }, setBank(bytes) { bank = bytes; },
    get fw() { return fw; }, get mhz() {return mhz;}, get launchPhase(){return launchPhase;},
    get menu(){return workbenchUI;}, startSelectedFirmware, returnToWorkbenchMenu, perf, setMhz(c) { mhz = c; }, get bootSeq() { return bootSeq; }
  }; })()`);
  const api = await run(...Object.values(environment));
  return { api, disk, elements, location, nativeBoots, nativeStops, native: environment.window, firmwareUpdateCalls, displayModes, viewportListeners, lcdControlToggles, panelThemes, expireBoot: () => bootTimer(), get audio() { return audio; }, get context() { return audioContext; } };
}
test('firmware switch, clock reboot and audio-context replacement retain the latest flash', async () => {
  const p = await page(); await p.api.startAudio(); await p.api.boot(); await settle();
  p.audio.flash[0x74000] = 19;
  p.api.setFirmware('b'); await p.api.boot();
  assert.equal(p.disk.writes.find(w => w.entry === 'fm1.a' && w.record.sectors.length).record.sectors[0].data[0], 19);
  p.api.setFirmware('a'); await p.api.boot();
  assert.equal(p.audio.flash[0x74000], 19);
  p.audio.flash[0x74001] = 20;
  await p.api.boot(); assert.equal(p.audio.flash[0x74001], 20);
  await p.api.setLatency('playback'); assert.equal(p.audio.flash[0x74001], 20);
});
test('DX7 seed is consumed once; later edits to imported voices survive a reboot', async () => {
  const p = await page(); await p.api.startAudio();
  p.api.setBank(new Uint8Array([13, 14])); await p.api.boot();
  assert.equal(p.audio.flash[0x90000], 13);
  p.audio.flash[0x90000] = 27;
  await p.api.boot();
  assert.equal(p.audio.messages.at(-1).syx, null);
  assert.equal(p.audio.flash[0x90000], 27);
});
test('backup import replaces the same running hash without a stale revision and restores local selection', async () => {
  const p = await page(); await p.api.startAudio(); await p.api.boot(); await settle();
  const record = { ...p.api.running.record, sectors: [{ at: 0x74000, data: new Uint8Array(4096).fill(53) }] };
  const input = p.elements.get('import-save');
  input.files = [{ size: 1000, text: async () => persistence.exportSave(record) }];
  await input.listeners.change(); await settle();
  assert.equal(p.audio.flash[0x74000], 53);
  assert.equal(p.elements.get('save-status').textContent, 'Saved in this browser');
  const reloaded = await page(p.disk, '?fw=local', 'local');
  assert.equal(reloaded.api.fw.id, 'local');
  await reloaded.api.startAudio(); await reloaded.api.boot();
  assert.equal(reloaded.audio.flash[0x74000], 53);
});
test('failed storage retains changes in memory across a reboot and exposes an error', async () => {
  const p = await page(); await p.api.startAudio(); await p.api.boot(); await settle();
  p.disk.fail = true; p.audio.flash[0x74000] = 83;
  await p.api.boot(); await settle();
  assert.equal(p.audio.flash[0x74000], 83);
  assert.match(p.elements.get('save-status').textContent, /quota exceeded/);
});

test('reset removes only the selected firmware differences', async () => {
  const p = await page(); await p.api.startAudio(); await p.api.boot();
  p.audio.flash[0x74000] = 10;
  p.api.setFirmware('b'); await p.api.boot();
  p.audio.flash[0x74000] = 11;
  p.api.setFirmware('a'); await p.api.boot();
  await p.api.boot({ reset: true });
  assert.equal(p.audio.flash[0x74000], 170);
  p.api.setFirmware('b'); await p.api.boot();
  assert.equal(p.audio.flash[0x74000], 11);
});

test('opening an unchanged second tab does not invalidate the first tab revision', async () => {
  const disk = storage();
  const first = await page(disk); await first.api.startAudio(); await first.api.boot(); await settle();
  const count = disk.writes.length;
  const second = await page(disk); await second.api.startAudio(); await second.api.boot(); await settle();
  assert.equal(disk.writes.length, count);
  first.audio.flash[0x74000] = 91;
  await first.api.flushRunning();
  assert.equal(disk.writes.at(-1).record.sectors[0].data[0], 91);
});
test('a render failure clears the running session and another firmware boots immediately', async () => {
  const p = await page(); await p.api.startAudio(); await p.api.boot(); await settle();
  p.audio.port.onmessage({ data: { type: 'error', seq: p.audio.seq, fatal: true, message: 'render: trap' } });
  assert.equal(p.api.running, null);
  p.api.setFirmware('b'); assert.equal(await p.api.boot(), true);
  assert.equal(p.audio.messages.filter(m => m.type === 'snapshot').length, 0);
  assert.equal(p.api.running.record.name, 'b');
});

test('saved firmware library recovers earlier local files after importing another backup', async () => {
  const p = await page(); await p.api.startAudio(); await p.api.boot();
  p.audio.flash[0x74000] = 29; await p.api.flushRunning();
  const firstHash = p.api.running.record.hash;
  p.api.setFirmware('b'); await p.api.boot();
  await p.elements.get('browse-saves').listeners.click();
  const select = p.elements.get('saved-versions');
  assert.equal(select.options.length, 2);
  select.value = firstHash;
  await p.elements.get('open-saved-version').listeners.click();
  assert.equal(p.api.running.record.hash, firstHash);
  assert.equal(p.audio.flash[0x74000], 29);
  await settle();
  const reloaded = await page(p.disk, '?fw=local', 'local');
  await reloaded.api.startAudio(); await reloaded.api.boot();
  assert.equal(reloaded.audio.flash[0x74000], 29);
});

test('a boot timeout cancels the machine and the next firmware selection recovers', async () => {
  const p = await page(storage(), '', '', true);
  await p.api.startAudio(); await p.api.boot(); await settle();
  p.audio.hangBoot = true;
  const sent = p.audio.messages.length;
  const booting = p.api.boot();
  // the hung boot's timer is set as it posts its boot message: until then, the timer is the last boot's
  while (!p.audio.messages.slice(sent).some(m => m.type === 'boot')) await settle();
  p.expireBoot();
  assert.equal(await booting, false);
  assert.equal(p.api.running, null);
  assert.ok(p.audio.messages.some(m => m.type === 'cancel-boot'));
  p.audio.hangBoot = false; p.api.setFirmware('b');
  assert.equal(await p.api.boot(), true);
});

test('the status line and the report give the emulation speed and the JIT; idle firmwares get no lower clock', async () => {
  const p = await page(); await p.api.startAudio(); await p.api.boot(); await settle();
  const jit = { regions: 812, failed: 1, error: 'CompileError: x', compileMs: 40, compileMaxMs: 1.5 };
  // a second's worth of quanta: 345 of them, 2.9 ms of audio each; 400 ms busy for 1000 ms emulated
  p.audio.port.onmessage({ data: { type: 'frame', seq: p.api.bootSeq, lcd: null, leds: new Float32Array(41), ms: 5000,
    short: 3, halted: false, jit, playing: true, busy: 400, worst: 2.5, emulated: 1000, idle: 830, quanta: 345, frames: 128 } });
  const status = p.elements.get('status').textContent;
  assert.match(status, /2\.5x real time · load 40%/);
  assert.doesNotMatch(status, /instructions/);
  const report = p.api.perf.report();
  assert.match(report, /^speed \(emulated time per time spent emulating, last 1 s\): 2\.50x real time$/m);
  assert.match(report, /^jit: 812 regions compiled, 1 failed \(CompileError: x\) · compiling took 40 ms, the longest 1\.5 ms$/m);
  assert.match(report, /idle skipped: 83% of the time/);
  assert.match(report, /worst quantum since the audio started 2\.5 ms/);
  assert.doesNotMatch(report, /instructions/);
  // M-VAVE's firmware (83% idle at 240 MHz): its work is the same at 60 MHz, so no lower clock
  p.api.setMhz(240);
  assert.equal(p.api.perf.lowerClock(1.3), null);
  // a community firmware (10% idle): a lower clock helps, the highest that brings the load to ~80%
  p.api.perf.idleShare = 0.1;
  assert.equal(p.api.perf.lowerClock(1.2), 120);
  assert.equal(p.api.perf.lowerClock(0.9), 160);
  // too slow even at 60 MHz: still the lowest, it needs much less there
  assert.equal(p.api.perf.lowerClock(3), 60);
  p.api.setMhz(80);
  assert.equal(p.api.perf.lowerClock(1.2), null);    // (60 MHz would save only ~13%)
});

test('LCD-only switch is immediate, preserves audio, and never displays the full panel', async () => {
  const p = await page(storage(), '?screen=0&fit=1');
  const canvas = p.elements.get('panel');
  const view = p.elements.get('view-toggle');
  const fit = p.elements.get('fit-toggle');
  assert.equal(view.textContent, 'Solo LCD');
  assert.equal(canvas.width, 100);
  assert.equal(canvas.height, 100);
  await p.api.startAudio(); await p.api.boot();
  const worklet = p.audio;
  await view.listeners.click();
  assert.equal(p.audio, worklet, 'no audio worklet reboot');
  assert.equal(view.textContent, 'Mostrar panel');
  assert.equal(view.attributes.get('aria-pressed'), 'true');
  assert.equal(canvas.width, 960);
  assert.equal(canvas.height, 540);
  assert.match(p.location.search, /screen=1/);
  await fit.listeners.click();
  assert.equal(fit.textContent, 'Horizontal');
  assert.match(p.location.search, /fit=0/);
  assert.equal(canvas.width, 240, 'original display keeps square framebuffer');
  assert.equal(canvas.height, 240, 'original display is never stretched to 16:9');
  assert.equal(fit.textContent, 'Horizontal');
  await view.listeners.click();
  assert.equal(view.textContent, 'Solo LCD');
  assert.equal(canvas.width, 100);
  assert.equal(canvas.height, 100);
  assert.match(p.location.search, /screen=0/);
  assert.equal(p.audio, worklet, 'switching back also keeps emulation running');
});

test('page starts directly in LCD-only mode by default', async () => {
  const p = await page();
  assert.equal(p.elements.get('view-toggle').textContent, 'Mostrar panel');
  assert.equal(p.elements.get('view-toggle').attributes.get('aria-pressed'), 'true');
  assert.equal(p.elements.get('panel').width, 960);
  assert.equal(p.elements.get('panel').height, 540);
});

test('Android receives native audio tuning, while browser defaults stay low latency', async () => {
  const p = await page(storage(), '', '', false, true);
  await p.api.startAudio(); await p.api.boot();
  assert.equal(p.context.latencyHint, 'interactive', 'Android must favor real-time musical response, not buffering');
  assert.equal(p.audio.messages.find(m => m.type === 'boot').androidOptimized, true);
  assert.equal(p.context.sampleRate, 48000, 'native Android rate is not forced to 44.1k');
  const browser = await page(); await browser.api.startAudio(); await browser.api.boot();
  assert.equal(browser.context.latencyHint, 'interactive');
  assert.equal(browser.context.sampleRate, 44100, 'browser keeps previous fixed-rate behavior');
  assert.equal(browser.audio.messages.find(m => m.type === 'boot').androidOptimized, false);
});

test('old performance warning disappears after sustained recovery without forcing an audio restart', async () => {
  const p = await page(); await p.api.startAudio(); await p.api.boot();
  const perf = p.api.perf, warn = p.elements.get('perfwarn');
  const emitSecond = (busy, short = 0) => {
    perf.busy = busy;
    perf.span = 1000;
    perf.emulated = 1000;
    perf.second({ short, halted: false });
  };
  for (let i = 0; i < 7; i++) emitSecond(1150);
  assert.equal(warn.hidden, false, 'sustained overload must warn');
  const originalAudio = p.audio;
  for (let i = 0; i < 6; i++) emitSecond(450);
  assert.equal(warn.hidden, true, 'warnings from the boot JIT should clear after recovery');
  assert.equal(p.audio, originalAudio, 'a recovered load never reboots the audio engine');
  assert.equal(perf.good, 6);
});

test('performance report separates initial firmware silence from short audio after playback', async () => {
  const p = await page(); await p.api.startAudio(); await p.api.boot();
  p.audio.port.onmessage({ data: {
    type: 'frame', seq: p.api.bootSeq, lcd: null, leds: new Float32Array(41), ms: 14000,
    short: 2, shortStartup: 51, halted: false, playing: true,
    jit: { regions: 1400, failed: 0, compileMs: 430, compileMaxMs: 5 },
    busy: 510, worst: 5, emulated: 1000, idle: 3, quanta: 345, frames: 128,
  } });
  assert.match(p.api.perf.report(), /short audio quanta after playback began: 2/);
  assert.match(p.api.perf.report(), /silent startup quanta: 51/);
});

test('Android native Audio menu can select an optional larger buffer before starting the synthesizer', async () => {
  const p = await page(storage(), '', '', false, true);
  assert.equal(p.native.fm1SetAudioProfile('invalid'), false);
  assert.equal(p.native.fm1SetAudioProfile('balanced'), true);
  await p.api.startAudio();
  assert.equal(p.context.latencyHint, 'balanced');
  assert.equal(p.context.sampleRate, 48000);
});

test('Firmware tab buttons invoke only selected or all native firmware updates', async () => {
  const p = await page(storage(), '?screen=0&fit=1', '', false, true);
  const selected = p.elements.get('update-selected-firmware');
  const all = p.elements.get('update-all-firmwares');
  assert.equal(selected.disabled, false);
  await selected.listeners.click();
  assert.deepEqual(p.firmwareUpdateCalls, [{ device: 'fm1', selected: 'a' }]);
  assert.equal(all.disabled, true, 'prevent simultaneous downloads');
  await p.native.fm1FirmwareUpdateProgress({ kind: 'finished' });
  assert.equal(all.disabled, false);
  await all.listeners.click();
  assert.deepEqual(p.firmwareUpdateCalls, [
    { device: 'fm1', selected: 'a' }, { device: 'fm1', selected: '' }
  ]);
  await p.native.fm1FirmwareUpdateProgress({ kind: 'finished' });
});

test("Android LCD follows ultrawide viewport and rotation, retains Original and audio", async () => {
  const p = await page(storage(), "?screen=0&fit=1", "", false, true);
  await p.api.startAudio(); await p.api.boot();
  const worklet = p.audio, canvas = p.elements.get("panel");
  p.native.fm1SetDisplayMode(true);
  assert.deepEqual([canvas.width, canvas.height], [1000, 520]);
  assert.deepEqual(p.displayModes.at(-1), { lcd: true, adaptive: true });
  p.native.innerWidth = 928; p.native.innerHeight = 420;
  p.viewportListeners.resize();
  assert.deepEqual([canvas.width, canvas.height], [928, 420]);
  p.native.innerHeight = 322;
  p.viewportListeners.resize();
  assert.deepEqual([canvas.width, canvas.height], [928, 322]);
  p.native.fm1ToggleLcdFit();
  assert.deepEqual([canvas.width, canvas.height], [240, 240]);
  assert.deepEqual(p.displayModes.at(-1), { lcd: true, adaptive: false });
  p.native.fm1SetDisplayMode(false);
  assert.deepEqual([canvas.width, canvas.height], [100, 100]);
  assert.deepEqual(p.displayModes.at(-1), { lcd: false, adaptive: false });
  assert.equal(p.audio, worklet);
});

test("tap on a playing Android LCD hides/restores floating shortcuts, not start or panel", async () => {
  const p = await page(storage(), "?screen=0&fit=1", "", false, true);
  const stage = p.elements.get(".stage"), start = p.elements.get("start");
  await p.api.startAudio(); await p.api.boot();
  start.hidden = true;
  stage.listeners.click({ target: stage });
  assert.equal(p.lcdControlToggles.length, 0);
  p.native.fm1SetDisplayMode(true);
  stage.listeners.click({ target: start });
  stage.listeners.click({ target: { className: "wb-key" } });
  assert.equal(p.lcdControlToggles.length, 0, "Entering LCD via a panel button must not hide shortcuts");
  stage.listeners.click({ target: stage });
  stage.listeners.click({ target: stage });
  assert.equal(p.lcdControlToggles.length, 2);
});

test("only Android Workbench selects the orange FM-1 panel theme", async () => {
  const android = await page(undefined, "", "", false, true);
  const browser = await page();
  assert.deepEqual(android.panelThemes, [1]);
  assert.deepEqual(browser.panelThemes, [0]);
  android.native.fm1SetDisplayMode(true);
  android.native.fm1SetDisplayMode(false);
  assert.deepEqual(android.panelThemes, [1], "LCD changes do not replace the panel theme");
});

test("Workbench launcher routes SELECT, KNOB 1 and SEL before audio, PLAY boots selected firmware", async () => {
  const p = await page(undefined,"?screen=0&fit=1","",false,true,true);
  assert.equal(p.api.launchPhase,"menu");
  assert.equal(p.native.fm1NativeStatus().mode,"menu");
  p.native.fm1AutoMirrorStart();
  assert.equal(p.audio,undefined,"USB reconnect does not auto-start from menu");
  p.native.fm1PhysicalControl(1,2,1); // hardware KNOB 1
  assert.equal(p.api.fw.id,"b");
  assert.equal(p.api.menu.nav.dropdown,"fw");
  p.native.fm1PhysicalControl(0,3,1); // SEL/SCL closes dropdown
  p.native.fm1PhysicalControl(0,3,0);
  assert.equal(p.api.menu.nav.dropdown,null);
  p.native.fm1PhysicalControl(1,0,3); // SELECT -> Clock
  p.native.fm1PhysicalControl(1,2,-1);
  assert.equal(p.api.mhz,120);
  p.native.fm1SetDisplayMode(true);
  assert.equal(p.native.fm1NativeStatus().mode,"menu","no empty LCD before firmware");
  p.native.fm1PhysicalControl(0,12,1); // PLAY starts instead of sending transport
  // Firmware hashing uses Web Crypto in a worker; wait for its actual
  // asynchronous completion instead of assuming five event-loop turns.
  const deadline = Date.now() + 5000;
  while (p.api.launchPhase === "starting" && Date.now() < deadline)
    await new Promise(resolve => setTimeout(resolve, 10));
  assert.equal(p.api.launchPhase,"running");
  const old = p.audio;
  assert.equal(old.messages.find(x=>x.type==="boot").mhz,120);
  assert.equal(p.api.running.entry,"fm1.b");
  p.native.fm1PhysicalControl(0,12,0);
  p.native.fm1PhysicalControl(0,12,1);
  assert.equal(old.messages.at(-1).type,"key","PLAY remains normal firmware transport");
  p.native.fm1SetDisplayMode(true);
  assert.equal(p.native.fm1NativeStatus().mode,"lcd");
  p.native.fm1ToggleLcdFit();
  assert.equal(p.displayModes.at(-1).adaptive,false);
  old.flash[0x74000]=65;
  assert.equal(await p.native.fm1ReturnToMenu(),true);
  assert.equal(p.api.launchPhase,"menu");
  assert.equal(p.api.running,null);
  assert.equal(p.context.state,"closed");
  assert.equal(await p.api.startSelectedFirmware(),true);
  assert.equal(p.audio.flash[0x74000],65,"saved flash restored after leaving menu");
  await p.api.returnToWorkbenchMenu();
});

test("Native Workbench launcher boots and stops AAudio once, without restarting on selection", async () => {
  const p=await page(undefined,"?screen=0","",false,true,true,true);
  p.native.fm1PhysicalControl(1,2,1);
  assert.equal(p.nativeBoots.length,0);
  assert.equal(await p.api.startSelectedFirmware(),true);
  assert.equal(p.nativeBoots.length,1);
  assert.equal(p.nativeBoots[0].clock,160);
  assert.equal(p.api.launchPhase,"running");
  assert.equal(await p.native.fm1ReturnToMenu(),true);
  assert.equal(p.nativeStops.length,1);
  assert.equal(p.api.launchPhase,"menu");
  assert.equal(p.api.fw.id,"b");
});
