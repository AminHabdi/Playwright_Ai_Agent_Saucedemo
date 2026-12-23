import { Locator, Page } from '@playwright/test';

export type ProductSlug = 'sauce-labs-backpack' | 'sauce-labs-bike-light';

export class InventoryPage {
  readonly page: Page;
  readonly cartButton: Locator;
  readonly cartBadge: Locator;

  constructor(page: Page) {
    this.page = page;
    this.cartButton = page.getByTestId('shopping-cart-link');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
  }

  addButton(product: ProductSlug): Locator {
    return this.page.getByTestId(`add-to-cart-${product}`);
  }

  removeButton(product: ProductSlug): Locator {
    return this.page.getByTestId(`remove-${product}`);
  }

  async addToCart(product: ProductSlug): Promise<void> {
    await this.addButton(product).click();
  }

  async openCart(): Promise<void> {
    await this.cartButton.click();
  }
}
