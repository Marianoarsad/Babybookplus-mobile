# BabyBook+ mobile performance research and code analysis
Date: 8 November 2026 (Asia/Manila)

## Executive finding

The next optimization pass should diagnose three independent problems: native drawing cost, JavaScript-thread contention, and UI deliberately blocked by network activity. Another broad memoization pass or longer cache timeout is not an adequate diagnosis.

Preserve the existing glass, live blur, shadows, artwork, navigation semantics, and animation curves/timing. This is a research deliverable, not an app implementation. No source changes, installation, cloud build, database changes, or deployment were performed.

The authoritative checkout is now C:/Users/Arzad/Desktop/Capstone/BabyBook+/BabyBook-Mobile. Its sibling BabyBook-Web contains the reference app and shared backend. The old BabyBookPlus path no longer exists. AGENTS.md explicitly preserves effects and maintained native projects. The graph query was run in BabyBook-Web; its results still contain historical BabyBookPlus paths, so current source was used for every finding.

## Research conclusions

1. Distinguish blocked JavaScript from slow native drawing. React Native describes separate JS and UI frame rates: taps and React work rely on JS, whereas native scrolling/animations can continue independently. At 60 Hz the frame budget is roughly 16.7 ms. Judge user-facing performance in release builds; debug profiling is useful for attribution but not release speed claims.
Source: https://reactnative.dev/docs/performance

2. Use React Native DevTools Performance/Profiler and memory tools to locate repeated renders, long JS work, requests, and retained objects. Correlate these with Android native traces. Native RenderThread/GPU work is not explained by React render counts alone.
Sources: https://reactnative.dev/docs/react-native-devtools
https://docs.expo.dev/debugging/tools/

3. Use Android system tracing/Perfetto to attribute slow frames. Repeated startup, scrolling and navigation measurements should use comparable builds, devices, data, and thermal conditions. Macrobenchmark is an optional future automation path, not a prerequisite dependency for this task.
Sources: https://developer.android.com/topic/performance/issues/render
https://developer.android.com/topic/performance/benchmarking/macrobenchmark-overview

4. Expo blur performance differs by Android version. RenderNode-based blur is efficient on API 31+, while older Android uses a less efficient path unless the SDK31Plus method falls back. The app already selects that fallback: recommending “turn off old Android blur” would largely repeat its existing policy.
Source: https://docs.expo.dev/versions/latest/sdk/blur-view/

5. Native-driver animation avoids JS-frame dependence only for supported properties. Height/layout and arbitrary SVG path updates cannot be fixed by globally changing useNativeDriver to true. Separate eligible opacity/transform clocks from JS-driven layout only when their existing synchronization and interruption behavior can be retained.
Sources: https://reactnative.dev/docs/animations
https://reactnative.dev/docs/animated

6. Virtualization bounds mounted row work; it does not eliminate filtering, sorting, indexing, chart calculations or response parsing. Tune batching using measured input latency and blank-cell behavior. Do not assert fixed row heights for variable content/font scales, or blindly enable clipping on shadowed/transformed content.
Sources: https://reactnative.dev/docs/optimizing-flatlist-configuration
https://reactnative.dev/docs/flatlist

7. Memoization helps when expensive children receive stable inputs. It does not cache native drawing or fix changed context values. Deferred values can prioritize typing when expensive consumers are separated, but do not make one large synchronous computation interruptible internally.
Sources: https://react.dev/reference/react/memo
https://react.dev/reference/react/useDeferredValue

8. Hermes is already enabled. Screen-level lazy loading may reduce startup evaluation, but confirm Metro defaults and module side effects first. It can move cost into first navigation rather than remove it.
Source: https://reactnative.dev/docs/optimizing-javascript-loading

## Current app and existing optimizations

Inspected package.json, native configuration, root app, API/store/hooks, loading provider, main screen refreshes, Search, gallery, animation helpers and installed native SVG renderer.

React Native 0.88.1 / React 19.3 / Expo 58; Hermes and New Architecture enabled. Babel uses babel-preset-expo. No new framework or dependency is necessary to begin.

