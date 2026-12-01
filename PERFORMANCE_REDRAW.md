# Growth and Nutrition date-formatting validation - 11 November 2026

Validation is complete. **The candidate was rejected and restored**: large-history tab/scroll native frame p95 increased from 200 to 250 ms (+25%), exceeding the frozen +10% regression guard. Growth navigation commits improved, but this was not an overall responsiveness win. Earlier approved static header/navigation backdrops and all pre-experiment work remain.

## Scope and decision

The shared NutritionDateFilter calculated each endpoint caption twice per render, including hidden fields. The candidate calculated each caption once and lazily shared one month formatter within that render, without caching across renders/timezone changes. Callers include Growth, Nutrition, milk analytics, solid foods and the professional viewer. Source-reversal proof confirms unchanged JSX layout, handlers, styles, date helpers and motion: .cache/performance/redraw/candidate-source-proof.json.

The protocol was frozen before implementation in redraw/protocol.json: at least 10% median improvement in Growth or Nutrition navigation commits with majority paired wins, and no >10% median regression in scene frame p95, jank, JS event-processing delay or PSS. Three alternating pairs were collected per history size. Sparse Growth's initial 8.20% improvement triggered the required expansion to exactly five pairs. No numerical gate was waived or further sampling added. Initial 36 and final 48 windows are preserved separately in results-three-pairs.json and results.json with their clock/request audits.

Both candidate production source and test were restored byte-for-byte from experiment checkpoints. All **221 runtime/config fingerprints match** the pre-experiment source (redraw/final-source.json). This preserves existing uncommitted work rather than resetting Git. Candidate source/tests remain private evidence in redraw/after/. No production optimization from this pass is retained. QA-only profiling instrumentation remains; flag-off transform-path equivalence and unchanged QA entry are verified in instrumentation-scope-proof.json.

## Matched Android measurements

Device: **BabyBook_Google_API_35 / emulator-5556, API35, x86_64, host GPU,1080x2400, density420, font1, motion1**. Both builds are nondebuggable, profileable release, ordinary renderer, same signer, Hermes/New Architecture unchanged. No debug-versus-release comparison. Only one emulator ran; builds, tests, recordings and other UI work were excluded during captures. Each install retained storage, used mocked network/storage/notifications and warmed to checked common Home geometry.

Large: two synthetic children with 7500 records each. Sparse: 20 each. No medical saves, deletion, share issuance, mark-read, account changes or hosted fixture writes. Tabs cover Home, Health, Growth, Nutrition, Calendar and long-screen scrolling. Search types f/i/x, checks all 5624/14 matches and scrolls. Dates perform three Growth filter/wheel scroll/cancel cycles with unchanged parent dates. Separate native caption/cancel checks cover both Growth and Nutrition on both builds.

### Navigation dispatch to React layout commit

These are JS commits, **not physical tap-to-presentation latency**.

| History | Tab | Runs per build | Before ms | Candidate ms | Change | Paired improvements |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Large | Growth | 3 | 88.34 | 67.09 | -24.06% | 3/3 |
| Large | Nutrition | 3 | 339.47 | 379.41 | +11.77% | 0/3 |
| Sparse | Growth | 5 | 52.90 | 46.65 | -11.81% | 4/5 |
| Sparse | Nutrition | 5 | 424.21 | 410.70 | -3.19% | 3/5 |

### Frame, input, memory and request guards

Cells show **before → candidate**. Native p95 uses Android's coarse histogram buckets; jank is Android's janky-frame percentage. JS delay is median event-processing delay, distinct from navigation commits and physical input latency. PSS is post-scene proportional resident memory. Requests/response bytes are fixture metadata, **not hosted wire traffic**; they were unchanged between builds.

