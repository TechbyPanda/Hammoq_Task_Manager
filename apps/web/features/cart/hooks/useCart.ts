import type { Product } from "@/features/products/product.types";
import type { CartItem, CartSummary } from "@/features/cart/cart.types";
import { useState } from "react";
import {
  addToCart,
  removeFromCart,
  updateQuantity,
  getCartSummary,
} from "@/features/cart/cart.logic";

// The cart's state and actions, in one hook, so the page only lays things out.
// TODO(C5): make the cart work.
//   1. Keep the items in React state (start empty).
//   2. Work out `summary` with getCartSummary (calculated, like visibleProducts in exercise 02).
//   3. addItem / changeQuantity / removeItem update the state with the functions from cart.logic.ts.
// Question: React lets you pass a function to the setter: setItems((current) => ...). Why is that
// safer here than setItems(addToCart(items, product)) when a user clicks "Add to cart" twice quickly?
// Answer:
//   setItems(addToCart(items, product)) uses `items` from the render this handler was created in (a
//   "stale closure"). If two updates are queued before React re-renders (two calls in one handler, an
//   async callback, or batched events), both read the same old `items`, both produce "old + 1", and one
//   add is lost. With setItems((current) => addToCart(current, product)), React runs the queued
//   functions in order and passes each one the result of the previous one, so two adds always give +2.
//   Rule: when the new state is calculated from the old state, use the updater form.
export function useCart() {
  const [items, setItems] = useState<CartItem[]>([]);
  const summary: CartSummary = getCartSummary(items);

  const addItem = (product: Product) => {
    setItems((current) => addToCart(current, product));
  };

  const changeQuantity = (productId: string, quantity: number) => {
    setItems((current) => updateQuantity(current, productId, quantity));
  };

  const removeItem = (productId: string) => {
    setItems((current) => removeFromCart(current, productId));
  };

  return { items, summary, addItem, changeQuantity, removeItem };
}