Already implemented:
- Equivalent in-flight record reads share a request.
- A newer 30-second freshness cache covers selected clinical resources; forceRefresh and manual/foreground invalidation exist.
- Cached Home content remains during refresh.
- Search uses Animated.FlatList with stable keys.
- GlassLighting memoizes its decorative SVG subtree.
- Main header/tab transition clocks use the native driver.
These must be evaluated, not proposed as absent.

## Ranked code findings

### 1. Shared native SVG filter cost — high-priority hypothesis
Evidence:
- src/components/ui/GlassHeaderButton.js:94-141 contains backdrop blur, alpha mask, Gaussian-filtered reflection and unfiltered artwork.
- src/components/ui/GlassFab.js:190-198 applies a Gaussian filter to decorative artwork.
- src/components/ui/DatabaseLoadingOverlay.js:22-26 applies Gaussian-filtered arc shadows.
- Installed node_modules/react-native-svg/android/src/main/java/com/horcrux/svg/RenderableView.java:389-411 allocates an element bitmap and invokes filter processing.
- Installed FilterView.java:72 onward computes alpha images, allocates result bitmaps and copies results during filter evaluation.

This establishes an allocation-heavy drawing path; it does not establish its share of current frame time. Header controls exist across screens, so this deserves native trace priority. Memoizing JSX alone cannot remove a bitmap allocation whenever native redraw occurs.

Optimize only with evidence: isolate unchanged decorative sublayers; benchmark native layer caching for those specific layers, or visually equivalent pre-rendered transparent static reflections where appropriate. Keep actual backdrop sampling live. Never cache an entire glass control/scrolling background or replace glass with a flat fill. Revert experiments that change highlights, pixel density, clipping, dark themes, motion or memory behavior.

### 2. Navigation remounts expensive screens — confirmed behavior, cost unmeasured
src/App.js:1236-1362 conditionally renders one screen. Tab changes unmount the prior screen and mount the next, rerunning hooks, measurements, selectors and entrance effects. Heavy screens are also statically imported.

Profile cold versus warm transitions. First isolate cheap navigation/header work from record processing and background inbox updates. Stabilize callbacks only where they allow meaningful render avoidance. Defer below-fold/nonessential computation using bounded tasks if traces justify it.

Do not keep every screen alive indiscriminately: that retains listeners, timers, blur targets, forms and medical state. Preserve child/session isolation, form cancellation and date-view state. Lazy module loading is a separate startup optimization, not an automatic warm-navigation cure.

### 3. Shared store sorting and identity churn — confirmed work, cost unmeasured
src/utils/recordStore.cjs:16-33 sorts a fresh rows array on publication for date-based resources, constructs a new snapshot, and rebuilds operationSnapshot. acceptFetch publishes even if a server response is semantically unchanged.
invalidateReads:37-45 updates snapshots/revisions and notifies global listeners; begin and confirm invalidate child buckets. useRecords subscribes through useSyncExternalStore.

Stable snapshots prevent unrelated subscribers from necessarily rerendering; global notification alone is not proof every consumer rerenders. The concern is unnecessary changed references and downstream mapping/chart recalculation for unchanged actual data.

Instrument sort duration, publications, relevant commits and selector duration. Preserve row identity/order when unchanged only if equality checking is demonstrably cheaper; do not JSON.stringify entire large histories on every render. Scope notifications/operation snapshots only after measuring benefit. Preserve epochs, revisions, read sequencing, optimistic overlays, uncertain writes and deleted-child protection.

### 4. Network-blocked navigation — confirmed mechanism, bounded specific offender
DatabaseLoadingContext.js:13 disables content touches when busy; its BackHandler also consumes Back. apiActivity.cjs immediately sets visible for foreground requests.
src/components/AllActivity.js:35 onward issues four listRecords calls without nonblocking options. Those can activate that global lock. API requests now have a 60-second deadline, so a bounded request can still feel like a long app freeze.

Main tabs generally pass loading: nonblocking, so this is not a blanket explanation for all screens. Audit remaining read callers; ordinary screen reads should keep navigation available with scoped initial/refresh/error UI. Preserve mutation locks, submission validation and duplicate-write protection. Do not simply remove the provider.

AllActivity also catches individual request failures as empty arrays: any read-loading refactor must retain or improve unavailable/error distinctions rather than show failed loads as no clinical history.

