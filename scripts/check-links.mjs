// Crawl the public, prerendered site. Keep third-party queries anonymous and low-volume.
import { chromium } from '@playwright/test';
const origin = 'https://omar-hussain-fahmi-portfolio.pages.dev';
const failed = new Set(),
  external = new Set(),
  local = new Set();
async function check(url) {
  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const res = await fetch(url, {
        signal: AbortSignal.timeout(25000),
        headers: { 'user-agent': 'OmarPortfolioLinkCheck/1.0' },
      });
      await res.body?.cancel();
      if (res.ok) return;
      if (!url.startsWith(origin + '/') && [401, 403, 429, 999].includes(res.status)) {
        console.warn('::warning::Manual verification needed for ' + url + ' (' + res.status + ')');
        return;
      }
      if (attempt === 2) console.error(res.status, url);
    } catch (e) {
      if (attempt === 2) console.error(e.message, url);
    }
    if (attempt < 2) await new Promise((resolve) => setTimeout(resolve, attempt ? 15000 : 4000));
  }
  failed.add(url);
}
const xml = await fetch(origin + '/sitemap.xml', { signal: AbortSignal.timeout(20000) });
if (!xml.ok) throw Error('Missing sitemap');
const routes = [...(await xml.text()).matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (!routes.length) throw Error('Empty sitemap');
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ javaScriptEnabled: false });
  await page.route('**/*', (r) => (r.request().isNavigationRequest() ? r.continue() : r.abort()));
  const fragments = new Map();
  for (const url of routes) {
    if (new URL(url).origin !== origin) throw Error('Unexpected sitemap entry');
    const res = await page.goto(url, { waitUntil: 'domcontentloaded' });
    if (!res.ok()) {
      failed.add(url);
      continue;
    }
    const { ids, urls } = await page.evaluate(() => ({
      ids: [...document.querySelectorAll('[id]')].map((el) => el.id),
      urls: [...document.querySelectorAll('a[href],img[src],meta[property="og:image"]')].map(
        (el) => el.href || el.src || el.content,
      ),
    }));
    fragments.set(new URL(url).pathname, new Set(ids));
    for (const href of urls) {
      const target = new URL(href, url);
      if (target.protocol !== 'https:') continue;
      if (target.origin === origin) local.add(target.href);
      else {
        target.hash = '';
        external.add(target.href);
      }
    }
  }
  const files = new Set();
  for (const url of local) {
    const { pathname, hash } = new URL(url);
    const ids = fragments.get(pathname);
    if (!ids) files.add(url.split('#')[0]);
    else if (hash && !ids.has(decodeURIComponent(hash.slice(1)))) failed.add(url);
  }
  for (const url of [...files, ...external]) await check(url);
  console.log(
    routes.length +
      ' pages, ' +
      local.size +
      ' internal targets, ' +
      external.size +
      ' external URLs',
  );
  if (failed.size) throw Error('Broken links: ' + [...failed].join(', '));
} finally {
  await browser.close();
}
