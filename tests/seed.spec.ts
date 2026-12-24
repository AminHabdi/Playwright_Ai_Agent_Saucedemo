import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';

test.describe('Seed: SauceDemo standard-user login smoke test', () => {
  test('Standard user can sign in and open the inventory', async ({ page }) => {
    const loginPage = new LoginPage(page);

    // 1. Open the SauceDemo login page.
    await loginPage.goto();

    // 2. Verify the username and password fields are visible.
    await expect(loginPage.usernameInput).toBeVisible();
    await expect(loginPage.passwordInput).toBeVisible();

    // 3. Sign in with standard_user / secret_sauce.
    await loginPage.login('standard_user', 'secret_sauce');

    // 4. Verify the inventory page, Products heading, inventory list, and cart link are visible.
    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(page.getByText('Products', { exact: true })).toBeVisible();
    await expect(page.getByTestId('inventory-list')).toBeVisible();
    await expect(page.getByTestId('shopping-cart-link')).toBeVisible();
  });
});
