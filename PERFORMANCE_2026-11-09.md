# Android responsiveness verification — 9 November 2026

Measured improvements in JavaScript work and read responsiveness are implemented. **Native graphics remain slow and mixed; this is not a certification of smooth app-wide performance.** This report supersedes the incomplete 8 November follow-up in PERFORMANCE.md and VERIFICATION.md. November 6 cumulative debug measurements are historical and are excluded.

## Build, device and isolation

- BabyBook_Google_API_35, emulator-5556, Android 15 / API 35, x86_64, 1080×2400, density 420, font scale 1.0 for timing comparisons. Host GPU: NVIDIA RTX 3050 Laptop, Android Emulator GLES translator. Hermes, React Native 0.88.1, Expo 58 and New Architecture retained.
- Original installed API 35 package was DEBUGGABLE. Comparisons use two **non-debuggable release/profileable builds**, identical signing certificate, ABI, renderer, fixture and instrumentation. A debug signing key does not establish debuggability. Standard release renderer is used for headline timing; a separate installed React profiling renderer supplies React commit evidence.
- Large fixture: 7,500 records per child, two children, 15,000 total. Sparse fixture: 20 per child, 40 total. Eight record resources; all results/history remain available. Gallery has 1,874 memory/milestone entries for the active child. The broad Search query has 5,624 large-fixture matches and 14 sparse-fixture matches.
- Fetch is closed to in-memory fixtures, storage is in memory, and notification scheduling/cancellation/synchronization are mocked. Unknown requests and medical writes throw. No hosted records, shares, read receipts, accounts or saved credentials were used for the repeated experiments. Ordinary fixture latency is 100 ms; the dedicated Activity test uses 5,000 ms reads.
- Releases were installed with adb install -r, preserving signing and user storage. The API 30 experiment was excluded after a Google Play Services crash dialog intercepted input. API 30 was restored to a normal-source APK and shut down with data intact. It is not an acceptance device.
- Primary suite: alternating before/after order, three completed runs per phase and data size, separate cold launch and warm traversal, native accessibility assertions. No concurrent build during capture. Separate native tracing and ART sampling are attribution runs, not headline frame measurements.

## Implementation and measured causes

1. Recent Activity used four blocking ordinary list reads. It now uses existing child/session caches and nonblocking screen refresh, with scoped cold/refresh/error/retry states. Failed reads retain known rows; they do not manufacture empty history. Mutation blocking, stale-response protection and refresh invalidation remain. Back during the pending five-second read was swallowed in all three baseline runs and responded in all three candidate runs.
2. Android ART sampling exposed expensive Hermes locale-collator construction in chronological sorts. compareRecordDates uses ASCII order only for matching, equal-width canonical formats; mixed, legacy and offset strings keep the exact locale fallback. Natural ID/title collation is reused in the relevant selectors. Immunization month formatting uses one formatter per operation. No clinical date, formula or filtering rule changes.
3. Search builds normalized keys and stable ordering once per source revision. Filtering and stable merge preparation yield in bounded batches and cancel obsolete query/source/child/unmounted work. Results and counts publish atomically for the current query. The final additional change replaces the same expensive locale sort in Search suggestions; identical suggestions, ties, limits, fallbacks and source immutability are checked at 20 and 15,000 records.
4. Read-only record-store publications reuse the existing empty operations snapshot. Nonempty/uncertain mutation publication remains unchanged. No history serialization on render, longer TTL, duplicate freshness layer or extra persistent cache was introduced.

## Comparable release results

Values are medians across **three runs per phase**, before → after. Native frame p95 comes from Android's full-capture gfxinfo histogram (coarse buckets); jank is the same histogram's janky/total count. PSS is after the scenario. JS input delay is processingStart minus event start. Long task is the median of each run's longest observed task. Request counts/bytes are mock application responses, including local notification synchronization, **not hosted network/TLS throughput**. Cache expiry can move requests between scenario boundaries; differences in counts are not a new TTL or a certified network saving.

The first two tables and Gallery/Activity/interaction rows cover candidate-35.apk (v1). The only later production edit is Search's suggestion-date comparator. The final dedicated Search table covers candidate-final-35.apk against the same preserved baseline on November 9. All other paths retain the source measured in v1. The final normal APK is built from current production source; it is not a fixture artifact.

### Large history, API 35 release/profileable v1

