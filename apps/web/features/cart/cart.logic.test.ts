import { describe, expect, it } from "vitest";
import { CART_MAX_QUANTITY } from "./cart.constants";
import {
  addToCart,
  getCartSummary,
  removeFromCart,
  updateQuantity,
} from "./cart.logic";
import type { CartItem } from "./cart.types";
import type { Product } from "@/features/products/product.types";

const makeProduct = (id: string, price: number): Product => ({
  id,
  name: `Product ${id}`,
  category: "home",
  price,
  rating: 4,
  imageUrl: "/products/home.svg",
});

const mug = makeProduct("mug", 300);
const lamp = makeProduct("lamp", 1200);
const sticker = makeProduct("sticker", 0);

const cart = (): CartItem[] => [
  { product: mug, quantity: 2 },
  { product: lamp, quantity: 1 },
];

const quantities = (items: CartItem[]) =>
  items.map((item) => `${item.product.id}:${item.quantity}`);

describe("addToCart", () => {
  it("adds a new product at the end with quantity 1", () => {
    expect(quantities(addToCart(cart(), sticker))).toEqual([
      "mug:2",
      "lamp:1",
      "sticker:1",
    ]);
  });

  it("adds 1 to a product that is already in the cart", () => {
    expect(quantities(addToCart(cart(), mug))).toEqual(["mug:3", "lamp:1"]);
  });

  it("never goes above the maximum quantity", () => {
    const full: CartItem[] = [{ product: mug, quantity: CART_MAX_QUANTITY }];

    expect(addToCart(full, mug)[0]?.quantity).toBe(CART_MAX_QUANTITY);
  });

  it("does not change the array or the item objects it was given", () => {
    const items = cart();
    const firstItem = items[0];

    addToCart(items, mug);

    expect(items).toHaveLength(2);
    expect(firstItem?.quantity).toBe(2);
  });

  it("gives the changed item a new object and keeps the others as they were", () => {
    const items = cart();
    const result = addToCart(items, mug);

    expect(result[0]).not.toBe(items[0]);
    expect(result[1]).toBe(items[1]);
  });
});

describe("updateQuantity", () => {
  it("sets the new quantity", () => {
    expect(quantities(updateQuantity(cart(), "lamp", 4))).toEqual([
      "mug:2",
      "lamp:4",
    ]);
  });

  it("removes the item when the quantity is 0", () => {
    expect(quantities(updateQuantity(cart(), "mug", 0))).toEqual(["lamp:1"]);
  });

  it("removes the item when the quantity is negative", () => {
    expect(quantities(updateQuantity(cart(), "mug", -3))).toEqual(["lamp:1"]);
  });

  it("caps the quantity at the maximum", () => {
    expect(quantities(updateQuantity(cart(), "lamp", 99))).toEqual([
      "mug:2",
      `lamp:${CART_MAX_QUANTITY}`,
    ]);
  });

  it("leaves the cart unchanged for an unknown product", () => {
    expect(quantities(updateQuantity(cart(), "missing", 5))).toEqual([
      "mug:2",
      "lamp:1",
    ]);
  });

  it("does not change the item objects it was given", () => {
    const items = cart();

    updateQuantity(items, "mug", 7);

    expect(items[0]?.quantity).toBe(2);
  });
});

describe("removeFromCart", () => {
  it("removes the item and keeps the order of the rest", () => {
    const items = [...cart(), { product: sticker, quantity: 1 }];

    expect(quantities(removeFromCart(items, "lamp"))).toEqual([
      "mug:2",
      "sticker:1",
    ]);
  });

  it("leaves the cart unchanged for an unknown product", () => {
    expect(quantities(removeFromCart(cart(), "missing"))).toEqual([
      "mug:2",
      "lamp:1",
    ]);
  });
});

describe("getCartSummary", () => {
  it("returns zeros for an empty cart", () => {
    expect(getCartSummary([])).toEqual({ itemCount: 0, total: 0 });
  });

  it("counts units, not rows, and adds up price × quantity", () => {
    // 2 × 300 + 1 × 1200
    expect(getCartSummary(cart())).toEqual({ itemCount: 3, total: 1800 });
  });

  it("counts a free product in the item count", () => {
    const items = [...cart(), { product: sticker, quantity: 4 }];

    expect(getCartSummary(items)).toEqual({ itemCount: 7, total: 1800 });
  });
});
