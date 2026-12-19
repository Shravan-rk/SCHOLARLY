import { get } from '../config/database.js';
import { serializeProfile } from '../models/serializers.js';
import { computeCompletion, upsertProfile } from '../models/profileModel.js';

export function getProfile(req, res) {
  const row = get('SELECT * FROM student_profiles WHERE user_id = ?', [req.user.id]);
  return res.json({ profile: serializeProfile(row), completion: computeCompletion(row) });
}

export function saveProfile(req, res) {
  const row = upsertProfile(req.user.id, req.body || {});
  return res.json({
    profile: serializeProfile(row),
    completion: computeCompletion(row),
    message: 'Profile saved successfully.',
  });
}
