# Growth and Nutrition performance closeout — 11 November 2026

> Historical performance checkpoint: a later Milk filter placement fix and newer API30 APK are documented at the top of [VERIFICATION.md](VERIFICATION.md). Source/APK hashes and measurements below describe this performance pass before that UI change; performance was not remeasured for the placement fix.

This pass is closed with **no overall performance acceptance pass**. The final source retains the explicitly requested removal of the three Growth graph reveals and Weight/Height/Head count-ups. Growth's dispatch-to-layout-commit median improved 20.3% in the clean large-history ablation, but native frame p95 did not improve and JS event delay regressed. Nutrition has no retained optimization from this pass.

The calculation/deferred-content/model-cache/motion candidates and final month-label/Android-backdrop combination were restored after failed or incomplete acceptance. Their gains must not be described as shipped improvements. Existing accepted navigation/header static backdrops, API/store work and unrelated changes remain.

## Final source

Only GrowthMeasurementsCard.js and GrowthVisuals.js differ from this pass's initial runtime checkpoint. The card passes animateLine={false} to the three measurement charts; other shared-chart callers retain animation. The summary uses selectable Text with the same final strings, units, styles and artwork instead of three count-ups. Colors, icons, layout, shadows, press feedback and other motion remain.

All 221 runtime/config hashes match .cache/performance/tab-work/final-source.json and the independently built static-stage checkpoint. Restoration asserted candidate hashes before copying exact backups. Decision/source proof: .cache/performance/tab-final/decision.json, closeout.cjs and final-evidence.json.

No retained cache/TTL/model change, record truncation, deferred empty state, global native-driver substitution or Nutrition motion change was added. Existing clinical calculations, history, stale-response guards, optimistic updates, session/child isolation, failed reads, pending saves, delete protection, exports, QR and reminder semantics are preserved. No real medical write, share issuance, mark-read action, account change, new dependency, signing change, vendor edit, database wipe, deployment or paid build was used.

## Matched release results

All measurements below use BabyBook_Google_API_35/emulator-5556, Android 15/API35, x86_64, host GPU (RTX3050/OpenGL translator), 1080×2400, density420, font1 and animation scales1. Both sides are nondebuggable profileable local release APKs, ordinary React renderer, Hermes/New Architecture and the same signer. Signing key type was not used to infer debuggability. Fixtures mock API/storage/notifications: 7,500 synthetic records per child, 15,000 total; sparse cohorts use 20 per child, 40 total.

Medians are three alternating paired runs per side. Dispatch-to-layout-commit and JS event-processing delay are different metrics; neither is physical tap-to-presentation. Frame p95 is Android's coarse gfxinfo histogram. Mock response bytes are not hosted wire traffic. Cold and warm scenarios are separate. Builds/heavy CPU checks did not run alongside headline timing.

### Retained static Growth behavior

| Scenario/metric | Before | After | Change | Sample count/evidence |
| --- | ---: | ---: | ---: | --- |
| Growth dispatch → layout commit | 89.45 ms | 71.26 ms | **−20.3%** | 3 pairs; tabclean all-js.json |
| Nutrition commit (unchanged source, diagnostic) | 316.54 ms | 348.88 ms | +10.2% | Same traversal; no Nutrition gain |
| Home/Health/Growth/Nutrition/Calendar + scroll frame p95 | 200 ms | 200 ms | 0% | 3 pairs; 292–322 frames/run |
| Traversal janky frames | 50.65% | 47.52% | −3.13 percentage points | Same native windows |
| Traversal JS event-processing delay | 12.24 ms | 14.58 ms | **+19.1%; failed guard** | 16 events/run |
| End-of-traversal PSS | 263.48 MiB | 266.50 MiB | +1.15% | 3 samples/side, not a leak test |
| Mock requests / response bytes | 23 / 2,321,683 | 23 / 2,321,683 | unchanged | Route count/size audit |
| Separate cold Android TTID | 1,853 ms | 1,944 ms | +4.9% | 3 COLD launches/side, not app readiness |

