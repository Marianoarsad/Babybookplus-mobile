> Web demo published — 12 November 2026: https://babybook-plus.expo.app/ now uses the current BabyBook-Mobile source, deployment `mb261112a`. All 133 live runtime files match the audited export; hosted API health and production CORS pass. Typecheck passes; Jest is 91/92 with the documented test-harness reference error; focused checks remain 93/108 with the same 15 failures. The user owns visual and functional verification, which remains pending. Previous deployment `ugvdmiyrtw` is verified for rollback. See [WEB_DEMO_RELEASE.md](WEB_DEMO_RELEASE.md). The following Android/performance notes are historical.

> Latest UI fix, 11 November: the Milk measure selector in Nutrition Over Time now occupies its own row below the Milk heading/average and above the plot. Styling, options, callbacks and calculations are unchanged. NutritionTrendChart's 28 checks, NutritionVisuals' theme/layout/menu/motion checks and typecheck pass. On Pixel_6_API_30 (Android11/x86), the updated normal release APK passed cold launch, native placement/scroll inspection, dropdown anchoring/options and Back dismissal. Feeds remained selected; no record writes or new crash-buffer entries. Browser/physical-device/iOS checks remain unavailable; no new performance gain is claimed.
>
> Current API30 APK: `.cache/performance/native/normal-current-nutrition-filter.apk`, SHA-256 `3b8f796ef4d1d3ad1b4047dbb3d9c710e2623b06c3eec4ab0414ec976a928640`; existing signer, nondebuggable/nonprofileable, x86+x86_64, Google configured, no fixture markers. Evidence/source hashes: `.cache/nutrition-filter/`. API35 retains the preceding APK; this fix was verified on API30 only.

> Earlier performance closeout, 11 November: [Growth/Nutrition implementation and final verification](PERFORMANCE_TABS.md). Requested graph reveals/count-ups were removed. Growth commits improved 20.3%, but frame p95 stayed 200 ms and JS event delay regressed; no overall acceptance pass was claimed. Other candidates were restored. Normal signed APKs and saved sessions were restored on API35/API30. Jest 21 suites/92 tests and typecheck passed; focused checks were 93/108 with the same 15 existing failures. Older sections below are historical.

> Earlier 11 November: [date-formatting trial](PERFORMANCE_REDRAW.md) and [six graphics experiments](ANDROID_GRAPHICS_SIMPLIFICATION.md) were restored after acceptance testing.

# Migration verification â€” 31 October 2026

> Latest glass-detail experiment: [Android filtered reflections and highlights](ANDROID_GLASS_DETAIL_PERFORMANCE.md). The candidate improved button-sequence frames but failed the agreed regression gate and was restored. The approved static backdrops remain.


> Latest scoped graphics experiment: [Android blur comparison](ANDROID_BLUR_PERFORMANCE.md). Static Android surfaces substantially improved measured frames and were retained by explicit user acceptance of the narrowly failed JS input-delay gate. iOS/web blur is unchanged.

> Current performance verification: [9 November release measurements, regressions and APK status](PERFORMANCE_2026-11-09.md). Earlier performance sections below are historical and are not the current acceptance baseline.

This report supersedes the earlier form/settings verification block in MIGRATION.md. It records a read-only walkthrough, not proof of complete feature or pixel parity.

## Environment and comparison

- Reference: signed-in original Expo app at http://localhost:8082 in Chrome. Compared Profile, Appearance/light and dark, Search, feeding form structure and Conditions artwork. Chrome was set to 411 Ã— 891 CSS pixels when maximized; its smaller window clamped the viewport, including during the final Conditions artwork comparison. Do not interpret those smaller captures as pixel comparisons at 411 px.
- Destination: existing development client `com.babybookplus`, Metro 8083, API 4000; Pixel 6 Pro API 36 x86_64, approximately 411 Ã— 891 dp including Android system bars.
- Selected the same child for comparison. Automatic/Light preferences were restored in both apps. Blue light/dark and pink dark were also observed on Android; this is not every screen in every palette.
- Browser and emulator clocks differ. Daily feeding values/date defaults and per-installation shortcut history are not reliable visual-parity comparisons without synchronizing those states.
- Original Expo source remains unchanged: all 387 recorded SHA-256 hashes match.

## Repair verified in this pass

