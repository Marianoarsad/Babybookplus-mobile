# Mobile-source web demo release — 12 November 2026

The user selected BabyBook-Mobile as the demo source and chose publication to the
live site before their own visual/functional review. Agent browser review is not
an acceptance gate for this release. The separate web frontend, backend, database
and installed Android APKs are unchanged.

## Deployment and rollback

- Production URL: https://babybook-plus.expo.app/
- Expo project: 1e9ae745-f67e-49ad-97ec-48901d82cf6b.
- Candidate deployment: mb261112a; https://babybook-plus--mb261112a.expo.app/.
- Verified previous deployment: ugvdmiyrtw;
  https://babybook-plus--ugvdmiyrtw.expo.app/. Before publication, its HTML and
  script contents were compared with the live site. Older documented deployment
  oudywk05te returns404 and is not the rollback target.
- Rollback: from this repository, using the existing EAS session,
  `eas.cmd deploy:alias --id ugvdmiyrtw --prod --json --non-interactive`.

**Published:** production now points to `mb261112a`. Final verification completed
at 2026-11-11 18:52:24 UTC (12 November, 02:52 Philippine time). All133 live runtime
files match the audited export byte-for-byte, including both JavaScript bundles,
HTML, fonts and artwork. Public API health returned HTTP200 and production CORS
allows the existing demo origin. The221 recorded runtime/config hashes remained
unchanged through export, upload, promotion and final verification.

The immutable upload was verified before promotion, and the same deployment was
then promoted without rebuilding. Rollback remains available as documented above.
**Visual and functional accuracy are awaiting the user's review.**

## Source and export

The export uses the current mobile working files, including uncommitted changes;
no application runtime source was changed for this release. All221 recorded
runtime/config hashes match the source checkpoint following the Milk filter fix.
The hosted API is explicitly configured; Google web configuration is retained.
The normal Expo web export contains134 files:133 runtime HTML/JS/assets plus build
metadata. No QA entry, fixture markers, instrumentation, private configuration
values checked by the audit, or source maps were found in the export.

Local evidence: `.cache/web-release/export-audit.json`, `hosting-before.json`,
`deployment.json`, `{preview,live}-verification.json`. The export is under
`.cache/web-demo-plan/`. Hashes describe this release, not a future working tree.

## Checks and limits

- Typecheck passed.
- Jest:20 suites passed/1 failed;91 tests passed/1 failed. The existing
  `api-timeout.test.js` source-extraction test reports `oo_oo is not defined`,
  including a no-cache rerun. This identifier is absent from production source
  and exported bundles. An independent execution of the untransformed production
  profile-fetch handoff correctly propagated the original error without changing
  profiles. This is not a clean Jest pass; no assertion was removed or weakened.
- Focused checks:93/108 passed; existing failures are retained. See
  `.cache/web-demo-parity.log` and `.cache/parity-results.json`.
- Export succeeded using existing dependencies and ordinary production entry.
  Hosting requested slower asset verification after HTTP429 responses; the
  verifier respects retry/backoff. Literal Expo asset URLs are used, preserving
  `@` in font paths rather than incorrectly encoding it to `%40`.
- No backend migration, account/medical write, share issuance, mark-read action,
  package installation, native cloud build, paid plan change or Git push occurred.

Visual and authenticated end-to-end accuracy are pending the user's review.
Browser tools remain unavailable and were not required by the user's chosen
publication workflow. Web/native rendering may differ where existing platform
branches intentionally differ; no new performance improvement is claimed.

## User review checklist

1. Reload the live URL; sign in normally if requested. Existing web sessions may
   need one sign-in because the hosted mobile token uses a different storage key.
   Accounts and records stay on the same hosted API; old browser storage is kept.
2. Compare Home, Health, Growth, Nutrition, Calendar, Search and settings with the
   mobile version. Check light/dark and narrow/desktop layouts.
3. Check that Growth values/measurement lines are static and that the Milk
   measure filter is below its heading/average and above the graph.
4. Open/dismiss menus and forms without saving while checking placement and
   navigation. Report any differences with the screen and a screenshot.
