import type { Page } from '@playwright/test';
import { expect } from '@playwright/test';
import { LoginPage } from '../../pages/LoginPage';

export const PRODUCTS = [
  'sauce-labs-backpack',
  'sauce-labs-bike-light',
  'sauce-labs-bolt-t-shirt',
  'sauce-labs-fleece-jacket',
  'sauce-labs-onesie',
  'test.allthethings-t-shirt-(red)',
] as const;

export async function loginAsStandardUser(page: Page): Promise<void> {
  const loginPage = new LoginPage(page);
  await loginPage.goto();
  await loginPage.login('standard_user', 'secret_sauce');
  await expect(page).toHaveURL(/\/inventory\.html$/);
}

export async function openCheckout(page: Page): Promise<void> {
  await page.getByTestId('shopping-cart-link').click();
  await page.getByTestId('checkout').click();
  await expect(page).toHaveURL(/\/checkout-step-one\.html$/);
}

export async function addEveryProduct(page: Page): Promise<void> {
  const addButtons = page.getByRole('button', { name: 'Add to cart' });
  for (let index = 0; index < 6; index++) {
    await addButtons.first().click();
  }
}