Android showed empty decorative circles where Expo displayed the allergy and settings raster artwork. The files were present and the allergy asset returned HTTP 200 from migrated Metro. Explicit `position: relative` and `zIndex: 1` now keep these images above their decorative surfaces in `RecordIcon.js` and `ProfileSettingsIcon.js`.

Verified after a data-preserving cold relaunch: green allergy artwork in Conditions summary/rows and Baby Profile; phone, location, appearance, language, person, lock, privacy, help and book artwork in Profile. Existing artwork, sizes, theme colors and callbacks are preserved. Regression assertions cover raster ordering in the existing six-palette icon harnesses. No dependency, native configuration, backend or schema changes.

## Current checklist

| Area | Status | What was actually checked |
| --- | --- | --- |
| Home and child selection | Completed and verified | Selected matching child; Home loaded; profile navigation and return |
| Growth filters | Completed and verified | Date popover open/close; chart popover opening/settled states; Height off/on restored |
| Milk | Completed and verified | Form open/cancel, date picker open/cancel, input focus; no save |
| Solid food | Completed and verified | Form, category/recent-food controls, scroll to reaction/date/time/notes; cancel |
| Growth entry | Completed and verified | Form, measurement wheels, cancel leaves value unset; form cancel |
| Vaccination entry | Completed and verified | Form, required due-date field, long vaccine selector open/close; cancel |
| Checkup | Completed and verified | Form and time wheels; cancel retains unset time; form cancel |
| Medication | Completed and verified | Form and scrolling through scheduling/lower controls to photo; cancel; no dose action |
| Conditions | Completed and verified | Illness, Allergy and Hereditary unsaved variants; cancel; restored artwork |
| Hospital stay | Completed and verified | Form and scroll to final photo control; cancel |
| Gallery | Completed and verified | Photo/Milestone unsaved variants; category selector open/close; read-only memory detail and Back |
| Calendar | Completed and verified | Legend open/close; month/year picker open/Back; selected day; Upcoming tab; read-only plan detail/Back |
| Parent settings | Completed and verified | Profile, Appearance, Language, Help/FAQ expansion, About; Edit Profile load/leave unchanged; Privacy page viewed without activating controls |
| Baby profile | Completed and verified | Profile, action menu, Edit Baby Profile, blood-type selector open/close retaining value, Back through profile to Home |
| Search | Completed and verified | Empty/categories, no matches, matching result/count, clear query; no history submitted |
| Notifications list | Completed and verified | Needs Attention and All/Unread list filter; no notification opened or marked read |
| Raster image repair | Completed and verified | Current code rendered after cold relaunch; focused icon checks pass |
| Native startup after patch | Completed and verified | Cold relaunch reached Home/Health; subsequent navigation worked; no crash-buffer entries |
| TypeScript / Jest | Completed and verified | TypeScript; 3 Jest suites / 8 tests; focused icons, menus and 11-sheet harness |
| All focused parity checks | Implemented but not fully verified | Nine pre-existing reference failures remain; see MIGRATION.md and .cache/parity-source-comparison.json |
| Record saves, edits, deletes and persistence after writes | Pending | Live medical/account data was preserved; opening/cancelling forms does not verify writes |
| QR sharing and professional viewer live flows | Pending | ShareRecords marks access logs seen on load; not opened during read-only QA; no code generated, shared or revoked |
| Photo/camera/scanning, exports, reminders delivery | Pending | Device picker/permission, external sharing and notification-delivery flows not exercised |
| Authentication, password changes, consent/account actions | Pending | Saved session retained; no logout, credential entry, consent renewal or deletion |
| Exact animation timing / reduced motion / all-screen theme matrix | Pending | Menu start/intermediate/settled states and mocked reduced-motion paths checked; no frame-timing or live reduced-motion certification |
| Full software keyboard layout | Pending | Emulator exposed hardware-keyboard input/compact Gboard controls rather than the full soft keyboard |
| Fast Refresh interruption | Pending | One refresh after changing the shared icon modules left Health content blank without a logged crash. A cold relaunch recovered it. Cause not isolated; ordinary navigation subsequently passed |
| iOS | Blocked | Windows host has no macOS/Xcode environment |
| Physical Android / ARM64 | Pending | Live verification used x86_64 emulator only |
| Knowledge graph refresh | Blocked | `graphify update .` fails: `uv trampoline failed to canonicalize script path`; no new tooling installed |

The table's completed entries apply to the specific read-only scenarios listed. They do not certify complete CRUD behavior or exact visual identity across every device/state. Existing source lint and stale focused checks remain separate from migration-specific defects.

