// spec: tests/saucedemo.edge-security.testplan.md

import { test, expect } from '@playwright/test';
import { loginAsStandardUser } from '../support/SauceDemo';

test.describe('Security and access-control cases', () => {
  test('Unauthenticated protected routes are denied', async ({ page }) => {
    for (const route of ['/inventory.html', '/cart.html', '/checkout-step-one.html']) {
      await page.goto(route);
      await expect(page).not.toHaveURL(new RegExp(`${route}$`));
      await expect(page.getByTestId('inventory-list')).toHaveCount(0);
      await expect(page.getByTestId('username')).toBeVisible();
    }
  });

  test('Logout invalidates the authenticated page state', async ({ page }) => {
    await loginAsStandardUser(page);
    await page.getByRole('button', { name: 'Open Menu' }).click();
    await page.getByTestId('logout-sidebar-link').click();
    await expect(page).toHaveURL(/\/$/);

    await page.goBack();
    await page.goto('/inventory.html');
    await expect(page).not.toHaveURL(/\/inventory\.html$/);
    await expect(page.getByTestId('username')).toBeVisible();
  });

  test('Session state is isolated across browser contexts', async ({ browser }) => {
    const contextA = await browser.newContext();
    const contextB = await browser.newContext();
    const pageA = await contextA.newPage();
    const pageB = await contextB.newPage();

    await loginAsStandardUser(pageA);
    await pageA.getByTestId('add-to-cart-sauce-labs-backpack').click();
    await expect(pageA.getByTestId('shopping-cart-badge')).toHaveText('1');

    await pageB.goto('/inventory.html');
    await expect(pageB).not.toHaveURL(/\/inventory\.html$/);
    await expect(pageB.getByTestId('username')).toBeVisible();

    await contextA.close();
    await contextB.close();
  });

  test('Locked-out account cannot reach inventory', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('username').fill('locked_out_user');
    await page.getByTestId('password').fill('secret_sauce');
    await page.getByTestId('login-button').click();

    await expect(page.getByTestId('error')).toContainText('locked out');
    await expect(page).not.toHaveURL(/\/inventory\.html$/);
  });

  test('Benign script payload in login fields cannot create a dialog', async ({ page }) => {
    let dialogOpened = false;
    page.on('dialog', async dialog => {
      dialogOpened = true;
      await dialog.dismiss();
    });

    await page.goto('/');
    await page.getByTestId('username').fill("<script>alert('test')</script>");
    await page.getByTestId('password').fill('secret_sauce');
    await page.getByTestId('login-button').click();

    await expect(page.getByTestId('error')).toBeVisible();
    expect(dialogOpened).toBe(false);
  });

  test('Checkout fields cannot execute an image error payload', async ({ page }) => {
    let dialogOpened = false;
    page.on('dialog', async dialog => {
      dialogOpened = true;
      await dialog.dismiss();
    });

    await loginAsStandardUser(page);
    await page.getByTestId('add-to-cart-sauce-labs-backpack').click();
    await page.getByTestId('shopping-cart-link').click();
    await page.getByTestId('checkout').click();
    await page.getByTestId('firstName').fill('<img src=x onerror=alert(document.domain)>');
    await page.getByTestId('lastName').fill("O'Connor");
    await page.getByTestId('postalCode').fill('10001');
    await page.getByTestId('continue').click();

    expect(dialogOpened).toBe(false);
  });

  test('SQL-style login payloads are rejected', async ({ page }) => {
    await page.goto('/');
    const payload = "' OR '1'='1";
    await page.getByTestId('username').fill(payload);
    await page.getByTestId('password').fill(payload);
    await page.getByTestId('login-button').click();

    await expect(page.getByTestId('error')).toBeVisible();
    await expect(page).not.toHaveURL(/\/inventory\.html$/);
  });

  test('Password is not exposed in page text or URL', async ({ page }) => {
    await loginAsStandardUser(page);
    expect(page.url()).not.toContain('secret_sauce');
    await expect(page.locator('body')).not.toContainText('secret_sauce');
  });

  test('Browser storage does not expose credentials', async ({ page, context }) => {
    await loginAsStandardUser(page);
    const serialized = JSON.stringify(await context.storageState());

    expect(serialized).not.toContain('secret_sauce');
  });

  test('Checkout network requests omit credentials', async ({ page }) => {
    const sensitiveRequests: string[] = [];
    page.on('request', request => {
      if (request.url().includes('secret_sauce') || request.url().includes('standard_user')) {
        sensitiveRequests.push(request.url());
      }
    });

    await loginAsStandardUser(page);
    await page.getByTestId('add-to-cart-sauce-labs-backpack').click();
    await page.getByTestId('shopping-cart-link').click();
    await page.getByTestId('checkout').click();
    await page.getByTestId('firstName').fill('Ada');
    await page.getByTestId('lastName').fill('Lovelace');
    await page.getByTestId('postalCode').fill('10001');
    await page.getByTestId('continue').click();

    expect(sensitiveRequests).toEqual([]);
  });

  test('Repeated locked-account submissions remain rejected', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('username').fill('locked_out_user');
    await page.getByTestId('password').fill('secret_sauce');

    for (let attempt = 0; attempt < 10; attempt++) {
      await page.getByTestId('login-button').click();
      await expect(page.getByTestId('error')).toContainText('locked out');
      await expect(page).not.toHaveURL(/\/inventory\.html$/);
    }
  });

  test('Cart page contains no script protocol links', async ({ page }) => {
    await loginAsStandardUser(page);
    await page.getByTestId('shopping-cart-link').click();

    await expect(page).toHaveURL(/\/cart\.html$/);
    await expect(page.locator('body')).not.toContainText('javascript:');
  });

  test('Invalid routes expose no implementation details', async ({ page }) => {
    await page.goto('/unknown-route.html');
    await expect(page.locator('body')).not.toContainText(/node_modules|webpack|stack trace|\/home\//i);

    await page.goto('/');
    await page.getByTestId('login-button').click();
    await expect(page.getByTestId('error')).not.toContainText(/node_modules|stack trace|\/home\//i);
  });
});
