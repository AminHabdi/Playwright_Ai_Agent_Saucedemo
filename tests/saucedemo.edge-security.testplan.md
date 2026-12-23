# SauceDemo Edge and Security Test Plan

## Application Overview

Negative, boundary, robustness, session, and security test scenarios for the Saucedemo/Swag Labs application. Assumes a fresh browser context for every scenario; standard_user/secret_sauce are used unless explicitly changed.

## Test Scenarios

### 1. Edge and boundary cases

#### 1.1. Whitespace-only login fields are rejected

**File:** `tests/saucedemo/edge-cases.spec.ts`

**Steps:**
  1. Start from a fresh login page.
    - expect: Username and password fields are empty.
  2. Enter spaces only in both fields and submit.
    - expect: Submission is rejected.
    - expect: An appropriate required or credential error is shown.
    - expect: No inventory page is opened.

#### 1.2. Checkout rejects whitespace-only customer fields

**File:** `tests/saucedemo/edge-cases.spec.ts`

**Steps:**
  1. Log in as standard_user and add one product.
    - expect: Product is shown in the cart.
  2. Open checkout and enter only spaces in first name, last name, and postal code.
    - expect: Each blank-equivalent field is prevented or produces a required-field error.
    - expect: The order does not proceed to Checkout: Overview.

#### 1.3. Very long checkout text is handled safely

**File:** `tests/saucedemo/edge-cases.spec.ts`

**Steps:**
  1. Log in, add a product, and open the checkout information page.
    - expect: Checkout fields are available.
  2. Enter 1000-character values in first name and last name, and 1000 characters in postal code.
    - expect: The app does not crash or navigate to an invalid state.
    - expect: No oversized text breaks layout or controls.
    - expect: Submission behavior is consistent with validation rules; the test does not assume a value is accepted.

#### 1.4. Rapid repeated add-to-cart clicks remain consistent

**File:** `tests/saucedemo/edge-cases.spec.ts`

**Steps:**
  1. Log in and open inventory.
    - expect: The first product begins with Add to cart visible.
  2. Double-click or rapidly click the Add to cart control and then its Remove control.
    - expect: Only one cart line is created.
    - expect: The badge count never exceeds one for the same product.
    - expect: Final state is consistent with the last intended action.

#### 1.5. All six products can be added and removed in sequence

**File:** `tests/saucedemo/edge-cases.spec.ts`

**Steps:**
  1. Add every visible inventory item.
    - expect: Cart badge reaches 6 and cart contains 6 unique items.
  2. Remove every item from the cart.
    - expect: Cart contains no items.
    - expect: Cart badge is removed or shows 0.
    - expect: Continue Shopping remains functional.

#### 1.6. Sorting remains correct after repeated changes

**File:** `tests/saucedemo/edge-cases.spec.ts`

**Steps:**
  1. Cycle through all four sort options several times.
    - expect: Name A-Z and Z-A remain alphabetically ordered.
    - expect: Price low-high and high-low remain numerically ordered.
    - expect: Product count remains six.
    - expect: Each selected option stays visible as the active sort.

#### 1.7. Browser refresh preserves or consistently resets cart state

**File:** `tests/saucedemo/edge-cases.spec.ts`

**Steps:**
  1. Add two products and open the cart.
    - expect: Both products are visible.
  2. Refresh the cart page.
    - expect: No duplicate cart rows appear.
    - expect: Cart state is consistent and usable.
    - expect: If the app resets state by design, the reset is explicit and repeatable.

#### 1.8. Browser back navigation does not create invalid checkout state

**File:** `tests/saucedemo/edge-cases.spec.ts`

**Steps:**
  1. Complete checkout information and open Checkout: Overview.
    - expect: Overview is visible.
  2. Use browser Back, then Continue if available.
    - expect: No duplicate order or duplicate cart item is created.
    - expect: The app remains in a valid state and only a valid payment flow can finish.

#### 1.9. Finish is guarded against repeated clicks

**File:** `tests/saucedemo/edge-cases.spec.ts`

**Steps:**
  1. Reach Checkout: Overview with one item.
    - expect: Finish button is visible.
  2. Double-click Finish or rapidly repeat it.
    - expect: Exactly one completion screen is presented.
    - expect: No duplicate order or duplicate thank-you state occurs.
    - expect: Back Home remains available.

#### 1.10. Navigation works at narrow viewport widths

**File:** `tests/saucedemo/edge-cases.spec.ts`

**Steps:**
  1. Set the viewport to a mobile width such as 320x568.
    - expect: Login fields and buttons remain visible and usable.
  2. Log in, add a product, open cart, and enter checkout fields.
    - expect: No content overlaps or hides required controls.
    - expect: The cart and checkout buttons remain reachable.
    - expect: The page has no horizontal overflow that blocks interaction.

#### 1.11. Unknown routes are handled without exposing application state

**File:** `tests/saucedemo/edge-cases.spec.ts`

**Steps:**
  1. In a logged-out fresh context, open a nonexistent route such as /does-not-exist.html.
    - expect: The app returns a controlled page or redirects to a valid state.
    - expect: It does not expose inventory or cart data.
    - expect: The login path remains reachable.

#### 1.12. Checkout totals remain stable for the maximum practical cart

**File:** `tests/saucedemo/edge-cases.spec.ts`

**Steps:**
  1. Add all six products and proceed through checkout.
    - expect: Overview item count and displayed subtotal reflect all six unique items.
  2. Verify subtotal plus tax equals the displayed total.
    - expect: Totals are deterministic and equal the order amount.
    - expect: Refreshing or cancelling does not corrupt the total.

