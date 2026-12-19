import { Button } from "@/components/ui/Button/Button";
import { FormField } from "@/components/ui/FormField/FormField";
import { SelectField } from "@/components/ui/SelectField/SelectField";
import {
  PRODUCT_CATEGORY_OPTIONS,
  PRODUCT_MESSAGES,
  PRODUCT_RATING_OPTIONS,
} from "@/features/products/product.constants";
import type { ProductFilterValues } from "@/features/products/product.types";
import { parsePriceInput } from "@/features/products/product.filter";
import styles from "./ProductFilters.module.css";

type ProductFiltersProps = {
  filters: ProductFilterValues;
  // Called with the WHOLE new filters object, not just the field that changed.
  onChange: (filters: ProductFilterValues) => void;
  onReset: () => void;
};

// A "controlled" form: it keeps no state of its own. It shows `filters` and reports every change
// to its parent through `onChange`.
export function ProductFilters({
  filters,
  onChange,
  onReset,
}: ProductFiltersProps) {
  return (
    <form
      className={styles.filters}
      onSubmit={(event) => event.preventDefault()}
    >
      {/* Worked example: copy this pattern for the other fields. */}
      <SelectField
        className={styles.select}
        label="Category"
        options={PRODUCT_CATEGORY_OPTIONS}
        onChange={(category) => onChange({ ...filters, category })}
        value={filters.category}
      />

      {/*
        TODO(P3): add three more fields, following the Category example above:
          1. "Min price": a number input. Use the FormField component (components/ui/FormField)
             and parsePriceInput from product.filter.ts.
          2. "Max price": the same, for maxPrice.
          3. "Rating": a SelectField built from PRODUCT_RATING_OPTIONS, for minRating.
        Question: an <input>'s value must be a string, but filters.minPrice is number | null.
        What do you pass as `value` when it is null, and what goes wrong if you pass null itself?
        Answer:
          Pass an empty string: value={filters.minPrice ?? ""}. "No limit" shows as an empty box.
          If you pass null: TypeScript rejects it (an input's value is string | number | ...), and
          at runtime React treats value={null} as "no value given", so the input stops being
          controlled and React warns. The box can then keep showing old text after Reset.
          Use ?? and not ||: `0 || ""` gives "", so a max price of 0 would filter the list while
          the box looks empty. `0 ?? ""` keeps 0, because ?? only replaces null and undefined.
      */}

      <FormField
        label="Min price"
        name="minPrice"
        type="number"
        placeholder="No limit"
        onChange={(event) =>
          onChange({
            ...filters,
            minPrice: parsePriceInput(event.target.value),
          })
        }
        value={filters.minPrice ?? ""}
      />

      <FormField
        label="Max price"
        name="maxPrice"
        type="number"
        placeholder="No limit"
        onChange={(event) =>
          onChange({
            ...filters,
            maxPrice: parsePriceInput(event.target.value),
          })
        }
        value={filters.maxPrice ?? ""}
      />

      <SelectField
        className={styles.select}
        label="Rating"
        options={PRODUCT_RATING_OPTIONS}
        onChange={(minRating) => onChange({ ...filters, minRating })}
        value={filters.minRating}
      />

      <Button type="button" variant="secondary" onClick={onReset}>
        {PRODUCT_MESSAGES.reset}
      </Button>
    </form>
  );
}
