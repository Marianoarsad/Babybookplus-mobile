# BabyBook+ mobile development

This is the independent React Native mobile repository. Read README.md for
current launch/build commands and MIGRATION.md and VERIFICATION.md for evidence
and remaining platform limits. Historical notes may use the old BabyBookPlus
directory name. The native project name and application identifiers stay intact.

## Layout and ownership

- App.tsx and index.js register and load src/App.js.
- src/ contains the existing screens, custom state-based navigation, theme,
  contexts, assets, API adapters and focused .check.js/.check.cjs files.
- android/ and ios/ are maintained native projects. Do not replace them with
  expo prebuild --clean.
- scripts/android-dev.cjs starts/reuses the existing emulator and forwards the
  configured API and Metro ports without clearing device data.
- ../BabyBook-Web/front-end is the original Expo implementation;
  ../BabyBook-Web/back-end is the shared Express/PostgreSQL backend. Production
  mobile modules are self-contained; three contract checks read backend source.
  Do not duplicate the backend or edit the reference app incidentally.

## Commands and verification

From this repository, use npm.cmd start for Metro on localhost:8083,
npm.cmd run android:open for the installed development client, or npm.cmd run
android when a native build is required. Keep the reference web preview on 8082.
Use npm.cmd run typecheck and npm.cmd test -- --runInBand --no-watchman;
run the focused checks affected by a change. iOS native builds require macOS/Xcode.

Preserve existing glass, shadows, animations, navigation and clinical behavior.
Reuse installed dependencies and ask before adding packages. Preserve saved
device data; use read-only UI verification and never reset/reseed a shared database.
Backend integration tests require a disposable database because they recreate
its schema. Keep .env.local, tokens, credentials and signing secrets out of Git.
Do not push, deploy or start paid cloud builds without task authorization.
Report actual browser/device checks separately from compilation or bundle results.