#### 1.13. Special characters in customer fields remain literal

**File:** `tests/saucedemo/edge-cases.spec.ts`

**Steps:**
  1. Enter names containing accented letters, apostrophes, hyphens, and Unicode characters.
    - expect: Characters are not discarded or transformed unexpectedly.
    - expect: Submission succeeds only if the app has no stricter documented validation.
    - expect: Text is rendered safely without added markup or scripts.

### 2. Security and access-control cases

#### 2.1. Unauthenticated protected routes are denied

**File:** `tests/saucedemo/security-cases.spec.ts`

**Steps:**
  1. Start in a fresh browser context and visit /inventory.html directly.
    - expect: User is returned to / or shown a login page.
    - expect: Inventory items, cart controls, and checkout controls are not usable.
  2. Repeat directly against /cart.html and /checkout-step-one.html.
    - expect: Each protected route redirects or rejects access.
    - expect: No authenticated-only content is revealed.

#### 2.2. Logout invalidates the authenticated page state

**File:** `tests/saucedemo/security-cases.spec.ts`

**Steps:**
  1. Log in, open the menu, and select Logout.
    - expect: Login page is visible.
  2. Use browser Back and visit /inventory.html directly.
    - expect: Protected inventory data is not available and the user is redirected or prompted to log in.
    - expect: Session state cannot be revived by Back navigation.

#### 2.3. Session isolation across two browser contexts

**File:** `tests/saucedemo/security-cases.spec.ts`

**Steps:**
  1. Log in and add a product in context A.
    - expect: Context A has an authenticated session and a cart item.
  2. Open context B with a fresh browser context and visit inventory and cart directly.
    - expect: Context B is not authenticated.
    - expect: It does not inherit context A user or cart state.

#### 2.4. Locked-out account cannot reach inventory

**File:** `tests/saucedemo/security-cases.spec.ts`

**Steps:**
  1. Submit locked_out_user with secret_sauce.
    - expect: Login is rejected with the locked-out error.
    - expect: URL remains outside /inventory.html.
    - expect: No menu or cart functionality is exposed.

#### 2.5. Login is resistant to benign script and HTML payloads

**File:** `tests/saucedemo/security-cases.spec.ts`

**Steps:**
  1. Enter a benign payload such as <script>alert('test')</script> in username and password.
    - expect: No script or alert executes.
    - expect: No raw payload is injected into the page as executable markup.
    - expect: Submission returns a normal credential error or controlled validation state.

#### 2.6. Checkout fields are resistant to script injection

**File:** `tests/saucedemo/security-cases.spec.ts`

**Steps:**
  1. Log in, add an item, and enter <img src=x onerror=alert(document.domain)> in first name.
    - expect: No alert, network request, or DOM script executes.
    - expect: The value is rejected or rendered safely as text.
    - expect: Checkout cannot proceed with unexpected executable markup.
  2. Repeat with a benign script payload in last name and postal code.
    - expect: The app remains stable and no inline script executes.

#### 2.7. SQL-style and command-style payloads are not interpreted

**File:** `tests/saucedemo/security-cases.spec.ts`

**Steps:**
  1. Submit ' OR '1'='1, ; ls, or & whoami in login and checkout fields.
    - expect: Payload is not treated as a valid credential or command.
    - expect: No shell, query, filesystem, or process behavior is triggered.
    - expect: Normal validation or rejection occurs.

#### 2.8. Password is not exposed in page text or URL

**File:** `tests/saucedemo/security-cases.spec.ts`

**Steps:**
  1. Enter secret_sauce and submit login.
    - expect: Password is not placed in the URL or browser history.
    - expect: Password is not echoed in visible error text or page body.
    - expect: The password field remains masked.

#### 2.9. Browser storage does not expose credentials

**File:** `tests/saucedemo/security-cases.spec.ts`

**Steps:**
  1. Log in and inspect localStorage and sessionStorage.
    - expect: Raw username/password credentials are not persisted in storage.
    - expect: Any stored session identifier, if present, is opaque and is not a reusable credential.
    - expect: Cart data does not contain customer credentials or payment information.

#### 2.10. Network requests contain no plaintext checkout secrets

**File:** `tests/saucedemo/security-cases.spec.ts`

**Steps:**
  1. Complete a normal checkout while recording browser network traffic.
    - expect: No password or payment-card secret is present because SauceDemo has no payment entry.
    - expect: No credentials or customer data is unnecessarily placed in URLs or query parameters.
    - expect: Console and network responses contain no unexpected sensitive data.

#### 2.11. Forced repeated login submissions do not unlock a locked account

**File:** `tests/saucedemo/security-cases.spec.ts`

**Steps:**
  1. Submit locked_out_user 10 times rapidly.
    - expect: Every attempt remains rejected.
    - expect: No success redirect or inventory session is created.
    - expect: The UI remains responsive and reports a controlled locked-out state.

#### 2.12. Logout and cart links do not accept protocol-script URLs

**File:** `tests/saucedemo/security-cases.spec.ts`

**Steps:**
  1. Where address-bar or data is user-controlled, test javascript:alert(document.domain) and file: values.
    - expect: The app does not execute the script protocol.
    - expect: Navigation remains limited to the application's own http(s) routes.

#### 2.13. Error responses do not expose stack traces or internal paths

**File:** `tests/saucedemo/security-cases.spec.ts`

**Steps:**
  1. Trigger invalid login, missing fields, invalid routes, and missing product routes.
    - expect: No stack trace, source code, server implementation details, or internal filesystem path is shown.
    - expect: Messages remain short, consistent, and user-facing.
