/**
 * Number/currency formatting helpers.
 *
 * These deliberately pin the locale to `en-US`. A bare `value.toLocaleString()`
 * uses whatever locale the *viewer's* browser reports, so the same USD figure
 * renders as `1,00,000` on an en-IN machine and `100,000` on an en-US one.
 * The app's figures are USD, so the grouping must be US-style everywhere
 * regardless of who is looking at the screen.
 */
const LOCALE = 'en-US';

/** Thousands-grouped integer, e.g. 100000 -> "100,000". Not currency-prefixed. */
export function formatNumber(
  value: number | null | undefined,
  options: Intl.NumberFormatOptions = {},
): string {
  if (value == null || !Number.isFinite(value)) return '0';
  return value.toLocaleString(LOCALE, options);
}

/** USD amount with a leading `$`, e.g. 100000 -> "$100,000". */
export function formatUSD(
  value: number | null | undefined,
  options: Intl.NumberFormatOptions = {},
): string {
  if (value == null || !Number.isFinite(value)) return '$0';
  return `$${value.toLocaleString(LOCALE, options)}`;
}

/** USD with exactly two decimals, e.g. 660 -> "$660.00". */
export function formatUSDPrecise(value: number | null | undefined): string {
  return formatUSD(value, { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

/**
 * Dates/times are pinned to `en-US` for the same reason as the numbers above:
 * the viewer's browser locale would otherwise decide the ordering and the
 * 12h/24h clock, so the same project would read "Sep 24" for one person and
 * "24 Sept" for another.
 */

/** Short date, e.g. "Sep 24". */
export function formatShortDate(value: string | number | Date): string {
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString(LOCALE, { month: 'short', day: 'numeric' });
}

/** Short 12-hour time, e.g. "11:32 AM". */
export function formatShortTime(value: string | number | Date): string {
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleTimeString(LOCALE, { hour: '2-digit', minute: '2-digit' });
}
