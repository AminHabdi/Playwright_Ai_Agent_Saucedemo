# SauceDemo Test Plan

## Application Overview

Functional test plan for SauceDemo (Swag Labs), covering authentication, catalog browsing and sorting, product details, cart management, checkout validation, order completion, and global navigation. Each test is independent and starts in a fresh browser context with no prior cart or session state. Use standard_user / secret_sauce unless a scenario explicitly tests another login. The UI displays six products; checkout totals should match the listed prices and displayed tax calculation.

## Test Scenarios

### 1. Authentication

**Seed:** `tests/seed.spec.ts`

#### 1.1. Standard user can sign in

**File:** `tests/saucedemo/authentication.spec.ts`

**Steps:**
  1. Start from a fresh browser context at https://www.saucedemo.com/.
    - expect: The Swag Labs login form is visible with Username and Password fields.
  2. Enter standard_user in Username and secret_sauce in Password, then select Login.
    - expect: Navigation reaches the Products inventory page.
    - expect: The product catalog and shopping cart control are visible.

#### 1.2. Empty login submission shows required username error

**File:** `tests/saucedemo/authentication.spec.ts`

**Steps:**
  1. Start from a fresh browser context at https://www.saucedemo.com/ and select Login without entering credentials.
    - expect: The user remains on the login page.
    - expect: An error states that Username is required.

#### 1.3. Invalid credentials are rejected

**File:** `tests/saucedemo/authentication.spec.ts`

**Steps:**
  1. Start from a fresh browser context at https://www.saucedemo.com/. Enter an unrecognized username and an incorrect password, then select Login.
    - expect: The user remains on the login page.
    - expect: A visible authentication error explains that the username or password does not match.

#### 1.4. Locked-out account is denied access

**File:** `tests/saucedemo/authentication.spec.ts`

**Steps:**
  1. Start from a fresh browser context at https://www.saucedemo.com/. Enter locked_out_user and secret_sauce, then select Login.
    - expect: The user remains on the login page.
    - expect: A visible error states that the user has been locked out.

### 2. Catalog and cart

**Seed:** `tests/seed.spec.ts`

#### 2.1. Catalog sorting orders all products correctly

**File:** `tests/saucedemo/catalog-cart.spec.ts`

**Steps:**
  1. Start from a fresh browser context and sign in as standard_user.
    - expect: The inventory contains six products.
  2. Select Name (A to Z) in Sort products.
    - expect: Product names appear in ascending alphabetical order.
  3. Select Name (Z to A).
    - expect: Product names appear in descending alphabetical order.
  4. Select Price (low to high).
    - expect: Prices are nondecreasing from $7.99 to $49.99.
  5. Select Price (high to low).
    - expect: Prices are nonincreasing from $49.99 to $7.99.

#### 2.2. Product details and add-to-cart state stay consistent

**File:** `tests/saucedemo/catalog-cart.spec.ts`

**Steps:**
  1. Start from a fresh browser context and sign in as standard_user. Open Sauce Labs Backpack from the inventory.
    - expect: The product detail page identifies Sauce Labs Backpack and shows its description and $29.99 price.
  2. Select Add to cart.
    - expect: The button changes to Remove.
    - expect: The cart badge shows one item.
  3. Select Remove.
    - expect: The button changes back to Add to cart.
    - expect: The cart badge no longer shows an item count.

#### 2.3. Cart reflects selected products and supports removal

**File:** `tests/saucedemo/catalog-cart.spec.ts`

**Steps:**
  1. Start from a fresh browser context and sign in as standard_user. Add Sauce Labs Backpack and Sauce Labs Bike Light from the inventory.
    - expect: Each selected product shows Remove and the cart badge count is two.
  2. Open the cart.
    - expect: The cart lists the Backpack and Bike Light with quantity one each and their correct prices.
  3. Remove the Backpack from the cart.
    - expect: Only the Bike Light remains and the cart badge count is one.
  4. Select Continue Shopping.
    - expect: The inventory page is displayed and the remaining cart item is preserved.

### 3. Checkout

**Seed:** `tests/seed.spec.ts`

#### 3.1. Checkout validates required customer fields

**File:** `tests/saucedemo/checkout.spec.ts`

**Steps:**
  1. Start from a fresh browser context, sign in as standard_user, add one product, open the cart, and select Checkout.
    - expect: The Checkout: Your Information form displays First Name, Last Name, and Zip/Postal Code fields.
  2. Select Continue with all fields blank.
    - expect: The user stays on the information step and sees a First Name is required error.
  3. Enter a first name only and select Continue.
    - expect: The user stays on the information step and sees a Last Name is required error.
  4. Enter a last name while leaving Zip/Postal Code blank and select Continue.
    - expect: The user stays on the information step and sees a postal-code-required error.

#### 3.2. Customer can complete an order and verify totals

**File:** `tests/saucedemo/checkout.spec.ts`

**Steps:**
  1. Start from a fresh browser context, sign in as standard_user, add Sauce Labs Backpack priced at $29.99, open the cart, and select Checkout.
    - expect: The checkout information form is displayed.
  2. Enter Ada as First Name, Lovelace as Last Name, and 10001 as Zip/Postal Code, then select Continue.
    - expect: The Checkout: Overview page is displayed with the Backpack in the order summary.
    - expect: Item total is $29.99, tax is $2.40, and total is $32.39.
  3. Select Finish.
    - expect: The Checkout: Complete! page displays Thank you for your order! and the order-dispatched confirmation.
    - expect: The cart is empty.
  4. Select Back Home.
    - expect: The Products inventory page is displayed.

#### 3.3. Checkout cancellation preserves the cart

**File:** `tests/saucedemo/checkout.spec.ts`

**Steps:**
  1. Start from a fresh browser context, sign in as standard_user, add Sauce Labs Bike Light, open the cart, and select Checkout.
    - expect: The customer information step is displayed and the cart still contains one item.
  2. Select Cancel.
    - expect: The user returns to the cart without losing the Bike Light.

#### 3.4. Checkout overview cancellation returns to catalog

**File:** `tests/saucedemo/checkout.spec.ts`

**Steps:**
  1. Start from a fresh browser context, sign in as standard_user, add one product, and continue through checkout using valid customer information until Checkout: Overview.
    - expect: The order summary and Finish and Cancel controls are visible.
  2. Select Cancel.
    - expect: The user returns to the Products inventory page without placing the order.

### 4. Navigation and session

**Seed:** `tests/seed.spec.ts`

#### 4.1. Menu logout ends the authenticated session

**File:** `tests/saucedemo/navigation.spec.ts`

**Steps:**
  1. Start from a fresh browser context and sign in as standard_user. Open the navigation menu.
    - expect: The menu exposes a Logout action.
  2. Select Logout.
    - expect: The login page is displayed.
    - expect: The user is no longer on an authenticated inventory or checkout page.