| History / runs per build | Scenario | Frame p95 ms | Jank % | JS delay ms | PSS MiB | Mock requests | Mock bytes |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Large / 3 | Tabs + scroll | 200 → 250 | 57.84 → 57.52 | 12.50 → 12.36 | 255.27 → 251.88 | 23 → 23 | 2321683 → 2321683 |
| Large / 3 | Search | 101 → 93 | 42.80 → 41.25 | 17.87 → 15.51 | 287.01 → 290.48 | 9 → 9 | 1335408 → 1335408 |
| Large / 3 | Dates | 250 → 250 | 55.03 → 53.01 | 15.08 → 15.89 | 276.02 → 273.08 | 9 → 9 | 833514 → 833514 |
| Sparse / 5 | Tabs + scroll | 300 → 300 | 69.10 → 70.21 | 14.46 → 14.01 | 225.95 → 224.83 | 23 → 23 | 6417 → 6417 |
| Sparse / 5 | Search | 125 → 125 | 66.86 → 68.05 | 16.25 → 15.00 | 230.09 → 229.19 | 9 → 9 | 3530 → 3530 |
| Sparse / 5 | Dates | 300 → 300 | 74.75 → 74.50 | 15.76 → 15.26 | 228.92 → 222.13 | 9 → 9 | 2400 → 2400 |

The Growth target passed, but the large tab/scroll p95 guard failed. Sparse frame regressions seen after three pairs did not remain in fixed-five medians; both sets are retained. This supports rejecting the candidate under the agreed rule, not claiming formatting alone caused every frame difference. Substantial emulator jank remains. Neither mid-range physical-phone suitability nor stable 60 FPS is established.

### Evidence and reproduction

Paths are relative to this repository. redraw/ means .cache/performance/redraw/; native/ means .cache/performance/native/. These ignored artifacts are local evidence, not committed portable fixtures.

- redraw/results.json: 48 individual scene rows, paired navigation values, median guards, request counts/bytes and final keep: false. capture-audit.json: 48 successful clock/request audits. The analyzer self-check covers gains, guards, borderline expansion and fixed-five stopping.
- native/datefmt-{large|small}-{before|after}-{1..N}/all-js.json: metadata-only events/marks. Search adds the -header tag; dates add -dates. Corresponding *-tabs, *-header-search and *-dates-dates folders contain frames.txt, js-metrics.jsonl, summary.json, memory-before.txt, memory-after.txt and clocks/config. N=3 large, N=5 sparse.
- redraw/run.cjs, analyze.cjs, run.log, run-small-extra.log: fixed alternating order, geometry/hash checks and all completed captures. The old small APK built during rollback is source-unverified and excluded. Only fresh candidate-small-redraw-validated.apk was measured.
- redraw/apks.json: all six control/candidate diagnostic/headline APK hashes and release flags. Large control/candidate hashes start10f0bd3c/878e7288; sparse967eb0d1/adb97c95. Controls match initial source, not an intermediate graphics candidate.

## Separate attribution captures

Profiling-renderer/native sampling overhead excludes diagnostic results from headline acceptance. Before/after warm traversal, foreground refresh and passive Home were captured with component Profiler boundaries and payload-free inbox-publication marks. Six windows pass clock checks in before-components.json and after-components.json. ART traces: redraw/{before,after}-methods.trace and parsed JSON. Native foreground traces: native/rdprof-{before,after}-foreground-foreground/trace.perfetto-trace.gz; their folders retain frame/memory/JS summaries.

Results were mixed: Nutrition inclusive React actualDuration 1573.25 → 2792.99 ms (19 → 16 callbacks); Growth 473.66 → 654.12 ms. Sampled DateTimeFormat constructor entries 85 → 96, inclusive sampled CPU 1099.71 → 1758.02 ms. SVG RenderableView.render inclusive sampled CPU 4349.74 → 4953.38 ms. Nested inclusive durations overlap and cannot be summed; sampled entries are not complete invocation counts. One diagnostic run cannot establish a code regression. Substantial JS/native work remains, and reducing formatter calls did not resolve overall responsiveness.

Before passive Home had two inbox publications correlated with two Dashboard callbacks totaling 34.80 ms, with zero native frames. This does not prove costly native redraws. No blanket memoization, screen keep-alive, longer TTL or graphics removal was inferred.

## Functional, visual and clinical verification

