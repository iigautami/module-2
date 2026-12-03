# NeuroNest Module 2 — Manners

Independent local app built from Module 1's buttons, icons, card styling, interaction patterns and completion presentation. Module 1 is unchanged.

## Run locally

Install Node.js 22.12 or newer and pnpm 11.25.0, then run:

```sh
pnpm install --frozen-lockfile
pnpm dev
```

Open http://127.0.0.1:5174/. All runtime assets and fonts are included; Module 1 and the original asset folders are not required. Internet access is needed for the initial dependency installation, not for artwork or fonts at runtime.

## Check the handoff

Install the test browser once, then run the checks:

```sh
pnpm setup:tests
pnpm verify
```

On Linux, install the browser's system dependencies with `pnpm exec playwright install --with-deps chromium` instead. `pnpm verify` checks assets and original shared-file checksums, type-checks and builds the app, starts a temporary production preview on a free port, runs the full browser checks, and stops that preview. No separate server or Module 1 checkout is needed. `pnpm test` runs the shorter core flow with the same automatic build and preview setup.

Individual `node tools/verify-*.cjs` checks expect `pnpm dev` to be running, or a `BASE_URL` environment variable. Normal checks use Playwright's installed Chromium. An optional `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` can select another local browser; no computer-specific browser path is built in.

`pnpm build` creates `dist/`, which can be served as a static site at the domain root. For deployment under a subfolder, the dev team must adapt the root-relative asset URLs and Vite base setting first.

See `HANDOFF.md` for setup, current behaviour and packaging details.

## Shared overview scene

`src/HomeScene.jsx` restores Module 1’s clouds, distant hills, ground/trees/fence, foreground foliage and mascot car. `src/responsiveScene.js` reuses Module 1’s shared camera, with a wider footprint for the Manners building and the same ground alignment. `src/module1SceneData.js` retains the reference composition. Cards follow Module 1’s orange rim, yellow title pill and overlapping badge, stars above the title, illustration, blue description panel with retained speaker icon, and blue Start/red Locked action.

## Flow

The door opens the two lesson sections (19 pages each). Complete both to unlock the first activity. The upper centre window is Yes/No; lower left is Sorting Bucket; lower right is Fill Ups. Activity progression is Yes/No → Sorting Bucket → Fill Ups. Fill Ups and Yes/No have no question arrows: correct answers advance after 1.5 seconds, while incorrect answers remain available for retry after feedback. Sorting choices stay left of the stacked Good/Bad buckets. Lesson navigation uses equal-width Previous and Next buttons aligned to the lesson panel.

Both drag activities support pointer/touch dragging and tap-to-select then tap-to-place. Lesson and activity screens retain speaker icons; audio playback is currently disabled. Wrong answers retain the question/card for a gentle retry; drops outside a target do not count. Stars use correct answers divided by all scored attempts: 100% = 3, 75–99% = 2, 50–74% = 1, below 50% = no stars and retry. Sorting retries shuffle the tray; fill-up word choices shuffle for every question. There are no timers or speed penalties.

Progress is stored locally under `neuronest-manners-v1`, independently of Module 1. The app retains best stars and the latest accuracy for each activity. No server or external progress service is configured.

## Sources and artwork

- Exact lesson copy/order: `../module 2 assets/NeuroNest_Manners_Design_Assets/Planning/NeuroNest_Manners_Lesson_Screen_Plan_Updated.docx`.
- Lesson layouts: the newer supplied mockups and asset README, which supersede the plan's old semantic badge/item-audio placements. One speaker remains visible in each lesson or activity screen in its reference position. All playback is currently disabled at the user’s request.
- Activities: the three PDFs and `activity_reference` screenshots in `../module 2 assets/module2_activities`.
- Original source images are copied without alteration into `public/module2`. CSS clips badge exteriors and masks opaque black exteriors on six lesson illustrations. Characters and artwork ratios are preserved.
- The building SVG's viewBox is tightened in a separate local copy so all windows, state images, badges, stars and door scale as one unit. The source SVG remains unchanged.
- Yes/No uses the original green check badge, `public/assets/badge-yesno-check.png`. The purple list badge belongs to Multiple Choice.
- The file called `NeuroNest_Client_Design_Overview_Revised_Final (1).pdf` in the supplied folder actually contains the same SVG building data, rather than a PDF. The usable SVG is used directly.

No new graphical assets were generated. Audio is temporarily disabled at the user’s request, including automatic narration, speaker taps and answer feedback. Speaker icons remain visible. No recorded audio files are included.

## Verification

`tools/verify.cjs` checks exact lesson text/order and 38 existing illustration paths, lesson gating, all 22 activity items, wrong answers, outside drops, pointer and native touch dragging, retry reset, scoring boundaries, result flow, saved progress, six viewport sizes, missing images and browser errors. It verifies hashes of the original shared buttons and mascot artwork against bundled reference data. Browser screenshots and results are retained in `reference/`.

## Typography and final building layout

All live text uses the locally served Nunito variable font (`public/fonts/Nunito-Variable.ttf`). The font and OFL license come from the official Google Fonts repository: https://github.com/google/fonts/tree/main/ofl/nunito.

The finished app has no Edit Building option or editor controls. It retains the approved positions in `src/buildingGeometryData.js` and previously saved browser geometry. Authoring controls and geometry utilities remain in the source for future requested changes; they are not mounted in the app.

`node tools/verify-editor.cjs` now verifies that the editor is absent, the saved geometry and 33% badges remain intact, and artwork retains its natural proportions across five screen sizes. It does not write layout files.

Overview artwork: the lesson and Yes/No cards use byte-for-byte copies of Module 1’s mascot illustrations. Fill Ups and Sorting Bucket use the user-supplied mascot images in `public/assets/mascot-fill-card.png` and `public/assets/mascot-sort-card.png`. Activity question illustrations remain unchanged.

Additional final checks: `pnpm test:parity`, `node tools/verify-drag-states.cjs`, `node tools/verify-portrait-lessons.cjs`, `node tools/verify-slide-transitions.cjs`, and `python3 tools/verify-slide-edge-pixels.py`. Portrait lesson images and captions stay together inside the original card; navigation adapts at widths up to 360px to avoid overlapping buttons.

## Reference maintenance

Normal card and layout comparisons use the included `reference/module1-card-metrics.json` and `reference/module1-live-metrics.json`, captured from the unchanged Module 1 app. Only the optional maintainer commands `pnpm reference:capture` and `pnpm reference:cards` need a running Module 1 preview, selected with `MODULE1_URL` (default http://127.0.0.1:5173). Do not recapture baselines from Module 2.

`reference/asset-manifest.json` records every delivered public asset's size and SHA-256. Update it deliberately when replacing artwork. The Python pixel-edge check is optional and requires Pillow (`python3 -m pip install Pillow`); it is not needed for `pnpm verify`.

To recreate the source ZIP, run `python3 tools/package-handoff.py`. It excludes dependencies, caches, build output, generated screenshots and the historical one-off asset-import script, but includes all source, runtime artwork, fonts, licences and the reference data needed by the tests.
