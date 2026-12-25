// The FM-1 page's catalog (web/firmwares.json) from the FM-1 Firmware Hub's (thefirmwarehub.com,
// zvenson's): every firmware it lists (emulator compatibility not guaranteed), its package fetched from the Hub (whose
// packages never change under their name, sent with Access-Control-Allow-Origin: *; an old one is
// removed when a new version comes, and web/fwsc.js then asks the Hub's catalog), then our
// own list, web/firmwares-own.json (hand-edited: FM-1 SID, M-VAVE's own, ... the firmwares the Hub
// does not list). For a firmware the Hub lists, what is ours is kept (the page's description, the
// licence, the installer link; from our own list, else from the last web/firmwares.json) and the
// rest comes from the Hub. The Hub's catalog changes every few hours: run this when it has.
//   node tools/hub_catalog.mjs [--check] [--catalog=hub.json]
// (--check: only say whether the file is current; --catalog: the Hub's catalog from a file)
import { readFileSync, writeFileSync } from "node:fs";

const HUB = "https://thefirmwarehub.com/";
const OUT = new URL("../web/firmwares.json", import.meta.url);
const OWN = new URL("../web/firmwares-own.json", import.meta.url);
const REPORT = new URL("../docs/firmware-compatibility.json", import.meta.url);
let report = {entries: []};
try { report = JSON.parse(readFileSync(REPORT)); } catch (e) { if (e.code !== "ENOENT") throw e; }
const probes = new Map(report.entries.map(e => [e.id, e]));
// Only use a verified author-hosted replacement for the exact mirror build.
const FALLBACKS = { frost1: { version: "0.6-beta", sha256: "d4efc1ad024d1f82dcf27615b532fc952bb563652410515a415d3410473df2a0",
  package: "https://github.com/DoctorHobel/frost-1/releases/download/v0.6-beta/FROST-1-0.6-beta.fwsc" } };
function packageFor(h) {
  const fallback = FALLBACKS[h.id];
  return fallback && fallback.version === String(h.version) && fallback.sha256 === h.sha256 ?
    fallback.package : new URL(h.pkg, HUB).href;
}
function compatibility(f, hubSha) {
  const e = probes.get(f.id);
  if (!e || e.version !== f.version) return {};
  if (hubSha && e.sha256 !== hubSha) return {};
  if (!hubSha && e.packageUrl !== (f.package || f.installer || null)) return {};
  const c = {version: e.version, status: e.status};
  if (e.sha256) c.sha256 = e.sha256;
  if (e.clockMHz) c.clockMHz = e.clockMHz;
  return {compatibility: c};
}
// our ids where the Hub's differ (the page takes either in ?fw=; see ourId for the rest)
const OURS = { salt: "felucca-salt", floyd: "sloop-floyd", sloopbanks: "sloop-banks" };
// Retain every listed Hub firmware. A no-package entry is link-only, not hidden.
const SKIP = {};
// first in the list (the page's default first), then by id
const FIRST = ["mvave", "felucca", "felucca-salt"];

const arg = process.argv.find((a) => a.startsWith("--catalog="));
const hub = arg ? JSON.parse(readFileSync(arg.slice(10))) : await (await fetch(HUB + "catalog.json")).json();
if (!Array.isArray(hub.firmwares) || !hub.firmwares.length) throw Error("Missing or empty FM-1 Hub catalog");
const cur = JSON.parse(readFileSync(OUT));
const ownFile = JSON.parse(readFileSync(OWN));
const own = ownFile.firmwares;
const old = new Map([...cur.firmwares, ...own].map((f) => [f.id, f]));

