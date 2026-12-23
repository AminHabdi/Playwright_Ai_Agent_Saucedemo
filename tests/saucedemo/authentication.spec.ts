import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';

test.describe('Authentication', () => {
  test('Standard user can sign in', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();

    await expect(loginPage.usernameInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();

    await loginPage.login('standard_user', 'secret_sauce');

    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(page.getByText('Products', { exact: true })).toBeVisible();
    await expect(page.getByTestId('inventory-list')).toBeVisible();
    await expect(page.getByTestId('shopping-cart-link')).toBeVisible();
  });

  test('Empty login submission shows required username error', async ({ page }) => {
    const loginPage = new LoginPage(page);
    await loginPage.goto();
    await loginPage.loginButton.click();

    await expect(page.getByRole('form', { name: 'Login' })).toBeVisible();
    await expect(loginPage.errorMessage).toContainText('Username is required');
  });
});