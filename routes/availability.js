const express = require('express');
const db = require('../firebaseConfig');
const { todayISO, endOfMonthISO, currentYear, filterDatesInRange } = require('../utils/dateHelpers');

const router = express.Router();
const HOURS_PER_DAY = 8;

/**
 * GET /api/user/availability/:userId
 *
 * Calculates the Real Availability for a user by:
 *   1. Fetching their latest balance entry (vacation_residue in hours).
 *   2. Fetching the company config for the current year.
 *   3. Collecting all company-off dates (friday_off_days + fixed_closures)
 *      that fall between today and end of the current month (inclusive).
 *   4. Deducting 8 hours per company-off day.
 *   5. Deducting hours for the user's own pending/approved requested days
 *      that also fall in that same window.
 *   6. Returning net available hours and days.
 */
router.get('/:userId', async (req, res) => {
  const { userId } = req.params;

  if (!userId || userId.trim() === '') {
    return res.status(400).json({ error: '`userId` must be a non-empty string.' });
  }

  const today = todayISO();
  const endOfMonth = endOfMonthISO();
  const year = currentYear();

  try {
    // ── 1. Latest balance ────────────────────────────────────────────────────
    const balanceSnap = await db
      .collection('users')
      .doc(userId)
      .collection('balances')
      .orderBy('recorded_at', 'desc')
      .limit(1)
      .get();

    if (balanceSnap.empty) {
      return res.status(404).json({
        error: `No balance entries found for user "${userId}". Please save a monthly slip first.`,
      });
    }

    const latestBalance = balanceSnap.docs[0].data();
    const { vacation_residue } = latestBalance;

    // ── 2. Company config for current year ───────────────────────────────────
    const configDoc = await db.collection('company_config').doc(String(year)).get();

    if (!configDoc.exists) {
      return res.status(404).json({
        error: `No company config found for year ${year}. Please set it up via POST /api/admin/company-config.`,
      });
    }

    const { friday_off_days = [], fixed_closures = [] } = configDoc.data();

    // ── 3. Collect company-off dates in [today, end-of-month] ────────────────
    const fridaysInWindow = filterDatesInRange(friday_off_days, today, endOfMonth);

    const closureDatesInWindow = filterDatesInRange(
      fixed_closures.map((c) => c.date),
      today,
      endOfMonth
    );

    // Deduplicate: a date might appear in both arrays
    const companyOffDates = [...new Set([...fridaysInWindow, ...closureDatesInWindow])];
    const companyOffHours = companyOffDates.length * HOURS_PER_DAY;

    // ── 4 & 5. User requested days in [today, end-of-month] ─────────────────
    const requestedSnap = await db
      .collection('users')
      .doc(userId)
      .collection('requested_days')
      .where('status', 'in', ['pending', 'approved'])
      .get();

    const requestedDaysInWindow = requestedSnap.docs
      .map((doc) => doc.data())
      .filter((d) => d.date >= today && d.date <= endOfMonth);

    const requestedHours = requestedDaysInWindow.reduce(
      (sum, d) => sum + (typeof d.hours === 'number' ? d.hours : HOURS_PER_DAY),
      0
    );

    // ── 6. Net availability ──────────────────────────────────────────────────
    const netHours = vacation_residue - companyOffHours - requestedHours;
    const netDays = +(netHours / HOURS_PER_DAY).toFixed(2);

    return res.status(200).json({
      data: {
        userId,
        window: { from: today, to: endOfMonth },
        balance: {
          vacation_residue_hours: vacation_residue,
          balance_recorded_at: latestBalance.recorded_at,
        },
        deductions: {
          company_off_dates: companyOffDates,
          company_off_hours: companyOffHours,
          requested_days: requestedDaysInWindow.map((d) => ({
            date: d.date,
            hours: d.hours ?? HOURS_PER_DAY,
            status: d.status,
            note: d.note ?? null,
          })),
          requested_hours: requestedHours,
          total_deducted_hours: companyOffHours + requestedHours,
        },
        availability: {
          net_hours: netHours,
          net_days: netDays,
        },
      },
    });
  } catch (err) {
    console.error('Error calculating availability:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
