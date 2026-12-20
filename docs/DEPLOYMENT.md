# Portfolio deployment

The [live portfolio](https://omar-hussain-fahmi-portfolio.pages.dev/) uses Cloudflare Pages Direct Upload. The GitHub workflow verifies reviewed source. Pushing a commit and releasing the website are separate operations.

## Build

1. Use Node.js 24. Install the locked dependencies with `npm ci` and install both browser engines with `npx playwright install chromium webkit`.
2. On the owner’s machine, verify the current `public/OmarHussainCV.pdf`, `public/documents/next-chapter-documentation.docx` and `public/documents/next-chapter.mp4`. They are ignored by Git. A public clone can run locally and uses existing absolute download links, but deploying a public clone on its own would remove the files from the live domain.
3. Run `npm run check:publication`, `npm run lint`, `npm run build`, `npm run test:all` and `npm audit --audit-level=high`. The build type-checks the source, bundles the app, prerenders the routes and bundles the Worker. Use `npm run preview` to inspect the production output.
4. Inspect the home page, project previews, galleries, case navigation, contact links, keyboard controls, phone layout and both themes. `node scripts/inspect-preview.mjs` captures a review set against the preview. Set `ENGINE=webkit` for WebKit and `PORTFOLIO_URL` for another origin. The output directory defaults to ignored `docs/qa/redesign/`.

The optional `VITE_SITE_URL` is the public HTTPS origin for canonical URLs and the sitemap. Keep credentials out of all `VITE_` settings. Cloudflare Web Analytics is configured on the host.

## What goes live

Upload the **contents of `dist/`** to the existing Pages project. A ZIP should have `index.html` at its root, next to `404.html`, `_headers`, `_routes.json` and `_worker.js`. Include all generated assets and both owner downloads and the walkthrough MP4. Keep source code, local tooling, administrative records and environment files outside the deployment.

The [advanced-mode Worker](https://developers.cloudflare.com/pages/functions/advanced-mode/) handles `/api/*` and byte ranges for the walkthrough MP4. [Direct Upload](https://developers.cloudflare.com/pages/get-started/direct-upload/) accepts the bundled module. No server-side secrets or external database bindings are required. The local Vite adapter handles the same requests. It does not apply the host’s headers.

Use the **generated** `dist/_headers`. The build hashes the exact theme and layout bootstrap in the HTML and inserts its digest into the policy. Changing those files independently can block the preferences script. HTTPS is enforced on the hosted site. Use an HTTPS preview for browser tests against the deployed headers.

## Release checks

- Compare the deployed client file names with the built HTML. Check the home page, all four projects, all three case studies, Engineering Notes, Privacy, Terms and the 404 response for a missing route.
- Verify that Mirfaq links on the homepage, project and case study open the public storefront directly in the matching language. Keep only Coastal screenshots in the gallery. Keep owner archives, staff addresses and access instructions outside the site.
- Check video playback and seeking. Check both downloads against the approved local files. Verify the social image, icons, sitemap, robots.txt and WebP and AVIF files.
- `GET /api/github` returns public JSON with its original observation time when GitHub is available. Check that a second request can reuse the snapshot. A failed provider request should leave the project and profile links usable. A POST must return 405 and an unknown API route must return 404.
- Inspect the live page for blocked scripts, hydration errors, missing images or broken contact links. Check the About summary and project engineering links in both languages.

## Backups and rollback

On the owner’s Windows checkout, `npm run prepare-release` runs verification and regenerates the private source and deployment ZIPs in the parent directory. `npm run backup` refreshes them after a separately verified build. The ignored `backups/` folder holds prior copies and SHA-256 manifests.

The source ZIP can contain private records and download files. Keep it local. The website ZIP contains the files to serve. A reviewed transfer can be made separately from `git archive` and the owner’s project handoff. To roll back a failed release, restore the last verified deployment in Pages or upload the previous website ZIP. Recheck assets, downloads and navigation after rollback.
