import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';

test.describe('Checkout', () => {
  test('Customer can complete an order and verify totals', async ({ page }) => {
    const loginPage = new LoginPage(page);

    // 1. Start from a fresh browser context, sign in as standard_user, add Sauce Labs Backpack priced at $29.99, open the cart, and select Checkout.
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await page.getByTestId('add-to-cart-sauce-labs-backpack').click();
    await page.getByTestId('shopping-cart-link').click();
    await page.getByTestId('checkout').click();
    await expect(page.getByRole('form', { name: 'Checkout information' })).toBeVisible();

    // 2. Enter Ada as First Name, Lovelace as Last Name, and 10001 as Zip/Postal Code, then select Continue.
    await page.getByTestId('firstName').fill('Ada');
    await page.getByTestId('lastName').fill('Lovelace');
    await page.getByTestId('postalCode').fill('10001');
    await page.getByTestId('continue').click();

    await expect(page).toHaveURL(/\/checkout-step-two\.html$/);
    await expect(page.getByText('Sauce Labs Backpack', { exact: true })).toBeVisible();
    await expect(page.getByText('Item total: $29.99')).toBeVisible();
    await expect(page.getByText('Tax: $2.40')).toBeVisible();
    await expect(page.getByText('Total: $32.39')).toBeVisible();

    // 3. Select Finish.
    await page.getByTestId('finish').click();
    await expect(page.getByRole('heading', { name: 'Thank you for your order!' })).toBeVisible();
    await expect(page.getByText('Your order has been dispatched, and will arrive just as fast as the pony can get there!')).toBeVisible();
    await expect(page.getByTestId('shopping-cart-badge')).toHaveCount(0);

    // 4. Select Back Home.
    await page.getByTestId('back-to-products').click();
    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(page.getByText('Products', { exact: true })).toBeVisible();
  });
});