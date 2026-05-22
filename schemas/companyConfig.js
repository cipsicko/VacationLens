/**
 * Firestore Schema: company_config
 *
 * Collection: company_config
 * Document ID: <year> (e.g. "2026")
 *
 * Fields:
 *   year            {number}   - The calendar year this config applies to.
 *   friday_off_days {string[]} - ISO 8601 date strings for Fridays that are off (e.g. "2026-04-03").
 *   fixed_closures  {object[]} - Company-wide closure days.
 *     ├─ date       {string}   - ISO 8601 date string (e.g. "2026-12-25").
 *     └─ reason     {string}   - Human-readable reason (e.g. "Christmas Day").
 *   created_at      {string}   - ISO timestamp of first creation (set on POST, never updated).
 *   updated_at      {string}   - ISO timestamp of last modification.
 *
 * Example document (ID: "2026"):
 * {
 *   year: 2026,
 *   friday_off_days: ["2026-04-03", "2026-08-28"],
 *   fixed_closures: [
 *     { date: "2026-01-01", reason: "New Year's Day" },
 *     { date: "2026-12-25", reason: "Christmas Day" }
 *   ],
 *   created_at: "2026-01-10T09:00:00.000Z",
 *   updated_at: "2026-01-10T09:00:00.000Z"
 * }
 */

const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Validates a company config payload.
 * @param {object} data
 * @returns {{ valid: boolean, errors: string[] }}
 */
function validateCompanyConfig(data) {
  const errors = [];

  // year
  if (data.year === undefined || data.year === null) {
    errors.push('`year` is required.');
  } else if (!Number.isInteger(data.year) || data.year < 2000 || data.year > 2100) {
    errors.push('`year` must be an integer between 2000 and 2100.');
  }

  // friday_off_days
  if (!Array.isArray(data.friday_off_days)) {
    errors.push('`friday_off_days` must be an array.');
  } else {
    data.friday_off_days.forEach((d, i) => {
      if (typeof d !== 'string' || !ISO_DATE_RE.test(d)) {
        errors.push(`\`friday_off_days[${i}]\` must be an ISO date string (YYYY-MM-DD).`);
      }
    });
  }

  // fixed_closures
  if (!Array.isArray(data.fixed_closures)) {
    errors.push('`fixed_closures` must be an array.');
  } else {
    data.fixed_closures.forEach((item, i) => {
      if (typeof item !== 'object' || item === null) {
        errors.push(`\`fixed_closures[${i}]\` must be an object.`);
        return;
      }
      if (typeof item.date !== 'string' || !ISO_DATE_RE.test(item.date)) {
        errors.push(`\`fixed_closures[${i}].date\` must be an ISO date string (YYYY-MM-DD).`);
      }
      if (typeof item.reason !== 'string' || item.reason.trim() === '') {
        errors.push(`\`fixed_closures[${i}].reason\` must be a non-empty string.`);
      }
    });
  }

  return { valid: errors.length === 0, errors };
}

module.exports = { validateCompanyConfig };
