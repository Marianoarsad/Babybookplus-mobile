# Android navigation/header blur experiment

Decision: **retain static Android surfaces by explicit user exception**. The candidate produced substantial graphics gains but narrowly exceeded the input-delay regression limit. After reviewing the 14.62 → 16.09 ms result and 62–75% frame-p95 reductions, the user explicitly chose “Retain static surfaces.” The strict gate result remains failed in the raw results; it has not been relabeled as passing.

Only the Android backdrop in TabBar and GlassHeaderButton changed. Static opaque bases used the existing pageGradient[1] theme values beneath unchanged gradients, SVG reflections, rims, shadows, icons and motion. iOS/web retained their original treatment. The FAB and modal blur remained unchanged. No dependencies, clinical logic, cache behavior or backend contracts changed.

## Protocol

Fresh before/after non-debuggable release/profileable x86_64 APKs built from the same current optimized source, using the candidate fixture phase in both builds. The legacy baseline overrides were not used. Android 15 / API 35, BabyBook_Google_API_35, GPU host, original size/density/font settings. Three alternating pairs per fixture size: 20 or 7500 records per child, two children. Mocked fetch/storage/notification synchronization; no real medical/account writes. Five-tab traversal plus scrolling, then separate Search/header interaction captures. No concurrent builds or second emulator during timing.

Primary gate: >=10% reduction in median native tab/scroll frame p95 or relative jank, same-direction benefit in >=2/3 pairs for one size. Reject >10% median regression in frame p95, jank, input delay or PSS for either size/scenario. No functional or visual regression accepted. Native histogram percentiles are coarse; input delay is JS processingStart minus event start, not physical presentation.

| Fixture | Scenario | n/phase | Frame p95 ms before → after | Jank % | JS input delay ms | PSS MiB |
| --- | --- | --- | --- | --- | --- | --- |
| large | tabs | 3 | 600.0 → 150.0 | 90.6 → 51.2 | 14.4 → 12.1 | 245.4 → 242.6 |
| large | search | 3 | 150.0 → 81.0 | 43.5 → 36.8 | 15.8 → 16.2 | 288.6 → 289.7 |
| small | tabs | 3 | 650.0 → 250.0 | 84.3 → 43.6 | 14.6 → 16.1 | 231.0 → 230.3 |
| small | search | 3 | 200.0 → 101.0 | 53.9 → 44.4 | 16.2 → 17.2 | 240.0 → 231.4 |

Gain criterion: true. Regression criterion triggered: true. Full per-run values and artifact links: [.cache/performance/blur-pass/results.json](.cache/performance/blur-pass/results.json). Captures are under .cache/performance/native/blur-{large|small}-{before|after}-{1|2|3}[-header]-{tabs|search}/, including summary.json, native framestats and sanitized JS timing. Primary captures have native tracing disabled to avoid attribution overhead.

The controlled change removes two groups of live backdrop consumers while keeping their decorative layers. The repeated native frame improvement supports the live backdrop work as a substantial cost in these scenarios. It does not attribute individual milliseconds to SVG filters or establish physical input-to-present improvement. JS delay remained mixed, so this is a native drawing improvement rather than evidence that all JS contention is resolved.

Mock request counts and response bytes were unchanged in the capture windows (medians of three runs per phase). These are ASCII fixture response bytes, not real network transfers; no real notification synchronization was issued. [Per-run counters](.cache/performance/blur-pass/mock-network.json).

| Fixture/scenario | Requests before / after | Response bytes before / after |
| --- | --- | --- |
| large tabs | 21 / 21 | 1,933,818 / 1,933,818 |
| large Search | 9 / 9 | 1,335,408 / 1,335,408 |
| small tabs | 21 / 21 | 5,377 / 5,377 |
| small Search | 9 / 9 | 3,530 / 3,530 |

## Source checks

92 Jest tests / 21 suites pass; typecheck passes. Focused TabBar and GlassHeaderButton checks pass for the candidate, including six palettes, Android absence of BlurView, retained iOS/web blur, label contrast, navigation geometry, press feedback, badges, disabled state and reduced-motion cleanup. Focused lint: zero errors, two existing inline-style warnings using declared RN globals and existing hooks override. The stale header asset check was corrected for the existing 1254px shared edit asset and nine distinct assets; artwork was unchanged.

## Limits

These are emulator measurements, not physical-phone results. Android 11 already skips live blur in these controls and is not the blur-benefit acceptance device. No iOS live check or fresh Google authentication is inferred from tests. Remaining SVG filters and shared backdrop capture for the unchanged FAB can limit the benefit of removing just these blurs.

## Borderline gate result and final installation

The candidate met the graphics-gain criterion: tab/scroll p95 fell 600 → 150 ms for large histories and 650 → 250 ms for sparse histories. The failing metric is sparse tab-traversal JS event-processing delay: 14.6203 → 16.0915 ms, +10.06%. The allowed upper bound was 16.08233 ms, so the excess beyond the gate was **0.00917 ms**. This mixed-event JS metric is not physical tap-to-present latency. The graphical gain is substantial. The user explicitly accepted this documented exception rather than restoring live blur. [Adoption record](.cache/performance/blur-pass/adoption.json).

