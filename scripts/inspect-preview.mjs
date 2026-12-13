// Run against a local production build or set PORTFOLIO_URL to inspect a deployed build.
import { chromium, webkit } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';

const origin = new URL(process.env.PORTFOLIO_URL || 'http://127.0.0.1:4173/').origin;
const engine = process.env.ENGINE === 'webkit' ? webkit : chromium;
const destination = process.env.CAPTURE_DIR || 'docs/qa/redesign';
const browser = await engine.launch();
const errors = [];
const failures = [];
const screens = {};
await mkdir(destination, { recursive: true });

try {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, locale: 'en-GB' });
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push(m.text());
  });
  page.on('response', (r) => {
    if (r.status() >= 400) failures.push({ url: r.url(), status: r.status() });
  });
  await page.addInitScript(() => localStorage.setItem('theme', 'dark'));
  async function capture(name, locator = 'body') {
    await page.evaluate(() => document.fonts.ready);
    // Give the observer and the next paint time to register entry animations.
    await page.waitForTimeout(120);
    const stats = await page.locator(locator).evaluate(async (el) => {
      const animations = el
        .getAnimations({ subtree: true })
        .filter((a) => a.effect?.getTiming().iterations !== Infinity);
      await Promise.allSettled(animations.map((a) => a.finished));
      const inView = Array.from(el.querySelectorAll('img')).filter((node) => {
        const box = node.getBoundingClientRect();
        return box.top < innerHeight && box.bottom > 0 && box.width > 0;
      });
      await Promise.all(inView.map((img) => img.decode()));
      return {
        width: innerWidth,
        height: innerHeight,
        overflow: document.documentElement.scrollWidth - innerWidth,
        images: inView.length,
      };
    });
    screens[name] = stats;
    if (stats.overflow > 1) errors.push(name + ' overflows by ' + stats.overflow + 'px');
    await page.screenshot({ path: join(destination, name + '.png') });
  }
  async function center(locator) {
    await page
      .locator(locator)
      .evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
    await page.evaluate(
      () =>
        new Promise((resolve) =>
          requestAnimationFrame(() => requestAnimationFrame(() => resolve(true))),
        ),
    );
  }
  await page.goto(origin + '/');
  await page.locator('#contact').waitFor();
  await capture('opening');
  const timing = await page.evaluate(() => {
    const n = performance.getEntriesByType('navigation')[0];
    return {
      domContentLoadedMs: n.domContentLoadedEventEnd,
      responseEndMs: n.responseEnd,
      loadedResourceBytes: performance
        .getEntriesByType('resource')
        .reduce((s, r) => s + r.transferSize, 0),
    };
  });
  const explode = page.getByRole('button', { name: 'Explode view' });
  await explode.click();
  await page.locator('.layer-options button').nth(1).click();
  await capture('explorer', '.explorer');
  await page.keyboard.press('Escape');
  await page.mouse.move(1, 1);
  await page.getByRole('button', { name: 'Toggle theme' }).click();
  await capture('light');
  await page.getByRole('button', { name: 'Toggle theme' }).click();
  await page.mouse.move(1, 1);
  await center('[data-project="stocklumo"].project-card');
  await capture('stocklumo');
  await center('[data-project="mirfaq"].project-card');
  await capture('mirfaq');
  await center('[data-project="next-chapter"].project-card');
  await capture('projects');
  await center('#about .about-layout');
  await page.locator('.city-scene[data-ready=true]').waitFor();
  await capture('jeddah');
  await page.locator('.language-switch button[lang=ar]').click();
  await center('#about .about-layout');
  await capture('jeddah-ar');
  await page.locator('.language-switch button[lang=en]').click();
  await center('#skills');
  await capture('skills');
  await center('#experience');
  await capture('experience');
  await center('#github');
  await page.locator('.github-stats,.api-error').first().waitFor({ timeout: 20000 });
  await center('#github');
  await capture('github');
  await center('#contact');
  await capture('contact');
  await center('footer');
  await capture('footer');
  await page.evaluate(() => scrollTo({ top: 0, behavior: 'instant' }));
  await page.locator('h1').waitFor();
  await page.getByRole('button', { name: 'Recruiter mode', exact: true }).click();
  await page.locator('.recruiter').waitFor();
  await capture('recruiter');
  await page.getByRole('button', { name: 'Recruiter mode', exact: true }).click();
  await page.setViewportSize({ width: 768, height: 1024 });
  await capture('tablet');
  await page.setViewportSize({ width: 390, height: 844 });
  await capture('phone');
  await explode.click();
  await capture('phone-explorer', '.explorer');
  await page.keyboard.press('Escape');
  await page.mouse.move(0, 0);
  await center('.project-card[data-project="mirfaq"]');
  await page.locator('[data-project="mirfaq"] .preview-selector button').nth(1).click();
  await capture('phone-project');
  await center('#education');
  await capture('phone-education');
  await center('footer');
  await capture('phone-footer');
  await page.goto(origin + '/case-studies/mirfaq/');
  await page.locator('.case-content h2').first().waitFor();
  await capture('phone-case');
  await page.setViewportSize({ width: 1440, height: 900 });
  await capture('case');
  await center('.case-content section:nth-child(7)');
  await capture('reading');
  await center('.project-gallery-grid figure:first-child');
  await capture('gallery');
  await page.locator('.project-gallery-grid button').first().click();
  await page.locator('.lightbox').waitFor();
  await capture('image', '.lightbox');
  const report = { engine: engine.name(), timing, errors, failures, screens };
  await writeFile(join(destination, 'inspection.json'), JSON.stringify(report, null, 2));
  console.log(JSON.stringify({ ...report, screens: Object.keys(screens).length }));
  if (errors.length || failures.length) process.exitCode = 1;
} finally {
  await browser.close();
}
