import type { ProductCategory, ProductFilterValues } from "./product.types";

export const PRODUCT_CATEGORY_OPTIONS: ReadonlyArray<{
  value: ProductCategory | "all";
  label: string;
}> = [
  { value: "all", label: "All categories" },
  { value: "electronics", label: "Electronics" },
  { value: "clothing", label: "Clothing" },
  { value: "home", label: "Home" },
  { value: "books", label: "Books" },
];

export const PRODUCT_RATING_OPTIONS: ReadonlyArray<{
  value: number;
  label: string;
}> = [
  { value: 0, label: "Any rating" },
  { value: 4, label: "4★ & up" },
  { value: 3, label: "3★ & up" },
  { value: 2, label: "2★ & up" },
];

export const DEFAULT_PRODUCT_FILTERS: ProductFilterValues = {
  category: "all",
  minPrice: null,
  maxPrice: null,
  minRating: 0,
};

export const PRODUCT_MESSAGES = {
  title: "Products",
  empty: "No products match these filters.",
  reset: "Reset filters",
  addToCart: "Add to cart",
} as const;
