# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: responsive_a11y_perf.spec.ts >> Responsive, Accessibility, Security & Performance UX (WEB-229..WEB-300) >> WEB-260..262: login form has proper semantic h1, labels, and autocomplete
- Location: tests\responsive_a11y_perf.spec.ts:13:3

# Error details

```
Error: expect(locator).toHaveCount(expected) failed

Locator:  locator('h1')
Expected: 1
Received: 2
Timeout:  5000ms

Call log:
  - Expect "toHaveCount" locator('h1') with timeout 5000ms
  - waiting for locator('h1')
    2 × locator resolved to 0 elements
      - unexpected value "0"
    11 × locator resolved to 2 elements
       - unexpected value "2"

```

# Page snapshot

```yaml
- generic [ref=e3]:
  - complementary [ref=e4]:
    - link [ref=e5] [cursor=pointer]:
      - /url: /
      - generic [ref=e6]:
        - img "Blueprint logo" [ref=e8]
        - generic [ref=e9]:
          - paragraph [ref=e10]: Blueprint
          - paragraph [ref=e11]: Scan · Analyze · Predict
    - generic [ref=e12]:
      - generic [ref=e13]: Exam Preparation Workspace
      - heading "Prepare smarter with structured exam blueprints." [level=1] [ref=e14]
      - paragraph [ref=e15]: Built directly around your existing Blueprint workflow — scan syllabi, compare past papers, predict high-value topics, and keep your entire study plan in one calm workspace.
      - list [ref=e16]:
        - listitem [ref=e17]:
          - generic [ref=e22]: Scan syllabi directly from camera or file upload
        - listitem [ref=e23]:
          - generic [ref=e30]: Analyze multiple past question papers together
        - listitem [ref=e31]:
          - generic [ref=e35]: Generate frequency, important & predicted blueprints
        - listitem [ref=e36]:
          - generic [ref=e41]: Save PDFs, plan study hours & join the forum
    - paragraph [ref=e42]: Blueprint · Scan. Analyze. Predict.
  - main [ref=e43]:
    - generic [ref=e45]:
      - generic [ref=e46]:
        - heading "Login" [level=1] [ref=e47]
        - paragraph [ref=e48]: Welcome back! Please login with your Blueprint account.
      - generic [ref=e49]:
        - generic [ref=e50]:
          - generic [ref=e51]: Email
          - textbox "Email" [ref=e53]:
            - /placeholder: Enter your email
        - generic [ref=e54]:
          - generic [ref=e55]: Password
          - generic [ref=e56]:
            - textbox "Password" [ref=e57]:
              - /placeholder: Enter your password
            - button "Show password" [ref=e58] [cursor=pointer]
        - link "Forgot Password?" [ref=e63] [cursor=pointer]:
          - /url: /forgot-password
        - button "Login" [ref=e64] [cursor=pointer]
      - paragraph [ref=e65]:
        - text: Don't have an account?
        - link "Sign Up" [ref=e66] [cursor=pointer]:
          - /url: /signup
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | test.describe('Responsive, Accessibility, Security & Performance UX (WEB-229..WEB-300)', () => {
  4  |   test('WEB-243: mobile login viewport has no horizontal overflow', async ({ page }) => {
  5  |     await page.setViewportSize({ width: 375, height: 812 });
  6  |     await page.goto('/login');
  7  |     const overflow = await page.evaluate(
  8  |       () => document.documentElement.scrollWidth > window.innerWidth
  9  |     );
  10 |     expect(overflow).toBe(false);
  11 |   });
  12 | 
  13 |   test('WEB-260..262: login form has proper semantic h1, labels, and autocomplete', async ({ page }) => {
  14 |     await page.goto('/login');
> 15 |     await expect(page.locator('h1')).toHaveCount(1);
     |                                      ^ Error: expect(locator).toHaveCount(expected) failed
  16 |     await expect(page.getByLabel('Email')).toHaveAttribute('autocomplete', 'email');
  17 |     await expect(page.getByLabel('Password', { exact: true })).toHaveAttribute('type', 'password');
  18 |     await expect(page.getByLabel('Password', { exact: true })).toHaveAttribute('autocomplete', 'current-password');
  19 |   });
  20 | 
  21 |   test('WEB-289: heavy OCR/PDF libraries are NOT loaded on /login', async ({ page }) => {
  22 |     const requested: string[] = [];
  23 |     page.on('request', (req) => requested.push(req.url()));
  24 |     await page.goto('/login');
  25 |     await page.waitForLoadState('networkidle');
  26 |     const heavy = requested.filter((u) => /tesseract|pdf\.worker|jspdf|html2canvas/i.test(u));
  27 |     expect(heavy).toEqual([]);
  28 |   });
  29 | 
  30 |   test('WEB-279: passwords are never stored in web storage', async ({ page }) => {
  31 |     await page.route('**/blueprint/login.php', (route) =>
  32 |       route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ status: 'success', user_id: 10 }) })
  33 |     );
  34 |     await page.route('**/blueprint/api/**', (route) =>
  35 |       route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ status: 'success', data: [] }) })
  36 |     );
  37 |     await page.route('**/blueprint/api/profile.php**', (route) =>
  38 |       route.fulfill({
  39 |         status: 200,
  40 |         contentType: 'application/json',
  41 |         body: JSON.stringify({
  42 |           status: 'success',
  43 |           data: { id: 10, username: 'lathi', email: 'qa@example.com' },
  44 |         }),
  45 |       })
  46 |     );
  47 |     await page.goto('/login');
  48 |     await page.getByLabel('Email').fill('qa@example.com');
  49 |     await page.getByLabel('Password', { exact: true }).fill('SuperSecret@99');
  50 |     await page.getByRole('button', { name: 'Login' }).click();
  51 |     await expect(page).toHaveURL(/\/dashboard$/);
  52 |     const storageDump = await page.evaluate(() => JSON.stringify({ ...localStorage, ...sessionStorage }));
  53 |     expect(storageDump).not.toContain('SuperSecret@99');
  54 |   });
  55 | });
  56 | 
```