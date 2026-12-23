import { Locator, Page } from '@playwright/test';
import type { ProductSlug } from './InventoryPage';

export class CartPage {
  readonly page: Page;
  readonly items: Locator;
  readonly itemQuantities: Locator;
  readonly cartBadge: Locator;
  readonly continueShoppingButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.items = page.getByTestId('cart-list');
    this.itemQuantities = page.getByTestId('item-quantity');
    this.cartBadge = page.getByTestId('shopping-cart-badge');
    this.continueShoppingButton = page.getByTestId('continue-shopping');
  }

  productName(name: string): Locator {
    return this.items.getByText(name, { exact: true });
  }

  removeButton(product: ProductSlug): Locator {
    return this.page.getByTestId(`remove-${product}`);
  }

  async removeProduct(product: ProductSlug): Promise<void> {
    await this.removeButton(product).click();
  }

  async continueShopping(): Promise<void> {
    await this.continueShoppingButton.click();
  }
}
