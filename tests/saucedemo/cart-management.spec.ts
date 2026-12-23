import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';
import { CartPage } from '../support/CartPage';
import { InventoryPage } from '../support/InventoryPage';

test.describe('Catalog and cart', () => {
  test('Cart reflects selected products and supports removal', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);
    const cartPage = new CartPage(page);

    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await inventoryPage.addToCart('sauce-labs-backpack');
    await inventoryPage.addToCart('sauce-labs-bike-light');

    await expect(inventoryPage.removeButton('sauce-labs-backpack')).toBeVisible();
    await expect(inventoryPage.removeButton('sauce-labs-bike-light')).toBeVisible();
    await expect(inventoryPage.cartBadge).toHaveText('2');

    await inventoryPage.openCart();
    await expect(cartPage.productName('Sauce Labs Backpack')).toBeVisible();
    await expect(cartPage.productName('Sauce Labs Bike Light')).toBeVisible();
    await expect(cartPage.items.getByText('$29.99', { exact: true })).toBeVisible();
    await expect(cartPage.items.getByText('$9.99', { exact: true })).toBeVisible();
    await expect(cartPage.itemQuantities).toHaveText(['1', '1']);

    await cartPage.removeProduct('sauce-labs-backpack');
    await expect(cartPage.productName('Sauce Labs Backpack')).toHaveCount(0);
    await expect(cartPage.productName('Sauce Labs Bike Light')).toBeVisible();
    await expect(cartPage.cartBadge).toHaveText('1');

    await cartPage.continueShopping();
    await expect(page).toHaveURL(/\/inventory\.html$/);
    await expect(inventoryPage.removeButton('sauce-labs-bike-light')).toBeVisible();
    await expect(inventoryPage.cartBadge).toHaveText('1');
  });
});