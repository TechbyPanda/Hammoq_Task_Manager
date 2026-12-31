import { useState, useEffect } from "react";

// limit=0 returns every product (~200), so search, filters and pagination can run in the browser.
// `select` keeps the response small by asking only for the fields we use.
const ALL_PRODUCTS_URL = "https://dummyjson.com/products?limit=0&select=title,price,category";

export type Product = {
  id: number;
  title: string;
  price: number;
  category: string; // matches Category.slug
};

type ProductsResponse = {
  products: Product[];
};

export async function fetchAllProducts(): Promise<Product[]> {
  const response = await fetch(ALL_PRODUCTS_URL);

  if (!response.ok) {
    throw new Error(`Could not load products (${response.status}).`);
  }

  const { products }: ProductsResponse = await response.json();
  return products;
}

export function useProducts() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function loadProducts() {
      try {
        setProducts(await fetchAllProducts());
      } catch (error: unknown) {
        setError(error instanceof Error ? error.message : "Could not load products.");
      } finally {
        setLoading(false);
      }
    }

    loadProducts();
  }, []);

  return { products, loading, error };
}
