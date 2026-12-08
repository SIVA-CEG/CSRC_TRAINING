const router = require('express').Router();
const pool = require('../db');
const auth = require('../middleware/auth');
const gateway = require('../services/gateway');
const { finalizePayment, markFailed } = require('../services/finalize');

async function ownedReg(id, userId) {
  const { rows } = await pool.query('SELECT * FROM training_registrations WHERE id=$1 AND client_id=$2', [id, userId]);
  return rows[0];
}

router.post('/initiate', auth, async (req, res) => {
  const reg = await ownedReg(req.body.registration_id, req.user.id);
  if (!reg) return res.status(404).json({ message: 'Registration not found' });
  if (reg.status === 'paid') return res.status(400).json({ message: 'Already paid' });
  const client = (await pool.query('SELECT * FROM training_clients WHERE id=$1', [req.user.id])).rows[0];
  res.json(await gateway.initiate(reg, client));
});

// DEV ONLY: simulates the bank's response
router.post('/mock/complete', auth, async (req, res) => {
  if (process.env.PAYMENT_MODE !== 'mock') return res.status(403).json({ message: 'Not available' });
  const reg = await ownedReg(req.body.registration_id, req.user.id);
  if (!reg) return res.status(404).json({ message: 'Registration not found' });
  if (req.body.outcome === 'success') {
    const upi = `MOCK${Date.now()}`;
    await finalizePayment(reg.id, { txnRef: upi, bankRef: `SBI${Math.floor(Math.random() * 1e9)}` });
  } else {
    await markFailed(reg.id);
  }
  res.json({ ok: true });
});

// Real SBIePay posts the result here (public route, no JWT).
router.post('/sbi/callback', async (_req, res) => {
  // TODO: verify the signature/checksum from SBI, look up the registration by
  // the order id, call finalizePayment() or markFailed(), then redirect:
  // res.redirect(`${process.env.CLIENT_URL}/payment/result/${reg.id}`);
  res.status(501).json({ message: 'SBIePay callback not implemented yet' });
});

module.exports = router;