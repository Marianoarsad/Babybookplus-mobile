# Six independent Android graphics experiments

Status: six-experiment round complete; all six candidates restored. Normal release APK restoration/session checks subsequently passed on API35 and API30. A separate measured rendering/redraw pass is in progress; see PERFORMANCE_REDRAW.md.

| Experiment | State |
| --- | --- |
| 1. Global + live blur | Restored: cumulative sparse Search input guard failed |
| 2. Regular card/tile shadows | Restored: large-history input guard failed |
| 3. Date-control blur | Restored: API35 input guard failed; API30 gain below target |
| 4. Shared glass lighting | Restored: no qualifying control gain; frame guards failed |
| 5. Confirmation-panel blur | Restored: no qualifying final dialog gain; API35 frame guards failed |
| 6. Menu/dropdown glass | Restored: API35 sparse frame guards failed despite API30 target gain |

Each Android-only experiment starts from the accepted preceding source. Preserve setup/onboarding/loading effects, icons, layout, motion parameters, clinical behavior, saved data and earlier approved static backdrops. Candidate APKs use isolated mock transport/storage/notifications and are never for distribution. No real medical or account writes are used.

Use three alternating matched before/after pairs per fixture size (20 or 7500 rows per child). The primary scenario must improve median frame p95 or relative jank by at least 10%, with a majority of paired samples improving. Reject >10% regression in frame p95, jank, JS event-processing delay or PSS in any primary/tab/Search group. A metric within two percentage points of a threshold triggers a fixed five-pair expansion for that fixture cohort. No discretionary extra sampling or exceptions. Repeat a fresh cumulative comparison at completion.

Experiment 1, API35 x86_64 release/profileable, native histogram medians:

| Fixture / scenario | Pairs | Frame p95 ms before / after | Jank % before / after | PSS MiB before / after | JS event delay ms before / after |
| --- | --- | --- | --- | --- | --- |
| Large tabs/scroll | 5 | 150 / 133 | 57.73 / 35.00 | 246.41 / 267.93 | 13.87 / 13.54 |
| Large Search | 5 | 81 / 69 | 36.10 / 34.06 | 286.46 / 298.25 | 15.28 / 12.64 |
| Large button sequence | 5 | 133 / 117 | 39.15 / 36.46 | 249.64 / 245.31 | 15.81 / 15.95 |
| Sparse tabs/scroll | 3 | 150 / 97 | 54.05 / 23.13 | 220.58 / 221.82 | 12.69 / 12.96 |
| Sparse Search | 3 | 73 / 65 | 34.16 / 34.34 | 227.86 / 226.25 | 15.94 / 14.16 |
| Sparse button sequence | 3 | 150 / 150 | 55.76 / 46.84 | 228.00 / 229.60 | 16.54 / 16.15 |

The + backdrop change removes one Android live BlurView; the existing middle-blue material is opaque beneath the original SVG decorations. Filtered reflections, icons and press curves are preserved. Large tab PSS rises 8.73%, within the gate but a tradeoff. Request counts and mock response bytes are identical within every paired scenario. These are emulator frame histograms and JS event-processing delay, not physical tap-to-photon latency or hosted-network measurements.

Evidence: .cache/performance/graphics-six/e1/results.json, adoption.json, apks.json and compat-apk.json; raw g1r-* native sessions; native g1-scrolltrace-{before,after} Perfetto traces. One initial System UI ANR attempt is explicitly excluded in excluded-attempts.json. Light/dark boy/girl native screenshots, 320dp/150% font checks and reduced-motion replay exist for API35 and API30; neutral material equals blue by token checks. Native original-frame contact sheets and recordings show retained + press compression/release. Existing narrow/large-font label wrapping remains. API30 checks establish compatibility, not an experiment-1 speedup.

Initial verification: 92 Jest tests / 21 suites and typecheck pass. Parity baseline has 91/107 passing and 16 pre-existing failures. The card candidate adds a parser/geometry/platform regression check and updates affected stale mocks; its corrected parity pass is 92/108 with the same 16 failures. Final checks, cumulative comparison, browser check and normal APK restoration remain pending. Physical-device and iOS performance are unverified.

## Experiment 2: restored

