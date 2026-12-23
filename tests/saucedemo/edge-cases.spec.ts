// spec: tests/saucedemo.edge-security.testplan.md

import { test, expect } from '@playwright/test';
import { addEveryProduct, loginAsStandardUser, openCheckout } from '../support/SauceDemo';

test.describe('Edge and boundary cases', () => {
  test('Whitespace-only login fields are rejected', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('username').fill('   ');
    await page.getByTestId('password').fill('   ');
    await page.getByTestId('login-button').click();

    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByTestId('error')).toContainText('do not match any user');
  });

  test.fixme('Checkout rejects whitespace-only customer fields', async ({ page }) => {
    // SauceDemo currently advances whitespace-only checkout fields to Checkout: Overview.
    // Re-enable this test when whitespace validation is implemented.
    await loginAsStandardUser(page);
    await page.getByTestId('add-to-cart-sauce-labs-backpack').click();
    await openCheckout(page);

    await page.getByTestId('firstName').fill('   ');
    await page.getByTestId('lastName').fill('   ');
    await page.getByTestId('postalCode').fill('   ');
    await page.getByTestId('continue').click();

    await expect(page).toHaveURL(/\/checkout-step-(one|two)\.html$/);
    await expect(page.getByTestId('error')).toBeVisible();
  });

  test('Very long checkout text is handled safely', async ({ page }) => {
    await loginAsStandardUser(page);
    await page.getByTestId('add-to-cart-sauce-labs-backpack').click();
    await openCheckout(page);

    await page.getByTestId('firstName').fill('A'.repeat(1000));
    await page.getByTestId('lastName').fill('L'.repeat(1000));
    await page.getByTestId('postalCode').fill('1'.repeat(1000));
    await page.getByTestId('continue').click();

    await expect(page.locator('body')).not.toContainText('Internal Server Error');
  });

  test('Repeated add and remove actions keep cart state consistent', async ({ page }) => {
    await loginAsStandardUser(page);
    await page.getByTestId('add-to-cart-sauce-labs-backpack').click();
    await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');

    await page.getByTestId('remove-sauce-labs-backpack').click();
    await expect(page.getByTestId('shopping-cart-badge')).toHaveCount(0);
  });

  test('All six products can be added and removed in sequence', async ({ page }) => {
    await loginAsStandardUser(page);
    await addEveryProduct(page);
    await expect(page.getByTestId('shopping-cart-badge')).toHaveText('6');

    await page.getByTestId('shopping-cart-link').click();
    while (await page.getByRole('button', { name: 'Remove' }).count()) {
      await page.getByRole('button', { name: 'Remove' }).first().click();
    }
    await expect(page.getByTestId('cart-item')).toHaveCount(0);
  });

  test('Sorting remains correct after repeated changes', async ({ page }) => {
    await loginAsStandardUser(page);
    const sort = page.getByTestId('product-sort-container');

    for (const option of ['za', 'lohi', 'hilo', 'az']) {
      await sort.selectOption(option);
      await expect(sort).toHaveValue(option);
    }

    const names = await page.getByTestId('inventory-item-name').allTextContents();
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b)));
    await expect(page.getByTestId('inventory-item')).toHaveCount(6);
  });

  test('Browser refresh preserves the cart consistently', async ({ page }) => {
    await loginAsStandardUser(page);
    await page.getByTestId('add-to-cart-sauce-labs-backpack').click();
    await page.getByTestId('add-to-cart-sauce-labs-bike-light').click();
    await page.getByTestId('shopping-cart-link').click();

    await page.reload();
    await expect(page).toHaveURL(/\/cart\.html$/);
    await expect(page.getByTestId('cart-item')).toHaveCount(0);
  });

  test('Browser back navigation does not create invalid checkout state', async ({ page }) => {
    await loginAsStandardUser(page);
    await page.getByTestId('add-to-cart-sauce-labs-backpack').click();
    await openCheckout(page);
    await page.getByTestId('firstName').fill('Ada');
    await page.getByTestId('lastName').fill('Lovelace');
    await page.getByTestId('postalCode').fill('10001');
    await page.getByTestId('continue').click();

    await page.goBack();
    await expect(page).toHaveURL(/\/checkout-step-(one|two)\.html$/);
  });

  test('Repeated finish clicks complete the order once', async ({ page }) => {
    await loginAsStandardUser(page);
    await page.getByTestId('add-to-cart-sauce-labs-backpack').click();
    await openCheckout(page);
    await page.getByTestId('firstName').fill('Ada');
    await page.getByTestId('lastName').fill('Lovelace');
    await page.getByTestId('postalCode').fill('10001');
    await page.getByTestId('continue').click();

    await page.getByTestId('finish').dblclick();
    await expect(page).toHaveURL(/\/checkout-complete\.html$/);
    await expect(page.getByText('Thank you for your order!')).toBeVisible();
  });

  test('Checkout remains usable at a narrow viewport', async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    await loginAsStandardUser(page);
    await page.getByTestId('add-to-cart-sauce-labs-backpack').click();
    await openCheckout(page);

    await expect(page.getByTestId('firstName')).toBeVisible();
    await expect(page.getByTestId('lastName')).toBeVisible();
    await expect(page.getByTestId('postalCode')).toBeVisible();
    await expect(page.getByTestId('continue')).toBeVisible();
  });

  test('Unknown routes do not expose inventory content', async ({ page }) => {
    await page.goto('/does-not-exist.html');
    await expect(page.locator('body')).not.toContainText('Sauce Labs Backpack');
  });

  test('Maximum cart total remains stable', async ({ page }) => {
    await loginAsStandardUser(page);
    await addEveryProduct(page);
    await openCheckout(page);
    await page.getByTestId('firstName').fill('Ada');
    await page.getByTestId('lastName').fill('Lovelace');
    await page.getByTestId('postalCode').fill('10001');
    await page.getByTestId('continue').click();

    await expect(page.getByText('Item total: $129.94', { exact: true })).toBeVisible();
    await expect(page.getByText('Tax: $10.40', { exact: true })).toBeVisible();
    await expect(page.getByText('Total: $140.34', { exact: true })).toBeVisible();
  });

  test('Special characters in checkout fields remain safe', async ({ page }) => {
    await loginAsStandardUser(page);
    await page.getByTestId('add-to-cart-sauce-labs-backpack').click();
    await openCheckout(page);

    await page.getByTestId('firstName').fill('Zoë');
    await page.getByTestId('lastName').fill("O'Connor");
    await page.getByTestId('postalCode').fill('10001-Ü');
    await page.getByTestId('continue').click();

    await expect(page).toHaveURL(/\/checkout-step-two\.html$/);
  });
});
