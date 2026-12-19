"use client";

import { useState } from "react";
import { CartPanel } from "@/features/cart/components/CartPanel/CartPanel";
import { useCart } from "@/features/cart/hooks/useCart";
import { ProductFilters } from "@/features/products/components/ProductFilters/ProductFilters";
import { ProductList } from "@/features/products/components/ProductList/ProductList";
import {
  DEFAULT_PRODUCT_FILTERS,
  PRODUCT_MESSAGES,
} from "@/features/products/product.constants";
import { PRODUCTS } from "@/features/products/product.data";
import type { ProductFilterValues } from "@/features/products/product.types";
import { filterProducts } from "@/features/products/product.filter";
import styles from "./ProductCatalogPage.module.css";

export function ProductCatalogPage() {
  // TODO(P2): make the filters change the list without a page reload.
  //   1. Replace this constant with React state that starts as DEFAULT_PRODUCT_FILTERS.
  //   2. Work out the products to show with filterProducts(PRODUCTS, filters).
  //   3. Make handleFiltersChange and handleReset update that state.
  // Rule: the filtered list is NOT state. No second useState and no useEffect for it.
  // Question: what would go wrong if you kept `visibleProducts` in its own useState and updated it
  // in a useEffect? (Think about how many renders happen and what the user sees on the first one.)
  // Answer:
  //   You would have two sources of truth (filters AND list) that must be kept in sync by hand.
  //   An effect runs AFTER React has painted, so every filter change becomes:
  //     render 1: new filters + OLD list  -> the user briefly sees the wrong products
  //     effect:   setVisibleProducts(...) -> render 2: new filters + new list
  //   That is 2 renders per change and a flash of stale data (on the first load too), and a missing
  //   dependency in the effect would leave the list silently out of date. Calculating the list during
  //   render gives 1 render and a list that is always correct. Rule: if a value can be calculated
  //   from props or state, calculate it; don't store it. (React docs: "You Might Not Need an Effect".)
  const [filters, setFilters] = useState<ProductFilterValues>(
    DEFAULT_PRODUCT_FILTERS,
  );
  const visibleProducts = filterProducts(PRODUCTS, filters);
  const cart = useCart();

  const handleFiltersChange = (next: ProductFilterValues) => {
    setFilters(next);
  };

  const handleReset = () => {
    setFilters(DEFAULT_PRODUCT_FILTERS);
  };

  return (
    <main className={styles.page}>
      <h1 className={styles.title}>
        {PRODUCT_MESSAGES.title}{" "}
        <span className={styles.count}>
          ({visibleProducts.length} of {PRODUCTS.length})
        </span>
      </h1>
      <div className={styles.layout}>
        <div>
          <ProductFilters
            filters={filters}
            onChange={handleFiltersChange}
            onReset={handleReset}
          />
          <ProductList onAddToCart={cart.addItem} products={visibleProducts} />
        </div>
        <CartPanel
          items={cart.items}
          onQuantityChange={cart.changeQuantity}
          onRemove={cart.removeItem}
          summary={cart.summary}
        />
      </div>
    </main>
  );
}
