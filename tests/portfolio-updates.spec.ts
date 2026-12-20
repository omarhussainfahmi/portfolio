import { test, expect } from '@playwright/test';
test('certificate filters wait for their deferred click handlers', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  let release!: () => void;
  const ready = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route('**/assets/ExtendedHome-*.js', async (route) => {
    await ready;
    await route.continue();
  });
  await page.goto('/#certifications', { waitUntil: 'domcontentloaded' });
  const cloud = page.locator('#certifications').getByRole('button', { name: 'Cloud', exact: true });
  await expect(cloud).toBeDisabled();
  release();
  await cloud.click();
  await expect(page.locator('.certificate-card')).toHaveCount(1);
});

test.beforeEach(async ({ page }) => {
  await page.route('**/api/github', (route) =>
    route.fulfill({ status: 403, json: { message: 'Rate limited' } }),
  );
});

test('all ten certifications remain available after filtering and refresh', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('.certificate-card')).toHaveCount(10);
  await page.locator('#certifications').getByRole('button', { name: 'Cloud', exact: true }).click();
  await expect(page.locator('.certificate-card')).toHaveCount(1);
  await expect(page.locator('.certificate-card')).toContainText('2025');
  await page.locator('#certifications').getByRole('button', { name: 'All', exact: true }).click();
  await expect(page.locator('.certificate-card')).toHaveCount(10);
  await page.reload();
  await expect(page.locator('.certificate-card')).toHaveCount(10);
});

test('project repositories survive an API failure and removed sections are absent', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.locator('#github .project-repositories a')).toHaveCount(3);
  await expect(page.locator('#github').getByRole('link', { name: /^Stocklumo/ })).toHaveAttribute(
    'href',
    'https://github.com/omarhussainfahmi/stocklumo',
  );
  await expect(
    page.locator('#github').getByRole('link', { name: /^Next Chapter/ }),
  ).toHaveAttribute('href', 'https://github.com/qus0i/Graduation-project');
  await expect(
    page.locator('#github').getByRole('link', { name: /^ASP.NET Project/ }),
  ).toHaveAttribute(
    'href',
    'https://github.com/omarhussainfahmi/ASP.NET-project-Full-dummy-sample-',
  );
  await expect(page.locator('#testimonials, section#blog')).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Kind words' })).toHaveCount(0);
  await expect(page.getByRole('heading', { name: 'Notes from the journey' })).toHaveCount(0);
});

test('seven supplied credential links appear in their correct certificate dialogs', async ({
  page,
}) => {
  const credentials = [
    ['Asp.Net Core', 'https://www.udemy.com/certificate/UC-aad41ab5-82f7-4395-a090-0cfc86ec9f80/'],
    [
      'UI/UX Design',
      'https://www.credential.net/c648b458-7494-4da5-b556-c5e6b535d500#acc.AbSNBPJI',
    ],
    [
      'Cloud Foundations',
      'https://www.credly.com/badges/8d67a740-6611-4c60-8a4c-dd4fed672600/print',
    ],
    [
      'MySQL Bootcamp',
      'https://www.udemy.com/certificate/UC-7fdef9d1-acec-46fc-9ee1-64f97da9eb29/',
    ],
    [
      'Game Development',
      'https://www.credential.net/24d4de1f-de84-4971-bb2c-42cd65e200b4#acc.DrlgwuQq',
    ],
    [
      'Flutter Program',
      'https://www.credential.net/59d465dc-c531-417d-9e19-162ac99e4831#acc.mhPU7u82',
    ],
    ['E-marketing', 'https://learndigital.withgoogle.com/link/1g13k7gbvgg'],
  ];
  await page.goto('/#certifications');
  for (const [name, url] of credentials) {
    await page.locator('.certificate-card').filter({ hasText: name }).click();
    await expect(
      page.getByRole('dialog').getByRole('link', {
        name: name === 'E-marketing' ? /Visit Google learning/ : /View credential/,
      }),
    ).toHaveAttribute('href', url);
    await page.keyboard.press('Escape');
  }
});

test('Next Chapter offers a local walkthrough only on the project page', async ({ page }) => {
  const requests: string[] = [];
  page.on('request', (r) => {
    if (r.url().endsWith('.mp4') || r.url().includes('linkedin.com/embed')) requests.push(r.url());
  });
  for (const url of ['/case-studies/next-chapter/', '/']) {
    await page.goto(url);
    await expect(page.locator('video,iframe,a[href*="lnkd.in"],a[href$=".mp4"]')).toHaveCount(0);
  }
  expect(requests).toEqual([]);
  // WebKit can probe native media even with preload="none" once the project opens.
  await page.locator('[data-project="next-chapter"] .project-screenshot').click();
  await page.locator('a[href$="#walkthrough"]').click();
  const video = page.locator('#walkthrough video[controls]');
  await expect(video).toBeVisible();
  await expect(video).toHaveAttribute('src', '/documents/next-chapter.mp4');
  await expect(video).toHaveAttribute('preload', 'none');
  for (const url of requests)
    expect(url).toBe(new URL('/documents/next-chapter.mp4', page.url()).href);
});
