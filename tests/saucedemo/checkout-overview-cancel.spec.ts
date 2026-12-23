import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';

test.describe('Checkout', () => {
  test('Checkout overview cancellation returns to catalog', async ({ page }) => {
    const loginPage = new LoginPage(page);

    // 1. Start from a fresh browser context, sign in as standard_user, add one product, and continue through checkout using valid customer information until Checkout: Overview.
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await page.getByTestId('add-to-cart-sauce-labs-backpack').click();
    await page.getByTestId('shopping-cart-link').click();
    await page.getByTestId('checkout').click();
    await page.getByTestId('firstName').fill('Ada');
    await page.getByTestId('lastName').fill('Lovelace');
    await page.getByTestId('postalCode').fill('10001');
    await page.getByTestId('continue').click();

    await expect(page.getByTestId('item-4-title-link')).toBeVisible();
    await expect(page.getByTestId('finish')).toBeVisible();
    await expect(page.getByTestId('cancel')).toBeVisible();

    // 2. Select Cancel.
    await page.getByTestId('cancel').click();
    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(page.getByText('Products', { exact: true })).toBeVisible();
  });
});