import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';

test.describe('Authentication', () => {
  test('Empty login submission shows required username error', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.loginButton.click();

    await expect(page.getByRole('form', { name: 'Login' })).toBeVisible();
    await expect(loginPage.errorMessage).toContainText('Username is required');
  });
});