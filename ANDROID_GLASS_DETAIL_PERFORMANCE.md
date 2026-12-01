# Android glass-detail performance experiment - 9 November 2026

## Decision and implementation

**Rejected under the agreed performance gate; pre-pass graphics restored.** The candidate simplified Android header-button and azure global + button decorations to a gradient face, thin rim and one crisp highlight, removing their filtered reflections/masked or clipped optical layers. It retained icon assets and all plus artwork, button dimensions/placement, shadows, existing animation wrappers, durations/easing/springs, press feedback, reduced-motion handling, callbacks and accessibility. The FAB's live backdrop blur and default appearance, existing static Android header/navigation backdrops, and iOS/web graphics were unchanged.

The candidate demonstrated a repeatable button-sequence frame benefit, but large-history Search JS delay and sparse tab/scroll frame p95 failed the regression limits. There were no borderline results requiring expansion to five pairs. No exception was assumed from the previous blur experiment. [Decision record](.cache/performance/detail-pass/adoption.json).

Both runtime components and their focused checks were restored byte-for-byte to their pre-pass snapshots. [Restored hashes](.cache/performance/detail-pass/restored-source.json). The [candidate patch](.cache/performance/detail-pass/candidate.patch), component/test snapshots and QA APKs remain available locally for review. The only retained implementation addition from this pass is the fixture-only graphics benchmark sequence and its explicit fixture-APK allowlist. Production interfaces, data/cache/auth/clinical logic and native configuration were not changed.

## Matched protocol and results

Fresh before/after x86_64 release/profileable APKs used the candidate fixture entry in both phases, built from the same current production source except the two rendering changes. They did not use the legacy optimization baseline. All four APKs were verified non-debuggable/profileable with the same existing signing certificate. [APK hashes, signer and flags](.cache/performance/detail-pass/apks.json).

Device: BabyBook_Google_API_35, Android 15/API 35 x86_64, GPU host, 1080x2400, density 420, font scale 1. Three alternating before/after pairs per fixture size: 20 or 7500 records per child, two children. Twelve fixture sessions and 36 scenario captures completed. Controlled API/storage/notification synchronization were mocked; no real medical/account writes, share issuance or mark-read actions were tested. No builds, source tests or second emulator overlapped headline captures.

Scenarios: five-tab traversal with scrolling; broad Search typing with complete 14/5624-result assertions; three repetitions of Search/Back and Add/Cancel. Primary acceptance required >=10% improvement in median frame p95 or relative jank for tabs or button interactions, with the same direction in at least two of three pairs. A >10% median regression in p95, jank, JS delay or PSS in any measured cohort rejected adoption.

Medians of the three runs per phase:

| History / scenario | n/phase | Frame p95 ms | Jank % | JS event delay ms | PSS MiB |
| --- | --- | --- | --- | --- | --- |
| large / tabs | 3 | 200 -> 200 | 55.31 -> 54.93 | 15.93 -> 14.54 | 247.94 -> 254.19 |
| large / search | 3 | 81 -> 85 | 38.81 -> 38.76 | 13.10 -> 17.75 | 282.37 -> 283.62 |
| large / graphics | 3 | 200 -> 150 | 42.92 -> 41.37 | 15.55 -> 16.16 | 251.24 -> 245.94 |
| small / tabs | 3 | 200 -> 250 | 49.30 -> 45.87 | 14.89 -> 13.17 | 222.36 -> 232.07 |
| small / search | 3 | 101 -> 101 | 44.04 -> 43.75 | 16.14 -> 12.72 | 230.72 -> 227.77 |
| small / graphics | 3 | 300 -> 250 | 61.72 -> 53.99 | 16.44 -> 14.77 | 229.72 -> 225.96 |

Button-sequence p95 improved 25% for large and 16.7% for sparse histories. Large tab p95 was unchanged. Sparse tab p95 worsened 25%; large Search JS delay worsened 35.50%. Memory changes did not breach the gate. These are mixed-event JS processing delays, not physical tap-to-present times, and native histogram percentiles are coarse. The measured regressions do not establish their individual causes.

[Complete per-run data](.cache/performance/detail-pass/results.json), [runner](.cache/performance/detail-pass/run.cjs), [analysis](.cache/performance/detail-pass/analyze.cjs). Raw summaries, native framestats and sanitized JS logs are under .cache/performance/native/detail-{large|small}-{before|after}-{1|2|3}[-header|-graphics]-{tabs|search|graphics}/. Each session has complete.json and all-js.json. PowerShell treated adb progress on stderr as a wrapper error; all scenario child statuses, twelve completion markers and the runner's final completion marker were verified rather than relying on that wrapper status.

