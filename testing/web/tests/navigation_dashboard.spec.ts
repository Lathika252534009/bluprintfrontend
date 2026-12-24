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

async function seedSessionAndMocks(page: import('@playwright/test').Page) {
  await page.addInitScript(() => {
    localStorage.setItem('blueprint_user_id', '10');
  });
  await page.route('**/blueprint/api/profile.php**', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ status: 'success', data: mockProfile }) })
  );
  await page.route('**/blueprint/api/scan.php**', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ status: 'success', data: [{ id: 1, user_id: 10, content: 'Unit 1 DBMS', created_at: '2026-12-22 10:00:00' }] }),
    })
  );
  await page.route('**/blueprint/api/syllabus_upload.php**', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ status: 'success', data: [{ id: 2, user_id: 10, file_name: 'syllabus.pdf', file_path: '../uploads/syllabus/syllabus.pdf', syllabus_text: 'DBMS syllabus', uploaded_at: '2026-12-22 10:05:00' }] }),
    })
  );
  await page.route('**/blueprint/api/past_papers.php**', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ status: 'success', data: [{ id: 3, user_id: 10, file_name: 'paper1.pdf', file_path: '../uploads/past_papers/paper1.pdf', ocr_text: 'Define normalization?', uploaded_at: '2026-12-22 10:10:00' }] }),
    })
  );
  await page.route('**/blueprint/api/saved.php**', (route) =>
    route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ status: 'success', data: [] }) })
  );
  await page.route('**/blueprint/api/forums.php**', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        status: 'success',
        data: [{ id: 53, user_id: 10, username: 'lathi', title: 'Exam Prep Tips', content: 'Focus on normalization', view_count: 5, like_count: 2, replies_count: 1, liked: false, created_at: '2026-12-22 11:00:00' }],
      }),
    })
  );
}

test.describe('Dashboard, Navigation & Routing (WEB-049..WEB-084)', () => {
  test('WEB-069..079: dashboard renders live KPI cards, workflow steps, and recent activity', async ({ page }) => {
    await seedSessionAndMocks(page);
    await page.goto('/dashboard');
    await expect(page.getByRole('heading', { name: /Welcome back, lathi/i })).toBeVisible();
    await expect(page.getByText('Syllabi & Scans')).toBeVisible();
    await expect(page.getByText('Past Papers').first()).toBeVisible();
    await expect(page.getByRole('cell', { name: 'Exam Prep Tips' })).toBeVisible();
    await expect(page.getByRole('link', { name: /Exam Prep Tips/ })).toBeVisible();
  });

  test('WEB-061: unknown route shows NotFoundPage', async ({ page }) => {
    await seedSessionAndMocks(page);
    await page.goto('/this-route-does-not-exist');
    await expect(page.getByText(/404|not found/i).first()).toBeVisible();
  });

  test('WEB-084: partial API failure displays error banner while rendering healthy data', async ({ page }) => {
    await seedSessionAndMocks(page);
    await page.route('**/blueprint/api/saved.php**', (route) =>
      route.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ status: 'error', message: 'Saved DB busy' }) })
    );
    await page.goto('/dashboard');
    await expect(page.getByRole('alert')).toContainText('Saved Items');
    await expect(page.getByRole('cell', { name: 'Exam Prep Tips' })).toBeVisible();
  });
});