| Scenario | n/phase | Frame p95 ms | Jank % | JS input delay ms | Longest JS task ms | PSS MiB | Requests | Response bytes | Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| cold | 3/3 | 700 → 700 | 88.2 → 94.7 | — → — | 642 → 355 | 204.8 → 173.3 | 15 → 15 | 1225581 → 1225581 | [before](.cache/performance/native/formal35-large-baseline-1-cold/summary.json), [after](.cache/performance/native/formal35-large-candidate-1-cold/summary.json) |
| tabs | 3/3 | 600 → 700 | 76.0 → 77.3 | 11.7 → 12.9 | 1488 → 440 | 295.3 → 264.4 | 23 → 23 | 2321683 → 2321683 | [before](.cache/performance/native/formal35-large-baseline-1-tabs/summary.json), [after](.cache/performance/native/formal35-large-candidate-1-tabs/summary.json) |
| search | 3/3 | 200 → 150 | 49.8 → 41.6 | 15.1 → 13.0 | 1317 → 1116 | 305.6 → 313.4 | 4 → 3 | 574395 → 384119 | [before](.cache/performance/native/formal35-large-baseline-1-search/summary.json), [after](.cache/performance/native/formal35-large-candidate-1-search/summary.json) |
| forms | 3/3 | 350 → 350 | 60.4 → 56.2 | 16.3 → 16.8 | 1128 → 253 | 295.9 → 284.9 | 6 → 6 | 833427 → 833427 | [before](.cache/performance/native/formal35-large-baseline-1-forms/summary.json), [after](.cache/performance/native/formal35-large-candidate-1-forms/summary.json) |
| child | 3/3 | 750 → 450 | 50.5 → 53.6 | 15.4 → 16.4 | 449 → 261 | 317.8 → 320.8 | 16 → 14 | 916616 → 916616 | [before](.cache/performance/native/formal35-large-baseline-1-child/summary.json), [after](.cache/performance/native/formal35-large-candidate-1-child/summary.json) |
| foreground | 3/3 | 550 → 500 | 100.0 → 100.0 | — → — | 270 → 179 | 321.3 → 304.8 | 8 → 8 | 657495 → 657495 | [before](.cache/performance/native/formal35-large-baseline-1-foreground/summary.json), [after](.cache/performance/native/formal35-large-candidate-1-foreground/summary.json) |

### Sparse history, same device/build mode

| Scenario | n/phase | Frame p95 ms | Jank % | JS input delay ms | Longest JS task ms | PSS MiB | Requests | Response bytes | Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| cold | 3/3 | 950 → 900 | 100.0 → 100.0 | — → — | 272 → 442 | 140.6 → 141.2 | 15 → 15 | 3902 → 3902 | [before](.cache/performance/native/formal35-small-baseline-1-cold/summary.json), [after](.cache/performance/native/formal35-small-candidate-1-cold/summary.json) |
| tabs | 3/3 | 700 → 750 | 86.4 → 91.0 | 14.0 → 12.6 | 400 → 490 | 233.4 → 247.5 | 23 → 23 | 6417 → 6417 | [before](.cache/performance/native/formal35-small-baseline-1-tabs/summary.json), [after](.cache/performance/native/formal35-small-candidate-1-tabs/summary.json) |
| search | 3/3 | 250 → 350 | 59.7 → 53.5 | 15.3 → 14.9 | 132 → 128 | 245.5 → 245.0 | 6 → 3 | 2251 → 1034 | [before](.cache/performance/native/formal35-small-baseline-1-search/summary.json), [after](.cache/performance/native/formal35-small-candidate-1-search/summary.json) |
| forms | 3/3 | 350 → 400 | 70.8 → 70.0 | 16.2 → 16.3 | 230 → 206 | 243.0 → 240.5 | 9 → 6 | 2400 → 2313 | [before](.cache/performance/native/formal35-small-baseline-1-forms/summary.json), [after](.cache/performance/native/formal35-small-candidate-1-forms/summary.json) |
| child | 3/3 | 650 → 800 | 58.5 → 65.4 | 15.6 → 15.5 | 108 → 124 | 267.3 → 258.9 | 14 → 16 | 2793 → 4056 | [before](.cache/performance/native/formal35-small-baseline-1-child/summary.json), [after](.cache/performance/native/formal35-small-candidate-1-child/summary.json) |
| foreground | 3/3 | 800 → 800 | 100.0 → 100.0 | — → — | 63 → 67 | 262.3 → 261.3 | 8 → 8 | 2028 → 2028 | [before](.cache/performance/native/formal35-small-baseline-1-foreground/summary.json), [after](.cache/performance/native/formal35-small-candidate-1-foreground/summary.json) |

