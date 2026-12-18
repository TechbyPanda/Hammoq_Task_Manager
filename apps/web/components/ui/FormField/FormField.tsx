import { useId, type InputHTMLAttributes } from "react";
import styles from "./FormField.module.css";

type FormFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  label: string;
  name: string;
  error?: string;
};

// One labelled input + its error. Every form (sign-up, sign-in, profile) composes these
// instead of repeating label/input/error markup and accessibility wiring.
export function FormField({ label, name, error, ...inputProps }: FormFieldProps) {
  // useId, not `name`, so two forms on the same page can't produce duplicate DOM ids.
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className={styles.field}>
      <label htmlFor={id}>{label}</label>
      <input
        aria-describedby={error ? errorId : undefined}
        aria-invalid={error ? true : undefined}
        id={id}
        name={name}
        {...inputProps}
      />
      {error && (
        <p className={styles.error} id={errorId}>
          {error}
        </p>
      )}
    </div>
  );
}
