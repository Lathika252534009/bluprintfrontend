import { test, expect } from '@playwright/test';

test.describe('Responsive, Accessibility, Security & Performance UX (WEB-229..WEB-300)', () => {
  test('WEB-243: mobile login viewport has no horizontal overflow', async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto('/login');
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow).toBe(false);
  });

  test('WEB-260..262: login form has proper semantic h1, labels, and autocomplete', async ({ page }) => {
    await page.goto('/login');
    await expect(page.getByRole('heading', { name: 'Login', level: 1 })).toBeVisible();
    await expect(page.getByLabel('Email')).toHaveAttribute('autocomplete', 'email');
    await expect(page.getByLabel('Password', { exact: true })).toHaveAttribute('type', 'password');
    await expect(page.getByLabel('Password', { exact: true })).toHaveAttribute('autocomplete', 'current-password');
  });

  test('WEB-289: heavy OCR/PDF libraries are NOT loaded on /login', async ({ page }) => {
    const requested: string[] = [];
    page.on('request', (req) => requested.push(req.url()));
    await page.goto('/login');
    await page.waitForLoadState('networkidle');
    const heavy = requested.filter((u) => /tesseract|pdf\.worker|jspdf|html2canvas/i.test(u));
    expect(heavy).toEqual([]);
  });

  test('WEB-279: passwords are never stored in web storage', async ({ page }) => {
    await page.route('**/blueprint/login.php', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ status: 'success', user_id: 10 }) })
    );
    await page.route('**/blueprint/api/**', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ status: 'success', data: [] }) })
    );
    await page.route('**/blueprint/api/profile.php**', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          status: 'success',
          data: { id: 10, username: 'lathi', email: 'qa@example.com' },
        }),
      })
    );
    await page.goto('/login');
    await page.getByLabel('Email').fill('qa@example.com');
    await page.getByLabel('Password', { exact: true }).fill('SuperSecret@99');
    await page.getByRole('button', { name: 'Login' }).click();
    await expect(page).toHaveURL(/\/dashboard$/);
    const storageDump = await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }));
    expect(storageDump).not.toContain('SuperSecret@99');
  });
});
