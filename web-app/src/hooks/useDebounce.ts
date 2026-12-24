import { useEffect, useState } from 'react';

/**
 * Delays updating a value until the user stops typing for `delayMs`.
 * Prevents unnecessary filtering/re-renders on large lists.
 */
export function useDebounce<T>(value: T, delayMs = 200): T {
  const [debounced, setDebounced] = useState<T>(value);

  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delayMs);
    return () => window.clearTimeout(timer);
  }, [value, delayMs]);

  return debounced;
}
