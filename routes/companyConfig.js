const express = require('express');
const db = require('../firebaseConfig');
const { validateCompanyConfig } = require('../schemas/companyConfig');

const router = express.Router();
const COLLECTION = 'company_config';

/**
 * POST /api/admin/company-config
 * Creates or fully replaces the company config for a given year.
 *
 * Body: { year, friday_off_days, fixed_closures }
 */
router.post('/', async (req, res) => {
  const { valid, errors } = validateCompanyConfig(req.body);
  if (!valid) {
    return res.status(400).json({ error: 'Validation failed', details: errors });
  }

  const { year, friday_off_days, fixed_closures } = req.body;
  const docRef = db.collection(COLLECTION).doc(String(year));

  try {
    const existing = await docRef.get();
    const now = new Date().toISOString();

    const payload = {
      year,
      friday_off_days,
      fixed_closures,
      updated_at: now,
      ...(existing.exists ? {} : { created_at: now }),
    };

    await docRef.set(payload, { merge: false });

    const action = existing.exists ? 'updated' : 'created';
    return res.status(existing.exists ? 200 : 201).json({
      message: `Company config for ${year} ${action} successfully.`,
      data: payload,
    });
  } catch (err) {
    console.error('Error saving company config:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * GET /api/admin/company-config/:year
 * Retrieves the company config for the given year.
 */
router.get('/:year', async (req, res) => {
  const year = parseInt(req.params.year, 10);

  if (!Number.isInteger(year) || year < 2000 || year > 2100) {
    return res.status(400).json({ error: '`year` must be an integer between 2000 and 2100.' });
  }

  try {
    const doc = await db.collection(COLLECTION).doc(String(year)).get();

    if (!doc.exists) {
      return res.status(404).json({ error: `No company config found for year ${year}.` });
    }

    return res.status(200).json({ data: doc.data() });
  } catch (err) {
    console.error('Error retrieving company config:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
