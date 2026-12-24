import { test, expect } from '@playwright/test';

const mockProfile = {
  id: 10,
  username: 'lathi',
  email: 'qa.student@example.com',
  phone: '9876543210',
  institution: 'SIMATS',
  class_department: 'MCA',
  academic_year: '2025-2027',
  bio: 'Exam prep student',
  avatar_path: null,
  preferences: {},
};

test.describe('Website Launch, Auth & Session Handling (WEB-001..WEB-048)', () => {
  test('WEB-001..005: root redirects unauthenticated user to /login with valid metadata', async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));

    await page.goto('/');
    await expect(page).toHaveURL(/\/login$/);
    await expect(page).toHaveTitle(/Blueprint/i);
    await expect(page.getByRole('heading', { name: 'Login', level: 1 })).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('lang', 'en');
    expect(errors).toEqual([]);
  });

  test('WEB-014..016: login form validates empty and malformed inputs', async ({ page }) => {
    await page.goto('/login');
    await page.getByRole('button', { name: 'Login' }).click();
    await expect(page.getByText('Valid email address is required.')).toBeVisible();

    await page.getByLabel('Email').fill('bad-email');
    await page.getByRole('button', { name: 'Login' }).click();
    await expect(page.getByText('Valid email address is required.')).toBeVisible();

    await page.getByLabel('Email').fill('qa.student@example.com');
    await page.getByRole('button', { name: 'Login' }).click();
    await expect(page.getByText('Password is required.')).toBeVisible();
  });

  test('WEB-013 & WEB-038: valid login sets session and redirects to /dashboard', async ({ page }) => {
    await page.route('**/blueprint/login.php', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ status: 'success', message: 'Login successful', user_id: 10 }),
      });
    });
    await page.route('**/blueprint/api/profile.php**', async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ status: 'success', data: mockProfile }),
      });
    });
    await page.route(/\/blueprint\/api\/(scan|syllabus_upload|past_papers|saved|forums)\.php/, async (route) => {
      await route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ status: 'success', data: [] }),
      });
    });

    await page.goto('/login');
    await page.getByLabel('Email').fill('  qa.student@example.com  ');
    await page.getByLabel('Password', { exact: true }).fill('ValidPass@1');
    await page.getByRole('button', { name: 'Login' }).click();

    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByRole('heading', { name: /Welcome back, lathi/i })).toBeVisible();
    const storedId = await page.evaluate(() => localStorage.getItem('blueprint_user_id'));
    expect(storedId).toBe('10');
  });

  test('WEB-024..028: signup enforces strong password complexity', async ({ page }) => {
    await page.goto('/signup');
    await page.getByLabel('Username').fill('QAUser');
    await page.getByLabel('Email').fill('qa.new@example.com');
    await page.getByLabel('Password', { exact: true }).fill('weak');
    await page.getByLabel('Phone Number').fill('9876543210');
    await page.getByLabel('Institution').fill('SIMATS');
    await page.getByLabel('Class / Department').fill('MCA');
    await page.getByLabel('Academic Year').fill('2025-2027');
    await page.getByRole('button', { name: 'Create Account' }).click();
    await expect(page.getByText('Password must be at least 8 characters.')).toBeVisible();
  });

  test('WEB-033..035: protected routes redirect to /login when unauthenticated', async ({ page }) => {
    for (const path of ['/dashboard', '/scan', '/analyze', '/blueprints', '/saved', '/settings']) {
      await page.goto(path);
      await expect(page).toHaveURL(/\/login$/);
    }
  });
});
