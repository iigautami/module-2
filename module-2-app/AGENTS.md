# NeuroNest Module 2

This is the independent Manners app. Keep `../module-1-app` and all source assets unchanged.

- React 19, JavaScript, Vite 8, Tailwind CSS v4. Local preview: `pnpm dev` on port 5174.
- Run `pnpm verify` for meaningful behaviour changes. `pnpm test` and `pnpm verify` build and start an isolated preview automatically. Individual browser tools use `BASE_URL` or port 5174, and the project Playwright dependency with its installed Chromium.
- `src/module1.css`, `src/GameButton.jsx`, icons and completion artwork are retained from Module 1. Module 2 layout rules are in `src/index.css` with `m2-` classes.
- `src/lessonsData.js` preserves exact source text, original line breaks, cue, audio filename and illustration mapping for all 38 pages. Do not rewrite source wording.
- `src/content.js` holds the three activities and scoring. Use the supplied PDFs and screenshots in `../module 2 assets` as the source of truth.
- No external Figma work or image generation is required for positioning or responsiveness. Ask before generating new graphical assets.
- The overview must retain Module 1’s full environment and mascot car. `HomeScene.jsx`, `responsiveScene.js`, and `module1SceneData.js` reuse its scene composition; do not replace it with a plain gradient or simplify its orange-framed card design.
- Use `Illustration` from `Shared.jsx` for learner-facing artwork. Image borders are absent; `--m2-image-radius` is the single corner token. Do not add another rim around an image. Overview card images use Module 1’s proportional cover fitting; lesson and question artwork remain uncropped.
- Building components share a single SVG coordinate system. `LearningBuilding.jsx` positions the three windows and door. Artwork is in `public/module2`; `public/assets/manners-building.svg` only adjusts the original SVG viewBox.
- Audio is temporarily disabled at the user’s explicit request. Keep `AUDIO_ENABLED = false` in `audio.jsx`; retain visible speaker icons. All automatic, feedback and manual playback must stay silent. Do not re-enable audio without a user request.

- All live text must use the locally served Nunito variable font.
- The finished app has no Edit Building option or mounted editor controls. Preserve the saved building geometry and its browser overrides. Retain `LayoutControls.jsx` and geometry utilities as authoring sources only; do not reintroduce the editor without a user request. The local save endpoint may write only the validated building geometry file.

- Editor proportions are always locked for windows, door, stars and circular badges. Numeric edits and drag resizing must preserve the original ratios; imported/legacy layouts must be normalized. Render PNG artwork at its native aspect ratio.
- Overview cards retain Module 1’s original mascot artwork: lesson reading image and existing Yes/No activity image. Fill Ups and Sorting Bucket now use the user-supplied `mascot-fill-card.png` and `mascot-sort-card.png` from `../module 2 assets/card-illustrations`, copied unchanged into `public/assets`. Do not use activity question images as card thumbnails.

- Lesson selector and activity cards reuse Module 1’s white 5px edge, neutral cream inner rim and soft warm shadow through `--m2-card-edge` and `--m2-card-shadow`. Avoid gold outline/hard yellow shadow variants. Instruction and completion panels use Module 1’s border-free translucent white treatment. Keep illustration surfaces border-free.

- Module 2 uses its own warm neutral accents, not Module 1’s lavender. Lesson pages use the original corner speaker and reference frame/navigation positions. The slide counter stands alone, without a section subtitle, using Nunito at weight 900 to match the reference display weight.

- Shared geometry must use Module 1’s actual classes from `module1.css`: activity `module-header`, `module-progress`, `module-prompt`; lesson `lesson-frame`, `lesson-main`, corner controls and navigation; completion header, panel and actions. `module1Parity.css` contains warm-theme/content exceptions, not a second set of approximate geometry. Keep Back arrows, one speaker inside activities/lessons, and no added feedback ticks/crosses. Completion screens follow Module 1’s speaker-free header. Overview cards use Module 1’s fixed 0.9 landscape ratio, portrait image area of 1.8, reserved Start-button row, and 3.8% image corners. Their original inline geometry lives in `src/overviewCard.css`; retain the source `lesson-card`, `lesson-art`, `card-body`, `card-illustration` and `card-description` classes.

