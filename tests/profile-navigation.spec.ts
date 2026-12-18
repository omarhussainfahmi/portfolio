import { test, expect } from '@playwright/test';
for (const lang of ['en', 'ar'])
  for (const width of [360, 1440]) {
    test(`Profile, projects and navigation in ${lang} at ${width}px`, async ({ page }) => {
      await page.setViewportSize({ width, height: 840 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.addInitScript(() => localStorage.setItem('recruiter', 'true'));
      await page.goto('/?lang=' + lang);
      await expect(page.locator('.lang-choice')).toBeEnabled();
      await expect(page.locator('.recruiter-toggle,.recruiter-banner')).toHaveCount(0);
      await expect(page.locator('.section:visible .section-number')).toHaveText([
        '01',
        '02',
        '03',
        '04',
        '05',
        '06',
        '07',
        '08',
        '09',
      ]);
      const profile = page.locator('.technical-summary');
      await expect(profile).toContainText(lang === 'ar' ? 'ملخص تقني' : 'Technical summary');
      await expect(profile).toContainText('SQL Server');
      await expect(profile).toContainText(lang === 'ar' ? 'الخليج' : 'GCC');
      await expect(page.locator('.hero-panel')).toBeEnabled();
      await expect(page.locator('.city-scene')).toBeVisible();
      await page.keyboard.press('Control+k');
      await expect(page.locator('#command-results')).toBeVisible();
      await expect(page.locator('#command-results')).not.toContainText(/recruiter|التوظيف/i);
      await page.keyboard.press('Escape');
      await profile.locator('a[href="/#education"]').click();
      await expect(page.locator('#education')).toBeInViewport();
      for (const slug of ['stocklumo', 'mirfaq', 'next-chapter', 'asp-net-project']) {
        const link = page.locator('.engineering-link[href="/projects/' + slug + '#engineering"]');
        await link.click();
        await expect(page.locator('#engineering')).toBeInViewport();
        await expect(page.locator('#engineering .lab-pair > div')).toHaveCount(2);
        await page.goBack();
        await expect(page.locator('.technical-summary')).toBeVisible();
      }
      await page.locator('.lang-choice').click();
      await expect(page.locator('html')).toHaveAttribute('lang', lang === 'ar' ? 'en' : 'ar');
      await expect(profile).toContainText(lang === 'ar' ? 'Technical summary' : 'ملخص تقني');
      await expect(page.locator('body')).toHaveJSProperty('scrollWidth', width);
    });
  }