## Automated results after the repair

- `npm run typecheck`: passed.
- `npm test -- --runInBand`: 3 suites, 8 tests passed.
- `RecordIcon.check.js`, `ProfileSettingsIcon.check.js`, `AnchoredMenu.check.js`, `RecordFormSheet.check.js`: passed, including raster ordering, six-palette icon cases, connected-menu interruption/reduced-motion mocks and the 11-sheet form harness.
- `npm run check:parity`: 93/102 passed. Comparing the failing file set with `.cache/parity-source-comparison.json` found no new failures. The nine retained failures are recordActions, EntriesButton, FeedingTodayCard, GlassDateRangeFilterModal, IllnessesConditionsCard, NeedsAttentionCard, apiActivity, cacheNavigation and pickers checks. They are not reported as passes or silently removed.
- Original source hashes: 387/387 unchanged. Crash buffer empty; only `com.babybookplus` installed. Both ADB reverse rules were present.
- Full lint is not clean; its previously recorded source baseline remains unresolved. This pass did not rewrite the reference application's style or architecture to clear unrelated lint.

Logs: `.cache/verification-parity-final.log`, `.cache/parity-results.json`, `.cache/verification-jest-final.log`. Screenshots were inspected through the connected UI tools in the conversation; no screenshot archive is claimed.

## Development and artifact state

For the later hosted-API/iPhone QR repair and its separate verification checklist, see [QR_SHARING.md](QR_SHARING.md). The previous retained-local-session result below is historical: this repair intentionally requires a fresh hosted-account sign-in without deleting the local session. New hosted share creation and the physical iPhone/Safari flow remain pending.

The current JavaScript fix runs through the existing development client and Metro; a new native client was not required. Previously assembled standalone release APKs predate this patch and must be rebuilt to include it. Use README.md for normal startup and build commands. For a retained blank development view, use the documented Reload/cold-launch flow without clearing data.

No medical record, dose, account value, consent or sharing permission was saved, changed or deleted by this walkthrough. Opening Add actions can update the app's local most-used shortcuts as designed. No external messages, exports, uploads or deployments were performed.


## Get Started glass redesign ? 31 October 2026

| Status | Verification |
| --- | --- |
| Completed and verified | Pixel_6_API_30: production checklist markup/styles inspected in a temporary read-only 3/4 fixture, in light and dark themes and at a narrow 280dp card width. Soft rim, translucent surface, dividers, green checks and alignment rendered correctly. |
| Completed and verified | TypeScript; 17 Jest tests; focused setup logic, Home, six-palette and record-form checks pass. New setup checks evaluate actual production expressions/callbacks for progress, navigation, dismissal, completion persistence and blur selection. |
| Completed and verified | Temporary fixture/entry override removed; real first-run flags and medical/account records untouched. Normal app cold-launch checked separately. |
| Implemented but not fully verified | iOS/Android 31+ native blur uses the installed module and a separate background-only target. Only API 30 was available for live visual QA. |
| Pending | Browser preview: browser connector reports unavailable; desktop Chrome preview could not be controlled reliably (minimized window/profile picker and geometry error). No browser visual pass is claimed. |
| Pending | Live large accessibility text, image-background matrix, frame timing and physical-device/iOS verification. Narrow-card layout was checked; it does not certify large-font behavior. |

No dependencies or native configuration changes; the reference Expo source is unchanged. Existing completed onboarding remains hidden by its original logic. Reopening it by resetting real preferences is deliberately excluded. Fast Refresh during the temporary entry switch produced duplicate native-view registration errors; cold launch recovered it. Do not interpret that hot-reload result as a native blur failure.

Final redesign verification: broader parity run passed 94/103 (the same nine existing baseline failures); the updated nested-target form check passes. All 387 original Expo hashes remain unchanged. Restored normal Home after cold launch and confirmed an empty native crash buffer. Graphify refresh attempted but blocked by `uv trampoline failed to canonicalize script path`. Logs: `.cache/setup-jest.log`, `.cache/setup-parity-final.log`.


## Global detail surfaces ? 31 October 2026

See [NEUMORPHIC_DETAILS.md](NEUMORPHIC_DETAILS.md) for the updated screen inventory, shared component, test results and native/browser/platform limits. This changes only migrated detail content surfaces and preserves dashboard/glass styling.

