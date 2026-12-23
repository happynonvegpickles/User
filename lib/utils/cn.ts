/**
 * Simple className merger (lightweight alternative to clsx/tailwind-merge).
 * Handles strings, undefined, false, and arrays.
 */
export function cn(...inputs: Array<string | undefined | false | null>): string {
  return inputs.filter(Boolean).join(" ");
}
