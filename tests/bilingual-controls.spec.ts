import { expect, test } from '@playwright/test';

for (const lang of ['ar', 'en']) {
  const rtl = lang === 'ar';
  test(
    lang + ' gallery, layer controls and command search follow the reading direction',
    async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 620 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/?lang=' + lang);
      await page.locator('.hero-panel').click();
      const options = page.locator('.layer-options button');
      await page.evaluate(() => document.fonts.ready);
      const dialog = page.locator('dialog');
      await expect
        .poll(() => dialog.evaluate((el) => el.scrollHeight - el.clientHeight))
        .toBeLessThanOrEqual(1);
      await options.first().focus();
      await page.keyboard.press(rtl ? 'ArrowLeft' : 'ArrowRight');
      await expect(options.nth(1)).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('.explorer-step span')).toHaveCSS('direction', 'ltr');
      await expect(page.locator('.explorer-step .lucide-chevron-right')).toHaveCSS(
        'transform',
        rtl ? 'matrix(-1, 0, 0, 1, 0, 0)' : 'none',
      );
      await page.keyboard.press('Escape');
      await page.keyboard.press('Control+k');
      const q = page.getByRole('combobox');
      await q.fill(rtl ? 'المدونة' : 'Blog');
      await expect(page.getByRole('option')).toHaveCount(1);
      await q.fill(rtl ? ' مرفق ' : 'Mirfaq');
      await expect(page.getByRole('option')).toHaveCount(1);
      await q.press('Enter');
      await expect(page).toHaveURL(/projects\/mirfaq$/);
      const live = 'https://mirfaq-by-omar.vercel.app/' + lang;
      await expect(page.locator('#gallery a[href^="https://mirfaq-"]')).toHaveAttribute(
        'href',
        live,
      );
      await expect(
        page
          .locator('a[href*="vercel.app"]')
          .evaluateAll((links) => links.map((link) => link.getAttribute('href'))),
      ).resolves.toEqual([
        live,
        'https://mirfaq-by-omar.vercel.app/en',
        'https://mirfaq-by-omar.vercel.app/ar',
        live,
      ]);
      await page.locator('#gallery figure button').first().click();
      const photo = page.locator('dialog img'),
        actions = page.locator('.lightbox-actions');
      await expect(actions.locator('span')).toHaveCSS('direction', 'ltr');
      await expect(actions.locator('.lucide-chevron-right')).toHaveCSS(
        'transform',
        rtl ? 'matrix(-1, 0, 0, 1, 0, 0)' : 'none',
      );
      await page.keyboard.press(rtl ? 'ArrowLeft' : 'ArrowRight');
      await expect(photo).toHaveAttribute('src', '/images/mirfaq-dark-ar.webp');
      await page.keyboard.press(rtl ? 'ArrowRight' : 'ArrowLeft');
      await expect(photo).toHaveAttribute('src', '/images/mirfaq-coastal-home.webp');
      const stage = page.locator('#image-stage');
      const touch = (clientX: number) => [{ clientX, clientY: 110, identifier: 1 }];
      await stage.dispatchEvent('touchstart', { touches: touch(rtl ? 40 : 180) });
      await stage.dispatchEvent('touchend', { touches: [], changedTouches: touch(rtl ? 180 : 40) });
      await expect(photo).toHaveAttribute('src', '/images/mirfaq-dark-ar.webp');
      await page.keyboard.press('Escape');
      await expect(page.locator('dialog')).toHaveCount(0);
    },
  );
}