All regular card/tile containers were tested with their first existing outer shadow and without additional/inset shadows. Icons, avatars, standalone controls, setup/onboarding/loading and later popup experiments were excluded. A Calendar status-icon condition accidentally entered the first draft; it was fixed, the icon shadow restored, and a six-palette/all-platform regression added before the valid comparison. No crashing attempt enters the result.

A differing startup header pose was also detected in launch screenshots. Valid g2u sessions use a common Home scroll/refresh warmup, a six-second settle, equal header/card/tab bounds and a visibly painted header. Warmup is excluded from metrics. APK identity is verified explicitly, avoiding bulk hashing unrelated artifacts before capture. All initial attempts are archived in e2/excluded-attempts.json.

| Fixture / scenario | Pairs | Frame p95 ms before / after | Jank % before / after | PSS MiB before / after | JS event delay ms before / after | Mock requests / response bytes before = after |
| --- | --- | --- | --- | --- | --- | --- |
| large / tabs | 3 | 150 / 150 | 40.41 / 31.83 | 260.05 / 259.85 | 13.02 / 16.00 | 23 / 2321683 |
| large / search | 3 | 117 / 81 | 51.39 / 38.08 | 279.83 / 290.69 | 15.54 / 17.48 | 9 / 1335408 |
| large / cards | 3 | 109 / 85 | 30.68 / 22.22 | 275.93 / 252.09 | 14.46 / 12.12 | 21 / 1699170 |
| small / tabs | 5 | 150 / 125 | 47.31 / 39.08 | 229.06 / 226.94 | 14.89 / 15.19 | 23 / 6417 |
| small / search | 5 | 109 / 109 | 59.54 / 59.09 | 230.60 / 228.43 | 15.20 / 16.00 | 9 / 3530 |
| small / cards | 5 | 89 / 81 | 37.82 / 37.13 | 228.81 / 225.62 | 13.84 / 14.64 | 21 / 4776 |

The large primary card-scroll p95 improves 22.0%, but large tab event-processing delay rises 22.88% and large Search delay rises 12.47%. The sparse borderline cohort was expanded to five pairs as planned; no additional large sampling was used to alter its definitive failure. The candidate was restored. This event-processing metric is not physical tap-to-photon latency; its cause is not established by the frame result.

Runtime restoration was verified against the initial 221-file fingerprint: only the already accepted GlassFab change remained before experiment 3. The independent Calendar status-icon regression was retained. Before/after source checkpoints, matching universal x86/x86_64 release/profileable APK identities, 519 unchanged handler/motion expressions, identical palette proof and raw g2u sessions are under .cache/performance/graphics-six/e2/ and .cache/performance/native/. No iOS, physical-device or browser performance claim follows from these emulator measurements.

## Experiment 3: restored

The candidate replaces Android date-wheel blur with the original opaque fallback beneath the original panel gradient. Date calculations, values, validation, geometry and motion are unchanged. The standalone GlassDateRangeFilterModal has no production callers; the measured route is Growth's NutritionDateFilter opening DateField's actual wheel. Both source checks and native scroll/cancel preflights passed without changing parent date values.

Calibrated API35 universal x86/x86_64 release/profileable builds, three alternating pairs per size:

| Fixture / scenario | Frame p95 ms before / after | Jank % before / after | PSS MiB before / after | JS event delay ms before / after | Mock requests before / after | Mock response bytes before / after |
| --- | --- | --- | --- | --- | --- | --- |
| Large / tabs | 150 / 150 | 58.46 / 55.07 | 270.49 / 259.73 | 15.53 / 14.68 | 23 / 23 | 2321683 / 2321683 |
| Large / Search | 113 / 113 | 64.17 / 60.00 | 286.48 / 285.35 | 15.14 / 13.12 | 9 / 9 | 1335408 / 1335408 |
| Large / dates | 200 / 200 | 60.92 / 59.77 | 270.72 / 268.71 | 16.12 / 15.27 | 12 / 9 | 833601 / 833514 |
| Sparse / tabs | 250 / 150 | 91.20 / 70.57 | 230.92 / 227.92 | 15.37 / 14.57 | 23 / 23 | 6417 / 6417 |
| Sparse / Search | 200 / 150 | 95.90 / 76.88 | 229.81 / 229.60 | 12.82 / 16.36 | 9 / 9 | 3530 / 3530 |
| Sparse / dates | 500 / 250 | 93.47 / 76.80 | 229.45 / 225.75 | 18.69 / 16.68 | 9 / 12 | 2400 / 2487 |

