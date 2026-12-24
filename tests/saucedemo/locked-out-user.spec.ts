import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';

test.describe('Authentication', () => {
  test('Locked-out account is denied access', async ({ page }) => {
    const loginPage = new LoginPage(page);

    // 1. Start from a fresh browser context at https://www.saucedemo.com/. Enter locked_out_user and secret_sauce, then select Login.
    await loginPage.goto();
    await loginPage.login('locked_out_user', 'secret_sauce');

    // Verify the user remains on the login page.
    await expect(page.getByRole('form', { name: 'Login' })).toBeVisible();
    await expect(page).not.toHaveURL(/\/inventory\.html$/);

    // Verify a visible error states that the user has been locked out.
    await expect(loginPage.errorMessage).toContainText('Sorry, this user has been locked out.');
  });
});