import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';

test.describe('Catalog and cart', () => {
  test('Product details and add-to-cart state stay consistent', async ({ page }) => {
    const loginPage = new LoginPage(page);

    // 1. Start from a fresh browser context and sign in as standard_user. Open Sauce Labs Backpack from the inventory.
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await page.getByTestId('item-4-title-link').click();

    await expect(page.getByText('Sauce Labs Backpack', { exact: true })).toBeVisible();
    await expect(page.getByText('$29.99', { exact: true })).toBeVisible();
    await expect(page.getByText('carry.allTheThings() with the sleek, streamlined Sly Pack that melds uncompromising style with unequaled laptop and tablet protection.')).toBeVisible();

    // 2. Select Add to cart.
    await page.getByTestId('add-to-cart').click();
    await expect(page.getByTestId('remove')).toBeVisible();
    await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');

    // 3. Select Remove.
    await page.getByTestId('remove').click();
    await expect(page.getByTestId('add-to-cart')).toBeVisible();
    await expect(page.getByTestId('shopping-cart-badge')).toHaveCount(0);
  });
});