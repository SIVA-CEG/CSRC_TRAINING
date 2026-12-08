const router = require('express').Router();
const pool = require('../db');
const auth = require('../middleware/auth');
const pdf = require('../services/pdf');
const { finalizePayment } = require('../services/finalize');

router.use(auth);

const DETAIL_SQL = `
  SELECT r.*, t.title, t.start_date, t.end_date, t.mode, t.venue, t.coordinator, t.duration_text,
         c.name AS client_name, c.email, c.phone, c.organization
  FROM training_registrations r
  JOIN trainings t ON t.id = r.training_id
  JOIN training_clients c ON c.id = r.client_id`;

router.post('/', async (req, res) => {
  const t = (await pool.query('SELECT * FROM trainings WHERE id=$1', [req.body.training_id])).rows[0];
  if (!t || t.status !== 'open') return res.status(400).json({ message: 'This training is not open for registration' });

  const existing = (await pool.query(
    'SELECT * FROM training_registrations WHERE client_id=$1 AND training_id=$2', [req.user.id, t.id])).rows[0];
  if (existing?.status === 'paid') return res.status(409).json({ message: 'You are already registered for this training', registration: existing });
  if (t.seats_taken >= t.seats_total) return res.status(400).json({ message: 'No seats available' });

  let reg;
  if (existing) {
    reg = (await pool.query(`UPDATE training_registrations SET status='pending', amount=$2 WHERE id=$1 RETURNING *`,
      [existing.id, t.fee])).rows[0];
  } else {
    const regNo = `TRG-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;
    reg = (await pool.query(
      `INSERT INTO training_registrations (reg_no, client_id, training_id, amount) VALUES ($1,$2,$3,$4) RETURNING *`,
      [regNo, req.user.id, t.id, t.fee])).rows[0];
  }

  if (Number(t.fee) === 0) reg = await finalizePayment(reg.id, { txnRef: 'FREE', bankRef: 'FREE' });
  res.status(201).json(reg);
});

router.get('/mine', async (req, res) => {
  const { rows } = await pool.query(`${DETAIL_SQL} WHERE r.client_id=$1 ORDER BY r.created_at DESC`, [req.user.id]);
  res.json(rows);
});

router.get('/:id', async (req, res) => {
  const { rows } = await pool.query(`${DETAIL_SQL} WHERE r.id=$1 AND r.client_id=$2`, [req.params.id, req.user.id]);
  if (!rows[0]) return res.status(404).json({ message: 'Registration not found' });
  res.json(rows[0]);
});

async function paidDoc(req, res) {
  const { rows } = await pool.query(`${DETAIL_SQL} WHERE r.id=$1 AND r.client_id=$2`, [req.params.id, req.user.id]);
  if (!rows[0]) { res.status(404).json({ message: 'Registration not found' }); return null; }
  if (rows[0].status !== 'paid') { res.status(400).json({ message: 'Payment not completed' }); return null; }
  return rows[0];
}

router.get('/:id/receipt', async (req, res) => {
  const d = await paidDoc(req, res); if (!d) return;
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename="${d.receipt_no}.pdf"`);
  pdf.receipt(d).pipe(res);
});

router.get('/:id/ticket', async (req, res) => {
  const d = await paidDoc(req, res); if (!d) return;
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `inline; filename="${d.ticket_no}.pdf"`);
  (await pdf.ticket(d)).pipe(res);
});

module.exports = router;