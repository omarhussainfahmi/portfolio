import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { projects, getCaseSections } from '../src/data/projects';

test.beforeEach(async ({ page }) => {
  await page.route('**/api/github', (route) =>
    route.fulfill({ status: 503, json: { error: 'offline' } }),
  );
});

test('hero scroll travels along the exploded axis and pause survives a reload', async ({
  page,
}) => {
  await page.setViewportSize({ width: 1366, height: 850 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const model = page.locator('.hero-panel');
  await expect(model.locator('.component img')).toHaveCount(4);
  await model.evaluate(async (el) =>
    Promise.all(Array.from(el.querySelectorAll('img'), (img) => img.decode())),
  );
  const before = await model
    .locator('.component-interface')
    .evaluate((el) => getComputedStyle(el).transform);
  await page.mouse.wheel(0, 360);
  await expect
    .poll(() =>
      model.locator('.component-interface').evaluate((el) => getComputedStyle(el).transform),
    )
    .not.toBe(before);
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await page.getByRole('button', { name: 'Pause animations' }).click();
  await page.reload();
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'off');
  await expect(page.locator('.role-active')).toHaveText('Full-Stack Developer');
  await expect
    .poll(() => model.evaluate((el) => el.style.getPropertyValue('--travel')))
    .toMatch(/^0(\.0+)?$/);
  await page.getByRole('button', { name: 'Open navigation' }).click();
  await page.getByRole('button', { name: 'Resume animations' }).click();
  await expect(page.locator('html')).toHaveAttribute('data-motion', 'on');
});

for (const width of [320, 390, 1440]) {
  test(
    'all four assembly layers have working evidence links at ' + width + 'px',
    async ({ page }) => {
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.setViewportSize({ width, height: width === 320 ? 650 : 900 });
      await page.goto('/');
      const opener = page.getByRole('button', { name: 'Explode view' });
      await opener.click();
      const dialog = page.getByRole('dialog', { name: 'Inside the stack' });
      await expect(dialog).toBeVisible();
      await expect(dialog.locator('img')).toHaveCount(4);
      const slider = dialog.getByRole('slider', { name: 'Separation' });
      await slider.press('End');
      await expect(slider).toHaveValue('100');
      await slider.press('Home');
      await expect(slider).toHaveValue('0');
      await dialog.getByRole('button', { name: 'Reset separation' }).click();
      await expect(slider).toHaveValue('85');
      for (const [slug, title] of [
        ['mirfaq', 'Bilingual design and accessibility'],
        ['stocklumo', 'One provider connection, multiple browsers'],
        ['next-chapter', 'Data and API flow'],
        ['stocklumo', 'Testing the failure paths'],
      ]) {
        const target = getCaseSections(slug).findIndex(([heading]) => heading === title);
        expect(target).toBeGreaterThan(-1);
        await expect(dialog.getByRole('link')).toHaveAttribute(
          'href',
          '/case-studies/' + slug + '#case-' + target,
        );
        await expect(dialog.locator('.component[data-lit="true"]')).toHaveCount(1);
        expect(await dialog.evaluate((el) => el.scrollWidth <= el.clientWidth + 1)).toBeTruthy();
        await dialog.getByRole('button', { name: 'Next layer' }).click();
      }
      await dialog.getByRole('button', { name: 'Previous layer' }).click();
      await expect(dialog.getByRole('heading', { name: 'What if the feed stops?' })).toBeVisible();
      await page.keyboard.press('Escape');
      await expect(opener).toBeFocused();
      await opener.press('Enter');
      await dialog.getByRole('link').click();
      await expect(page.locator('#case-7 h2')).toHaveText('Bilingual design and accessibility');
      await expect(page.locator('#case-7 h2')).toBeInViewport();
      await expect(dialog).toHaveCount(0);
    },
  );
}

test('gallery preserves selected Mirfaq images, wraps with keys and returns focus', async ({
  page,
}) => {
  await page.goto('/projects/mirfaq/');
  const images = page.locator('.project-gallery figure img');
  await expect(images).toHaveCount(7);
  await expect(images.nth(0)).toHaveAttribute('src', '/images/mirfaq-sign-in.webp');
  await expect(images.nth(1)).toHaveAttribute('src', '/images/mirfaq-account-ar.webp');
  await page.getByRole('link', { name: 'View gallery' }).click();
  const first = page.getByRole('button', { name: /Enlarge: English sign-in/ });
  await first.click();
  const dialog = page.getByRole('dialog');
  await page.keyboard.press('ArrowLeft');
  await expect(dialog.locator('img')).toHaveAttribute('src', '/images/mirfaq-branches-ar.webp');
  await page.keyboard.press('ArrowRight');
  await dialog.getByRole('button', { name: 'Next image' }).click();
  await expect(dialog.locator('img')).toHaveAttribute('src', '/images/mirfaq-account-ar.webp');
  await expect(dialog.getByRole('link')).toHaveAttribute('href', '/images/mirfaq-account-ar.webp');
  await page.keyboard.press('Escape');
  await expect(first).toBeFocused();
});

test('recruiter mode preserves the full project list, tags and contact routes', async ({
  page,
}) => {
  await page.goto('/');
  for (const recruiter of [false, true]) {
    if (recruiter) await page.getByRole('button', { name: 'Recruiter mode' }).click();
    const cards = page.locator('#projects .project-card');
    await expect(cards).toHaveCount(4);
    await expect(cards.nth(1).locator('img')).toHaveAttribute('src', '/images/mirfaq-home.webp');
    await expect(cards.nth(1).locator('a[href*="github.com"]')).toHaveCount(0);
    await expect(cards.nth(2).locator('.tags span')).toHaveText([
      'HTML',
      'PHP',
      'MySQL',
      'Google Books API',
    ]);
    await expect(cards.nth(3).locator('.tags span')).toHaveText([
      'C#',
      'ASP.NET Core MVC',
      '.NET 8',
      'Razor',
    ]);
    await expect(page.locator('#certifications .certificate-card').first()).toContainText(
      'Asp.Net Core 10',
    );
    await expect(page.locator('footer a[href^="tel:"]')).toHaveAttribute(
      'href',
      'tel:+966500411051',
    );
  }
});

test('detail routes, case study navigation and galleries fit phones with reduced motion', async ({
  page,
}) => {
  test.setTimeout(65000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  for (const project of projects) {
    for (const path of ['/projects/' + project.slug, project.caseStudy].filter(Boolean)) {
      await page.goto(path + '/');
      await expect(page.locator('.detail-page h1')).toContainText(project.title.split(' - ')[0]);
      await expect(page.locator('.project-gallery figure')).toHaveCount(project.gallery.length);
      for (const width of [320, 430, 768, 1280]) {
        await page.setViewportSize({ width, height: 844 });
        expect(
          await page.evaluate(() => document.documentElement.scrollWidth),
          path + ' at ' + width,
        ).toBeLessThanOrEqual(width + 1);
      }
      if (path === project.caseStudy) {
        await page.setViewportSize({ width: 390, height: 844 });
        await page.locator('.outline-toggle').click();
        await page.locator('#study-sections a').last().click();
        await expect(page.locator('.case-content h2').last()).toBeInViewport();
        await expect(page.locator('#study-sections')).toBeHidden();
      }
    }
  }
  expect(errors).toEqual([]);
});

for (const theme of ['dark', 'light']) {
  test('exploded view and Mirfaq are accessible in ' + theme + ' mode', async ({ page }) => {
    test.setTimeout(60000);
    await page.addInitScript((t) => localStorage.setItem('theme', t), theme);
    await page.goto('/');
    await page.getByRole('button', { name: 'Explode view' }).click();
    const modal = await new AxeBuilder({ page })
      .include('.explorer')
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze();
    expect(modal.violations).toEqual([]);
    await page.keyboard.press('Escape');
    await page.goto('/case-studies/mirfaq/');
    await expect(page.locator('.case-content h2')).toHaveCount(getCaseSections('mirfaq').length);
    const article = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
      .analyze();
    expect(article.violations).toEqual([]);
  });
}

test('the visible plates can be picked and the layer buttons handle arrow keys', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const width of [1440, 390]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/');
    await page.getByRole('button', { name: 'Explode view' }).click();
    const model = page.locator('.explorer .assembly-model');
    await expect(model).toBeVisible();
    const box = await model.boundingBox();
    const buttons = page.locator('.layer-options button');
    for (const [i, percent] of [22, 48, 70, 91].entries()) {
      await page.mouse.click(box!.x + box!.width / 2, box!.y + (box!.height * percent) / 100);
      await expect(buttons.nth(i)).toHaveAttribute('aria-pressed', 'true');
    }
    await buttons.last().press('ArrowRight');
    await expect(buttons.first()).toBeFocused();
    await expect(buttons.first()).toHaveAttribute('aria-pressed', 'true');
    await buttons.first().press('ArrowDown');
    await expect(buttons.nth(2)).toBeFocused();
    await expect(buttons.nth(2)).toHaveAttribute('aria-pressed', 'true');
    await page.keyboard.press('Escape');
  }
});

