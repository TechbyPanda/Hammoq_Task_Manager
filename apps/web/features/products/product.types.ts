export type ProductCategory = "electronics" | "clothing" | "home" | "books";

export type Product = {
  id: string;
  name: string;
  category: ProductCategory;
  price: number;
  // 0 to 5, one decimal place (e.g. 4.3).
  rating: number;
  // Path under /public. Each category has a placeholder illustration for now; swap in real photos later.
  imageUrl: string;
};

export type ProductFilterValues = {
  category: ProductCategory | "all";
  // null means "no limit": the user left the box empty.
  minPrice: number | null;
  maxPrice: number | null;
  // Show products rated at least this much. 0 means "any rating".
  minRating: number;
};
