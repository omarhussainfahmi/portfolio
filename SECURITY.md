# Security and privacy

The portfolio serves prerendered pages and a read-only public GitHub feed. No private API key, database password or email-service credential is required.

## Public activity feed

- `GET /api/github` reads the configured public profile, owned repositories and public events. The server constructs each upstream URL and supplies its own request headers. Visitors cannot choose a remote URL, forward a cookie or supply credentials to GitHub.
- The Worker rejects redirects, stops long requests, validates the response and selects the fields displayed by the site. Upstream response bodies and diagnostic messages stay out of error responses.
- A successful snapshot can be reused for 15 minutes. If the provider fails, the edge cache can serve a previously validated result for up to six hours from the original fetch, with the observation time preserved. Browser storage is optional.
- The build generates a content security policy hash for the layout and theme bootstrap. The LinkedIn walkthrough is opt-in. The optional map uses bundled land coordinates and does not request location access.

## Project visits and CV clicks

The browser posts an empty, credential-free request to a fixed path under `/api/events/`. It omits the referrer and skips the event when Global Privacy Control or Do Not Track is enabled. The Worker accepts only allowlisted labels and emits `portfolio.event` with that label. It never logs request bodies, client addresses or user identifiers in the application message. Hosting and request logs are subject to the hosting account’s settings.

Filter Worker logs for that message and group by label to review activity within the available reporting window. Counts include repeat actions and may miss blocked requests. A CV click does not prove download completion. No visitor database or public reporting endpoint is included. Cloudflare Web Analytics remains separate.

## Keep secrets out of the browser

- Never put private keys in React components, data files, HTML, public assets, or a `VITE_` environment variable. Values with that prefix are bundled for visitors to read.
- `.env.example` contains only the optional public canonical origin. Real environment files and common credential/key files are ignored.
- Any future authenticated integration must use a server-side component and its hosting provider's secret store. A client-side placeholder or obfuscation does not protect a real credential.
- Cloudflare's public analytics identifier is not a private API credential. Hosting tokens and account metadata are not stored in this repository.

## Repository boundary

CV/report files remain in the owner's local deployment folder and are downloaded through the live website. They are not versioned here. Dashboard screenshots, raw audit outputs, backups, internal notes, and old hosting metadata are also excluded. The site's public professional identity/contact details remain visible by design.

The initial public commit was reviewed with Gitleaks 8.30.1 and a separate check for machine paths, private account metadata, and excluded file types. Automated detection reduces risk; it cannot prove the absence of every possible secret or personal detail. CI scans Git history again on pushes and pull requests.

## If a credential is exposed

Revoke or rotate it at the provider first, remove it from source and affected Git history, and review usage. Deleting only the visible line does not invalidate a credential or remove it from older commits. See [GitHub's guidance](https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/removing-sensitive-data-from-a-repository).

Please do not put a credential, private document, or personal identifying data in a public issue. Use GitHub's private vulnerability reporting where available, or contact Omar through the professional contact details on the [portfolio](https://omar-hussain-fahmi-portfolio.pages.dev/).
