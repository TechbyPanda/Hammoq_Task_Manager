import Image from "next/image";
import { PRODUCT_MESSAGES } from "@/features/products/product.constants";
import type { Product } from "@/features/products/product.types";
import styles from "./ProductList.module.css";

const priceFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
});

type ProductListProps = {
  products: ReadonlyArray<Product>;
};

export function ProductList({ products }: ProductListProps) {
  if (products.length === 0) {
    return <p className={styles.empty}>{PRODUCT_MESSAGES.empty}</p>;
  }

  return (
    <ul className={styles.grid}>
      {products.map((product) => (
        <li className={styles.card} key={product.id}>
          <div className={styles.imageWrap}>
            {/* unoptimized: the placeholders are SVGs, which Next's image optimizer refuses by default. */}
            <Image
              alt={product.name}
              className={styles.image}
              fill
              sizes="(max-width: 600px) 100vw, 260px"
              src={product.imageUrl}
              unoptimized
            />
          </div>
          <div className={styles.body}>
            <span className={styles.category}>{product.category}</span>
            <h2 className={styles.name}>{product.name}</h2>
            <div className={styles.meta}>
              <span className={styles.price}>
                {priceFormatter.format(product.price)}
              </span>
              <span aria-label={`Rated ${product.rating} out of 5`}>
                ★ {product.rating.toFixed(1)}
              </span>
            </div>
          </div>
        </li>
      ))}
    </ul>
  );
}