// Our id for a Hub firmware: OURS, else the id of the entry the Hub's id was recorded on ("hub"),
// else one of our own list's by the same id or the same name (letters and digits only, so the Hub's
// "fm1-sid" or "FM1 SID" is our "FM-1 SID"); else the Hub's. One in our own list with the same
// repository but neither is reported, to be told apart by hand ("hub" on the entry).
const norm = (s) => String(s || "").toLowerCase().replace(/[^a-z0-9]/g, "");
const ghRepo = (u) => String(u || "").replace(/^https:\/\/github\.com\//, "").split("/").slice(0, 2).join("/").toLowerCase();
function ourId(h) {
  if (OURS[h.id]) return OURS[h.id];
  const rec = [...old.values()].find((f) => f.hub === h.id);
  if (rec) return rec.id;
  const m = own.find((f) => f.id === h.id) || own.find((f) => norm(f.name) === norm(h.name));
  if (m) {
    if (m.id !== h.id) console.log(`  (the Hub's ${h.id} is our ${m.id}: the same name)`);
    return m.id;
  }
  for (const f of own) {
    if (h.repo && ghRepo(f.repo) === h.repo.toLowerCase())
      console.log(`  CHECK: the Hub's ${h.id} ("${h.name}") has the repository of our ${f.id} ("${f.name}"); ` +
        `if it is the same firmware, add "hub": "${h.id}" to it in web/firmwares-own.json`);
  }
  return h.id;
}

// The live Hub now publishes the repository licence directly as `lic`.
// Do not treat unknown or absent licences as permission to redistribute.
const knownLicence = (h, o) => {
  const value = typeof h.lic === "string" && h.lic.trim() ? h.lic.trim() :
    typeof h.license === "string" && h.license.trim() ? h.license.trim() : "";
  return value || o.license || "see the repository";
};

const firmwares = [];
const listed = new Set();
for (const h of hub.firmwares) {
  if (!/^[a-zA-Z0-9_-]{1,90}$/.test(h.id || "") || !h.name) continue;
  const id = ourId(h);
  listed.add(id);
  const o = old.get(id) || {};
  const packaged = typeof h.pkg === "string" && h.pkg.trim().length > 0 &&
    new URL(h.pkg, HUB).protocol === "https:";
  /* Some Hub records are link-only, or their author's package is not
   * mirrored. Show them without implying that our emulator can run them. */
  const entry = {
    id,
    name: h.name,
    version: String(h.version ?? ""),
    author: o.author || h.author || "community",
    license: knownLicence(h, o),
    about: o.about || h.what || "See the firmware's Hub listing for details.",
    repo: o.repo || (h.repo ? `https://github.com/${h.repo}` : h.site || HUB),
    ...(packaged ? { package: packageFor(h) } :
      { byo: true, unavailable: "Link-only on Firmware Hub; no .fwsc available to emulate" }),
    ...(o.installer ? { installer: o.installer } : {}),
    hub: h.id,
  };
  firmwares.push({...entry, ...compatibility(entry, h.sha256)});
}
// our own list, after the Hub's (an id the Hub lists too: the Hub's entry above, our texts)
// (a "hub" on one: the Hub's id it was listed under, gone from the Hub now: no card to link)
for (const f of own) {
  if (!listed.has(f.id)) {
    const { hub: _, ...rest } = f;
    firmwares.push({...rest, ...compatibility(rest)});
  }
}
const rank = (f) => (FIRST.includes(f.id) ? FIRST.indexOf(f.id) : FIRST.length);
firmwares.sort((a, b) => rank(a) - rank(b) || a.id.localeCompare(b.id));
// the page picks a firmware by its id: two of one (two Hub firmwares matched to one of ours, a
// Hub id that is one of our own list's for another firmware) would hide one of them
const dup = firmwares.map((f) => f.id).filter((id, i, a) => a.indexOf(id) !== i);
if (dup.length) {
  console.error(`two firmwares with the id ${[...new Set(dup)].join(", ")}: tell them apart in OURS or with "hub" in web/firmwares-own.json`);
  process.exit(2);
}

// The file's layout, as it was written by hand: an entry a few lines, `{ "id": ...` opening each
// (fm1-live's small reader scans for that, and `"key": "value"`), the description and the source
// on lines of their own.
const fields = (f, keys) => keys.filter((k) => k in f).map((k) => `"${k}": ${JSON.stringify(f[k])}`).join(", ");
const entry = (f) => {
  const head = ["id", "name", "version", "author", "license"], own = ["about", "repo"];
  const rest = Object.keys(f).filter((k) => !head.includes(k) && !own.includes(k));
  return [`    { ${fields(f, head)},`, ...own.filter((k) => k in f).map((k) => `      ${fields(f, [k])},`), `      ${fields(f, rest)} }`]
    .join("\n").replace(/,\n      \s*}$/, " }");
};
const note = "Community firmwares for the M-VAVE FM-1: the FM-1 Firmware Hub's list (thefirmwarehub.com, " +
  "tools/hub_catalog.mjs; its packages fetched from the Hub), then our own list (web/firmwares-own.json: " +
  "this repository's FM-1 SID, M-VAVE's own, releases from fm1-editor.com/firmware). Generated: edit " +
  "web/firmwares-own.json (the default too), not this file. The web page fetches each package when started and " +
  "unpacks it with web/fwsc.js; tools/fetch_firmwares.mjs does the same into reference/firmwares for " +
  "fm1-live. \"hub\": the firmware's id on the Hub (its card: thefirmwarehub.com/#fw-<hub>).";
const json = `{\n  "note": ${JSON.stringify(note)},\n  "default": ${JSON.stringify(ownFile.default ?? cur.default)},\n  "firmwares": [\n` +
  firmwares.map(entry).join(",\n") + "\n  ]\n}\n";
JSON.parse(json); // (still JSON)

// What vanished from both sources. No-package Hub listings remain present
// as link-only cards instead of silently disappearing.
const ids = new Set(firmwares.map((f) => f.id));
for (const f of cur.firmwares) {
  if (!ids.has(f.id)) console.log(`  dropped: ${f.id} (not in Hub/own lists)`);
}

if (process.argv.includes("--check")) {
  let now = "";
  try { now = readFileSync(OUT, "utf8"); } catch {}
  console.log(now === json ? "web/firmwares.json: current with the Hub" : "web/firmwares.json: the Hub has changed (node tools/hub_catalog.mjs)");
  process.exit(now === json ? 0 : 1);
}
writeFileSync(OUT, json);
console.log(`web/firmwares.json: ${firmwares.length} firmwares (Hub catalog of ${hub.updated})`);
for (const f of firmwares) {
  const o = old.get(f.id);
  const what = !o ? "new" : o.version !== f.version ? `${o.version} -> ${f.version}` : "";
  console.log(`  ${f.id.padEnd(14)} ${f.version.padEnd(20)} ${f.hub ? "hub" : "   "} ${what}`);
}
for (const [id, why] of Object.entries(SKIP)) console.log(`  (not listed: ${id}: ${why})`);