test('project preview selectors stay clear of all six real screens on phones and desktop', async ({
  page,
}) => {
  test.setTimeout(75000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#projects');
  for (const width of [320, 390, 768, 1080, 1081, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    for (const project of projects.filter((p) => p.cardImage)) {
      const card = page.locator('.project-card[data-project="' + project.id + '"]');
      const selector = card.getByRole('group', { name: project.title + ' screens' });
      const controls = selector.getByRole('button');
      await expect(controls).toHaveCount(3);
      const sources = [
        project.cardImage!,
        ...project.gallery.filter((s) => s.previewLabel).map((s) => s.src),
      ];
      for (const [i, src] of sources.entries()) {
        await controls.nth(i).click();
        await expect(controls.nth(i)).toHaveAttribute('aria-pressed', 'true');
        const image = card.locator('img');
        await expect(image).toHaveAttribute('src', src);
        // WebKit can replace a pending srcset candidate when the viewport changes.
        // Require the final candidate to decode successfully and remain selected.
        await expect(async () => {
          await expect(image).toHaveAttribute('src', src);
          const ready = await image.evaluate(async (el: HTMLImageElement) => {
            const candidate = el.currentSrc;
            await el.decode();
            return el.naturalWidth > 0 && el.complete && el.currentSrc === candidate;
          });
          expect(ready).toBe(true);
        }).toPass({ timeout: 5000, intervals: [100, 200, 500] });
        const frame = await image.boundingBox();
        const buttons = await selector.boundingBox();
        const panel = await card.locator('.project-art').boundingBox();
        expect(frame!.y + frame!.height, src + ' ' + width).toBeLessThanOrEqual(buttons!.y + 1);
        expect(buttons!.width).toBeLessThanOrEqual(panel!.width + 1);
        expect(frame!.y).toBeGreaterThanOrEqual(panel!.y);
      }
    }
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      width + 1,
    );
  }
});

test('About supports both languages and the globe responds without location access', async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#about');
  const about = page.locator('#about');
  const pin = about.locator('.city-pin');
  const bio = about.locator('[aria-live=polite]');
  await expect(about.locator('.city-scene')).toHaveAttribute('data-ready', 'true');
  await about.getByRole('button', { name: 'العربية' }).click();
  await expect(bio).toHaveAttribute('lang', 'ar');
  await expect(bio).toHaveAttribute('dir', 'rtl');
  await expect(bio).toContainText('مطوّر ويب متكامل مبتدئ');
  await expect(bio).toContainText('نظم المعلومات الحاسوبية');
  await expect(pin).toHaveText('جدة');
  const marker = () => pin.evaluate((node) => parseFloat(node.style.left));
  await expect.poll(marker).toBeCloseTo(50, 0);
  await about.getByRole('button', { name: 'Rotate globe east' }).click();
  await expect.poll(marker).toBeLessThan(44);
  await about.getByRole('button', { name: 'Center on Jeddah' }).click();
  await expect.poll(marker).toBeCloseTo(50, 0);
  const globe = about.locator('canvas');
  await globe.scrollIntoViewIfNeeded();
  const box = await globe.boundingBox();
  await page.mouse.move(box!.x + box!.width * 0.4, box!.y + box!.height * 0.5);
  await page.mouse.down();
  await page.mouse.move(box!.x + box!.width * 0.56, box!.y + box!.height * 0.5, { steps: 4 });
  await page.mouse.up();
  await expect.poll(marker).toBeGreaterThan(55);
  await about.getByRole('button', { name: 'English' }).click();
  await expect(bio).toHaveAttribute('dir', 'ltr');
  await expect(bio).toContainText('Arabic and English');
  await page.getByRole('button', { name: 'Recruiter mode', exact: true }).click();
  await expect(globe).toHaveCount(0);
  await expect(bio).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test('filtered skills lead to matching work and verified evidence', async ({ page }) => {
  await page.goto('/#skills');
  const toolkit = page.locator('#tech-stack');
  for (const [label, sample, url] of [
    ['Frontend', 'TypeScript', '/case-studies/mirfaq#case-7'],
    ['Backend', 'WebSockets', '/case-studies/stocklumo#case-2'],
    ['Databases', 'MySQL', '/case-studies/next-chapter#case-7'],
    ['Testing', 'Playwright', '/case-studies/stocklumo#case-12'],
    ['SAP', 'ABAP Cloud', '/#experience'],
    ['Mobile', 'Flutter', '/#mobile-experience'],
    ['Other', 'Git/GitHub', '/#github'],
  ]) {
    await toolkit.getByRole('button', { name: label, exact: true }).click();
    await expect(toolkit.locator('.tech-items')).toContainText(sample);
    await expect(toolkit.locator('.skill-example')).toHaveAttribute('href', url);
  }
  await toolkit.getByRole('button', { name: 'Mobile', exact: true }).click();
  await toolkit.locator('.skill-example').click();
  await expect(page.locator('#mobile-experience h3')).toBeInViewport();
});

test('the small-screen top control sits beside the dock links and never over the project', async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/#projects');
  const top = page.getByRole('button', { name: 'Back to top' });
  await expect(page.locator('.mobile-contact')).toHaveClass(/docked/);
  const cv = page.locator('.mobile-contact a').last();
  const a = await top.boundingBox(),
    b = await cv.boundingBox();
  expect(a!.x).toBeGreaterThanOrEqual(b!.x + b!.width - 1);
  expect(Math.abs(a!.y - b!.y)).toBeLessThanOrEqual(1);
  await top.click();
  await expect(page.locator('.hero h1')).toBeInViewport();
  await expect(top).toBeHidden();
});

test('enlarged gallery images fill their stage without covering captions or controls', async ({
  page,
}) => {
  test.setTimeout(60000);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  for (const project of projects.filter((p) => p.gallery.length)) {
    await page.goto('/projects/' + project.slug + '/');
    await page
      .getByRole('button', { name: /^Enlarge:/ })
      .first()
      .click();
    const dialog = page.getByRole('dialog');
    for (const [width, height] of [
      [1440, 900],
      [390, 844],
      [320, 600],
      [844, 390],
    ]) {
      await page.setViewportSize({ width, height });
      const photo = dialog.locator('img');
      await photo.evaluate((img: HTMLImageElement) => img.decode());
      const rect = await photo.boundingBox();
      const caption = await dialog.locator('figcaption').boundingBox();
      const controls = await dialog.locator('.lightbox-actions').boundingBox();
      expect(rect!.width).toBeGreaterThan(width * 0.8);
      expect(rect!.height).toBeGreaterThan(Math.min(width * 0.43, height * 0.46));
      expect(rect!.y + rect!.height).toBeLessThanOrEqual(caption!.y + 1);
      expect(caption!.y + caption!.height).toBeLessThanOrEqual(controls!.y + 1);
      expect(await dialog.evaluate((el) => el.scrollWidth - el.clientWidth)).toBeLessThanOrEqual(1);
      await expect(photo).toHaveCSS('object-fit', 'contain');
    }
    await page.keyboard.press('Escape');
  }
});

test('zoom allows inspection and pan, then resets when the screenshot changes', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/projects/mirfaq/');
  await page
    .getByRole('button', { name: /^Enlarge:/ })
    .first()
    .click();
  const dialog = page.getByRole('dialog');
  const stage = dialog.locator('.image-stage');
  const zoom = dialog.getByRole('button', { name: 'Zoom in' });
  await zoom.click();
  await expect(stage).toBeFocused();
  await expect
    .poll(() => stage.evaluate((el) => el.scrollWidth / el.clientWidth))
    .toBeGreaterThan(2);
  await page.keyboard.press('ArrowRight');
  await expect.poll(() => stage.evaluate((el) => el.scrollLeft)).toBeGreaterThan(0);
  await expect(stage.locator('img')).toHaveAttribute('src', '/images/mirfaq-sign-in.webp');
  const box = await stage.boundingBox();
  await page.mouse.move(box!.x + 240, box!.y + 130);
  await page.mouse.down();
  await page.mouse.move(box!.x + 45, box!.y + 76, { steps: 5 });
  await page.mouse.up();
  await expect.poll(() => stage.evaluate((el) => el.scrollLeft)).toBeGreaterThan(150);
  await dialog.getByRole('button', { name: 'Next image' }).click();
  await expect(stage).toHaveAttribute('data-zoomed', 'false');
  await expect(stage.locator('img')).toHaveAttribute('src', '/images/mirfaq-account-ar.webp');
  await zoom.click();
  await dialog.getByRole('button', { name: 'Fit image' }).click();
  await expect.poll(() => stage.evaluate((el) => el.scrollLeft)).toBe(0);
  await page.keyboard.press('Escape');
  await expect(dialog).toHaveCount(0);
});

