# NeuroNest Module 2 handoff

## First run

1. Extract the ZIP into its own folder. Module 1 is not required.
2. Install Node.js 22.12 or newer and pnpm 11.25.0.
3. Run `pnpm install --frozen-lockfile`, then `pnpm dev`.
4. Open http://127.0.0.1:5174/.

## Verify the delivered app

Run `pnpm setup:tests` once, followed by `pnpm verify`. On Linux, use `pnpm exec playwright install --with-deps chromium` to install the browser and required system libraries. The checks build the app, open a temporary preview on an unused port, test it, and close the preview automatically. Results are written to `reference/handoff-verification.json`; generated screenshots also go in `reference/`.

An internet connection is needed to install dependencies and the test browser. Runtime images and fonts are local. No API keys, accounts or external asset service are required.

## Included files

- `src/`: React/JavaScript app, exact lesson content, activity questions and saved building geometry.
- `public/`: all runtime artwork, backgrounds, state images, badges, locally served Nunito and its licence.
- `reference/`: asset/shared-file checksums and captured Module 1 measurements used by the independent tests.
- `tools/`: portable automated checks and optional reference-maintenance tools.
- Package manifest, lockfile, configuration and setup documentation.

Dependencies, caches, build output and old QA screenshots are intentionally excluded. `pnpm install` recreates dependencies; `pnpm build` recreates `dist/`.

## Current product behaviour

- Two lesson sections, 19 slides each. Both must be completed to unlock the activities.
- Activity progression: Yes/No, Sorting Bucket, then Fill Ups.
- Dragging supports mouse and touch; tap a choice and tap the target as an alternative.
- Lesson sentences use the shared responsive scale. Previous and Next are equal-width controls aligned to the lesson panel edges.
- Fill Ups and Yes/No have no question arrows. Correct answers advance after 1.5 seconds; incorrect answers show retry feedback and remain on the question.
- Feedback is visible and announced accessibly: “Correct! Well done.” and “Not quite. Try again.” Sorting uses “Correct! Picture sorted.” and “Not quite. Try the other bucket.”
- Sorting choices stay on the left, with Good Manners and Bad Manners buckets stacked on the right.
- Progress and best stars are saved locally in the browser. A new browser starts fresh; progress is not synced to a server or included in the ZIP.
- Audio is intentionally off. Speaker icons remain visible.
- The building editor is removed. The approved building layout is retained in `src/buildingGeometryData.js`.
- Nunito is used throughout; source artwork remains unchanged.

To check the learner's first-run flow, use a fresh browser profile. To reset progress, remove only the `neuronest-manners-v1` local-storage entry. Building geometry overrides use a separate key; do not clear them unintentionally.

## Build and hosting

Run `pnpm build`; serve the generated `dist/` folder from the domain root. Do not open `index.html` directly from the filesystem. Hosting under a URL subfolder requires adapting Vite's base and the root-relative asset URLs. This delivery is a standalone frontend; backend integration, accounts and server-based progress tracking are not configured.

## Optional maintainer checks

Normal tests do not need Module 1. Only `reference:capture` and `reference:cards` need a live Module 1 preview when intentionally refreshing the captured baselines. Use `MODULE1_URL` to choose that preview. The optional Python pixel-edge check requires Pillow; all standard checks use the Node dependencies installed by pnpm.

The ZIP is accompanied by a `.sha256` file. Its checksum can be compared after transfer to detect corruption.