### 5. Startup/background fan-out and root updates — confirmed behavior
src/App.js:594-606 requests vaccinations and medical history for each unknown child; loadChildren:734-738 starts reminder work for every child.
useNotificationInbox.js:18 onward syncs notifications before fetching pages, updates hook state in the root shell, and refreshes every 90 seconds and on foreground.
Dashboard initially reads five resource lists; Calendar reads five; Health loads multiple groups.

For multi-child, large-history accounts these tasks compete with active-screen work and can trigger repeated commits. Count requests, bytes, parse/store times and root commits. Prioritize the active child's visible records and bound passive other-child work. Deduplicate overlapping refreshes without skipping required notification/consent/security actions. Preserve reminder scheduling/cancellation semantics, especially across all children. Do not manually trigger notification sync against real accounts as a supposedly read-only benchmark.

### 6. JS-driven animations compete with data work — confirmed execution model
AnimatedReveal.js:27-31 animates height and opacity on JS and retains children even when collapsed.
useBottomSheetMotion.js:52 animates sheet height on JS while shade uses native animation.
NutritionMotion.js:43-46 uses a JS-driven clock and listener to interpolate chart values; GrowthChartSeries and RollingNumber have related JS paths.

Trace these alongside chart mounting and data publications. Separate eligible native opacity/transform work where safe, reduce redundant React/layout work, and lazily mount never-opened expensive content only while preserving first-open measurements, exit animations, component state and accessibility. Do not turn height/SVG animation native with an unsupported flag. Do not install Reanimated solely because JS animation exists.

### 7. Search/gallery history processing — confirmed synchronous CPU work
Search.js:135-139 lowercases/searches and sorts the full index whenever the query changes, despite virtualized rows.
memoryGallery.js filters, normalizes, validates dates, sorts all matches, then selects the visible page.
Calendar builds/expands event models and prepares separate sorted subsets.

Consider precomputed search keys, sorting/indexing once per true data revision, an isolated deferred results subtree, and avoiding repeated full-history selectors on pagination. Keep totals, stable tie ordering, date filters and complete history accessible. Only virtualize additional lists shown by measured mounted-row growth; several already use ten-row progressive display.

Documented imported demo histories total 17,375 records across two children, not per resource or per screen. This historical count is not a new live database measurement.

## Checks performed on 8 November

- Existing synthetic gallery benchmark, five samples per size: median 1.28 ms / 1,000 rows; 15.32 ms / 15,000; 53.24 ms / 50,000. Desktop Node, synthetic data, no comparison revision. Its output labels current runs “after”; these are NOT measured gains or mobile frame times.
- recordStore.check.js passed.
- readDedup.check.js failed “Completed reads do not suppress explicit refresh”: its unforced reread expectation conflicts with the current freshness cache. Update tests to distinguish automatic reads from forceRefresh/manual invalidation; do not remove freshness or weaken assertions just to get green.
- Jest passed: 14 suites / 66 tests. TypeScript passed. These establish automated correctness coverage, not native rendering or frame performance.
- ADB failed to start/connect to its daemon on tcp:5037, preventing current device identification, frame/memory traces and release benchmarking. No emulator UI was controlled.
- Earlier November 6 cumulative debug figures are historical, not a current or matched release baseline. They must not be used as proof of present performance.
- No database/backend integration tests were run.

## Recommended implementation sequence

A. Establish reproducible scenario baselines and symptom categories.
B. Correct ordinary read-induced input blocking and the freshness test contract.
C. Attribute shared native artwork cost before any rendering implementation experiment.
D. Reduce measured screen-remount/store/selector/root-update work.
E. Prioritize/bound background reads and optimize typing and large histories.
F. Recheck the same release scenarios and visual motion states; keep only validated improvements.

Use at least three repeated warm runs, report cold runs separately, and compare the same APK mode/device/data. Record tap-to-first-feedback, tap-to-interactive, p50/p90/p95 frame times, frozen frames, memory, network counts/bytes and JS hotspots. Label the point at which content becomes interactive separately from network completion. Aim for responsive input under pending reads and frame deadlines matching the display; do not fabricate percentage targets or a guaranteed 60 fps result.

The companion implementation prompt supplies constraints, concrete starting paths, tests and reporting requirements.


