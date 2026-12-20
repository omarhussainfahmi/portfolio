import { expect, test } from '@playwright/test';

for (const lang of ['en', 'ar']) {
  for (const width of [320, 1440]) {
    test(`${lang} hero, Engineering Notes and Next Chapter gallery at ${width}px`, async ({
      page,
    }) => {
      test.setTimeout(60000);
      const rtl = lang === 'ar';
      const title = rtl ? 'ملاحظات هندسية' : 'Engineering Notes';
      await page.setViewportSize({ width, height: width === 320 ? 620 : 900 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/?lang=' + lang);
      await expect(page.locator('.hero-description')).toContainText(
        rtl ? 'مبتدئ' : 'junior full-stack developer',
      );
      await expect(page.locator('.lang-choice')).toBeEnabled();
      const poster = page.locator('[data-project="next-chapter"] .project-screenshot img');
      await expect(poster).toHaveAttribute('src', '/images/next-chapter-cover.webp');
      await expect(page.locator('.project-screenshot')).toHaveAttribute('href', /projects\/next-chapter/);
      await page.evaluate(() => document.fonts.ready);
      // Hydration can move a lazy image out of view on narrow screens.
      await expect
        .poll(() =>
          poster.evaluate((img: HTMLImageElement) => {
            img.scrollIntoView({ block: 'center', behavior: 'instant' });
            return img.naturalWidth;
          }),
        )
        .toBeGreaterThan(0);
      await poster.evaluate((image: HTMLImageElement) => image.decode());
      const frame = await poster.boundingBox();
      const button = await page.locator('.project-screenshot').boundingBox();
      expect(Math.abs(frame!.width - button!.width)).toBeLessThan(1);
      expect(Math.abs(frame!.height - (frame!.width * 751) / 1580)).toBeLessThan(1);
      await page.keyboard.press('Control+k');
      const search = page.getByRole('combobox');
      await search.fill(title);
      await expect(page.getByRole('option')).toHaveCount(1);
      await search.press('Enter');
      await expect(page.locator('main h1')).toHaveText(title);
      await expect(page).toHaveTitle(new RegExp(title));
      await expect(page.locator('.study-notes > a')).toHaveCount(3);
      await expect(page.locator('.notes-footer a')).toHaveAttribute('href', '/#projects');
      await expect(page.locator('body')).toHaveJSProperty('scrollWidth', width);

      await page.goto('/projects/next-chapter/');
      await page.locator('.detail-cover').click();
      const gallery = page.locator('#gallery');
      await expect(gallery).toBeInViewport();
      await expect(gallery.locator('.gallery-heading span')).toHaveText(
        rtl ? '١٢ صورة' : '12 images',
      );
      const photos = gallery.locator('figure img');
      await expect(photos).toHaveCount(12);
      const sources = await photos.evaluateAll((images) =>
        images.map((image) => image.getAttribute('src')),
      );
      expect(new Set(sources).size).toBe(12);
      expect(sources[0]).toMatch(/next-chapter-welcome.webp$/);
      expect(sources[11]).toMatch(/wireframe.webp$/);
      const first = gallery.locator('figure button').first();
      await first.click();
      const dialog = page.getByRole('dialog');
      const photo = dialog.locator('img');
      for (const [i, src] of sources.entries()) {
        await expect(photo).toHaveAttribute('src', src!);
        await photo.evaluate((img: HTMLImageElement) => img.decode());
        await expect(photo).toHaveAttribute('alt', rtl ? /[ء-ي]/ : /[a-z]/i);
        await expect(dialog.locator('figcaption')).toContainText(rtl ? /[ء-ي]/ : /[a-z]/i);
        await expect(dialog.locator('.image-stage')).toHaveAttribute('data-tall', String(i === 11));
        await expect(dialog.locator('.lightbox-actions > span')).toHaveText(`${i + 1} / 12`);
        if (i === 0 || i === 11) {
          await dialog.locator('.zoom-button').click();
          await expect(dialog.locator('.image-stage')).toHaveAttribute('data-zoomed', 'true');
          await dialog.locator('.zoom-button').click();
        }
        await page.keyboard.press(rtl ? 'ArrowLeft' : 'ArrowRight');
      }
      await expect(photo).toHaveAttribute('src', sources[0]!);
      await page.keyboard.press('Escape');
      await expect(first).toBeFocused();
      await expect(page.locator('body')).toHaveJSProperty('scrollWidth', width);
    });
  }
}
