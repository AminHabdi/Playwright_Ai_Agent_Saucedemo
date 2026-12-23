import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';

test.describe('Authentication', () => {
  test('Invalid credentials are rejected', async ({ page }) => {
    const loginPage = new LoginPage(page);

    // 1. Start from a fresh browser context at https://www.saucedemo.com/. Enter an unrecognized username and an incorrect password, then select Login.
    await loginPage.goto();
    await loginPage.login('not_a_real_user', 'incorrect_password');

    // Verify the user remains on the login page.
    await expect(page.getByRole('form', { name: 'Login' })).toBeVisible();

    // Verify a visible error explains that the username and password do not match.
    await expect(loginPage.errorMessage).toContainText('Username and password do not match any user in this service');
  });
});