Sparse Search event delay regresses 27.64%, beyond the 10% guard. No metric meets the fixed expansion condition. Sparse date jank improves in two of three pairs, but date p95 improves in only one pair despite its lower median. Substantial run variation and changes in non-target scenes also limit causal interpretation. No physical tap-to-photon claim follows from the event-delay metric. The legacy comparison cannot override this API35 failure.

An ADB daemon interruption occurred during the next phase's warmup, before measurement began. The same emulator was reconnected and unfinished pairs repeated their full install/start/calibration sequence. Completed captures remain intact; the interruption is recorded in e3/excluded-attempts.json. Evidence: e3/results.json, e3/apks.json, source checkpoints and raw native g3r-* sessions.

The API30 sparse comparison used three valid pairs: frame p95 97 / 101 ms, jank 85.68 / 83.37%, PSS 172.69 / 167.56 MiB and event delay 15.94 / 16.22 ms. Mock requests / response bytes were identical at 11 / 3076. No qualifying gain or expansion condition was found. The first legacy pair had a JS event-clock offset following a long session pause; it was archived in clockgap-excluded.json and both sides rerun. A pre-capture clock-alignment guard now prevents this condition. No event timestamps were rebased or fabricated.

The 42 accepted capture windows passed host/device elapsed-time, mark-clock, event and native-frame validation in e3/capture-audit.json. Date-sequence traffic differences on API35 are one extra passive batch: mocked notification sync, unseen-access-log and notification reads (three requests / 87 bytes). Record request payload totals are unchanged. These mocks issue no real notifications or backend writes.

All four experiment-3 runtime/test files were restored from their exact checkpoints. The 221-file runtime fingerprint then differed from the start of this pass only in the already accepted GlassFab change. Full visual/motion adoption checks were not pursued for this rejected candidate; its two native preflights and read-only timed interactions passed. Before/after source remains under e3/before and e3/after.

## Experiment 4: restored

Android callers opt into a native reflection gradient plus a thin rim through GlassLighting's new default-off `simplified` prop. Eleven caller files opt in. The original detailed hooks/SVG body remains intact for default callers, iOS and web; Dashboard setup artwork is excluded. Caller source differs only by the opt-in prop, preserving their handlers, layout, clinical logic and motion expressions. No header/FAB SVG filters or shadows changed.

Six-palette/all-platform lighting checks, existing date-wheel/filter checks, typecheck and all 92 Jest tests / 21 suites passed. Both matched universal release/profileable builds passed the same native date/measurement-wheel, sheet expand/collapse and cancellation preflight with no new app crash.

| Fixture / scenario | Pairs | Frame p95 ms before / after | Jank % before / after | PSS MiB before / after | JS event delay ms before / after | Mock requests before / after | Mock response bytes before / after |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Large / tabs | 3 | 133 / 150 | 32.27 / 33.17 | 262.63 / 261.53 | 14.33 / 12.90 | 23 / 22 | 2321683 / 2131407 |
| Large / Search | 3 | 85 / 81 | 36.49 / 33.91 | 283.84 / 300.46 | 15.28 / 13.79 | 9 / 9 | 1335408 / 1335408 |
| Large / controls | 3 | 250 / 250 | 51.18 / 48.60 | 276.26 / 284.09 | 15.70 / 15.10 | 18 / 18 | 2101992 / 2101992 |
| Sparse / tabs | 5 | 97 / 109 | 29.30 / 36.64 | 229.73 / 228.99 | 12.79 / 12.72 | 23 / 23 | 6417 / 6417 |
| Sparse / Search | 5 | 85 / 101 | 38.31 / 50.00 | 232.06 / 231.37 | 15.41 / 15.73 | 9 / 9 | 3530 / 3530 |
| Sparse / controls | 5 | 150 / 150 | 40.23 / 36.77 | 232.97 / 229.95 | 15.62 / 14.84 | 18 / 18 | 5761 / 5761 |

The sparse control jank result was within two percentage points of the gain threshold, so that cohort was expanded to five pairs. Its final gain remains below 10%; control p95 is unchanged for both sizes. Large tab p95 regresses 12.78%, sparse tab p95 12.37% and sparse Search p95 18.82%; sparse tab/Search jank also fails. Fewer decorative elements did not establish a useful overall speedup, and the original lighting was restored.