### Long Gallery and pagination

| Scenario | n/phase | Frame p95 ms | Jank % | JS input delay ms | Longest JS task ms | PSS MiB | Requests | Response bytes | Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| gallery | 3/3 | 850 → 950 | 100.0 → 100.0 | 12.5 → 12.7 | 840 → 334 | 217.6 → 189.2 | 9 → 9 | 833514 → 833514 | [before](.cache/performance/native/formal35-gallery-baseline-1-gallery/summary.json), [after](.cache/performance/native/formal35-gallery-candidate-1-gallery/summary.json) |

### Recent Activity, deliberately slow reads

| Scenario | n/phase | Frame p95 ms | Jank % | JS input delay ms | Longest JS task ms | PSS MiB | Requests | Response bytes | Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| activity | 3/3 | 69 → 101 | 17.7 → 22.8 | 18.4 → 15.9 | 743 → 321 | 166.0 → 130.3 | 18 → 21 | 1499756 → 1292112 | [before](.cache/performance/native/formal35-activity-baseline-1-activity/summary.json), [after](.cache/performance/native/formal35-activity-candidate-1-activity/summary.json) |

### Cold launch through first confirmed Health selection

| Scenario | n/phase | Frame p95 ms | Jank % | JS input delay ms | Longest JS task ms | PSS MiB | Requests | Response bytes | Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| interaction | 3/3 | 1600 → 1600 | 95.5 → 95.7 | 14.7 → 15.6 | 1341 → 592 | 165.6 → 164.1 | 20 → 20 | 1374594 → 1374594 | [before](.cache/performance/native/formal35-interaction-baseline-1-interaction/summary.json), [after](.cache/performance/native/formal35-interaction-candidate-1-interaction/summary.json) |

### Final Search revision, same device/build mode and large data

| Scenario | n/phase | Frame p95 ms | Jank % | JS input delay ms | Longest JS task ms | PSS MiB | Requests | Response bytes | Evidence |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| search | 3/3 | 550 → 600 | 96.9 → 99.1 | 15.4 → 13.3 | 1667 → 334 | 227.4 → 207.0 | 8 → 8 | 1155641 → 1155641 | [before](.cache/performance/native/formal35-searchfinal-baseline-1-search/summary.json), [after](.cache/performance/native/formal35-searchfinal-candidate-1-search/summary.json) |

The cold interaction probe includes am start plus accessibility polling and is an **upper bound**, not time-to-interactive or physical presentation. Before samples: 13,546 / 11,963 / 12,703 ms; after: 13,381 / 11,702 / 11,263 ms. Dedicated probe files are under formal35-interaction-*/probe.json. A precise displayed interactive timestamp was not obtained.

### React/navigation and publication evidence

Navigation dispatch → React layout commit is separate from native presentation. Large-history warm traversal medians: Health 1,190 → 76 ms; Growth 189 → 73 ms; Nutrition 222 → 309 ms; Calendar 450 → 303 ms; Home 150 → 142 ms. Nutrition regressed in this small sample; broad uniform tap improvement is not established. JS two-frame markers are available in raw logs and are not treated as native FPS.

Cold Home reads-complete marker from QA entry: 2,002 → 1,355 ms large, 1,091 → 1,132 ms sparse. This excludes native launch time and does not establish full interactivity. Large forms' longest JS task fell 1,128 → 253 ms; Gallery 840 → 334 ms. Frame p95 did not consistently improve, including Gallery 850 → 950 ms. Some native scenarios contain few frames; see each summary's total count and the raw framestats window before interpretation.

Record-store timing includes synchronous selector/subscriber work inside acceptFetch, including guarded fast returns. Large warm-tab per-run median calls with >900 input rows: before 90.2 / 82.7 / 0.1 ms, after 8.4 / 9.3 / 11.9 ms. The third baseline run had fast guarded calls; it does not support a uniform per-call gain. ART and the output-equivalence regressions support the locale-construction diagnosis; the measurements are reported with that variability.

The separate profiling-renderer cohort contains real root React.Profiler callbacks (ordinary release renderer produces none). Raw actualDuration/baseDuration, event/long-task and store timestamps: [profiling before](.cache/performance/native/formal35-profile-baseline-1/all-js.json), [profiling after](.cache/performance/native/formal35-profile-candidate-1/all-js.json). Root callbacks do not provide per-component flamegraphs or prove every subscriber rerenders. No blanket memoization or keep-every-screen-alive strategy was added.

