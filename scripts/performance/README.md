# Isolated Android responsiveness profiling

These helpers are enabled only by `BABYBOOK_PERFORMANCE=1` in Metro. Normal
`index.js` does not import the fixture entry. Never distribute a fixture APK.

`entry.js` replaces fetch with a closed fixture transport, storage with memory,
and notification scheduling with no-ops. Unknown endpoints and record writes
throw. The only accepted POST simulates notification synchronization locally.
Existing installed-app records, tokens and notification preferences are not read
or changed by the fixture entry. Install matching signed APKs with `adb install
-r`; do not uninstall or clear storage. Restore a normal-source APK afterward.

Build both phases in the same release configuration, ABI and instrumentation.
`BABYBOOK_PERFORMANCE_PHASE=baseline|candidate` selects preserved original source
snapshots or current source. `prepare-baseline.cjs` consumes the pre-change
snapshots saved under `.cache/performance`; they are local evidence, not part of
the production app. Keep those snapshots with the trace archive when reproducing
this comparison. The optional `EXPO_PUBLIC_PERF_REACT_PROFILE=1` uses the installed
React Native profiling renderer through Metro resolution, without changing
vendor files. Analyze its React commits separately from ordinary release frames.

`EXPO_PUBLIC_PERF_ROWS` is the record count **per child** (20 or 7500 in this pass).
The two children have deterministic fixtures; dates are anchored to November 8,
2026. `EXPO_PUBLIC_PERF_START_VIEW=allActivity` provides QA access to the existing
Recent Activity route, which currently has no normal navigation link.
`EXPO_PUBLIC_PERF_READ_DELAY_MS=5000` exposes read-induced input blocking; the
ordinary fixture delay is 100 ms. These timings do not measure the hosted API.

`android-benchmark.cjs suite <tag>` verifies the installed APK hash against the
locally built fixture APKs before sending SDK input. It waits for a `<tag>/go`
file so the emulator can be brought to the foreground. It replays cold launch,
five tabs and scrolling, broad Search, unsaved forms/sheets/keyboard, child
switches and foreground refresh. `activity` checks Back during pending ordinary
reads. Every selection comes from native accessibility bounds; Save, Delete,
sharing and notification actions are outside its allowlist. Failures stop the
run. Retain failed attempts separately from accepted repeated samples.

`capture.cjs begin|end <tag>` records Perfetto, Android gfxinfo, PSS and sanitized
`BBPERF` timings under `.cache/performance/native`. Frame histogram percentiles
cover the full capture; raw framestats cover Android's recent-frame window.
`requestAnimationFrame` timing describes JS opportunities, not native presentation.
Navigation markers likewise do not prove that a frame was displayed. Event
processing delay, event duration, React work and native frames are separate
measurements. Root Profiler callbacks are absent in the ordinary production
renderer. Fixture byte counts describe generated ASCII responses, not TLS traffic.

Set `BABYBOOK_PERF_NATIVE_TRACE=0` for the headline frame/input comparisons;
gfxinfo, PSS and JS timing collection remain enabled. Collect separate matched
native attribution runs with tracing enabled so tracing overhead is not mixed
into the headline comparison. Perfetto uses a 64 MB ring buffer, so long or
high-volume captures can retain only a recent window and can lose kernel events.
Inspect that limitation before attributing individual frames. The collector waits
for Perfetto to flush and rejects empty files. It stores gzip traces and removes
only the copied temporary trace file from the emulator; app storage is retained.

Use three equivalent samples per phase and data size, keep the emulator foreground,
and avoid builds or other profiling during capture. Inspect actual native motion
and API 31+ live blur separately. Tests and desktop CPU diagnostics establish
neither native smoothness nor visual parity. See VERIFICATION.md for this pass's
actual results, artifact locations, build hashes and platform limits.

When restoring the normal APK, remove the fixture-only EXPO_NO_DOTENV setting so
the project's existing public Google sign-in configuration is included. Verify
its presence without printing the value, verify the original signing certificate,
and verify the normal manifest/bundle contains no fixture or profiling markers.
The final report is PERFORMANCE_2026-11-09.md; QA artifacts are never shareable APKs.
