import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';

test.describe('Checkout', () => {
  test('Checkout cancellation preserves the cart', async ({ page }) => {
    const loginPage = new LoginPage(page);

    // 1. Start from a fresh browser context, sign in as standard_user, add Sauce Labs Bike Light, open the cart, and select Checkout.
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await page.getByTestId('add-to-cart-sauce-labs-bike-light').click();
    await page.getByTestId('shopping-cart-link').click();
    await page.getByTestId('checkout').click();

    await expect(page.getByRole('form', { name: 'Checkout information' })).toBeVisible();
    await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');

    // 2. Select Cancel.
    await page.getByTestId('cancel').click();
    await expect(page).toHaveURL(/\/cart\.html$/);
    await expect(page.getByText('Sauce Labs Bike Light', { exact: true })).toBeVisible();
    await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');
  });
});