Final dedicated Search typing has device-clock brackets around SDK injection. For the last prefix's complete result commit, before intervals were 1,043–1,266 / 886–1,047 / 748–967 ms; after 135–493 / 128–417 / 123–343 ms. All six counts were 5,624. These bound input injection → React result commit, **not physical frame presentation**. [Per-prefix evidence](.cache/performance/native/search-input-commit-bounds.json). Final Search's longest JS task median fell 1,667 → 334 ms and >900-row acceptFetch median 111.1 → 11.8 ms, while native frame p95 worsened 550 → 600 ms. This is a reproducible JS improvement with an unresolved graphics bottleneck.

One matched profiling-renderer run per phase: cold root commits 29 → 24 (summed actualDuration 821 → 758 ms); warm traversal 77 → 78 (12,776 → 4,050 ms); Search 53 → 65 (8,203 → 4,070 ms); forms 83 → 81 (4,042 → 1,471 ms). More Search commits can accompany bounded publication and do not by themselves imply more total work. These are root-render timings from an instrumented renderer, not native frame costs or repeated acceptance samples.

## Native attribution and retained drawing cost

- [Matched native trace before](.cache/performance/native/formal35-trace-baseline-1-tabs/trace.perfetto-trace.gz), [after](.cache/performance/native/formal35-trace-candidate-1-tabs/trace.perfetto-trace.gz). Capture summary files describe retained trace sizes. Perfetto uses a 64 MiB ring; some high-volume captures lose kernel events/retain only the recent window. They are attribution evidence, not a complete accounting of every frame. Primary tables disable native tracing to avoid this additional overhead.
- [ART drawing sample](.cache/performance/native/drawing35-methods.trace), [parsed inclusive sample totals](.cache/performance/native/drawing35-methods.trace.json). v1 drawing scenario includes Growth/Gallery, scrolling, Search, Add/cancel. Collator constructor: 4,403 CPU ms; SVG RenderableView.render: 4,037 CPU ms; SvgView.drawOutput: 1,583 CPU ms. These are **inclusive sampled times**, overlap with child calls, and are not exact allocation counts or per-frame CPU/GPU time. The remaining Search suggestion sort was found after this capture and then remeasured separately.
- Installed react-native-svg 15.16 already caches its root bitmap and recycles it on invalidation. Rendering samples still show substantial SVG work. Static React memoization does not cache native drawing; adding another broad layer risks redundant bitmap memory, alpha/clipping differences and freezing live backdrop content. No equivalent safe additional reuse was demonstrated, so original SVG filters/masks/shadows and all live BlurViews remain. The profile does not isolate a safe filter-removal substitute, and none was made.
- Native traversal/draw and GPU/blur work remain material on the host-rendered emulator. Native jank persists in untraced release runs, so it is not explained away as tracing overhead or debug mode. Remounts and concurrent passive work were audited; no separate isolated change demonstrated a safe additional gain. All-child reminders/alerts and their failure/session cleanup semantics remain intact. A larger-child-count concurrency experiment and a component flamegraph remain useful follow-up measurements, not claimed results.
- Height/SVG/value animation paths remain JS-driven where required. The installed RN version has no InteractionManager; supported requestIdleCallback with bounded work is used for Search. Existing bottom-sheet native shade transform/opacity work, springs, interruption, first-open measurement, collapsed state and reduced motion are retained.

## Checks and clinical safety

