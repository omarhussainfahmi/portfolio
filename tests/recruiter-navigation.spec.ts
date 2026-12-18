import { test, expect } from '@playwright/test';

for (const lang of ['en', 'ar']) {
  for (const width of [360, 1440]) {
    test(`Recruiter summary, navigation and persistence in ${lang} at ${width}px`, async ({
      page,
    }) => {
      await page.setViewportSize({ width, height: 820 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.goto('/projects/mirfaq?lang=' + lang);
      const toggle = page.locator('.recruiter-toggle');
      await toggle.click();
      const brief = page.locator('.brief');
      await expect(brief).toBeVisible();
      await expect(toggle).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('.recruiter-summary')).toContainText(
        lang === 'ar' ? 'مبتدئ' : 'junior',
      );
      await expect(page.locator('.about-copy p').first()).toContainText(
        lang === 'ar' ? 'مبتدئ' : 'junior',
      );
      await expect(page.locator('html')).toHaveAttribute('lang', lang);
      const bounds = await brief.boundingBox();
      const hero = await page.locator('.hero-stage').boundingBox();
      expect(bounds!.x).toBeGreaterThan(12);
      expect(Math.abs(bounds!.x - hero!.x)).toBeLessThan(1);
      expect(Math.abs(bounds!.width - hero!.width)).toBeLessThan(1);
      await expect(page.locator('.section:visible .section-number')).toHaveText([
        '01',
        '02',
        '03',
        '04',
        '05',
        '06',
        '07',
      ]);
      await brief.locator('a[href$="#architecture"]').first().click();
      await expect(page.locator('#architecture')).toBeInViewport();
      await page.locator('.recruiter-banner a[href="/"]').click();
      await expect(brief).toBeVisible();
      await page.locator('[aria-controls="full-navigation"]').click();
      await page.locator('#full-navigation a[href="/#case-studies"]').click();
      await expect(page.locator('#case-studies')).toBeInViewport();
      await expect(toggle).toHaveAttribute('aria-pressed', 'true');
      await page.reload();
      await expect(toggle).toHaveAttribute('aria-pressed', 'true');
      await expect(page.locator('#case-studies')).toBeInViewport();
      await toggle.click();
      await expect(page.locator('.hero-panel')).toBeInViewport();
      await expect(brief).toBeHidden();
      await page.locator('#contact').scrollIntoViewIfNeeded();
      await toggle.click();
      await expect(page.locator('.recruiter-summary')).toBeInViewport();
      await page.locator('.lang-choice').click();
      await expect(page.locator('html')).toHaveAttribute('lang', lang === 'ar' ? 'en' : 'ar');
      await expect(toggle).toHaveAttribute('aria-pressed', 'true');
      await expect(brief).toBeVisible();
      await expect(page.locator('body')).toHaveJSProperty('scrollWidth', width);
    });
  }
}
