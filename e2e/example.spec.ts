import { expect, test } from '@playwright/test';

test('renders the landing page', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle(/Neo Kazi Services/);
  await expect(page.locator('app-root')).toBeVisible();
});