Raw prefix: .cache/performance/native/tabclean-large-*. Aggregate/clock/route evidence: .cache/performance/tab-work/clean-static-results.json, clean-static-audit.json, final-clean-numbers.json and tabclean-*-cold.txt. Control candidate-g1-before.apk and candidate-tabs-static-growth.apk identities were verified against the frozen SHA-256 allowlist. The retained change has no complete sparse performance acceptance. It remains as the requested functional behavior, **not a waiver or whole-app speedup claim**.

### Final combined candidate — rejected

This separate trial added fixed English month-name lookups and two already-reviewed Android backdrop fallbacks to static Growth. All three additional runtime changes were reverted.

| Large-history scenario | Frame p95 before → after | Jank before → after | JS event delay before → after | PSS before → after | Mock requests / bytes per side |
| --- | --- | --- | --- | --- | --- |
| Tabs + scroll | 400 → 250 ms | 97.11 → 92.42% | 15.65 → 15.54 ms | 250.96 → 256.84 MiB | 23 / 2,321,683 |
| Broad Search while typing | 200 → 150 ms | 92.99 → 95.48% | **14.44 → 16.27 ms (+12.7%)** | 268.25 → 268.95 MiB | 9 / 1,335,408 |
| Date wheel open/scroll/cancel | 450 → 400 ms | 90.83 → 92.60% | 14.21 → 15.20 ms | 260.73 → 261.71 MiB | 12 / 833,601 |

Three large-history pairs completed, 18 warm windows. Growth commits were 108.82→75.62 ms; Nutrition 372.82→151.94 ms. These gains do not override the Search guard failure and do not describe the retained APK. Do not combine absolute results from separate trials/boots.

Windows lost AC power and entered Application API sleep during the sparse cohort; subsequent emulator logs showed lost/preempted graphics contexts. The entire incomplete sparse cohort was archived under tab-final/excluded-power-sparse. A data-preserving emulator restart cleared observed renderer errors, but the first recovered control cold-interaction probe timed out. The full protocol, including near-threshold expansion, was **not completed**. Further resampling stopped; the unaccepted candidate was rejected, not approved.

Valid raw data: .cache/performance/native/tabfinish-large-*. Aggregates: tab-final/results.json and capture-audit.json. Cold launch and semantic Health-confirmation upper bounds are separately saved under tabfinish-large-*-*-cold-interaction/{launch.txt,probe.json}; accessibility polling is not presentation latency. final-evidence.json verifies all 24 valid static/combined warm APK identities. Missing sparse analyzer values are not measured regressions.

Earlier full deferred/model, focused and month-only trials failed their guards and were restored. Archives remain under tab-work and tab-months. Earlier captures followed by GPU corruption/app/system ANRs are provisional/excluded, not confirmed speedups. No source fix for the emulator fault is claimed.

## Attribution and remaining cost

Separate profiling-renderer/ART diagnostics are not headline release comparisons. Nested React profiler events numbered 335→299; long tasks 34→31, but their median was 134.60→156.37 ms and maximum 438.02→532.77 ms. Fewer events do not establish faster input. Component durations and window-filtered metadata are in tab-final/final-evidence.json.

The static after ART trace contains 94 DateTimeFormat constructor samples/about 1,090.66 ms inclusive sampled CPU and 129 RenderableView.render samples/about 1,983.01 ms (control render:191/about3,580.89 ms). Nested inclusive timings must not be summed; these samples do not isolate Gaussian-filter cost. Repeated Intl construction and native SVG/text drawing remain substantial costs. Removing graph animation reduces competing Growth work, while these remaining costs explain continuing stalls. The month-label experiment addressed the formatting hotspot but failed overall device guards.

ART: .cache/performance/tab-work/{before,after}-methods.trace and .trace.json. React/long tasks: .cache/performance/native/tabprof-{before,after}-tabs/all-js.json. Perfetto: tabprof-{before,after}-foreground-foreground/trace.perfetto-trace.gz. Full GPU SQL analysis was unavailable; raw traces remain. scripts/performance-check.cjs current-only CPU diagnostics are not mobile before/after proof.

## Verification and limitations