All 48 retained windows passed clock/input/frame validation. Runtime restoration again left only the accepted GlassFab change relative to the initial 221-file fingerprint. Full visual/motion adoption checks were not pursued for the rejected candidate. Evidence: e4/results.json, adoption.json, capture-audit.json, checks.json, behavior-source-proof.json, apks.json, preflight-before/after.json, before/after source and raw native g4r-* sessions. The large tab request difference is reported rather than treated as a deliberate cache optimization; API/cache source is unchanged.

## Experiment 5: restored

Only the Android DeleteConfirmation panel backdrop changed: the original opaque fallback sat beneath the original panel gradient. Shadows, detailed lighting, anchors, focus, motion, callbacks and pending/delete protection were preserved. The missing RecordCreationContext test mock was repaired first; the complete original confirmation check passed before painting changed. Updated checks covered six palettes and both Android blur APIs, preserving all pending, cancellation, duplicate, failure/retry and stale-owner assertions. Typecheck and all 92 Jest tests / 21 suites passed. Both native preflights passed three open/cancel cycles without confirming a deletion or recording a new app crash. MemoryDetail's actual BlurTargetView reference is passed to the measured confirmation, so this is a real blur caller.

| Fixture / scenario | Pairs | Frame p95 ms before / after | Jank % before / after | PSS MiB before / after | JS event delay ms before / after | Mock requests / response bytes before = after |
| --- | --- | --- | --- | --- | --- | --- |
| Large / tabs | 5 | 300 / 250 | 95.00 / 91.34 | 255.38 / 250.15 | 14.14 / 14.85 | 23 / 2321683 |
| Large / Search | 5 | 200 / 150 | 95.03 / 92.72 | 261.80 / 279.18 | 16.30 / 15.31 | 9 / 1335408 |
| Large / confirmation | 5 | 450 / 450 | 93.14 / 90.20 | 269.51 / 263.59 | 15.61 / 15.51 | 9 / 833514 |
| Sparse / tabs | 3 | 200 / 250 | 88.70 / 91.89 | 226.17 / 227.08 | 13.81 / 13.93 | 23 / 6417 |
| Sparse / Search | 3 | 150 / 200 | 89.47 / 93.57 | 228.93 / 229.78 | 14.89 / 13.46 | 9 / 3530 |
| Sparse / confirmation | 3 | 450 / 450 | 89.60 / 90.34 | 226.45 / 227.70 | 15.86 / 15.69 | 9 / 2400 |
| API30 sparse / confirmation | 5 | 250 / 250 | 78.32 / 71.95 | 178.14 / 175.82 | 15.96 / 15.97 | 11 / 3076 |

The large API35 cohort was expanded for its borderline initial input metric. Final large input passes, but sparse tab/Search p95 regress 25% / 33.33%, and the target dialog has no qualifying gain. The initial three-pair API30 p95 improvement (250 / 200 ms) did not survive its fixed expansion: final p95 is 250 / 250 and relative jank gain is about 8.1%. No further sampling was used.

All 58 windows passed clock/input/frame validation. The original backdrop was restored, leaving only the accepted GlassFab runtime change against the initial fingerprint. The independent missing-import test mock repair was retained, and the full original confirmation check passed again after restoration. Full visual/motion adoption matrices were not pursued for this rejected candidate. Evidence: e5/results.json, results-api30.json, adoption.json, capture-audit.json, checks.json, behavior-source-proof.json, apks.json, preflight-before/after.json, source checkpoints and raw g5r-*/g5l-* captures. API30's bounded Computer Use window capture and activation are recorded in foreground-api30.json; this does not prove earlier occlusion or a code-related speedup.

## Experiment 6: restored

The Android AnchoredMenu candidate uses the existing opaque fallback and original panel gradient, its first existing outer shadow, and a private native reflection gradient/rim. Shared GlassLighting and all excluded artwork stay unchanged. Exact source reversal proves that handlers, anchoring, focus, layout, state and motion are unchanged. Original lifecycle, cancellation, geometry and accessibility checks remain; the expanded six-palette/all-platform paint checks, typecheck, 92 Jest tests and both native menu preflights passed.

