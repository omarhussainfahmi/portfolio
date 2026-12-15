import { test, expect } from '@playwright/test';
import { projects } from '../src/data/projects';
import { eventResponse } from '../server/worker';

test('the terminal is gone, project covers open details and release their transition', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.getByRole('button', { name: /terminal/i })).toHaveCount(0);
  await expect(page.locator('.lang-choice')).toBeEnabled();
  await page.locator('.preview-link').first().click();
  await expect(page.locator('.detail-page')).toHaveAttribute('data-project', 'stocklumo');
  await expect(page.locator('html')).not.toHaveClass(/changing-project/);
  await expect(page.locator('.detail-cover')).toHaveCSS('view-transition-name', 'none');
  await page.locator('.jump-nav a').last().click();
  await expect(page.locator('#story')).toBeInViewport();
});
for (const p of projects)
  test(
    p.slug + ' architecture, device captures and interactive example',
    async ({ page, request }) => {
      await page.setViewportSize({ width: 375, height: 812 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/projects/' + p.slug);
      await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
        'content',
        new RegExp('/social/' + p.slug + '/og.png$'),
      );
      expect((await request.get('/social/' + p.slug + '/og.png')).ok()).toBeTruthy();
      const details = new Set<string>();
      for (let i = 0; i < 4; i++) {
        const btn = page.locator('.flow button').nth(i);
        await btn.click();
        await expect(btn).toHaveAttribute('aria-pressed', 'true');
        details.add(await page.locator('#flow-detail').innerText());
      }
      expect(details.size).toEqual(4);
      for (let i = 0; i < 3; i++) {
        await page.locator('#devices button').nth(i).click();
        await expect(page.locator('.device-stage img')).toHaveAttribute(
          'src',
          '/devices/' + p.slug + '-' + i + '.webp',
        );
        await expect
          .poll(() =>
            page
              .locator('.device-stage img')
              .evaluate((img) => (img as HTMLImageElement).naturalWidth),
          )
          .toBeGreaterThan(250);
      }
      const demo = page.locator('.simulation');
      const output = demo.getByRole('status');
      if (p.id === 'next-chapter') {
        await demo.locator('input').fill('garden');
        await expect(demo.locator('.book-result')).toHaveCount(1);
        await demo.getByText('Save', { exact: true }).click();
        await expect(output).toContainText('1');
      } else if (p.id === 'asp-net-project') {
        await demo.getByText('Validate', { exact: true }).click();
        await expect(output).toContainText('three characters');
        await demo.locator('input').fill('Example');
        await demo.getByText('Validate', { exact: true }).click();
        await expect(output).toContainText('Nothing was sent');
      } else {
        await demo.locator('button').first().click();
        await demo.locator('button').first().click();
        await expect(output).toContainText(
          p.id === 'mirfaq' ? 'another time' : 'Older snapshot ignored',
        );
        await demo.locator('button').first().click();
        await expect(output).toContainText(p.id === 'mirfaq' ? 'Confirmed' : 'Stream resumed');
      }
      await demo.locator('.restart').click();
      await expect(page.locator('body')).toHaveJSProperty('scrollWidth', 375);
    },
  );
test('Arabic persists across all routes, including case details, with no mobile overflow', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 780 });
  await page.goto('/');
  await page.locator('.lang-choice').click();
  await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
  await expect(page.locator('h1')).toContainText('عمر');
  await page.locator('.recruiter-toggle').click();
  await expect(page.locator('.brief')).toContainText('ملخص تقني');
  await page.locator('.recruiter-toggle').click();
  for (const path of [
    '/privacy',
    '/terms',
    '/blog',
    ...projects.flatMap((p) => ['/projects/' + p.slug, p.caseStudy!]),
    '/404',
  ]) {
    await page.goto(path);
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
    await expect(page.locator('.lang-choice')).toBeEnabled();
    await expect(page.locator('main h1')).toBeVisible();
    if (path.includes('case-studies')) {
      await expect(page.locator('.case-content p').first()).toContainText(/[ء-ي]/);
      await expect(page.locator('.case-content p').last()).toContainText(/[ء-ي]/);
    }
    await expect(page.locator('body')).toHaveJSProperty('scrollWidth', 360);
  }
  await page.locator('.lang-choice').click();
  await expect(page.locator('html')).toHaveAttribute('lang', 'en');
});
test('only approved events without a payload are accepted', async () => {
  const submit = async (name: string, body?: BodyInit, origin = 'https://example.org') =>
    (
      await eventResponse(
        new Request('https://example.org/api/events/' + name, {
          method: 'POST',
          body,
          headers: { origin, 'X-Portfolio-Event': '1' },
        }),
      )
    ).status;
  expect(await submit('cv')).toBe(204);
  expect(await submit('stocklumo', new Uint8Array(0))).toBe(204);
  expect(await submit('mirfaq')).toBe(204);
  expect(await submit('cv', 'text')).toBe(400);
  expect(await submit('cv', undefined, 'https://example.net')).toBe(400);
  expect(await submit('other')).toBe(404);
});
test('project and CV events are anonymous and honor privacy signals', async ({ page }) => {
  const calls: string[] = [];
  await page.route('**/api/events/*', (route) => {
    const r = route.request();
    expect(r.method()).toBe('POST');
    expect(r.postData()).toBeNull();
    expect(r.headers().referer).toBeUndefined();
    expect(r.headers().cookie).toBeUndefined();
    calls.push(r.url().split('/').pop()!);
    return route.fulfill({ status: 204 });
  });
  await page.goto('/projects/mirfaq');
  await expect.poll(() => calls).toEqual(['mirfaq']);
  await page.evaluate(() => {
    const link = document.querySelector<HTMLAnchorElement>('.mobile-contact a[download]')!;
    link.addEventListener('click', (event) => event.preventDefault());
    link.click();
  });
  await expect.poll(() => calls).toEqual(['mirfaq', 'cv']);
  await page.addInitScript(() =>
    Object.defineProperty(navigator, 'globalPrivacyControl', { value: true }),
  );
  await page.goto('/projects/stocklumo');
  await expect(page.locator('.flow button').first()).toBeEnabled();
  expect(calls).toEqual(['mirfaq', 'cv']);
});
