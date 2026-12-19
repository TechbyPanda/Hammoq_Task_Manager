import type { Product } from "@/features/products/product.types";

export type CartItem = {
  product: Product;
  // Always a whole number from 1 to CART_MAX_QUANTITY. An item with 0 is removed, not kept.
  quantity: number;
};

export type CartSummary = {
  // Total number of units (2 mugs + 1 lamp = 3), not the number of rows.
  itemCount: number;
  // Sum of price × quantity for every item.
  total: number;
};