| Fixture / scenario | Pairs | Frame p95 ms before / after | Jank % before / after | PSS MiB before / after | JS event delay ms before / after | Mock requests / response bytes before = after |
| --- | --- | --- | --- | --- | --- | --- |
| large / tabs | 5 | 150 / 150 | 39.58 / 40.49 | 263.22 / 263.08 | 13.69 / 14.93 | 23 / 2321683 |
| large / search | 5 | 101 / 101 | 43.21 / 41.06 | 287.78 / 289.49 | 16.18 / 16.10 | 9 / 1335408 |
| large / menus | 5 | 200 / 200 | 57.64 / 49.56 | 294.43 / 289.79 | 15.33 / 14.36 | 11 / 1092546 |
| small / tabs | 3 | 129 / 150 | 40.48 / 47.91 | 228.91 / 227.90 | 15.44 / 14.27 | 23 / 6417 |
| small / search | 3 | 81 / 97 | 53.51 / 46.03 | 230.44 / 229.72 | 15.71 / 11.36 | 9 / 3530 |
| small / menus | 3 | 200 / 150 | 54.04 / 46.23 | 248.82 / 249.22 | 15.63 / 14.85 | 11 / 3076 |

The fixed expansion brought the large cohort to five pairs. Large menu jank improves 14.02%, and sparse menu p95 improves 25%, but sparse tab p95 regresses 16.28%, tab jank 18.37% and Search p95 19.75%. No further expansion is allowed or required. This fails the Android adoption gate; it does not prove a causal menu-to-Search slowdown. All 48 API35 capture windows pass clock, frame and event audits. Evidence: e6/results.json, capture-audit.json, apks.json, behavior-source-proof.json and native g6r-* sessions. The API30 sparse comparison completed three pairs: p95 113 / 93 ms, jank 73.28 / 60.76%, PSS 171.03 / 165.97 MiB and event delay 16.30 / 16.21 ms, with identical 11 requests / 3076 mock response bytes. No fixed expansion was indicated. All 54 API35/API30 windows passed the audits. This legacy gain cannot override the API35 guard failure. AnchoredMenu runtime and checks were restored from exact checkpoints; the initial runtime fingerprint now differs only in the provisional GlassFab change. Full adoption visual checks were not pursued for this rejected candidate.

## Final cumulative verification: in progress

All six individual experiments are complete. Only experiment 1 remains provisionally retained. The current 221-file source fingerprint equals the initial source except for GlassFab, which exactly equals its experiment-1 after checkpoint. The original experiment-1 before/after single-x86_64 signed release/profileable APKs are reused for fresh calibrated measurements; no historical samples enter this result. This avoids comparing universal and single-ABI packaging. Protocol, source-equivalence proof and four immutable APK identities are under `.cache/performance/graphics-six/cumulative/`. The three-pair/fixed-five expansion and reverse-restoration rules remain in effect. Normal-source APK restoration, final checks and browser verification are pending.

The first cumulative set completed 36 clock/input/frame-valid windows (three pairs per size). Tab p95 improved 150 / 133 ms for large histories and 150 / 109 ms for sparse histories; sparse button p95 improved 200 / 150 ms. However, event-processing delay regressed 12.83% for large tabs, 10.22% for sparse tabs and 11.82% for sparse Search. Both cohorts meet the pre-agreed fixed-expansion rule: the large tab frame gain is near the gain threshold, and sparse input changes are near the regression threshold. Both sizes are being expanded to exactly five pairs. The three-pair snapshot is preserved as cumulative/results-three-pairs.json and capture-audit-three-pairs.json. No adoption decision is based on this interim set.

## Final cumulative numerical result: rejected

API35 / BabyBook_Google_API_35 / x86_64 / GPU host / signed nondebuggable release, profileable, Hermes/New Architecture unchanged. Five alternating pairs per fixture size; 60 capture windows passed host/device elapsed-time, mark-clock, event and native-frame validation. These are fresh gfinal-* samples, not the old g1r-* samples.

| Fixture / scenario | Pairs | Frame p95 ms before / after | Jank % before / after | PSS MiB before / after | JS event delay ms before / after | Mock requests / response bytes before = after |
| --- | --- | --- | --- | --- | --- | --- |
| large / tabs | 5 | 150 / 133 | 55.19 / 37.41 | 265.89 / 269.40 | 14.12 / 14.46 | 23 / 2321683 |
| large / search | 5 | 85 / 81 | 40.81 / 31.00 | 286.46 / 276.10 | 15.85 / 16.23 | 9 / 1335408 |
| large / graphics | 5 | 150 / 125 | 42.16 / 36.60 | 256.82 / 251.76 | 15.52 / 15.28 | 19 / 2221597 |
| small / tabs | 5 | 200 / 113 | 49.00 / 32.57 | 228.42 / 229.55 | 13.76 / 14.04 | 23 / 6417 |
| small / search | 5 | 113 / 97 | 44.32 / 43.08 | 234.67 / 232.28 | 14.33 / 16.03 | 9 / 3530 |
| small / graphics | 5 | 200 / 150 | 59.81 / 49.12 | 231.16 / 230.09 | 15.96 / 16.28 | 19 / 5870 |

