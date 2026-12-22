const { test, expect } = require('@playwright/test');

// Block Firebase and fonts so tests are fast, offline-safe and never touch real accounts.
test.beforeEach(async ({ page }) => {
  await page.route(/gstatic\.com|googleapis\.com/, r => r.abort());
  await page.goto('/');
});

test('front page shows the introduction', async ({ page }) => {
  await expect(page).toHaveTitle(/Gagan Bikram Shah/);
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Software Quality Assurance Engineer');
  await expect(page.getByText('4+ years of experience')).toBeVisible();
});

test('contact links point to the right places', async ({ page }) => {
  await expect(page.getByRole('link', { name: 'Email me' })).toHaveAttribute('href', 'mailto:gaganbikram.gbs@gmail.com');
  await expect(page.getByRole('link', { name: 'LinkedIn' })).toHaveAttribute('href', /linkedin\.com\/in\/gagan-bikram-shah/);
  await expect(page.getByRole('link', { name: 'GitHub' })).toHaveAttribute('href', 'https://github.com/Gagan607');
});

test('all main sections are present', async ({ page }) => {
  for (const name of ['Ship with fewer surprises', 'Experience', 'Skills', 'Projects and learning materials']) {
    await expect(page.getByRole('heading', { name })).toBeVisible();
  }
});

test('navigation buttons reach each section', async ({ page }) => {
  for (const id of ['services', 'experience', 'skills', 'members']) {
    await page.locator(`nav a[href="#${id}"]`).click();
    await expect(page).toHaveURL(new RegExp(`#${id}$`));
    await expect(page.locator(`#${id}`)).toBeInViewport();
  }
});

test('education and certificate details are not shown', async ({ page }) => {
  await expect(page.getByRole('link', { name: 'Education' })).toHaveCount(0);
  await expect(page.getByRole('link', { name: 'Certificates' })).toHaveCount(0);
  await expect(page.locator('body')).not.toContainText('Trinity International College');
  await expect(page.locator('body')).not.toContainText('Professional Diploma in Software Testing');
});

test('experience headings put each company before the role', async ({ page }) => {
  await expect(page.locator('#experience .job h3')).toHaveText([
    'Cloco Nepal Inc. — QA Engineer',
    'FourtyTwo Tech [Keela] — QA Engineer',
    'Citytech Group — Intern, Trainee & Associate QA',
  ]);
});

test('typography and footer styling are consistent', async ({ page }) => {
  const fonts = await page.evaluate(() =>
    ['body', 'h1', 'h2', 'button', '.run-label'].map(selector =>
      getComputedStyle(document.querySelector(selector)).fontFamily
    )
  );
  expect(new Set(fonts).size).toBe(1);
  await expect(page.locator('.site-footer')).toContainText(/© \d{4} Gagan Bikram Shah\. All rights reserved\./);
  await expect(page.locator('.site-footer')).toHaveCSS('text-align', 'center');
});

test('test report shows progress when rerun', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  const firstResult = page.locator('.run li').first();
  await page.locator('#rerun').click();
  await expect(firstResult).toHaveClass(/wait/);
  await expect(firstResult).not.toHaveClass(/wait/, { timeout: 1500 });
  await expect(page.locator('#runFeedback')).toHaveText('Replaying test results…');
});

test('test report still responds when reduced motion is enabled', async ({ page }) => {
  await expect(page.locator('#runFeedback')).toBeEmpty();
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.locator('#rerun').click();
  await expect(page.locator('#runFeedback')).toHaveText(/^Results refreshed at .+\.$/);
  await expect(page.locator('.run li').first()).not.toHaveClass(/wait/);
});

test('phone number is not shown publicly', async ({ page }) => {
  await expect(page.locator('body')).not.toContainText('9860070670');
});

test('login dialog opens and tabs switch', async ({ page }) => {
  await page.locator('#authBtn').click();
  await expect(page.locator('#dlg')).toBeVisible();
  await expect(page.locator('#head')).toHaveText('Welcome back');
  await page.locator('#tUp').click();
  await expect(page.locator('#head')).toHaveText('Create your account');
  await expect(page.locator('#go')).toHaveText('Create account');
  await page.locator('#close').click();
  await expect(page.locator('#dlg')).toBeHidden();
});

test('show password toggles the field type', async ({ page }) => {
  await page.locator('#authBtn').click();
  const pass = page.locator('input[name=pass]');
  await expect(pass).toHaveAttribute('type', 'password');
  await page.locator('#showPw').check();
  await expect(pass).toHaveAttribute('type', 'text');
});

test('short password is rejected by the form', async ({ page }) => {
  await page.locator('#authBtn').click();
  await page.locator('input[name=email]').fill('a@b.com');
  await page.locator('input[name=pass]').fill('123');
  expect(await page.locator('#auth').evaluate(f => f.checkValidity())).toBe(false);
});

test('without Firebase the form shows a friendly message', async ({ page }) => {
  await page.locator('#authBtn').click();
  await page.locator('input[name=email]').fill('a@b.com');
  await page.locator('input[name=pass]').fill('longenough1');
  await page.locator('#go').click();
  await expect(page.locator('#msg')).toContainText('not available');
});

test('members content is locked for visitors', async ({ page }) => {
  await expect(page.locator('#add')).toBeHidden();
  await expect(page.locator('#content .item')).toHaveCount(0);
});

test('no sideways scrolling on a phone', async ({ page }) => {
  for (const width of [320, 375, 768, 1024]) {
    await page.setViewportSize({ width, height: 800 });
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  }
});

test('desktop hero keeps the results panel readable beside the heading', async ({ page }) => {
  await page.setViewportSize({ width: 1350, height: 900 });
  const layout = await page.evaluate(() => {
    const heading = document.querySelector('.hero h1').getBoundingClientRect();
    const report = document.querySelector('.hero .run').getBoundingClientRect();
    return { headingRight: heading.right, reportLeft: report.left, reportWidth: report.width };
  });
  expect(layout.reportWidth).toBeGreaterThanOrEqual(280);
  expect(layout.headingRight).toBeLessThanOrEqual(layout.reportLeft);
});
