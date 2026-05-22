/**
 * Firestore Schema: users/{userId}/requested_days/{requestId}
 *
 * Stores individual days a user has requested off (approved or pending).
 * These are deducted from vacation_residue when computing Real Availability.
 *
 * Fields:
 *   date      {string}  - ISO date string "YYYY-MM-DD" of the requested day.
 *   hours     {number}  - Hours to deduct (default: 8 for a full day).
 *   status    {string}  - "pending" | "approved" | "rejected"
 *   note      {string}  - Optional description.
 *   created_at {string} - ISO timestamp when the request was created.
 *
 * Example document (users/u123/requested_days/req456):
 * {
 *   date: "2026-05-20",
 *   hours: 8,
 *   status: "approved",
 *   note: "Dentist appointment",
 *   created_at: "2026-05-10T08:00:00.000Z"
 * }
 *
 * Note: Only entries with status "pending" or "approved" are counted
 * against availability. "rejected" requests are ignored.
 */

const VALID_STATUSES = ['pending', 'approved', 'rejected'];
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

/**
 * Validates a requested_day payload.
 * @param {object} data
 * @returns {{ valid: boolean, errors: string[] }}
 */
function validateRequestedDay(data) {
  const errors = [];

  if (!data.date || typeof data.date !== 'string' || !ISO_DATE_RE.test(data.date)) {
    errors.push('`date` is required and must be an ISO date string (YYYY-MM-DD).');
  }

  if (data.hours !== undefined) {
    if (typeof data.hours !== 'number' || data.hours <= 0 || data.hours > 8) {
      errors.push('`hours` must be a number between 0 (exclusive) and 8.');
    }
  }

  if (data.status !== undefined && !VALID_STATUSES.includes(data.status)) {
    errors.push(`\`status\` must be one of: ${VALID_STATUSES.join(', ')}.`);
  }

  return { valid: errors.length === 0, errors };
}

module.exports = { validateRequestedDay };
