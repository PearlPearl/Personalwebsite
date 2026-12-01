# Vedha’s portfolio

A responsive personal introduction, engineering notebook and product sketchbook. The site uses React, Vite, GSAP and ScrollTrigger. Production builds include pre-rendered HTML and locally hosted fonts. Canvas assembles the digital portrait from a sampled point field. A WebP poster provides the settled composition before interaction, under reduced motion and if animation data fails to load.

## Run locally

Use Node 22.12 or newer. Run `npm ci` followed by `npm run dev`. Open the local URL printed by Vite.

## Work from a phone

Open the repository’s **Code → Codespaces** tab and start or resume a Codespace. The development container installs the locked dependencies and Chromium. Run `npm run dev` and open port 5173 from the Ports panel. Commit and push changes before stopping the Codespace.

## Build and verify

Run `npm run build` to generate the static site in `dist/`. Run `npx playwright install --with-deps chromium` once, then `npm test`. The tests launch the production preview using the repository URL prefix. An existing Chromium installation can be selected with `PLAYWRIGHT_CHROMIUM_EXECUTABLE`.

The suite covers phone, tablet and desktop layouts, portrait formation and replay, digital-still fallbacks, asset loading, keyboard navigation, all five field notes, persisted preferences, the optional companion, reduced motion and layout width. Home-page screenshots and failure captures are written to `test-results/`.

## Publish and resume

In **Settings → Pages → Build and deployment**, select **GitHub Actions**. A push to `main` builds and tests the exact commit before uploading the site and deploying it to Pages. Pull requests run verification. The Actions tab stores logs and browser captures. Use **Re-run failed jobs** on an interrupted run, or **Run workflow** to rebuild the current branch. The **github-pages** environment records deployment history.

## Edit content and design

Edit `src/profile.js` for the public introduction, story, field notes, practice areas, concept and verified repository link. Add a public contact channel or résumé only after its owner approves the exact destination. Keep proposed work explicitly labeled.

The visual system is documented in [the design language](docs/design-language.md). Theme tokens and responsive rules live in `src/styles.css`. The page works with native scrolling. Motion preferences and the optional guide are local to each browser.


## Regenerate the digital portrait

The color photograph and intermediate reference images are private working assets. The published field stores sampled light values and grid coordinates. Use a tightly isolated black-background working plate outside the checkout. With Python and Pillow available, run `python tools/sample-portrait.py /path/to/working-plate.png public/art/portrait.bin`. Run `node tools/render-portrait.mjs` with the project Chromium installation to update the digital poster. The live canvas and poster share the renderer in `src/art/field.js`.