Mock requests initiated within capture windows and ASCII response bytes (not real network transfers):

| History / scenario | Requests before / after | Bytes before / after |
| --- | --- | --- |
| large / tabs | 21 / 21 | 1,933,818 / 1,933,818 |
| large / search | 9 / 9 | 1,335,408 / 1,335,408 |
| large / graphics | 19 / 19 | 2,221,597 / 2,221,597 |
| small / tabs | 21 / 20 | 5,377 / 4,774 |
| small / search | 9 / 9 | 3,530 / 3,530 |
| small / graphics | 19 / 19 | 5,870 / 5,870 |

Sparse tab counters differ by one read/603 bytes in the window medians; boundary/cache-expiry timing can vary. This pass changed no read policy. No counters were normalized to fabricate equality.

## Drawing evidence and checks

The installed Android SVG renderer contains intermediate-bitmap work in filter rendering and mask/layer composition. Removing those paths is a plausible local drawing saving. The repeated button-sequence improvement supports a scoped graphics benefit, but this experiment does not establish these decorations as the dominant app bottleneck or demonstrate an acceptable overall speedup. Remaining backdrop, SVG, shadow and JS costs were not separately isolated.

Separate diagnostic single-scroll traces were collected [before](.cache/performance/native/detail-scrolltrace-before/trace.perfetto-trace.gz) and [after](.cache/performance/native/detail-scrolltrace-after/trace.perfetto-trace.gz). Bounds were obtained before tracing; these captures are excluded from headline results. No per-filter millisecond attribution is claimed.

Inspected the fixture [candidate light Home](.cache/performance/detail-pass/after-light.png), which retains the icons, blue +, circular shapes and placement with deliberately simpler details. A [baseline light capture](.cache/performance/detail-pass/before-light.png) is also saved. Full native dark/pink, narrow/large-font and start/intermediate/release motion certification was not completed after rejection. The tests preserve the original iOS/web expectations, exact press parameters, cancellation, reduced-motion and cleanup coverage; candidate-specific checks assert removal of Android filter/mask/clipping nodes and unchanged plus artwork/geometry.

Candidate and restored source: 92 Jest tests / 21 suites passed, typecheck passed, and focused header/FAB checks passed. [Candidate Jest](.cache/performance/detail-pass/jest.log), [restored Jest](.cache/performance/detail-pass/jest-restored.log), [candidate typecheck](.cache/performance/detail-pass/typecheck.log), [restored typecheck](.cache/performance/detail-pass/typecheck-restored.log). The broader candidate parity run remained 91/107, with the same 16 pre-existing failures as the previous pass. [Parity log](.cache/performance/detail-pass/parity.log). Clinical/growth/feeding checks passed in that run; no clinical implementation was changed. No unrelated lint cleanup was performed.

## Final normal APK and platform status

The rejected fixture APKs are not installed as the final app. The existing verified normal x86_64 APK was restored on API 35 with install-r and its installed SHA-256 checked: 75953a9b63c1ea0f0f52240ab5bf3757fc28b60fe45ca8dcc08c27c68b13cbb9. Its process remained alive with zero new crash-buffer lines; its first launch reported UNKNOWN and its normal UI was not certified before shutdown. [API 35 restoration](.cache/performance/detail-pass/emulator-5556-normal.json).

The original Pixel_6_API_30 emulator remains running with its saved normal x86 APK, verified SHA-256 6eb94fe2192a309617b17c580e46c68a04eb26b006c81510648cf8131377a20b. The first launch reported UNKNOWN. An ordinary force-stop/relaunch then reported COLD/3521 ms; Android's own display capture showed authenticated Home, with zero new crash-buffer lines and no credential entry. Windows capture returned black even though Android rendered Home; this is a capture-path limitation. The private diagnostic image was removed after inspection. [Final normal audit](.cache/performance/detail-pass/normal-final.json), [cold launch](.cache/performance/detail-pass/normal-retry-launch.txt). This is functional verification, not a new launch-speed comparison. Existing normal APK release/non-profileable verification is linked in [the retained static-blur report](ANDROID_BLUR_PERFORMANCE.md).

All real records, sessions and signing were preserved. Only verified untracked generated android/app/build output was removed after its APK matched the saved artifact, to free disk space. Source, vendor code, APKs and traces were preserved. The verified task-created B: build mapping was removed. No sibling project, dependency, database, deployment or paid cloud build was changed. No new normal/distribution APK was built for the rejected candidate.

Physical-device and live iOS/browser checks were not performed. No new frontend change remains installed or in production source from this experiment; full visual/motion parity of the rejected candidate is unverified. Emulator results do not establish phone performance or stable 60 FPS.
