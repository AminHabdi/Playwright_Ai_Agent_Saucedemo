import { test, expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';

test.describe('Catalog and cart', () => {
  test('Catalog sorting orders all products correctly', async ({ page }) => {
    const loginPage = new LoginPage(page);

    // 1. Start from a fresh browser context and sign in as standard_user.
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');

    const productNames = page.getByTestId('inventory-item-name');
    const productPrices = page.getByTestId('inventory-item-price');
    const sortProducts = page.getByTestId('product-sort-container');

    await expect(productNames).toHaveCount(6);

    // 2. Select Name (A to Z) in Sort products.
    await sortProducts.selectOption('az');
    await expect(productNames).toHaveText([
      'Sauce Labs Backpack',
      'Sauce Labs Bike Light',
      'Sauce Labs Bolt T-Shirt',
      'Sauce Labs Fleece Jacket',
      'Sauce Labs Onesie',
      'Test.allTheThings() T-Shirt (Red)',
    ]);

    // 3. Select Name (Z to A).
    await sortProducts.selectOption('za');
    await expect(productNames).toHaveText([
      'Test.allTheThings() T-Shirt (Red)',
      'Sauce Labs Onesie',
      'Sauce Labs Fleece Jacket',
      'Sauce Labs Bolt T-Shirt',
      'Sauce Labs Bike Light',
      'Sauce Labs Backpack',
    ]);

    // 4. Select Price (low to high).
    await sortProducts.selectOption('lohi');
    await expect(productPrices).toHaveText(['$7.99', '$9.99', '$15.99', '$15.99', '$29.99', '$49.99']);

    // 5. Select Price (high to low).
    await sortProducts.selectOption('hilo');
    await expect(productPrices).toHaveText(['$49.99', '$29.99', '$15.99', '$15.99', '$9.99', '$7.99']);
  });
});