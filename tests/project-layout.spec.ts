import { test, expect } from '@playwright/test';
test('project cards align', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 1000 });
  await page.goto('/');
  const cards = page.locator('#projects .project-card:not(.project-card-preview)');
  for (const selector of ['.project-body', '.engineering-link', '.project-links']) {
    const a = await cards.nth(0).locator(selector).boundingBox();
    const b = await cards.nth(1).locator(selector).boundingBox();
    expect(Math.abs(a!.y - b!.y)).toBeLessThan(2);
  }
  await page.locator('#projects').screenshot({ path: 'docs/qa/normal-cards-fixed.png' });
});