Entry Back labels (31 October 2026): PlanDetail always shows Back, with the record date retained in the content. Memory/milestone detail adds Back beside its arrow. TypeScript, targeted lint and memory/detail-confirmation checks pass. Pixel_6_API_30 cold relaunch and read-only Mango slices detail inspection confirmed BACK with its original date/time below the title. iOS/browser were not checked for this small label change; Graphify refresh still fails through the uv launcher.


## Add a record handle expansion ? verified 4 November 2026

The migrated Add menu now captures a single header touch immediately through `grabberPan`, before the pointer can leave the handle region. Dominant vertical movement over 12dp starts resizing; upward travel of 64dp expands to the existing 80% height. Taps/horizontal pulls do not resize, and short/interrupted pulls recover. The original delayed responder remains available to record-form toolbars. Double grabbers, sizes, action order, navigation and usage-counter behavior are retained. The header is a non-collapsible native touch target with decorative children excluded from hit testing.

| Status | Evidence |
| --- | --- |
| Completed and verified | Pixel_6_API_30: upper-line upward expansion, content scrolling through Photo or milestone, downward dismissal and reopening collapsed checked during the original repair on 31 October. |
| Completed and verified | Follow-up on 4 November: open the saved repair, swipe upward directly from the lower grabber, observe expansion from the collapsed position to the 80% position, then Cancel back to Gallery. No record action selected or medical data saved. |
| Completed and verified | Fresh bottom-sheet, record-form, global Add and record-icon checks pass. TypeScript and targeted ActionSheet/motion-hook lint pass. A stable dismiss callback reference resolves the lint dependency warning. |
| Completed and verified | Jest: 5 suites / 19 tests pass. Log: `.cache/sheet-gesture-jest-final.log`. Mocked checks include early single-touch acquisition, multi-touch rejection, no-op taps/horizontal pulls, upward movement, interruption, downward close, reopen, locked forms and reduced motion. |
| Pending | iOS, physical devices, live reduced-motion settings and frame timing. Native screenshots establish collapsed/expanded/closed states; they do not certify intermediate-frame smoothness. |
| Blocked | Browser gesture verification: the browser access host remains unavailable. |

No dependencies or native build changes. The original Expo application remains a read-only reference.

Knowledge graph refresh succeeded on 4 November: the AST graph now contains 8,933 nodes. Earlier uv-launcher failures documented above are historical.

Crash-log limitation for the 4 November follow-up: the buffer contained an entry at 14:15, before this live walkthrough. The process-classification read stalled and its own adb client was stopped; the emulator and adb server were retained. This follow-up does not claim an empty crash buffer. The sheet expansion and Cancel scenarios completed successfully in the live app.


## Performance follow-up (6 November 2026)

Preserved glass, SVG filters, shadows and animation settings. Equivalent overlapping non-cancellable record reads now share their network request, scoped by session epoch and cache revision. Confirmed-only reads remain independent. Home retains cached sections while refreshing and guards initial feeding/checklist states. Search uses a single Animated.FlatList with stable keys and the existing scroll controller; no nested vertical list. GlassLighting memoizes its static SVG subtree without changing artwork or animated hosts.

Verified: TypeScript, 34 Jest tests, record-store checks, new readDedup.check.js, and targeted API/Search/GlassLighting lint. Existing Dashboard/ScrollContext exhaustive-deps errors remain. Updated cached-navigation mocks understand GlossyEditIcon and FlatList headers/rows; that suite reaches a later existing sharing-action fixture mismatch. The loading suite stops at its Growth skeleton assertion.

Browser verification is blocked by the missing Playwright extension. Native screenshot output was rejected by automatic approval review because the captured desktop included unrelated private content. No visual-parity, animation-timing or release-performance improvement is certified. No APK was rebuilt/installed, no app storage cleared, and no records changed. Matching release-build frame/memory measurements and native/browser interaction verification remain required before claiming a measured speedup.


## Responsiveness implementation follow-up ? 8 November 2026

**Source-verified partial implementation. Mobile performance remains unverified; the accepted plan is not fully complete.** Earlier release figures are historical and are not this pass's baseline.

### Changes

Recent Activity now uses existing child/session record caches and useScreenRefresh. All four reads use nonblocking mode. Cached rows survive failed refreshes; unknown or failed history is not fabricated as empty. Pagination resets on child changes. Mutation locks and refresh invalidation remain intact.

