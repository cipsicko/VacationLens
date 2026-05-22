const express = require('express');
const db = require('../firebaseConfig');
const { validateBalance } = require('../schemas/balance');

const router = express.Router();
const USERS_COLLECTION = 'users';
const BALANCES_SUBCOLLECTION = 'balances';

/**
 * POST /api/user/balances
 * Saves a monthly slip entry under users/{userId}/balances/{auto-id}.
 *
 * Body: { userId, vacation_residue, vacation_estimate_dec, rol_residue, rol_estimate_dec }
 */
router.post('/', async (req, res) => {
  const { valid, errors } = validateBalance(req.body);
  if (!valid) {
    return res.status(400).json({ error: 'Validation failed', details: errors });
  }

  const { userId, vacation_residue, vacation_estimate_dec, rol_residue, rol_estimate_dec } =
    req.body;

  const entry = {
    userId,
    vacation_residue,
    vacation_estimate_dec,
    rol_residue,
    rol_estimate_dec,
    recorded_at: new Date().toISOString(),
  };

  try {
    const docRef = await db
      .collection(USERS_COLLECTION)
      .doc(userId)
      .collection(BALANCES_SUBCOLLECTION)
      .add(entry);

    return res.status(201).json({
      message: 'Balance entry saved successfully.',
      id: docRef.id,
      data: entry,
    });
  } catch (err) {
    console.error('Error saving balance entry:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

/**
 * GET /api/user/balances/:userId
 * Retrieves all balance entries for a user, ordered by most recent first.
 */
router.get('/:userId', async (req, res) => {
  const { userId } = req.params;

  if (!userId || userId.trim() === '') {
    return res.status(400).json({ error: '`userId` must be a non-empty string.' });
  }

  try {
    const snapshot = await db
      .collection(USERS_COLLECTION)
      .doc(userId)
      .collection(BALANCES_SUBCOLLECTION)
      .orderBy('recorded_at', 'desc')
      .get();

    if (snapshot.empty) {
      return res.status(404).json({ error: `No balance entries found for user "${userId}".` });
    }

    const entries = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
    return res.status(200).json({ data: entries });
  } catch (err) {
    console.error('Error retrieving balance entries:', err);
    return res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;
