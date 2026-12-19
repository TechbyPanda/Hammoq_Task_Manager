"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";
import {
  findOptionByFirstLetter,
  isNavigationKey,
  moveActiveIndex,
} from "./selectField.keyboard";
import styles from "./SelectField.module.css";

export type SelectOption<T extends string | number> = {
  value: T;
  label: string;
};

type SelectFieldProps<T extends string | number> = {
  label: string;
  value: T;
  options: ReadonlyArray<SelectOption<T>>;
  onChange: (value: T) => void;
  error?: string;
  disabled?: boolean;
  className?: string;
};

// A styled dropdown that replaces the native <select>, built on the WAI-ARIA "select-only combobox"
// pattern so keyboard and screen-reader users get the same behaviour as a native one.
// Controlled only: the parent owns `value`. Generic, so `onChange` gives back the option's own type
// (no `as` casts, and numbers stay numbers).
export function SelectField<T extends string | number>({
  label,
  value,
  options,
  onChange,
  error,
  disabled = false,
  className = "",
}: SelectFieldProps<T>) {
  const id = useId();
  const labelId = `${id}-label`;
  const listboxId = `${id}-listbox`;
  const errorId = `${id}-error`;
  const optionId = (index: number) => `${id}-option-${index}`;

  const selectedIndex = options.findIndex((option) => option.value === value);
  const [isOpen, setIsOpen] = useState(false);
  // The highlighted option while the list is open (moves with the arrow keys and the mouse).
  const [activeIndex, setActiveIndex] = useState(selectedIndex);
  const listboxRef = useRef<HTMLUListElement>(null);

  // Keep the highlighted option visible when the list scrolls.
  useEffect(() => {
    if (!isOpen || activeIndex < 0) return;
    listboxRef.current?.children[activeIndex]?.scrollIntoView({
      block: "nearest",
    });
  }, [isOpen, activeIndex]);

  const open = (highlight = Math.max(selectedIndex, 0)) => {
    setActiveIndex(highlight);
    setIsOpen(true);
  };

  const close = () => setIsOpen(false);

  const choose = (index: number) => {
    const option = options[index];

    if (option && option.value !== value) onChange(option.value);
    close();
  };

  const handleClick = () => {
    if (disabled) return;
    if (isOpen) close();
    else open();
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;

    const { key } = event;
    const isTypeAhead =
      key.length === 1 &&
      key !== " " &&
      !event.altKey &&
      !event.ctrlKey &&
      !event.metaKey;

    if (!isOpen) {
      if (
        key === "Enter" ||
        key === " " ||
        key === "ArrowDown" ||
        key === "ArrowUp"
      ) {
        event.preventDefault();
        open();
      } else if (key === "Home" || key === "End") {
        event.preventDefault();
        open(moveActiveIndex(key, selectedIndex, options.length));
      } else if (isTypeAhead) {
        const match = findOptionByFirstLetter(
          labels(options),
          selectedIndex,
          key,
        );

        if (match !== -1) open(match);
      }
      return;
    }

    if (key === "ArrowUp" && event.altKey) {
      event.preventDefault();
      choose(activeIndex);
    } else if (isNavigationKey(key)) {
      event.preventDefault();
      setActiveIndex(moveActiveIndex(key, activeIndex, options.length));
    } else if (key === "Enter" || key === " ") {
      event.preventDefault();
      choose(activeIndex);
    } else if (key === "Escape") {
      event.preventDefault();
      close();
    } else if (isTypeAhead) {
      const match = findOptionByFirstLetter(labels(options), activeIndex, key);

      if (match !== -1) setActiveIndex(match);
    }
  };

  return (
    <div className={`${styles.field} ${className}`}>
      <span id={labelId}>{label}</span>
      <div className={styles.control}>
        <div
          aria-activedescendant={
            isOpen && activeIndex >= 0 ? optionId(activeIndex) : undefined
          }
          aria-controls={listboxId}
          aria-describedby={error ? errorId : undefined}
          aria-disabled={disabled || undefined}
          aria-expanded={isOpen}
          aria-haspopup="listbox"
          aria-invalid={error ? true : undefined}
          aria-labelledby={labelId}
          className={styles.trigger}
          // Focus never leaves the trigger while choosing (see the listbox's onMouseDown),
          // so losing focus means the user clicked or tabbed away: close without choosing.
          onBlur={close}
          onClick={handleClick}
          onKeyDown={handleKeyDown}
          role="combobox"
          tabIndex={disabled ? -1 : 0}
        >
          <span className={styles.value}>
            {options[selectedIndex]?.label ?? ""}
          </span>
          <span aria-hidden="true" className={styles.chevron} />
        </div>

        <ul
          aria-labelledby={labelId}
          className={styles.listbox}
          hidden={!isOpen}
          id={listboxId}
          // Stop the trigger losing focus (and closing) when an option or the scrollbar is pressed.
          onMouseDown={(event) => event.preventDefault()}
          ref={listboxRef}
          role="listbox"
        >
          {options.map((option, index) => (
            <li
              aria-selected={index === selectedIndex}
              className={`${styles.option} ${index === activeIndex ? styles.active : ""}`}
              id={optionId(index)}
              key={String(option.value)}
              onClick={() => choose(index)}
              onMouseEnter={() => setActiveIndex(index)}
              role="option"
            >
              {option.label}
            </li>
          ))}
        </ul>
      </div>
      {error && (
        <p className={styles.error} id={errorId}>
          {error}
        </p>
      )}
    </div>
  );
}

function labels<T extends string | number>(
  options: ReadonlyArray<SelectOption<T>>,
) {
  return options.map((option) => option.label);
}
