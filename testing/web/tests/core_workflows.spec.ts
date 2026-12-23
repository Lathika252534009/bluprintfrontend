import { test, expect } from '@playwright/test';

const mockProfile = {
  id: 10,
  username: 'lathi',
  email: 'qa.student@example.com',
  phone: '9876543210',
  institution: 'SIMATS',
  class_department: 'MCA',
  academic_year: '2025-2027',
  bio: 'QA student',
  avatar_path: null,
  preferences: {},
};

test.describe('Core Workflows, API Contracts & Resilience (WEB-085..WEB-228)', () => {
  test.beforeEach(async ({ page }) => {
    await page.addInitScript(() => localStorage.setItem('blueprint_user_id', '10'));
    await page.route('**/blueprint/api/profile.php**', (route) =>
      route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ status: 'success', data: mockProfile }) })
    );
  });

  test('WEB-110 & WEB-225: GenerateBlueprintPage issues single POST and switches 3 tabs', async ({ page }) => {
    let callCount = 0;
    await page.route('**/blueprint/api/generate_blueprint.php', (route) => {
      callCount += 1;
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          status: 'success',
          past_papers_used: 1,
          data: {
            id: 999,
            frequency: 'Freq line 1',
            important: 'Important line 1',
            predicted: 'Predicted line 1',
          },
        }),
      });
    });

    await page.goto('/blueprint/generate');
    await expect(page.getByText('Freq line 1')).toBeVisible();
    await page.getByRole('button', { name: 'Important' }).click();
    await expect(page.getByText('Important line 1')).toBeVisible();
    await page.getByRole('button', { name: 'Predicted' }).click();
    await expect(page.getByText('Predicted line 1')).toBeVisible();
    expect(callCount).toBe(1);
  });

  test('WEB-195: HTTP 200 HTML DB error surfaces clear database failure message', async ({ page }) => {
    await page.route('**/blueprint/api/generate_blueprint.php', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'text/html; charset=UTF-8',
        body: '<b>Fatal error</b>: No connection could be made because the target machine actively refused it',
      })
    );

    await page.goto('/blueprint/generate');
    await expect(page.getByText(/Database connection failed/i).first()).toBeVisible();
  });

  test('WEB-118: ML Insights shows honest offline service status notice', async ({ page }) => {
    await page.goto('/ml-insights');
    await expect(page.getByText('External ML Service Status')).toBeVisible();
    await expect(page.getByText(/Conversational chat and RAG are not configured/i)).toBeVisible();
  });

  test('WEB-145: Forum search filters safely and escapes XSS-like content', async ({ page }) => {
    await page.route('**/blueprint/api/forums.php**', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          status: 'success',
          data: [
            { id: 1, user_id: 10, username: 'lathi', title: '<img src=x onerror=alert(1)> DBMS', content: 'Test', view_count: 1, like_count: 0, replies_count: 0, liked: false, created_at: '2026-12-22 10:00:00' },
            { id: 2, user_id: 11, username: 'peer', title: 'Operating Systems Notes', content: 'Threads', view_count: 2, like_count: 1, replies_count: 0, liked: false, created_at: '2026-12-22 09:00:00' },
          ],
        }),
      })
    );

    await page.goto('/forum');
    await expect(page.getByText('<img src=x onerror=alert(1)> DBMS')).toBeVisible();
    await expect(page.getByText('Operating Systems Notes')).toBeVisible();
  });
});
