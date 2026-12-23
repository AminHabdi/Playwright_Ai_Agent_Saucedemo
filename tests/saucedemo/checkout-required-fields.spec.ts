import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';

test.describe('Checkout', () => {
  test('Checkout validates required customer fields', async ({ page }) => {
    const loginPage = new LoginPage(page);

    // 1. Start from a fresh browser context, sign in as standard_user, add one product, open the cart, and select Checkout.
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await page.getByTestId('add-to-cart-sauce-labs-backpack').click();
    await page.getByTestId('shopping-cart-link').click();
    await page.getByTestId('checkout').click();

    await expect(page.getByRole('form', { name: 'Checkout information' })).toBeVisible();
    await expect(page.getByTestId('firstName')).toBeVisible();
    await expect(page.getByTestId('lastName')).toBeVisible();
    await expect(page.getByTestId('postalCode')).toBeVisible();

    // 2. Select Continue with all fields blank.
    await page.getByTestId('continue').click();
    await expect(page).toHaveURL(/\/checkout-step-one\.html$/);
    await expect(page.getByTestId('error')).toContainText('First Name is required');

    // 3. Enter a first name only and select Continue.
    await page.getByTestId('firstName').fill('Ada');
    await page.getByTestId('continue').click();
    await expect(page.getByTestId('error')).toContainText('Last Name is required');

    // 4. Enter a last name while leaving Zip/Postal Code blank and select Continue.
    await page.getByTestId('lastName').fill('Lovelace');
    await page.getByTestId('continue').click();
    await expect(page.getByTestId('error')).toContainText('Postal Code is required');
  });
});