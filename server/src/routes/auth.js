import { Router } from 'express';
import { get, run } from '../db.js';
import { comparePassword, hashPassword, publicUser, signToken } from '../auth.js';
import { requireAuth } from '../middleware.js';

const router = Router();

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

router.post('/register', (req, res) => {
  const { fullName, email, mobile, password, confirmPassword } = req.body || {};

  const errors = {};
  if (!fullName || String(fullName).trim().length < 2) errors.fullName = 'Please enter your full name.';
  if (!email || !EMAIL_RE.test(String(email))) errors.email = 'Please enter a valid email address.';
  if (!mobile || !/^\d{10}$/.test(String(mobile).replace(/\D/g, ''))) errors.mobile = 'Enter a valid 10-digit mobile number.';
  if (!password || String(password).length < 6) errors.password = 'Password must be at least 6 characters.';
  if (password !== confirmPassword) errors.confirmPassword = 'Passwords do not match.';

  if (Object.keys(errors).length > 0) {
    return res.status(422).json({ message: 'Please fix the highlighted fields.', errors });
  }

  const cleanEmail = String(email).trim().toLowerCase();
  if (get('SELECT id FROM users WHERE email = ?', [cleanEmail])) {
    return res.status(409).json({ message: 'An account with this email already exists.' });
  }

  const result = run(
    'INSERT INTO users (full_name, email, mobile, password_hash, role) VALUES (?, ?, ?, ?, ?)',
    [String(fullName).trim(), cleanEmail, String(mobile).trim(), hashPassword(password), 'student']
  );

  run('INSERT INTO student_profiles (user_id, special_categories, updated_at) VALUES (?, ?, datetime(\'now\'))', [
    result.lastInsertRowid,
    '[]',
  ]);

  const user = get('SELECT * FROM users WHERE id = ?', [result.lastInsertRowid]);
  const token = signToken(user);
  res.status(201).json({ token, user: publicUser(user), message: 'Account created successfully.' });
});

router.post('/login', (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(422).json({ message: 'Email and password are required.' });
  }
  const user = get('SELECT * FROM users WHERE email = ?', [String(email).trim().toLowerCase()]);
  if (!user || !comparePassword(password, user.password_hash)) {
    return res.status(401).json({ message: 'Invalid email or password.' });
  }
  const token = signToken(user);
  res.json({ token, user: publicUser(user), message: 'Welcome back!' });
});

router.post('/forgot-password', (req, res) => {
  const { email } = req.body || {};
  if (!email) return res.status(422).json({ message: 'Please enter your email address.' });
  res.json({
    message:
      'If an account exists for this email, password reset instructions would be sent. This demo does not send real emails — please contact an administrator to reset your password.',
  });
});

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) });
});

export default router;