test('a saved recruiter layout is ready before the app loads, even on a slow return visit', async ({
  page,
}) => {
  test.setTimeout(55000);
  await page.addInitScript(() => localStorage.setItem('recruiter', 'true'));
  for (const width of [390, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    let release!: () => void;
    const hold = new Promise<void>((ready) => (release = ready));
    await page.route(/assets\/index-.*?\.js$/, async (route) => {
      await hold;
      await route.continue();
    });
    await page.goto('/', { waitUntil: 'commit' });
    const position = () =>
      page.evaluate(() =>
        ['.hero h1', '.hero-actions', '#projects'].map(
          (selector) => document.querySelector(selector)!.getBoundingClientRect().top,
        ),
      );
    let before: number[];
    try {
      await expect(page.locator('html')).toHaveClass(/recruiter/);
      await expect(page.locator('.recruiter-banner')).toBeVisible();
      await expect(page.locator('.hero-panel')).toBeHidden();
      await page.locator('#projects').waitFor();
      // In WebKit fonts.ready waits for deferred scripts too. Only wait on the actual faces.
      await page.evaluate(async () => {
        await Promise.all(
          [
            '700 64px Manrope',
            '600 22px Manrope',
            '400 16px Inter',
            '500 16px Inter',
            '600 16px Inter',
          ].map((face) => document.fonts.load(face)),
        );
      });
      before = await position();
    } finally {
      release();
    }
    await page.waitForLoadState('load');
    const toggle = page.getByRole('button', { name: 'Recruiter mode', exact: true });
    await expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('html')).not.toHaveClass(/recruiter/);
    const after = await position();
    after.forEach((y, i) => expect(Math.abs(y - before[i])).toBeLessThan(2));
    await toggle.click();
    await expect(page.locator('.hero-panel')).toBeVisible();
    await page.unroute(/assets\/index-.*?\.js$/);
  }
});

