import { describe, expect, it } from "vitest";
import { DEFAULT_PRODUCT_FILTERS } from "./product.constants";
import { filterProducts, parsePriceInput } from "./product.filter";
import type { Product, ProductFilterValues } from "./product.types";

const makeProduct = (
  id: string,
  overrides: Partial<Product> = {},
): Product => ({
  id,
  name: `Product ${id}`,
  category: "books",
  price: 500,
  rating: 4,
  imageUrl: "/products/books.svg",
  ...overrides,
});

const products: Product[] = [
  makeProduct("a", { category: "books", price: 300, rating: 4.6 }),
  makeProduct("b", { category: "electronics", price: 1000, rating: 3.5 }),
  makeProduct("c", { category: "electronics", price: 2000, rating: 4.0 }),
  makeProduct("d", { category: "home", price: 500, rating: 2.0 }),
];

const withFilters = (
  overrides: Partial<ProductFilterValues>,
): ProductFilterValues => ({
  ...DEFAULT_PRODUCT_FILTERS,
  ...overrides,
});

const ids = (result: Product[]) => result.map((product) => product.id);

describe("filterProducts", () => {
  it("returns every product when no filter is set", () => {
    expect(ids(filterProducts(products, DEFAULT_PRODUCT_FILTERS))).toEqual([
      "a",
      "b",
      "c",
      "d",
    ]);
  });

  it("keeps only the chosen category", () => {
    expect(
      ids(filterProducts(products, withFilters({ category: "electronics" }))),
    ).toEqual(["b", "c"]);
  });

  it("includes products priced exactly at the min and max", () => {
    expect(
      ids(
        filterProducts(
          products,
          withFilters({ minPrice: 500, maxPrice: 1000 }),
        ),
      ),
    ).toEqual(["b", "d"]);
  });

  it("applies a min price on its own", () => {
    expect(
      ids(filterProducts(products, withFilters({ minPrice: 1000 }))),
    ).toEqual(["b", "c"]);
  });

  it("applies a max price on its own", () => {
    expect(
      ids(filterProducts(products, withFilters({ maxPrice: 500 }))),
    ).toEqual(["a", "d"]);
  });

  it("treats a min price of 0 as a real limit, not as 'no limit'", () => {
    const free = makeProduct("free", { price: 0 });

    expect(
      ids(filterProducts([free], withFilters({ minPrice: 0, maxPrice: 0 }))),
    ).toEqual(["free"]);
  });

  it("keeps products rated at least the minimum rating", () => {
    expect(
      ids(filterProducts(products, withFilters({ minRating: 4 }))),
    ).toEqual(["a", "c"]);
  });

  it("combines every filter (a product must match all of them)", () => {
    const filters = withFilters({
      category: "electronics",
      maxPrice: 1500,
      minRating: 3,
    });

    expect(ids(filterProducts(products, filters))).toEqual(["b"]);
  });

  it("returns nothing when the min price is above the max price", () => {
    expect(
      filterProducts(products, withFilters({ minPrice: 2000, maxPrice: 100 })),
    ).toEqual([]);
  });

  it("does not change the array it was given", () => {
    const original = [...products];

    filterProducts(products, withFilters({ category: "home" }));

    expect(products).toEqual(original);
  });
});

describe("parsePriceInput", () => {
  it("returns null for an empty box", () => {
    expect(parsePriceInput("")).toBeNull();
  });

  it("returns null for text that is not a number", () => {
    expect(parsePriceInput("abc")).toBeNull();
  });

  it("returns 0 for '0'", () => {
    expect(parsePriceInput("0")).toBe(0);
  });

  it("returns the number for a price", () => {
    expect(parsePriceInput("1499.5")).toBe(1499.5);
  });
});
