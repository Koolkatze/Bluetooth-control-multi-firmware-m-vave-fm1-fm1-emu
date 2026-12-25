import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { test } from 'node:test';
const read = f => JSON.parse(readFileSync(new URL(f, import.meta.url), 'utf8'));
const catalog = read('./firmwares.json');
const own = read('./firmwares-own.json');
const ids = new Map(catalog.firmwares.map(f => [f.id, f]));
test('FM-1 catalog keeps unique valid identifiers, all supplemental entries and its default', () => {
  assert.equal(ids.size, catalog.firmwares.length);
  assert.ok(ids.has(catalog.default));
  for (const f of own.firmwares) assert.ok(ids.has(f.id), `Missing local ID ${f.id}`);
  for (const f of catalog.firmwares) {
    assert.match(f.id, /^[a-zA-Z0-9_-]{1,90}$/);
    assert.notEqual(f.id, 'local');
    assert.ok(f.name && f.about && f.repo);
    assert.equal(new URL(f.repo).protocol, 'https:');
    if (f.byo) assert.ok(!f.package, `${f.id} is marked manual but advertises a package`);
    else if (f.package) assert.equal(new URL(f.package).protocol, 'https:');
    else assert.ok(f.embedded && f.installer, `${f.id} has no package or import instructions`);
  }
});
test('a catalog refresh preserves stock/manual handling, custom URBAN-1, and historical aliases', () => {
  assert.equal(ids.get('urban1').package, own.firmwares.find(f => f.id === 'urban1').package);
  assert.ok(ids.get('mvave').byo);
  assert.equal(ids.get('felucca-salt').hub, 'salt');
  assert.equal(ids.get('sloop-floyd').hub, 'floyd');
  assert.equal(ids.get('sloop-banks').hub, 'sloopbanks');
  assert.equal(new Set(catalog.firmwares.filter(f=>f.hub).map(f=>f.hub)).size,
    catalog.firmwares.filter(f=>f.hub).length);
});

test('current compatibility labels describe the exact catalog version; default has proven audio', () => {
  const report = read('../docs/firmware-compatibility.json');
  const byId = new Map(report.entries.map(e => [e.id, e]));
  for (const f of catalog.firmwares) {
    if (!f.compatibility) continue; // a newer, untested package must not inherit a result
    const r = byId.get(f.id);
    assert.ok(r, `No compatibility record for ${f.id}`);
    assert.equal(f.compatibility.version, f.version);
    assert.equal(f.compatibility.version, r.version);
    assert.equal(f.compatibility.status, r.status);
    if (r.sha256) assert.equal(f.compatibility.sha256, r.sha256);
  }
  if (ids.get(catalog.default).compatibility) assert.equal(ids.get(catalog.default).compatibility.status, 'boot-audio');
});
