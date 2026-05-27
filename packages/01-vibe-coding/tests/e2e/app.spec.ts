import { test, expect } from '@playwright/test';

test.describe('App shell', () => {
  test('renders Vibe Coding paradigm badge', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByText('Vibe Coding')).toBeVisible();
  });

  test('renders shell placeholder when no scenario is mounted', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.getByText(/场景题 UI 挂载区/i)).toBeVisible();
    await expect(
      page.getByRole('region', { name: /场景题挂载区/i }),
    ).toBeVisible();
  });
});
