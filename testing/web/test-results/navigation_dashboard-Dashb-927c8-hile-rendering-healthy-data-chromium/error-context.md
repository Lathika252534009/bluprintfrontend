# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: navigation_dashboard.spec.ts >> Dashboard, Navigation & Routing (WEB-049..WEB-084) >> WEB-084: partial API failure displays error banner while rendering healthy data
- Location: tests\navigation_dashboard.spec.ts:75:3

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText('Exam Prep Tips')
Expected: visible
Error: strict mode violation: getByText('Exam Prep Tips') resolved to 2 elements:
    1) <td class="px-4 py-3.5 text-ink-secondary dark:text-ink-dark-secondary max-w-[260px] truncate font-medium text-ink dark:text-ink-dark">Exam Prep Tips</td> aka getByRole('cell', { name: 'Exam Prep Tips' })
    2) <p class="line-clamp-1 text-sm font-bold text-ink dark:text-ink-dark">Exam Prep Tips</p> aka getByRole('link', { name: 'Exam Prep Tips by lathi 2 1' })

Call log:
  - Expect "toBeVisible" getByText('Exam Prep Tips') with timeout 5000ms
  - waiting for getByText('Exam Prep Tips')

```

# Page snapshot

```yaml
- generic [ref=e3]:
  - link "Skip to content" [ref=e4] [cursor=pointer]:
    - /url: "#main-content"
  - complementary [ref=e5]:
    - generic [ref=e6]:
      - generic [ref=e7]:
        - link [ref=e8] [cursor=pointer]:
          - /url: ""
          - generic [ref=e9]:
            - img "Blueprint logo" [ref=e11]
            - generic [ref=e12]:
              - paragraph [ref=e13]: Blueprint
              - paragraph [ref=e14]: Scan · Analyze · Predict
        - button "Collapse sidebar" [ref=e15] [cursor=pointer]
      - navigation "Sidebar navigation" [ref=e19]:
        - generic [ref=e20]:
          - paragraph [ref=e21]: Workflow
          - link "Dashboard" [ref=e22] [cursor=pointer]:
            - /url: ""
          - link "Syllabus Scanner" [ref=e30] [cursor=pointer]:
            - /url: /scan
          - link "Past Papers" [ref=e35] [cursor=pointer]:
            - /url: /analyze
          - link "Generate Blueprint" [ref=e42] [cursor=pointer]:
            - /url: /blueprint/generate
          - link "My Blueprints" [ref=e46] [cursor=pointer]:
            - /url: /blueprints
          - link "ML Bridge" [ref=e50] [cursor=pointer]:
            - /url: /ml-insights
        - generic [ref=e55]:
          - paragraph [ref=e56]: Workspace
          - link "Forum" [ref=e57] [cursor=pointer]:
            - /url: /forum
          - link "Study Plan" [ref=e61] [cursor=pointer]:
            - /url: /splan
          - link "Saved Library" [ref=e67] [cursor=pointer]:
            - /url: /saved
        - generic [ref=e71]:
          - paragraph [ref=e72]: Account
          - link "Profile" [ref=e73] [cursor=pointer]:
            - /url: /profile
          - link "Settings" [ref=e78] [cursor=pointer]:
            - /url: /settings
      - generic [ref=e83]:
        - link [ref=e84] [cursor=pointer]:
          - /url: /subscription
          - generic [ref=e88]:
            - paragraph [ref=e89]: Blueprint Premium
            - paragraph [ref=e90]: ₹100 / month · View plan
        - button "Sign out" [ref=e91] [cursor=pointer]
  - generic [ref=e96]:
    - banner [ref=e97]:
      - generic [ref=e98]:
        - navigation "Breadcrumb" [ref=e99]:
          - generic [ref=e100]: Workspace
          - generic [ref=e103]: Dashboard
        - generic [ref=e104]:
          - button "Toggle color theme" [ref=e105] [cursor=pointer]
          - link "Settings" [ref=e108] [cursor=pointer]:
            - /url: /settings
          - link [ref=e113] [cursor=pointer]:
            - /url: /profile
            - generic [aria-hidden] [ref=e115]: LA
            - generic [ref=e116]:
              - paragraph [ref=e117]: lathi
              - paragraph [ref=e118]: SIMATS
    - main [ref=e119]:
      - generic [ref=e120]:
        - generic [ref=e121]:
          - generic [ref=e122]:
            - paragraph [ref=e123]: Student Dashboard
            - heading "Welcome back, lathi" [level=1] [ref=e124]
            - paragraph [ref=e125]: Live summary of your syllabi, past papers, saved blueprints, community activity, and weekly study progress.
          - button "Refresh Data" [ref=e127] [cursor=pointer]
        - alert [ref=e134]:
          - generic [ref=e138]:
            - paragraph [ref=e139]: Some dashboard data could not be loaded
            - list [ref=e140]:
              - listitem [ref=e141]: "Saved Items: Saved DB busy"
          - button "Retry" [ref=e142] [cursor=pointer]
        - generic [ref=e143]:
          - generic [ref=e144]:
            - generic [aria-hidden] [ref=e146]: LA
            - generic [ref=e147]:
              - generic [ref=e148]:
                - paragraph [ref=e149]: lathi
                - generic [ref=e150]: Student
              - paragraph [ref=e151]: SIMATS · MCA · 2025-2027
          - generic [ref=e152]:
            - link [ref=e153] [cursor=pointer]:
              - /url: /profile/edit
              - button "Edit Profile" [ref=e154]
            - link [ref=e155] [cursor=pointer]:
              - /url: /blueprints
              - button "My Blueprints" [ref=e156]
        - region "Live statistics" [ref=e157]:
          - link [ref=e158] [cursor=pointer]:
            - /url: /scan
            - generic [ref=e166]:
              - paragraph [ref=e167]: "2"
              - paragraph [ref=e168]: Syllabi & Scans
              - paragraph [ref=e169]: 1 files · 1 scans
          - link [ref=e170] [cursor=pointer]:
            - /url: /analyze
            - generic [ref=e176]:
              - paragraph [ref=e177]: "1"
              - paragraph [ref=e178]: Past Papers
              - paragraph [ref=e179]: Upload 2+ papers
          - link [ref=e180] [cursor=pointer]:
            - /url: /saved
            - generic [ref=e185]:
              - paragraph [ref=e186]: "0"
              - paragraph [ref=e187]: Saved Items
              - paragraph [ref=e188]: Blueprints & PDFs
          - link [ref=e189] [cursor=pointer]:
            - /url: /forum
            - generic [ref=e194]:
              - paragraph [ref=e195]: "1"
              - paragraph [ref=e196]: Forum Posts
              - paragraph [ref=e197]: 1 created by you
        - region "Core exam workflow" [ref=e198]:
          - link "2 recorded Step 01 Syllabus Scanner Camera OCR or upload syllabus PDF/image files. Open" [ref=e199] [cursor=pointer]:
            - /url: /scan
            - generic [ref=e200]:
              - generic [ref=e201]:
                - generic [ref=e202]: 2 recorded
                - paragraph [ref=e208]: Step 01
                - heading "Syllabus Scanner" [level=2] [ref=e209]
                - paragraph [ref=e210]: Camera OCR or upload syllabus PDF/image files.
              - generic [ref=e211]: Open
          - link "1 uploaded Step 02 Analyze Past Papers Upload 2+ past papers for text extraction. Open" [ref=e215] [cursor=pointer]:
            - /url: /analyze
            - generic [ref=e216]:
              - generic [ref=e217]:
                - generic [ref=e218]: 1 uploaded
                - paragraph [ref=e226]: Step 02
                - heading "Analyze Past Papers" [level=2] [ref=e227]
                - paragraph [ref=e228]: Upload 2+ past papers for text extraction.
              - generic [ref=e229]: Open
          - link "0 saved Step 03 Generate Blueprint Frequency, important & predicted question PDF. Open" [ref=e233] [cursor=pointer]:
            - /url: /blueprint/generate
            - generic [ref=e234]:
              - generic [ref=e235]:
                - generic [ref=e236]: 0 saved
                - paragraph [ref=e241]: Step 03
                - heading "Generate Blueprint" [level=2] [ref=e242]
                - paragraph [ref=e243]: Frequency, important & predicted question PDF.
              - generic [ref=e244]: Open
        - region "Analytics charts" [ref=e248]:
          - generic [ref=e249]:
            - generic [ref=e251]:
              - heading "Workspace Content Breakdown" [level=3] [ref=e252]
              - paragraph [ref=e253]: Live record counts fetched from your MySQL database.
            - img "Workspace content breakdown chart" [ref=e255]:
              - generic [ref=e257]:
                - generic [ref=e258]: Uploaded Syllabi
                - generic [ref=e259]: "1"
              - generic [ref=e263]:
                - generic [ref=e264]: Past Papers
                - generic [ref=e265]: "1"
              - generic [ref=e269]:
                - generic [ref=e270]: Camera OCR Scans
                - generic [ref=e271]: "1"
              - generic [ref=e275]:
                - generic [ref=e276]: Saved Blueprints / PDFs
                - generic [ref=e277]: "0"
              - generic [ref=e280]:
                - generic [ref=e281]: My Forum Posts
                - generic [ref=e282]: "1"
          - generic [ref=e285]:
            - generic [ref=e286]:
              - generic [ref=e287]:
                - heading "Weekly Study Plan Progress" [level=3] [ref=e288]
                - paragraph [ref=e289]: Task completion percentage across Monday–Sunday.
              - link [ref=e290] [cursor=pointer]:
                - /url: /splan
                - button "Open Plan" [ref=e291]
            - img "Weekly study plan completion chart" [ref=e298]:
              - generic [ref=e299]:
                - generic [ref=e300]: 0%
                - 'generic "Monday: 0/17 tasks completed (0%)" [ref=e301]'
                - generic [ref=e302]: MON
              - generic [ref=e303]:
                - generic [ref=e304]: 0%
                - 'generic "Tuesday: 0/17 tasks completed (0%)" [ref=e305]'
                - generic [ref=e306]: TUE
              - generic [ref=e307]:
                - generic [ref=e308]: 0%
                - 'generic "Wednesday: 0/17 tasks completed (0%)" [ref=e309]'
                - generic [ref=e310]: WED
              - generic [ref=e311]:
                - generic [ref=e312]: 0%
                - 'generic "Thursday: 0/17 tasks completed (0%)" [ref=e313]'
                - generic [ref=e314]: THU
              - generic [ref=e315]:
                - generic [ref=e316]: 0%
                - 'generic "Friday: 0/17 tasks completed (0%)" [ref=e317]'
                - generic [ref=e318]: FRI
              - generic [ref=e319]:
                - generic [ref=e320]: 0%
                - 'generic "Saturday: 0/7 tasks completed (0%)" [ref=e321]'
                - generic [ref=e322]: SAT
              - generic [ref=e323]:
                - generic [ref=e324]: 0%
                - 'generic "Sunday: 0/14 tasks completed (0%)" [ref=e325]'
                - generic [ref=e326]: SUN
        - generic [ref=e327]:
          - generic [ref=e328]:
            - generic [ref=e329]:
              - heading "Recent Activity" [level=2] [ref=e330]
              - link "Manage Data →" [ref=e331] [cursor=pointer]:
                - /url: /settings/data-management
            - table [ref=e333]:
              - rowgroup [ref=e334]:
                - row [ref=e335]:
                  - columnheader "Type" [ref=e336]
                  - columnheader "Item" [ref=e337]
                  - columnheader "Timestamp" [ref=e338]
                  - columnheader "Action" [ref=e339]
              - rowgroup [ref=e340]:
                - row [ref=e341] [cursor=pointer]:
                  - cell "Forum" [ref=e342]
                  - cell "Exam Prep Tips" [ref=e344]
                  - cell "2026-12-22 11:00:00" [ref=e345]
                  - cell [ref=e346]:
                    - link "View" [ref=e347]:
                      - /url: /forum/53
                - row [ref=e348] [cursor=pointer]:
                  - cell "Past Paper" [ref=e349]
                  - cell "paper1.pdf" [ref=e351]
                  - cell "2026-12-22 10:10:00" [ref=e352]
                  - cell [ref=e353]:
                    - link "View" [ref=e354]:
                      - /url: /analyze
                - row [ref=e355] [cursor=pointer]:
                  - cell "Syllabus" [ref=e356]
                  - cell "syllabus.pdf" [ref=e358]
                  - cell "2026-12-22 10:05:00" [ref=e359]
                  - cell [ref=e360]:
                    - link "View" [ref=e361]:
                      - /url: /scan
                - row [ref=e362] [cursor=pointer]:
                  - cell "Camera Scan" [ref=e363]
                  - cell "Unit 1 DBMS" [ref=e365]
                  - cell "2026-12-22 10:00:00" [ref=e366]
                  - cell [ref=e367]:
                    - link "View" [ref=e368]:
                      - /url: /settings/data-management
          - generic [ref=e369]:
            - generic [ref=e370]:
              - heading "Latest Discussions" [level=2] [ref=e371]
              - link "View All →" [ref=e372] [cursor=pointer]:
                - /url: /forum
            - link [ref=e374] [cursor=pointer]:
              - /url: /forum/53
              - paragraph [ref=e375]: Exam Prep Tips
              - paragraph [ref=e376]: by lathi
              - generic [ref=e377]:
                - generic [ref=e378]: "2"
                - generic [ref=e381]: "1"
                - generic [ref=e384]: "5"