- Candidate regression first failed with four formatter operations, then passed with one lazy formatter per render. It covers visible/spoken captions, four contexts, UTC/Manila/Los Angeles/Apia changes between renders, leap/skipped dates, invalid/missing endpoint laziness, presets, saved child/draft/cancel/apply state and original snapshots. Candidate tests are preserved privately after restoration.
- Native control/candidate Growth and Nutrition captions were identical. Picker cancellation preserved both endpoint captions; processes survived with no new app crash lines (redraw/caption-preflight.json). All four caption-{before,after}-{growth,nutrition}.png files were inspected. This is settled-state/cancellation evidence, not full motion timing or pixel parity.
- Precheck failures exposed an obstructed Nutrition trigger and hidden/invalid accessibility bounds; only automation was corrected. Inspection also found an existing Nutrition filter clipping issue when opened low on screen. Scrolling the trigger higher allowed both builds' checks. No unrelated layout fix was bundled; failed logs and clipping screenshot remain.
- Final restored source: typecheck passes; Jest **21 suites/92 tests pass**; full focused parity **92/107**, the same 15 baseline failures and no new failures. Evidence: final-checks.json, final-{jest,typecheck,parity}.log, final-parity-results.json. Passing checks include store/dedup/freshness/navigation/API activity, search/gallery, dates/filter/picker/reveal/motion/forms, feeding and WHO/clinical calculations. Mock/source checks do not establish live medical-write correctness.
- Existing failures: Auth, MemoryDetail, SetupChecklist, recordActions, SettingsControls, ViewProfile, ActiveShareCodeItem, EntriesButton, FeedingTodayCard, Field, IllnessesConditionsCard, ImmunizationRecordsCard, NeedsAttentionCard, RecordIcon, partialSaves. Assertions were not deleted; unrelated cleanup was excluded.

The candidate web fixture export passed earlier; **live browser verification remained unavailable**: missing Playwright Chrome extension, unavailable in-app browser host and Computer Use unable to confidently establish Chrome's URL. The user explicitly instructed "Browser unavailable; finish native checks". No guard was bypassed or extension installed.

Because the candidate was rejected, its additional adoption matrix (start/intermediate/settled native motion, every theme, narrow width, large fonts, reduced motion) was not completed or claimed as passed. Physical Android and iOS were unavailable. No repeated cold-launch optimization comparison was part of this targeted warm-navigation experiment.

## Final normal APK and restoration

All 221 runtime/config hashes match the existing normal APK's pre-experiment source, so the verified normal APK is reused without rebuilding a rejected candidate.

APK: native/normal-current-graphics-final.apk
SHA-256: 02bc398dd246e0dc6207ffb074476fa67f147837bc473ea81d7cceb46e51a884
Signer SHA-256: fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c

It is **nondebuggable, nonprofileable**, x86+x86_64, Google public configuration present, fixture markers absent. Signing-key type was not used to infer debuggability. This is a normal emulator APK, not an ARM physical-device distribution build. redraw/final-normal/normal-verification.json and final-source.json record APK/source checks. In-place install-r retains signing and user storage. No new packages, vendor patches, storage wipe, deployment or paid cloud build.

API35 final restoration: first start returned Android timeout/UNKNOWN (10361 ms wait), reaching StartupGuard Retry. This also happened before the experiment and is not counted as a successful cold launch. Retry restored the saved session; unauthenticated hosted health returned 200/565 ms. Follow-up cold launch COLD/3543 ms reached Home; normal Growth and Nutrition were inspected, then Home restored. No credentials were required; fresh Google credential exchange was not tested. Final bounded crash audit: same live process, 32 new other-process crash-buffer lines, no BabyBook+ marker. Evidence: redraw/normal-first-start-timeout.txt, final-health.json, final-normal/emulator-5556-normal-*. The initial startup failure's cause is **not isolated or fixed** by this formatting experiment.

API30 final restoration: Pixel_6_API_30 / emulator-5554, API30 x86, same normal APK installed in place and installed hash verified. Cold launch COLD/3486 ms restored the saved session directly to Home, visually inspected using Computer Use. Final crash audit: same live process, zero new crash-buffer lines, no app marker. Evidence: redraw/final-normal/emulator-5554-normal-*. No credentials or account/record changes were needed. These single restoration launches use different saved data and are not a performance comparison.

The task-owned API35 emulator was closed only after its normal APK/hash/Home/crash checks. The original API30 normal app is left available on Home. Prior restoration evidence remains in redraw/previous-normal/. Temporary fixture XML/runner screenshots were removed from the device; saved user data and measurement artifacts remain. The task-owned B: build mapping is removed after verifying its exact workspace target; cleanup metadata is in redraw/final-cleanup.json.