- Overview Start buttons reuse Module 1’s `.start-button` and shared GameButton states; retain its absolute positioning outside the scrollable card body and keep Nunito. Do not add a separate blue outline or hard bottom shadow.

- Keep sorting visually light: compact buckets and six image/caption tiles without nested rims. Interactive cards have hover/focus feedback. Correct/incorrect feedback uses colour and accessible text without tick/cross overlays; preserve marks baked into supplied artwork. The overview building has no added drop shadow.

- Yes/No uses the original green check badge (`public/assets/badge-yesno-check.png`) on both its building window and activity card. The purple list badge belongs to Multiple Choice.

- Preserve natural proportions of all background artwork. The lesson backgrounds use their landscape/portrait source with `cover`, anchored at centre bottom; never stretch them with `100% 100%`. Individual decorative layers keep an automatic second dimension.

- Run `pnpm test:parity` for shared visual changes. It compares computed geometry with bundled reference snapshots in `reference/module1-live-metrics.json`; refresh via `pnpm reference:capture` only when Module 1 itself changes, with both previews available. Preserve intentional differences: Nunito, warm palette, content/artwork, uncropped lesson/question illustrations without extra borders, lighter sorting, silent audio, proportional backgrounds, and the user’s saved building geometry.

- Run `pnpm test:cards` for overview card changes. It compares complete card/image/button rectangles against the bundled Module 1 card baseline across seven sizes, including all three activity cards. Portrait description height can follow source-content line wrapping; all other geometry must match. Never use a natural 4:3 image to drive overview card height or move Start into the content flow.

- The lesson picker uses larger cards in `lessonSelection.css`, with concentric corners: outer radius = image radius + padding + border width. Its two supplied PNGs contain unequal transparent padding and baked corners; the CSS viewports normalize those margins at their original proportions without modifying source files. Picker Back/speaker buttons use Module 1's slide-control dimensions, and Start Activities uses its navigation height. Keep the removed introductory headings absent and portrait cards stacked. Verify picker changes with `node tools/verify-lesson-picker.cjs`.

- `lessonImageFramesData.js` records visible scene bounds in the supplied PNGs; `SlideImage` maps them into the original Module 1 image panel via SVG with `xMidYMid meet`. Keep complete scenes visible; never stretch or crop children to fill a squarer panel. Original PNGs and lesson content remain unchanged. Wide artwork may retain space inside the common frame. Sorting tiles have one button containing the picture and caption band, without a padded outer surface. Activity success panels fit their content and do not stretch to viewport height. Run `node tools/verify-refinements.cjs` for these deliberate refinements.

- Keep card/layout geometry fixed when correcting slide artwork. Each slide image uses a measured safe inset inside baked dark/transparent edge pixels, followed by one circular mask at 12% of the visible image width, including Classroom slide 19. Key `SlideImage` by page id and decode before painting; never update the previous image's href and mask in place. Preload only nearby slides. Verify with `python3 tools/verify-slide-edge-pixels.py` and `node tools/verify-slide-transitions.cjs`, which includes rapid navigation with delayed images.

- Sorting tiles have one light outer border and a caption rounded on all four corners, with no padded outer card. Good/Bad Manners labels sit above their bucket artwork. Dragging must not highlight unrelated choices, leave a ghost after cancellation/window blur, or turn a drop into a tap selection. Keep all UI hover/focus/disabled states warm, including editor handles; supplied artwork and navy text retain their colours.

- Portrait lesson slides keep the illustration and caption together as a centred group inside the existing card geometry. Use each image's measured visible aspect ratio for its natural height, allow shrinking on short screens, and preserve the reference gap and complete scene. Do not stretch the image frame to push the caption to the bottom.

- At phone widths up to 360px, Previous/Next use narrower text, gap and padding so they remain separate while retaining their 64px height. This is an intentional exception to the Module 1 control dimensions.

- Handoff checks must remain standalone: no hard-coded workstation paths and no neighbouring Module 1 dependency in normal tests. Preserve the shared-file hashes and asset manifest. `pnpm verify` runs the built app on a free port and closes its temporary server. Optional baseline capture explicitly uses `MODULE1_URL`. The handoff ZIP excludes dependencies, caches, build output and generated QA images, but includes required reference JSON.
