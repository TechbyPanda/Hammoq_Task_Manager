import type { Product, ProductFilterValues } from "./product.types";

// TODO(P1): return only the products that match ALL the active filters:
//   - category: "all" keeps every category; otherwise the category must be equal.
//   - minPrice / maxPrice: null means no limit; when set, the limit itself is allowed (inclusive).
//   - minRating: keep products rated at least this much (0 keeps everything).
// Don't change the array you are given, and keep the products in their original order.
// The tests in product.filter.test.ts describe every rule: read them first.
//
// Question: why is this a plain function in its own file instead of code inside the component?
// (Two reasons: one about testing, one about what React re-renders.)
// Answer:
//   1. Testing: it is a pure function (same input -> same output, no React, no DOM), so plain Vitest
//      can check every rule in milliseconds without rendering a component. That is exactly what
//      product.filter.test.ts does.
//   2. React: the component only stores the filters and calls this function while rendering. The
//      list is recalculated from the filters on every render, so it can never get out of sync.
//   Bonus: the same logic can be reused elsewhere (another page, or a server endpoint later), and
//   wrapped in useMemo one day without touching the rules.
export function filterProducts(
  products: ReadonlyArray<Product>,
  filters: ProductFilterValues,
): Product[] {
  return products.filter((product) => {
    if (filters.category !== "all" && product.category !== filters.category) {
      return false;
    }

    if (filters.minPrice !== null && product.price < filters.minPrice) {
      return false;
    }

    if (filters.maxPrice !== null && product.price > filters.maxPrice) {
      return false;
    }

    if (product.rating < filters.minRating) {
      return false;
    }

    return true;
  });
}

// TODO(P4): turn the text from a price <input> into a filter value.
//   - "" (the user cleared the box) means "no limit".
//   - Anything that isn't a valid number also means "no limit".
//   - Otherwise return the number ("0" is a real price: 0).
// Question: what does Number("") return, and why does that make `Number(value) || null` wrong here?
// Answer:
//   Number("") returns 0 (so does Number("   ")), and Number("abc") returns NaN.
//   `a || b` means "if a is falsy, use b". 0, NaN, "", null, undefined and false are all falsy.
//     ""    -> 0   -> falsy -> null   (right, by luck)
//     "abc" -> NaN -> falsy -> null   (right)
//     "0"   -> 0   -> falsy -> null   (WRONG: a real price of 0 turns into "no limit")
//   `||` cannot tell "0" apart from "nothing", because both are falsy. So: check for an empty box
//   first, then convert, then reject NaN with Number.isNaN. (`??` would not help here either: it only
//   replaces null/undefined, and Number() never returns those.)
export function parsePriceInput(value: string): number | null {
  if (value.trim() === "") return null;

  const parsed = Number(value);
  return Number.isNaN(parsed) ? null : parsed;
}