- Jest: 21 suites, 92 tests pass; TypeScript passes. [Jest log](.cache/performance/native/jest-final.log), [typecheck](.cache/performance/native/typecheck-final.log).
- Focused cache/readDedup/apiActivity/cacheNavigation/Search/Gallery, form/sheet/reveal, child/session/stale-response/optimistic/uncertain-write/delete guards and clinical checks are retained. WHO growth 77 cases and feeding 86 cases pass. Date comparator equivalence covers canonical, mixed/legacy/offset strings. Search tests cover full ordered results, cancellation and unmount cleanup.
- Full parity: **90/107 pass**, with the same 17 pre-existing failures reproduced using saved original runtime overrides; no assertions were deleted. Failures: Auth, MemoryDetail, recordActions, SettingsControls, ViewProfile, SetupChecklist, ActiveShareCodeItem, DeleteConfirmation, EntriesButton, FeedingTodayCard, Field, GlassHeaderButton, IllnessesConditionsCard, ImmunizationRecordsCard, NeedsAttentionCard, RecordIcon and partialSaves. [Final log](.cache/performance/native/parity-final.log), [per-check outputs](.cache/parity-results.json), [original-failure evidence](.cache/performance/native/pre-existing-failures.json).
- Focused runtime ESLint: zero errors, 15 warnings with ECMAScript 2022, declared RN globals and the existing exhaustive-deps override; this is not an unmodified full-lint pass. [Exact per-file results](.cache/performance/native/runtime-lint-final.json). The last full repository lint has 299 errors / 863 warnings in this checkout; no unrelated lint cleanup was attempted.
- [Current-only Gallery CPU diagnostic](.cache/performance/native/gallery-cpu-final.log), [paired Search CPU diagnostic](.cache/performance/native/search-cpu-final.log). Both are desktop diagnostics, not phone performance. The Gallery script correctly labels an unpaired run current.

## Visual, APK and final normal-app status

Final visual states, APK hashes, restoration and authentication outcome are recorded below. Fixture APKs must never be distributed. No physical Android device or iOS/macOS device was available. Local Chrome fixture Home/Search were observed at 390 and Search at 320 CSS px through supported Computer Use; all 14 sparse matches were available. Existing 320px Nutrition/Calendar tab labels wrapped. Full browser motion parity/frame timing was not established: the browser automation extension/host was unavailable. Browser screenshots do not establish native timing.

### Native visual evidence

- API 35 final fixture, light/dark: [light recording](.cache/performance/native/visual-light.mp4), [dark recording](.cache/performance/native/visual-dark.mp4). Home scrolling shows backdrop content changing beneath the live glass. The recordings include Add opening, handle expansion/collapse and Growth form entry; the walkthroughs focused the notes field and returned/cancelled without saving. Native Search's on-screen keyboard was separately observed at narrow width and large fonts.
- [Dense sheet transition frames](.cache/performance/native/visual-light-transition.png) show start, intermediate and settled expansion. [Light contact sheet](.cache/performance/native/visual-light-contact.png), [dark contact sheet](.cache/performance/native/visual-dark-contact.png). These establish visual states; screen recording adds overhead and does not certify animation smoothness or exact physical presentation timing. Native frame measurements above remain poor.
- Android transition_animation_scale was temporarily 0 for [reduced-motion replay](.cache/performance/native/visual-reduced.mp4), with opening, direct handle movement, expansion/collapse and cancellation observed. [Contact sheet](.cache/performance/native/visual-reduced-contact.png). One attempt started from Search and stopped at a missing Add control; it is excluded. The accepted replay returned through the observed Back control first. Transient native accessibility dump errors recovered through fresh-state retries; stale coordinates were not reused.
- Settled baseline/current Home captures are **pixel-identical** after cropping only OS status/gesture regions at default 1080px width, 840px / 320dp width, and fontScale 1.5. Each FFmpeg SSIM channel and overall result is 1.000000 (infinite dB). [Default comparison](.cache/performance/native/visual-parity-default-ssim.txt), [narrow](.cache/performance/native/visual-parity-narrow-ssim.txt), [large font](.cache/performance/native/visual-parity-large-ssim.txt). Corresponding visual-parity-baseline/candidate-*.png files retain full-resolution native screenshots. This comparison covers settled light Home, not every screen/theme/animation frame.
- Existing constrained Home card layout and wrapped navigation labels at 320dp / 150% text reproduce in both releases. They were not redesigned in this performance pass. [Large-font Search and keyboard](.cache/performance/native/visual-final-search-large.png), [narrow Search](.cache/performance/native/visual-final-search-narrow.png).
- Original Android font scale 1.0, transition scale 1.0, physical 1080×2400 size and density 420 were restored. No density or animator-duration setting was changed. The task-owned Chrome window and Python fixture server on 8091 were closed; user development services were retained.

### Final normal APK and session

