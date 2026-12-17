import { test, expect } from '@playwright/test';

test.describe('Catalog and cart', () => {
  test('Product details and add-to-cart state stay consistent', async ({ page }) => {
    // 1. Start from a fresh browser context and sign in as standard_user. Open Sauce Labs Backpack from the inventory.
    await page.goto('https://www.saucedemo.com/');
    await page.locator('[data-test="username"]').fill('standard_user');
    await page.locator('[data-test="password"]').fill('secret_sauce');
    await page.locator('[data-test="login-button"]').click();
    await page.locator('[data-test="inventory-item-name"]:has-text("Sauce Labs Backpack")').click();

    await expect(page.locator('.inventory_details_name')).toHaveText('Sauce Labs Backpack');
    await expect(page.locator('.inventory_details_desc')).toHaveText(
      'carry.allTheThings() with the sleek, streamlined Sly Pack that melds uncompromising style with unequaled laptop and tablet protection.',
    );
    await expect(page.locator('.inventory_details_price')).toHaveText('$29.99');

    // 2. Select Add to cart.
    await page.locator('[data-test="add-to-cart"]').click();
    await expect(page.locator('[data-test="remove"]')).toBeVisible();
    await expect(page.locator('[data-test="shopping-cart-link"]')).toHaveAccessibleName('Cart, 1 items');

    // 3. Select Remove.
    await page.locator('[data-test="remove"]').click();
    await expect(page.locator('[data-test="add-to-cart"]')).toBeVisible();
    await expect(page.locator('[data-test="shopping-cart-link"]')).toHaveAccessibleName('Cart, empty');
  });
});
