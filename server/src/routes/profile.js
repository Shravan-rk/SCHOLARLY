import { Router } from 'express';
import { get } from '../db.js';
import { requireAuth } from '../middleware.js';
import { serializeProfile } from '../serialize.js';
import { computeCompletion, upsertProfile } from '../profileStore.js';

const router = Router();

router.get('/', requireAuth, (req, res) => {
  const row = get('SELECT * FROM student_profiles WHERE user_id = ?', [req.user.id]);
  res.json({ profile: serializeProfile(row), completion: computeCompletion(row) });
});

router.put('/', requireAuth, (req, res) => {
  const row = upsertProfile(req.user.id, req.body || {});
  res.json({
    profile: serializeProfile(row),
    completion: computeCompletion(row),
    message: 'Profile saved successfully.',
  });
});

export default router;
