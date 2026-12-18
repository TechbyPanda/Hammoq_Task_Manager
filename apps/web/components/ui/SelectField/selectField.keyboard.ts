export type NavigationKey = "ArrowDown" | "ArrowUp" | "Home" | "End";

export function isNavigationKey(key: string): key is NavigationKey {
  return (
    key === "ArrowDown" || key === "ArrowUp" || key === "Home" || key === "End"
  );
}

// Where the highlight moves for a navigation key. Stops at the ends instead of wrapping,
// like a native select. Returns -1 when there are no options.
export function moveActiveIndex(
  key: NavigationKey,
  current: number,
  count: number,
): number {
  if (count === 0) return -1;

  switch (key) {
    case "Home":
      return 0;
    case "End":
      return count - 1;
    case "ArrowDown":
      return Math.min(Math.max(current + 1, 0), count - 1);
    case "ArrowUp":
      return current < 0 ? 0 : Math.max(current - 1, 0);
  }
}

// Type-ahead: the next option after `current` whose label starts with `char` (case-insensitive),
// wrapping round to the start, so pressing the same letter again cycles through matches.
// Returns -1 when nothing matches.
export function findOptionByFirstLetter(
  labels: ReadonlyArray<string>,
  current: number,
  char: string,
): number {
  const letter = char.toLowerCase();

  for (let step = 1; step <= labels.length; step += 1) {
    const index = (current + step) % labels.length;

    if (labels[index]?.toLowerCase().startsWith(letter)) return index;
  }

  return -1;
}