Final source: Jest **21 suites/92 tests passed**; typecheck passed. Focused checks **93/108**, the same 15 baseline failures, no new failures. This includes relevant store, readDedup, cacheNavigation, apiActivity, Search/gallery, date/calendar, clinical/growth/feeding and animation/form checks. The retained date-reference regression has 694 assertions covering months, early/leap/century years, three time zones and custom callbacks; its runtime optimization was reverted.

Growth regression covers six themes, real/empty/partial static values, selectable text, unchanged controls and viewer isolation. NutritionMotion regression verifies the original driver/duration, interruption, immutable starting heights, reduced motion, stale completion and cleanup; no motion optimization remains.

Existing failures: Auth, MemoryDetail, SetupChecklist, recordActions, SettingsControls, ViewProfile, ActiveShareCodeItem, EntriesButton, FeedingTodayCard, Field, IllnessesConditionsCard, ImmunizationRecordsCard, NeedsAttentionCard, RecordIcon and partialSaves. These are not all cosmetic failures or a clean check pass. Full lint was not rerun/cleaned up or claimed passing.

Static-build native checks covered tabs, long scrolling, child switching, foreground refresh, gallery pagination (1,874 total, 10→20 displayed with remaining accessible), forms open/cancel, sheets expand/collapse, keyboard focus/Back and cancellation. Fixtures mock notification synchronization. Evidence: native/tabfinal-{child,foreground,gallery} and tabfreshforms-large-{before,after}-1.

Growth boy/girl light/dark, 320dp, font1.5 and reduced-motion evidence: tab-work/etab/visual-emulator-5556. Settings were restored. Control comparison establishes existing narrow/large-font wrapping/header crowding; this remains a limitation.

Native recordings/start/intermediate/settled frames: tab-work/etab/growth-motion-emulator-5556. All three settled graphs/values were inspected. Capture timestamps are approximate visual evidence, not latency timing. An unready1.8s frame was preserved separately; settled comparisons use3.2s. One overscroll/encoding frame is not evidence of flawless rendering.

Browser verification is unavailable by the user's direction after the missing Chrome extension. Physical Android/iOS are unavailable. Native success does not establish web parity or midrange-phone suitability. Real clinical writes/exports/shares/reminder delivery remain excluded; mocked checks are not production end-to-end proof.

## Normal APK and installation status

Normal APK: .cache/performance/native/normal-current-tabs-final.apk.
SHA-256: 0b0c88ba20d8153515056870f7aa6f42a03c09e369405d37864c6d435f66e7b7.
Signer SHA-256: fac61745dc0903786fb9ede62a962b399f7348f0bb6f899b8332667591033b9c.

Nondebuggable, **nonprofileable**, ordinary renderer, x86+x86_64. Existing Google configuration is present; fixture/BBPERF markers are absent. Build metadata/restored 221-file source checkpoint match the static stage. Verification: tab-final/normal-verification.json and final-evidence.json.

This is a normal emulator release APK using existing test signing, **not an ARM production/distribution APK**. No EAS/paid build was started. Both emulators are restored using adb install -r, preserving saved sessions and records.

API35: first normal launch returned timeout/UNKNOWN and reached existing Retry. Retry recovered Home; repeat launch reported COLD/2,667ms. Home, Growth and Nutrition were inspected in the normal saved session, then Home restored. Same process remained; no new BabyBook+ crash or app/system ANR/renderer error was found. The crash buffer contained36 other lines without this app; it was retained. This recovery is not a startup fix/performance result. Public backend health returned HTTP200 in408ms (one sample).

API30: normal install and COLD launch passed (3,698ms); saved Home session restored without credentials. Growth and Nutrition were inspected with saved records, then returned to Home. The post-navigation audit found the same process and zero new crash-buffer lines. Final COLD relaunch passed (3,220ms); Home restored, same process, zero new crash-buffer lines or app/system ANRs. These normal-app launches are functional checks, not a release speed comparison. API30 remains available on normal Home; API35 was closed after its normal Home verification. The verified task-owned B: build mapping was removed.

Final device audit files are in .cache/performance/tab-final/emulator-*-normal-* and final-status.json. Neither fixture results nor compilation establishes an overall optimization pass. The retained outcome is the requested static Growth behavior, a measured Growth commit benefit, and unresolved broader performance limits.