test('the blog links each engineering decision to its supporting section', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 320, height: 740 });
  for (const [i, heading] of [
    'Recovering from provider interruptions',
    'Booking, scheduling, and care services',
    'How recommendations work',
  ].entries()) {
    await page.goto('/blog/');
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320);
    await page.locator('.study-notes a').nth(i).click();
    await expect(page.getByRole('heading', { name: heading })).toBeInViewport();
  }
});

test('the model waits for its handlers and the first enabled click opens the explorer', async ({
  page,
}) => {
  let release!: () => void;
  const hold = new Promise<void>((ready) => (release = ready));
  await page.route(/assets\/index-.*?\.js$/, async (route) => {
    await hold;
    await route.continue();
  });
  await page.goto('/', { waitUntil: 'commit' });
  const model = page.getByRole('button', { name: 'Explode view' });
  const theme = page.getByRole('button', { name: 'Toggle theme' });
  try {
    await expect(model).toBeDisabled();
    await expect(theme).toBeDisabled();
    await expect(page.locator('.hero-actions a[download]')).toBeVisible();
    await expect(page.locator('.hero-actions a.primary')).toHaveAttribute('href', '/#projects');
  } finally {
    release();
  }
  await model.click();
  await expect(page.getByRole('dialog', { name: 'Inside the stack' })).toBeVisible();
  await expect(theme).toBeEnabled();
});
