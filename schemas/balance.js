/**
 * Firestore Schema: users/{userId}/balances/{balanceId}
 *
 * Collection:    users
 * Document ID:   {userId}
 * Sub-collection: balances
 * Document ID:   auto-generated
 *
 * Fields:
 *   userId                {string}  - Reference to the owning user.
 *   vacation_residue      {number}  - Remaining vacation days carried over.
 *   vacation_estimate_dec {number}  - Estimated vacation balance at end of December.
 *   rol_residue           {number}  - Remaining ROL (recuperation) days carried over.
 *   rol_estimate_dec      {number}  - Estimated ROL balance at end of December.
 *   recorded_at           {string}  - ISO timestamp of when the slip was recorded.
 *
 * Example document (users/u123/balances/abc789):
 * {
 *   userId: "u123",
 *   vacation_residue: 5.5,
 *   vacation_estimate_dec: 2.0,
 *   rol_residue: 3.0,
 *   rol_estimate_dec: 0.5,
 *   recorded_at: "2026-05-15T14:30:00.000Z"
 * }
 */

/**
 * Validates a balance payload.
 * @param {object} data
 * @returns {{ valid: boolean, errors: string[] }}
 */
function validateBalance(data) {
  const errors = [];
  const numericFields = [
    'vacation_residue',
    'vacation_estimate_dec',
    'rol_residue',
    'rol_estimate_dec',
  ];

  if (!data.userId || typeof data.userId !== 'string' || data.userId.trim() === '') {
    errors.push('`userId` is required and must be a non-empty string.');
  }

  for (const field of numericFields) {
    if (data[field] === undefined || data[field] === null) {
      errors.push(`\`${field}\` is required.`);
    } else if (typeof data[field] !== 'number' || isNaN(data[field])) {
      errors.push(`\`${field}\` must be a number.`);
    }
  }

  return { valid: errors.length === 0, errors };
}

module.exports = { validateBalance };
