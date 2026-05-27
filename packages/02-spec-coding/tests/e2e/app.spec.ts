import { test, expect } from '@playwright/test';

test.describe('App shell', () => {
  test('renders Spec Coding paradigm badge', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('Spec Coding')).toBeVisible();
    await expect(page.getByText(/Daily AI Insight Engine/)).toBeVisible();
  });

  test('loads daily insight from real API when backend has output', async ({
    page,
  }) => {
    const health = await page.request.get('http://127.0.0.1:3920/api/health');
    test.skip(!health.ok(), 'daily-ai-insight backend not running on :3920');

    const meta = await page.request.get('http://127.0.0.1:3920/api/meta');
    test.skip(!meta.ok(), 'no pipeline output on backend');

    await page.goto('/');
    await expect(page.getByText(/AI 舆情日报/)).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByText(/结构化结果/)).toBeVisible({
      timeout: 15_000,
    });
    await expect(page.getByRole('heading', { name: '分析日报' })).toBeVisible();
  });
});
