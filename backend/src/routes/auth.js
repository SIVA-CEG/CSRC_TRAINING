const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const pool = require('../db');
const auth = require('../middleware/auth');

const sign = (u) => jwt.sign({ id: u.id, email: u.email }, process.env.JWT_SECRET, { expiresIn: '7d' });
const pub = (u) => ({ id: u.id, name: u.name, email: u.email, phone: u.phone, organization: u.organization, designation: u.designation });

router.post('/register', async (req, res) => {
  const { name, email, phone, organization, designation, password } = req.body;
  if (!name || !email || !phone || !password) return res.status(400).json({ message: 'Name, email, phone and password are required' });
  if (password.length < 6) return res.status(400).json({ message: 'Password must be at least 6 characters' });
  if (!/^\d{10}$/.test(phone)) return res.status(400).json({ message: 'Enter a valid 10-digit phone number' });

  const exists = await pool.query('SELECT 1 FROM training_clients WHERE email=$1', [email.toLowerCase()]);
  if (exists.rowCount) return res.status(409).json({ message: 'Email is already registered' });

  const hash = await bcrypt.hash(password, 10);
  const { rows } = await pool.query(
    `INSERT INTO training_clients (name,email,phone,organization,designation,password_hash)
     VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
    [name.trim(), email.toLowerCase(), phone, organization || null, designation || null, hash]
  );
  res.status(201).json({ token: sign(rows[0]), user: pub(rows[0]) });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  const { rows } = await pool.query('SELECT * FROM training_clients WHERE email=$1', [(email || '').toLowerCase()]);
  const u = rows[0];
  if (!u || !(await bcrypt.compare(password || '', u.password_hash)))
    return res.status(401).json({ message: 'Invalid email or password' });
  res.json({ token: sign(u), user: pub(u) });
});

router.get('/me', auth, async (req, res) => {
  const { rows } = await pool.query('SELECT * FROM training_clients WHERE id=$1', [req.user.id]);
  if (!rows[0]) return res.status(401).json({ message: 'Account not found' });
  res.json(pub(rows[0]));
});

module.exports = router;