```

# Test source

```ts
  1  | import { test, expect } from '@playwright/test';
  2  | 
  3  | const mockProfile = {
  4  |   id: 10,
  5  |   username: 'lathi',
  6  |   email: 'qa.student@example.com',
  7  |   phone: '9876543210',
  8  |   institution: 'SIMATS',
  9  |   class_department: 'MCA',
  10 |   academic_year: '2025-2027',
  11 |   bio: 'QA student',
  12 |   avatar_path: null,
  13 |   preferences: {},
  14 | };
  15 | 
  16 | async function seedSessionAndMocks(page: import('@playwright/test').Page) {
  17 |   await page.addInitScript(() => {
  18 |     localStorage.setItem('blueprint_user_id', '10');
  19 |   });
  20 |   await page.route('**/blueprint/api/profile.php**', (route) =>
  21 |     route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ status: 'success', data: mockProfile }) })
  22 |   );
  23 |   await page.route('**/blueprint/api/scan.php**', (route) =>
  24 |     route.fulfill({
  25 |       status: 200,
  26 |       contentType: 'application/json',
  27 |       body: JSON.stringify({ status: 'success', data: [{ id: 1, user_id: 10, content: 'Unit 1 DBMS', created_at: '2026-12-22 10:00:00' }] }),
  28 |     })
  29 |   );
  30 |   await page.route('**/blueprint/api/syllabus_upload.php**', (route) =>
  31 |     route.fulfill({
  32 |       status: 200,
  33 |       contentType: 'application/json',
  34 |       body: JSON.stringify({ status: 'success', data: [{ id: 2, user_id: 10, file_name: 'syllabus.pdf', file_path: '../uploads/syllabus/syllabus.pdf', syllabus_text: 'DBMS syllabus', uploaded_at: '2026-12-22 10:05:00' }] }),
  35 |     })
  36 |   );
  37 |   await page.route('**/blueprint/api/past_papers.php**', (route) =>
  38 |     route.fulfill({
  39 |       status: 200,
  40 |       contentType: 'application/json',
  41 |       body: JSON.stringify({ status: 'success', data: [{ id: 3, user_id: 10, file_name: 'paper1.pdf', file_path: '../uploads/past_papers/paper1.pdf', ocr_text: 'Define normalization?', uploaded_at: '2026-12-22 10:10:00' }] }),
  42 |     })
  43 |   );
  44 |   await page.route('**/blueprint/api/saved.php**', (route) =>
  45 |     route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify({ status: 'success', data: [] }) })
  46 |   );
  47 |   await page.route('**/blueprint/api/forums.php**', (route) =>
  48 |     route.fulfill({
  49 |       status: 200,
  50 |       contentType: 'application/json',
  51 |       body: JSON.stringify({
  52 |         status: 'success',
  53 |         data: [{ id: 53, user_id: 10, username: 'lathi', title: 'Exam Prep Tips', content: 'Focus on normalization', view_count: 5, like_count: 2, replies_count: 1, liked: false, created_at: '2026-12-22 11:00:00' }],
  54 |       }),
  55 |     })
  56 |   );
  57 | }
  58 | 
  59 | test.describe('Dashboard, Navigation & Routing (WEB-049..WEB-084)', () => {
  60 |   test('WEB-069..079: dashboard renders live KPI cards, workflow steps, and recent activity', async ({ page }) => {
  61 |     await seedSessionAndMocks(page);
  62 |     await page.goto('/dashboard');
  63 |     await expect(page.getByRole('heading', { name: /Welcome back, lathi/i })).toBeVisible();
  64 |     await expect(page.getByText('Syllabi & Scans')).toBeVisible();
  65 |     await expect(page.getByText('Past Papers').first()).toBeVisible();
  66 |     await expect(page.getByText('Exam Prep Tips')).toBeVisible();
  67 |   });
  68 | 
  69 |   test('WEB-061: unknown route shows NotFoundPage', async ({ page }) => {
  70 |     await seedSessionAndMocks(page);
  71 |     await page.goto('/this-route-does-not-exist');
  72 |     await expect(page.getByText(/404|not found/i).first()).toBeVisible();
  73 |   });
  74 | 
  75 |   test('WEB-084: partial API failure displays error banner while rendering healthy data', async ({ page }) => {
  76 |     await seedSessionAndMocks(page);
  77 |     await page.route('**/blueprint/api/saved.php**', (route) =>
  78 |       route.fulfill({ status: 500, contentType: 'application/json', body: JSON.stringify({ status: 'error', message: 'Saved DB busy' }) })
  79 |     );
  80 |     await page.goto('/dashboard');
  81 |     await expect(page.getByRole('alert')).toContainText('Saved Items');
> 82 |     await expect(page.getByText('Exam Prep Tips')).toBeVisible();
     |                                                    ^ Error: expect(locator).toBeVisible() failed
  83 |   });
  84 | });
  85 | 
```