| Artifact | ABI / mode | SHA-256 | Status |
| --- | --- | --- | --- |
| [Normal API 35 APK](.cache/performance/native/normal-current-final-env-35.apk) | x86_64, non-debuggable, non-profileable release | f2788d03778fff61f1a5aa02b2eec26c0e29d965c256dbc01e48ba60379da22f | Installed with install -r; installed hash verified; current source and existing public Google configuration |
| [Normal API 30 APK](.cache/performance/native/normal-current-final-env-30.apk) | x86, non-debuggable, non-profileable release | abd9910417270b6dfaf05fdc3d75d4fabfe739c213e4a6a6d475963c8213a04e | Installed with install -r; installed hash verified; older AVD shut down with data intact; performance excluded |
| Candidate fixture, full-suite v1 | x86_64, release/profileable | 4a0f4564b8a8eedde3b32fa6960d236be27f596435fcff4c6003f24e53362958 | Full large/sparse n=3 suite plus targeted Gallery/Activity/interaction evidence; never distribute |
| Candidate fixture, final Search revision | x86_64, release/profileable | 39fbd3a195356608d1d8e5f87b0f115d55aacf0cfb788219fc10561e4782647b | Final Search n=3 and native visual evidence; never distribute |
| Preserved baseline fixture | x86_64, release/profileable | e15a5f1affe93b984d26f8881bb41ca9fcd42a3a3c4fbbbfba5290ac08eaaaf8 | Original source overrides, same fixture and instrumentation |

Both normal APKs retain signer SHA-256 fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c. Hermes bytecode headers and absence of BBPERF/fixture-session markers were checked. The project's existing public Google client configuration was checked inside both bundles without recording its value. A fixture-only EXPO_NO_DOTENV setting was caught before the main installation and removed for normal builds; older normal-current*.apk copies are superseded by the final-env artifacts above.

These are local **emulator-ABI APKs**, not ARM phone distribution builds. No EAS/paid build, signing change or deployment was performed. [Normal verification](.cache/performance/native/normal-final-verification.json), [x86 verification](.cache/performance/native/normal-final-30-verification.json), [source/APK manifest](.cache/performance/native/final-source-and-apk-hashes.json). The 220-file production-source digest is 3dec5e3cf20be2a35da344f940a245040e9ccb1b5112f0934435342c35342dea; no production source file changed after the final normal build. Local .env values are excluded from the source manifest.

API 35's final normal cold launch reported LaunchState COLD, TotalTime 6,345 ms and WaitTime 6,369 ms (one restoration check, not a performance comparison). [Launch output](.cache/performance/native/normal-final-launch.txt). The saved authenticated session restored to normal Home; Health was opened read-only and Home restored. **No credential entry was needed.** No medical save/delete, QR issuance, mark-read, logout or account-setting change was performed. Normal startup can run the app's existing notification synchronization; controlled profiling used mocks.

Crash-buffer inspection retained the existing buffer and recorded metadata only. After the final cold launch, the app process remained alive with no BabyBook+ process marker in the new crash entries. The buffer was **not empty**: Google Play Services (com.google.android.gms) had Java/native crash entries. [App audit](.cache/performance/native/normal-final-crash-audit.json), [process classification](.cache/performance/native/normal-final-crash-processes.json). Fresh Google authentication and notification delivery on this emulator are not certified; its saved session works. No account logout or Google Services data reset was used to test this.

Public backend health returned HTTP 200 in 22,827 ms initially and 1,309 ms on the later check. [Initial health](.cache/performance/native/backend-health-final.json), [later health](.cache/performance/native/backend-health-warm-final.json). This is separate backend availability evidence, not an app-code speedup or authenticated request trace. Slow first server responses can still affect login.

The older AVD required freeing disk space to restore its corrected normal APK. Only verified untracked android/app/build output was removed; all APKs and traces were retained, with byte-preserving Windows filesystem compression applied to task artifacts. Saved APK hashes were rechecked. Future local native builds regenerate that output. [Cleanup metadata](.cache/performance/native/build-cleanup.json), [API 30 restoration](.cache/performance/native/normal-final-30-restored.json). Its app was not launched for another account/UI test. The temporary B: mapping used for long Windows native paths was removed after builds. No storage wipe, database reseed, vendor source edit or sibling-project edit was performed.

### Remaining acceptance limits

The implementation and available live profiling/visual checks are complete, while **smooth native app-wide performance remains unproven and the high drawing cost remains unresolved**. Physical Android, iOS/macOS, full browser motion parity, precise physical input-to-present timing, per-component DevTools flamegraphs and authenticated hosted request/database profiling remain unavailable or unperformed. Default full lint and the 17 pre-existing parity checks still fail. The available evidence supports the JS/read improvements above, not a blanket claim that every navigation, scroll or sparse-data interaction is faster.

