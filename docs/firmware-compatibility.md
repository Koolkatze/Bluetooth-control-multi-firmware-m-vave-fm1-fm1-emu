# Workbench FM-1 compatibility sweep — 25 December 2026

All 594 packages available in the 732-entry FM-1 catalog were tested. The native x86-64 JIT used the same FM-1 CPU, SoC, dual-core path and full package boot logic as the Android engine at source commit `0ec49cc962da1bac75a6c63b7b821d567cf2cdb5`. No physical device was connected. The probe runs 3.5 emulated seconds at 160 MHz with scripted panel key, MIDI, PLAY and master controls. Incomplete results were retried at 240 MHz for 4.5 emulated seconds. These are boot and basic output checks, not certification of every mode or performance on an Android phone.

| Result | Packages |
|---|---:|
| Boot and non-silent PCM audio observed | 339 |
| Boot and LCD output observed; audio not confirmed | 243 |
| Boot with silent PCM | 1 |
| Needs manual verification | 7 |
| Emulator decode failure at both clocks | 4 |
| Source/manual import only; no verified package to probe | 138 |
| Total catalog | 732 |

Eight additional packages gave audio at 240 MHz after not producing audible PCM at 160 MHz: Artihive, COMPAS, ElectroSix, MOPE1, Obervave, ShineOn, Tonitor, WT2. This suggests a setting to try; it is not a mobile real-time guarantee.

Confirmed decode failures: **BB1 2.4, LOOM-8 0.43, Son of Perk 1.0, XORBIT 1.0.0**. The catalogs retain these source entries and show their failure state, but their tested binaries are not bundled in the Android APK.

**Felucca 1.8.6 and AMB 1.3.3:** LCD activity, zero PCM frames in the 160 and 240 MHz probes. Felucca 1.8.6 additionally failed the actual WebAssembly audio/MIDI smoke test in GitHub Actions. For new installations the default is now **Felucca Salt 0.9-salt14**, which produced audio at 60/100/160/240 MHz and passed the WASM MIDI/audio and persistence smoke tests. Existing saved firmware choices are preserved. **URBAN-1 0.4.20** passed the 160 MHz audio probe and the actual host-native Android-engine audio producer benchmark, as did Salt (zero missing samples in those local host tests).

FROST-1's Hub mirror returned HTTP 404. The matching official release asset was obtained from its author and matched the Hub SHA-256 exactly; its display boot was confirmed. That exact version has an author-hosted fallback.

The full [machine-readable results](firmware-compatibility.json) identify every firmware by exact tested SHA-256. A changed package or version must be retested. The Workbench firmware cards show the result and clock where applicable. A display-only result is not necessarily a failure (e.g. controllers and editors may intentionally produce no audio), and the probe does not test all UI features, USB/BLE, hardware flashing, or ARM64 real-time throughput.

## Reproduce locally

```sh
cargo build --release --manifest-path tools/firmware-compat/Cargo.toml
node tools/fetch_firmwares.mjs
python tools/firmware-compat/probe_catalog.py tools/firmware-compat/target/release/fm1-firmware-probe reference/firmwares results.jsonl --jobs 8 --mhz 160 --ms 3500
```

Use a separate output file for the retry run and pass both to `tools/firmware-compat/report.py`. The probe does not save PCM or flash any device. The native x86-64 JIT may differ from ARM64 Android; retest on target hardware before claiming device-level compatibility.
