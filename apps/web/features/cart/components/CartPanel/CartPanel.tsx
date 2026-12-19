import { useId } from "react";
import {
  CART_MAX_QUANTITY,
  CART_MESSAGES,
} from "@/features/cart/cart.constants";
import type { CartItem, CartSummary } from "@/features/cart/cart.types";
import { formatPrice } from "@/features/products/product.format";
import styles from "./CartPanel.module.css";

type CartPanelProps = {
  items: ReadonlyArray<CartItem>;
  summary: CartSummary;
  onQuantityChange: (productId: string, quantity: number) => void;
  onRemove: (productId: string) => void;
};

export function CartPanel({
  items,
  summary,
  onQuantityChange,
  onRemove,
}: CartPanelProps) {
  const headingId = useId();

  return (
    <aside aria-labelledby={headingId} className={styles.panel}>
      <div className={styles.header}>
        <h2 className={styles.title} id={headingId}>
          {CART_MESSAGES.title}
        </h2>
        {/*
          TODO(C6a): show summary.itemCount in a <span className={styles.badge}>, but ONLY when the
          cart is not empty.
          Question: what does {summary.itemCount && <span>…</span>} show on screen when the count is 0,
          and why? (Hint: this is the "0 is falsy" trap again, in JSX this time.)
          Answer:
            It shows a "0" on the screen. `a && b` returns `a` when `a` is falsy, so 0 && <span/> gives 0.
            React skips false, null and undefined, but it DOES render numbers, so the 0 appears.
            Fix: give && a real boolean, e.g. summary.itemCount > 0 && <span>…</span>
            (or a ternary that returns null). Never put a bare number on the left of && in JSX.
        */}
        {summary.itemCount > 0 && (
          <span className={styles.badge}>{summary.itemCount}</span>
        )}
      </div>

      {items.length === 0 ? (
        <p className={styles.empty}>{CART_MESSAGES.empty}</p>
      ) : (
        <ul className={styles.items}>
          {items.map((item) => (
            <li className={styles.item} key={item.product.id}>
              <div className={styles.itemInfo}>
                <span className={styles.itemName}>{item.product.name}</span>
                <span className={styles.itemPrice}>
                  {formatPrice(item.product.price)} each
                </span>
              </div>

              <div className={styles.stepper}>
                {/*
                  TODO(C6b): a "−" button and a "+" button either side of the quantity.
                    - Both call onQuantityChange with the new quantity (− at 1 removes the item:
                      cart.logic.ts already handles that).
                    - Disable "+" when the quantity is CART_MAX_QUANTITY.
                    - Give each an aria-label, e.g. `${CART_MESSAGES.increase} ${item.product.name}`:
                      a screen reader can't read "+" usefully.
                    - Use <button type="button" className={styles.stepButton}>. Follow the Remove
                      button below.
                */}
                <button
                  aria-label={`${CART_MESSAGES.decrease} ${item.product.name}`}
                  className={styles.stepButton}
                  onClick={() =>
                    onQuantityChange(item.product.id, item.quantity - 1)
                  }
                  type="button"
                >
                  −
                </button>
                <span className={styles.quantity}>{item.quantity}</span>
                <button
                  aria-label={`${CART_MESSAGES.increase} ${item.product.name}`}
                  className={styles.stepButton}
                  disabled={item.quantity >= CART_MAX_QUANTITY}
                  onClick={() =>
                    onQuantityChange(item.product.id, item.quantity + 1)
                  }
                  type="button"
                >
                  +
                </button>
              </div>

              <span className={styles.lineTotal}>
                {formatPrice(item.product.price * item.quantity)}
              </span>

              {/* Worked example: a button that reports an action to the parent. */}
              <button
                aria-label={`${CART_MESSAGES.remove} ${item.product.name}`}
                className={styles.remove}
                onClick={() => onRemove(item.product.id)}
                type="button"
              >
                ×
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className={styles.footer}>
        <span>{CART_MESSAGES.total}</span>
        <strong className={styles.total}>{formatPrice(summary.total)}</strong>
      </div>
    </aside>
  );
}
