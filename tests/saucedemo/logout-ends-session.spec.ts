import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';

test.describe('Navigation and session', () => {
  test('Menu logout ends the authenticated session', async ({ page }) => {
    const loginPage = new LoginPage(page);

    // 1. Start from a fresh browser context and sign in as standard_user. Open the navigation menu.
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await page.getByRole('button', { name: 'Open Menu' }).click();
    await expect(page.getByTestId('logout-sidebar-link')).toBeVisible();

    // 2. Select Logout.
    await page.getByTestId('logout-sidebar-link').click();
    await expect(page.getByRole('form', { name: 'Login' })).toBeVisible();
    await expect(page).not.toHaveURL(/\/(inventory|checkout)/);

    await page.goto('/inventory.html');
    await expect(page).not.toHaveURL(/\/inventory\.html$/);
    await expect(page.getByRole('form', { name: 'Login' })).toBeVisible();
  });
});