The frame benefit is reproducible under the primary criterion, but sparse Search event-processing delay increases 11.82% (14.33 / 16.03 ms), beyond the 10% guard. No further expansion is allowed. This processing metric is not physical input-to-display latency, and these results do not establish a causal Search slowdown from removing blur. The precommitted conservative gate nevertheless rejects retention. No waiver was requested.

The sole remaining experiment is number 1, so reverse-order restoration removes it. With zero accepted candidates, exact equality with the initial runtime/config fingerprint is the stopping condition; benchmarking the identical binary against itself would not establish a code speedup. Earlier approved static header/navigation backdrops are already part of that initial fingerprint and remain. No new graphics performance improvement will be claimed for the final unchanged runtime.

Evidence: cumulative/results.json, results-three-pairs.json, protocol.json, apks.json, source-equivalence.json, capture-audit.json, adoption.json and native gfinal-* summaries, raw frame/memory files and metadata-only JS/request logs. Existing g1-scrolltrace-before/after Perfetto diagnostics concern the provisional Fab source; per-filter native costs were not separately quantified for the rejected candidates. Separate cold-launch diagnostics and final source/normal APK checks follow below when complete.

## Final source/check status and live-verification interruption

All six candidates are restored. `final-source.json` confirms 221/221 initial runtime/config hashes match. The independent Calendar status-icon regression and DeleteConfirmation missing-context mock repair remain in checks only; no assertions were removed. Typecheck and 92 Jest tests / 21 suites pass. Focused checks: 92/107, no newly failing files versus the 16-failure baseline, with DeleteConfirmation repaired. The remaining 15 failures and complete output are in final-check-summary.json and final-parity-results.json. Clinical/store/read/cache/activity/search/gallery checks that pass are recorded in that full sweep; partialSaves remains a baseline failure.

Separate three-pair cold diagnostics for the rejected Fab candidate passed clock/frame/event validation: Android cold TotalTime median 3052 / 2258 ms, accessibility-confirmed first-interaction upper bound 11796 / 10576 ms, PSS 158.57 / 153.30 MiB, and identical 20 mocked requests / 1374594 response bytes. These are diagnostics for the rejected candidate, not a speedup retained in the final source. The interaction upper bound includes automation/polling overhead. Raw evidence: cumulative/cold-results.json and native/gfinalcold-*.

The fixture web export passed (1149 modules); Metro recovered from an old cache deserialization error with a full crawl. Playwright could not connect because its Chrome extension is absent. The installed Computer Use fallback then reported physical Escape and required stopping. No new extension/tool was installed. Browser live, final native normal-app UI/crash verification and physical/iOS checks are incomplete. The temporary localhost preview server was stopped.

A normal x86/x86_64 local release build was started from the restored source with the existing signing and Google configuration. Its completion, final APK hash/flags/configuration, installation and normal authentication have not been verified at the interruption. Both emulator installations still contain QA fixture APKs; the original API30 emulator is stopped, while API35 was the last active target. Real app data and backend records were retained. Normal app restoration using a signed install-r remains required before ordinary use. No credentials are needed until that normal build is installed and its actual sign-in screen is observed.

## Resumed normal verification - 11 November 2026

The interruption status above is historical. Normal APK completion, signer, flags, ABIs, fixture exclusion, Google configuration and source marker were verified. Signed install-r restored existing sessions on both emulators without credential entry or storage clearing. API35 Home/Health/Growth/Nutrition/Calendar, Add open/cancel, unsaved Search typing/keyboard and return Home were observed. API30 normal cold Home and crash audit passed. Initial API35 startup required Retry once; its cause remains unisolated. Full metadata, APK identity and limitations are in [the rendering/redraw pass](PERFORMANCE_REDRAW.md). No new graphics speedup was retained.