Search prepares lowercase keys and stable chronological ordering once per source identity, then filters without sorting each typed query. Preparation uses stable merge passes. Both preparation and filtering yield every 128 operations; the scheduler yields after approximately 4 ms and cancels obsolete query/source/child work and unmounted work. Counts and rows publish together for the current index/query; existing skeletons cover pending work. No matches are truncated.

The stale readDedup test now separates ordinary freshness reuse from forced refresh and checks failure cleanup, independent abortable/confirmed-only reads, and late write/session responses. apiActivity's stale source assertions follow the current delegated Growth/Nutrition skeletons and modal blur contexts. Search harnesses understand the existing FlatList/Field structure; separate Jest tests execute asynchronous work and cleanup. The Gallery CPU script labels unpaired runs current instead of after.

### Desktop CPU diagnostic, not phone performance

Windows Node v26.13.0; five samples after warmup; six query prefixes per sample. Complete ordered output is asserted equal to the old filter/sort algorithm. Additional index-preparation cost is reported separately per data revision.

| Records | Samples | Original six queries median | Indexed six queries median | Index preparation median |
| --- | --- | --- | --- | --- |
| 20 | 5 | 0.02 ms | 0.01 ms | 0.01 ms |
| 1000 | 5 | 2.62 ms | 0.12 ms | 0.66 ms |
| 15000 | 5 | 43.33 ms | 2.39 ms | 13.56 ms |

Reproduce: node scripts/search-performance-check.cjs. Raw summary: .cache/performance/current-pass/search-cpu.jsonl. Original screen snapshots are beside it. The diagnostic drains generators synchronously to isolate CPU work: it excludes runtime scheduling and establishes neither input latency nor FPS.

### Native evidence and outstanding measurements

ADB initially timed out. Restarting its identified hung server and reconnecting the offline transport recovered access. Device: Android API 30, x86 primary ABI, 1080x2400, com.babybookplus version 1.0, DEBUGGABLE. Perfetto, atrace and simpleperf exist. The installed APK predates these source changes. API 35 AVD BabyBook_Google_API_35 is installed but was not started.

| Scenario | Device/build | Matched native samples | Frame/input/memory/network before ? after | Traces |
| --- | --- | --- | --- | --- |
| Cold launch/readiness | API 30 x86; existing debug identified only | 0 | Not measured | None |
| Five tabs, scrolling, Recent Activity, child switching | No matched fixture release pair | 0 | Not measured | None |
| Search typing | Desktop CPU result above is separate | 0 | Not measured | None |
| Add/cancel, sheets, keyboard, foreground refresh | No matched fixture release pair | 0 | Not measured | None |

No live scenario was replayed against the signed-in production account because notification synchronization and reminder scheduling/cancellation are side-effectful. A fixture-only native harness and matched baseline/candidate releases remain to be built. Device access is recovered, not a continuing blocker. No JS/React device profile, native render trace, new APK, installation, current-source native cold relaunch or final crash-buffer inspection is claimed.

### Checks and limits

Jest: 15 suites / 71 tests pass. TypeScript passes. Focused recordStore, readDedup, cacheNavigation, apiActivity, Search screen/helpers, Gallery, AnimatedReveal, ActionSheet, RecordFormSheet, GrowthVisuals, WHO growth (77 cases), immunization summary and feeding statistics (86 cases) pass. Runtime-file targeted ESLint: zero errors and five existing inline-style warnings. Full lint and the full parity suite were not rerun.

Mocked regressions cover complete stable Search results at 0/20/15,000 records, immutable input, cancellation, replacement queries/children and unmount cleanup. Activity cases cover cold, empty, failed, partially failed retained rows and child isolation. These are source/mock checks, not live visual or medical-write verification.

Remaining accepted-plan work: safe native fixture harness, release/profileable baseline/candidate pair, three repeated cold/warm scenario runs, JS/React/native/request correlation, API 35 live-blur/light-dark/large-font/reduced-motion recordings, normal-source cold relaunch and crash inspection, browser/iOS/physical-device verification. Native SVG reuse, store identity changes, shell isolation, background/reminder changes, animation-driver changes and further virtualization were not implemented without measured attribution. No mobile speedup is certified.

Glass, SVG filters, blur policy, artwork, shadows, animation timing, clinical calculations, API contracts, signing and dependencies were not changed. No sibling source, real medical/account/notification data, hosting or database was changed. No cloud build or deployment was started.