The original runtime was temporarily restored while the exception decision was pending, and its 220 production-source hashes were verified against the pre-experiment version. After explicit acceptance, the exact tested candidate components and checks were reapplied from saved snapshots. The corrected header asset checks and edit-button coverage remain. Candidate focused component checks, 92 Jest tests / 21 suites and typecheck pass. The broader candidate parity run passed 91/107; the remaining 16 failures are pre-existing checks listed in the earlier performance report, excluding the now-corrected GlassHeaderButton check.

The final source and focused checks exactly match the tested candidate snapshots: [source hashes](.cache/performance/blur-pass/retained-source.json). Both normal APKs are non-debuggable/non-profileable, retain the original signer and existing public Google configuration, and contain no fixture markers. Hermes and New Architecture remain enabled. These are emulator ABI builds, not ARM phone distribution APKs.

| Final normal APK | Installed device | SHA-256 | Evidence |
| --- | --- | --- | --- |
| [x86](.cache/performance/native/normal-current-blur-retained.apk) | Pixel_6_API_30 / emulator-5554 | 6eb94fe2192a309617b17c580e46c68a04eb26b006c81510648cf8131377a20b | [APK verification](.cache/performance/blur-pass/normal-current-blur-retained.verification.json), [installed hash](.cache/performance/blur-pass/retained-emulator-5554.json) |
| [x86_64](.cache/performance/native/normal-current-blur-review.apk) | BabyBook_Google_API_35 / emulator-5556 | 75953a9b63c1ea0f0f52240ab5bf3757fc28b60fe45ca8dcc08c27c68b13cbb9 | [APK verification](.cache/performance/blur-pass/normal-current-blur-review.verification.json), [installed hash](.cache/performance/blur-pass/retained-emulator-5556.json) |

Both approved APKs were installed with install-r and their installed package hashes verified. On the original Android 11 AVD, the first launch timed out at the startup recovery screen; Retry then returned to authenticated Home without credential entry. A subsequent force-stop and cold relaunch reported COLD, TotalTime 2768 ms, returned to Home again and had zero new crash-buffer lines. [Final launch/crash audit](.cache/performance/blur-pass/retained-normal-cold.json), [Android launch output](.cache/performance/blur-pass/retained-normal-cold-launch.txt). This single normal-app launch is a functional check, not a before/after launch-performance result. Public backend health returned HTTP 200 in 643 ms during the retry check. The initial timeout's exact cause is unresolved; it is not attributed to the surface change. Saved records, session and app storage were preserved.

The Android 15 normal APK launched COLD in 5847 ms with the app process alive. Its crash buffer contained 684 new lines with no mention of com.babybookplus; existing Google Services failures remain a device limitation. Its final normal UI was not inspected before shutdown, so this does not certify that device's normal authenticated workflow. The earlier original-APK restoration and its 2592 ms launch were interim checks and are superseded by the retained APK statuses above.

## Native visual and trace evidence

Inspected [before light](.cache/performance/blur-pass/before-light.png) and [candidate light](.cache/performance/blur-pass/after-light.png) Home captures. Candidate [dark blue](.cache/performance/native/blur-after-dark-blue.png), [dark pink](.cache/performance/native/blur-after-dark-pink.png) and [light pink](.cache/performance/native/blur-after-light-pink.png) preserve the existing palette, artwork and layout with the intended static backdrop difference. [320dp](.cache/performance/native/blur-after-narrow.png) and [150% text](.cache/performance/native/blur-after-large-font.png) captures were inspected; existing wrapped navigation labels remain. Reduced-motion tab selection/return was replayed. Original font scale 1.0, transition scale 1.0, size 1080×2400 and density 420 were restored. Complete new animation timing/presentation parity and live iOS/browser checks were not certified. The candidate was retained by explicit user exception; those verification limits still apply.

Separate short single-scroll traces completed: [before](.cache/performance/native/blur-scrolltrace-before/trace.perfetto-trace.gz), [after](.cache/performance/native/blur-scrolltrace-after/trace.perfetto-trace.gz). Fresh scroll bounds were read before enabling tracing, avoiding accessibility queries while tracing. These traces are diagnostic and excluded from the headline results. The longer blur-trace and blur-trace-clean attempts failed native accessibility/interaction checks and are excluded. The first longer attempt also overlapped source checks; it establishes no comparative timing result. No primary capture overlapped a build or source test. An initial package install attempted before Android's package service was ready was retried after boot completion, before measurements.

All real records, credentials and signing were preserved. The original Android 11 AVD remains available with the approved normal app on Home. The task-started Android 15 AVD was updated to the approved normal APK and shut down. The verified task-created B: mapping was removed. To make room for final installation, only verified untracked generated android/app/build output was removed after APKs and traces were saved; source, vendor files, APKs and traces were preserved. No sibling-project edits, dependencies, storage wipes, deployment or paid builds were performed.
