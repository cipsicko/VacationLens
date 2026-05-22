/**
 * Date utility helpers — all logic operates on plain "YYYY-MM-DD" strings
 * to avoid timezone drift from Date objects.
 */

/** Returns today's date as "YYYY-MM-DD" in local time. */
function todayISO() {
  return toISO(new Date());
}

/** Returns the last day of the current month as "YYYY-MM-DD". */
function endOfMonthISO() {
  const d = new Date();
  return toISO(new Date(d.getFullYear(), d.getMonth() + 1, 0));
}

/** Returns the current calendar year as a number. */
function currentYear() {
  return new Date().getFullYear();
}

/** Formats a Date to "YYYY-MM-DD". */
function toISO(date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

/**
 * Returns true if dateStr falls within [start, end] inclusive.
 * All args are "YYYY-MM-DD" — lexicographic comparison is safe for ISO dates.
 */
function isBetween(dateStr, start, end) {
  return dateStr >= start && dateStr <= end;
}

/**
 * Filters an array of ISO date strings to those within [start, end].
 * @param {string[]} dates
 * @param {string} start
 * @param {string} end
 * @returns {string[]}
 */
function filterDatesInRange(dates, start, end) {
  return dates.filter((d) => isBetween(d, start, end));
}

module.exports = { todayISO, endOfMonthISO, currentYear, filterDatesInRange };
