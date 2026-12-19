import { CART_MAX_QUANTITY } from "./cart.constants";
import type { CartItem, CartSummary } from "./cart.types";
import type { Product } from "@/features/products/product.types";

// Every function here is pure: it never changes the array or the item objects it is given. It returns
// a NEW array (and a new object for any item that changed). The tests in cart.logic.test.ts check this.

// TODO(C1): add one unit of `product` to the cart.
//   - Not in the cart yet: add it at the END with quantity 1.
//   - Already in the cart: add 1 to its quantity, but never above CART_MAX_QUANTITY.
// Question: why is `existing.quantity += 1; return [...items];` a bug in React, even though the new
// array looks right? (Think about what React compares to decide whether to re-render a row.)
// Answer:
//   React decides "did this change?" by comparing REFERENCES (Object.is), not by looking inside.
//   `existing.quantity += 1` edits the old item object, so the new array still holds the SAME object.
//   Anything that compares items (React.memo rows, useMemo/useEffect dependencies) sees "same object,
//   nothing changed" and can skip the update: the screen keeps showing the old quantity. It also
//   corrupts the previous state, and in Strict Mode React calls updater functions twice in
//   development, so a mutating update would add 2 instead of 1. Rule: a changed item is a NEW object
//   ({ ...item, quantity }); unchanged items keep their old reference.
export function addToCart(
  items: ReadonlyArray<CartItem>,
  product: Product,
): CartItem[] {
  const isInCart = items.some((item) => item.product.id === product.id);

  if (!isInCart) {
    return [...items, { product, quantity: 1 }];
  }

  return items.map((item) =>
    item.product.id === product.id
      ? { ...item, quantity: Math.min(item.quantity + 1, CART_MAX_QUANTITY) }
      : item,
  );
}

// TODO(C2): set the quantity of the item with this productId.
//   - Below 1 (0 or negative): remove the item from the cart.
//   - Above CART_MAX_QUANTITY: use CART_MAX_QUANTITY.
//   - No item with that id: return the items unchanged.
// Question: why remove the item at 0 instead of keeping a row with quantity 0?
// Answer:
//   A row with quantity 0 isn't really in the cart, but it would still show ("0 × ₹550 = ₹0"), count as
//   a row, and reach checkout. Every other piece of code would have to remember to skip it. Removing it
//   keeps one simple rule that is always true: every cart item has a quantity from 1 to the maximum.
//   ("Make invalid states impossible": don't store a state you would have to filter out everywhere.)
export function updateQuantity(
  items: ReadonlyArray<CartItem>,
  productId: string,
  quantity: number,
): CartItem[] {
  if (quantity < 1) {
    return removeFromCart(items, productId);
  }

  const nextQuantity = Math.min(quantity, CART_MAX_QUANTITY);

  return items.map((item) =>
    item.product.id === productId ? { ...item, quantity: nextQuantity } : item,
  );
}

// TODO(C3): remove the item with this productId (unknown id: return the items unchanged).
export function removeFromCart(
  items: ReadonlyArray<CartItem>,
  productId: string,
): CartItem[] {
  return items.filter((item) => item.product.id !== productId);
}

// TODO(C4): work out the item count and the total price (see CartSummary in cart.types.ts).
// An empty cart is { itemCount: 0, total: 0 }.
// Question: this is calculated, never stored. Which bug from exercise 02 would storing it bring back?
// Answer:
//   The "two sources of truth" bug from visibleProducts. If itemCount and total were stored in state,
//   every add / change / remove would also have to update them. Miss one place (or update them in a
//   useEffect, which runs after paint) and the total disagrees with the items, at least for a moment.
//   Calculating them from `items` on every render means they can never be wrong.
export function getCartSummary(items: ReadonlyArray<CartItem>): CartSummary {
  return items.reduce(
    (summary, item) => ({
      itemCount: summary.itemCount + item.quantity,
      total: summary.total + item.product.price * item.quantity,
    }),
    { itemCount: 0, total: 0 },
  );
}
