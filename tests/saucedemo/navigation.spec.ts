// spec: tests/saucedemo.testplan.md
// seed: tests/seed.spec.ts

import { expect, test, type Locator, type Page } from '@playwright/test';

class LoginPage {
  readonly loginForm: Locator;
  readonly username: Locator;
  readonly password: Locator;
  readonly loginButton: Locator;

  constructor(private readonly page: Page) {
    this.loginForm = page.getByRole('form', { name: 'Login' });
    this.username = page.locator('[data-test="username"]');
    this.password = page.locator('[data-test="password"]');
    this.loginButton = page.locator('[data-test="login-button"]');
  }

  async goto() {
    await this.page.goto('https://www.saucedemo.com/');
  }

  async login(username: string, password: string) {
    await this.username.fill(username);
    await this.password.fill(password);
    await this.loginButton.click();
  }
}

class InventoryPage {
  readonly menuButton: Locator;
  readonly logoutLink: Locator;

  constructor(private readonly page: Page) {
    this.menuButton = page.locator('#react-burger-menu-btn');
    this.logoutLink = page.locator('[data-test="logout-sidebar-link"]');
  }

  async openMenu() {
    await this.menuButton.click();
  }

  async logout() {
    await this.logoutLink.click();
  }
}

test.describe('Navigation and session', () => {
  test('Menu logout ends the authenticated session', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const inventoryPage = new InventoryPage(page);

    // 1. Start from a fresh browser context and sign in as standard_user. Open the navigation menu.
    await loginPage.goto();
    await loginPage.login('standard_user', 'secret_sauce');
    await inventoryPage.openMenu();

    // - expect: The menu exposes a Logout action.
    await expect(inventoryPage.logoutLink).toBeVisible();

    // 2. Select Logout.
    await inventoryPage.logout();

    // - expect: The login page is displayed.
    await expect(loginPage.loginForm).toBeVisible();
    await expect(loginPage.username).toBeVisible();
    await expect(loginPage.password).toBeVisible();

    // - expect: The user is no longer on an authenticated inventory or checkout page.
    await expect(page).not.toHaveURL(/\/inventory\.html|\/inventory-item\.html|\/checkout-.+/);
  });
});
