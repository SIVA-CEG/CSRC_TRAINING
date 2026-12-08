const router = require('express').Router();
const pool = require('../db');
const auth = require('../middleware/auth');

router.use(auth);

router.get('/', async (_req, res) => {
  const { rows } = await pool.query(
    `SELECT *, (seats_total - seats_taken) AS seats_left
     FROM trainings WHERE status='open' ORDER BY start_date ASC`
  );
  res.json(rows);
});

router.get('/:id', async (req, res) => {
  const { rows } = await pool.query(
    `SELECT *, (seats_total - seats_taken) AS seats_left FROM trainings WHERE id=$1`, [req.params.id]);
  if (!rows[0]) return res.status(404).json({ message: 'Training not found' });
  const mine = await pool.query(
    'SELECT id, status FROM training_registrations WHERE client_id=$1 AND training_id=$2',
    [req.user.id, req.params.id]);
  res.json({ ...rows[0], my_registration: mine.rows[0] || null });
});

module.exports = router;