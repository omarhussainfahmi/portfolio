# Omar Hussain Fahmi — Portfolio

[Visit the portfolio](https://omar-hussain-fahmi-portfolio.pages.dev/) · [Explore the projects](https://omar-hussain-fahmi-portfolio.pages.dev/#projects) · [View the checks](https://github.com/omarhussainfahmi/portfolio/actions)

![Omar Hussain Fahmi, full-stack development and SAP, alongside a four-layer OF module](public/og.png)

I’m a junior full-stack developer based in Jeddah with a degree in Computer Information Systems. This portfolio shows how I approach interfaces, APIs, databases and testing. Open **Explode view** to separate the four layers of the OF model. Each layer leads to an implementation decision in a project.

**Recruiter mode** brings my preferred roles, availability, education, technical focus and contact options together with a direct link to the engineering decisions in each project. Switch between [English](https://omar-hussain-fahmi-portfolio.pages.dev/?lang=en) and [العربية](https://omar-hussain-fahmi-portfolio.pages.dev/?lang=ar) in either mode.

Try each example with fictional data. Step through an out-of-order market update, test a competing appointment hold, filter a reading list or validate an MVC form. Each project pairs the example with an interactive architecture diagram, device previews and a case study. The demonstrations run in the browser and never submit orders, bookings or personal information.

## Projects

| Project | What to look for |
| --- | --- |
| [Stocklumo](https://omar-hussain-fahmi-portfolio.pages.dev/case-studies/stocklumo/) | How one market feed serves multiple browsers, how the app handles late quotes and how I tested recovery. Includes links to source, release checks and commit history. |
| [Mirfaq](https://omar-hussain-fahmi-portfolio.pages.dev/case-studies/mirfaq/) | Arabic and English layouts, competing appointment requests, SQL transactions, access controls and recovery testing. The public demo supports browsing. The source remains private. |
| [Next Chapter](https://omar-hussain-fahmi-portfolio.pages.dev/case-studies/next-chapter/) | A university team project connecting Google Books to MySQL reading lists. Includes my responsibilities, a project report and an optional walkthrough. |
| [ASP.NET MVC sample](https://omar-hussain-fahmi-portfolio.pages.dev/case-studies/asp-net-project/) | How Razor posts a form to an MVC controller. The study separates the runnable validation flow from dependency injection and persistence exercises. |

## How this site works

- **Interface.** React 19, TypeScript, React Router and CSS. The home page uses four independently animated Blender renders, a draggable globe centered on Jeddah and interactive project previews. The gallery supports keyboard navigation, swiping, zoom and pan. Pause animations from the menu or use the operating system’s reduced-motion preference.
- **Delivery.** Vite builds the client. [The prerenderer](scripts/prerender.tsx) writes HTML, page metadata, a sitemap, robots.txt, a 404 page and a hash for the initial preferences script. Most of the site can be read before React starts.
- **Public data.** A [Cloudflare Pages Worker](server/worker.ts) serves `GET /api/github`. It requests one public account, validates the data and returns a small set of fields. The browser starts the request near the GitHub section. The site reuses a snapshot for 15 minutes and can show a time-stamped copy during an outage for up to six hours. Project and profile links stay available independently.
- **Access.** Search with Ctrl/⌘ + K or use the navigation menu. All project screenshots and fonts are self-hosted. The LinkedIn player loads only on request.

## Local development

Use Node.js 24, matching CI.

```sh
git clone https://github.com/omarhussainfahmi/portfolio.git
cd portfolio
npm ci
npm run dev
```

Open [the development server](http://127.0.0.1:5173/). To try the production build, run `npm run build`, then `npm run preview` and open [the preview](http://127.0.0.1:4173/). Both servers run the same feed handler with an in-memory cache. No account, database or private API key is required.

## Verification

```sh
npx playwright install chromium webkit
npm run check:publication
npm run lint
npm run typecheck
npm run build
npm run test:all
npm audit --audit-level=high
```

The [tests](tests/) cover the API, privacy boundaries, static HTML, responsive layouts, keyboard focus, theme and recruiter preferences, motion controls, galleries and accessibility with axe-core. GitHub Actions also runs a redacted Gitleaks history scan. To check staged files locally, install Gitleaks and run `git config core.hooksPath .githooks`.

## Maintaining the portfolio

- Keep the Arabic strings in [the language catalogue](src/locale/ar.json) in sync with English copy. The Arabic bundle loads on demand. Original credential names, source code, screenshots and external resources keep their source language.
- Run `node scripts/social.mjs` after changing project cover art. Both the overview and study share the same 1200 × 630 image for that project.
- CI runs three simulated mobile Lighthouse checks against a clean production preview, with a median target of 95 and a layout shift ceiling of 0.1. The [weekly link monitor](.github/workflows/link-monitor.yml) crawls the live sitemap, internal anchors, downloads, images and linked sites. It flags third-party access restrictions for manual review.
- The [event endpoint](server/worker.ts) emits one fixed log label for a project opening or a CV click. See [privacy boundaries](SECURITY.md) for what these counts mean.

## Source and release

- `src/data/` contains the public profile, certifications, experience, project evidence and routes.
- `src/components/` and `src/pages/` hold the interactions and page layouts. The CSS files in `src/` define the two themes and responsive states.
- `server/` holds the Pages entry point, the feed and the local adapter.
- `scripts/art/` reproduces the model, supporting illustrations, icons, previews and sampled land data. The finished assets are included for a normal build.

The public repository contains reviewed source and web assets. Personal downloads, private project code, administrative screenshots, backup archives and raw audit reports stay outside Git. The CV and project report links point to the live site. Preserve the owner’s download files separately when deploying an update.

See [deployment and rollback](docs/DEPLOYMENT.md), [security and privacy](SECURITY.md), [artwork and sources](docs/SOURCES.md) and [the earlier design review](docs/REEL-REVIEW.md). Personal material and third-party assets retain their respective ownership and license terms.
