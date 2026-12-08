const pool = require('../db');

// Marks a registration as paid, takes a seat, and generates receipt + ticket numbers.
// Safe to call twice (idempotent), so a repeated gateway callback does no harm.
async function finalizePayment(regId, { txnRef, bankRef } = {}) {
  const c = await pool.connect();
  try {
    await c.query('BEGIN');
    const reg = (await c.query('SELECT * FROM training_registrations WHERE id=$1 FOR UPDATE', [regId])).rows[0];
    if (!reg) throw new Error('Registration not found');
    if (reg.status === 'paid') { await c.query('COMMIT'); return reg; }

    const t = (await c.query('SELECT * FROM trainings WHERE id=$1 FOR UPDATE', [reg.training_id])).rows[0];
    if (t.seats_taken >= t.seats_total) {
      // money received but no seat left -> office must refund
      const r = await c.query(
        `UPDATE training_registrations SET status='refund_pending', txn_ref=$2, bank_ref=$3 WHERE id=$1 RETURNING *`,
        [regId, txnRef || null, bankRef || null]);
      await c.query('COMMIT');
      return r.rows[0];
    }

    const yr = new Date().getFullYear();
    const rc = (await c.query(`SELECT nextval('training_receipt_seq') AS n`)).rows[0].n;
    const tk = (await c.query(`SELECT nextval('training_ticket_seq') AS n`)).rows[0].n;
    const receiptNo = `TRG-RC-${yr}-${String(rc).padStart(5, '0')}`;
    const ticketNo = `TRG-TK-${yr}-${String(tk).padStart(5, '0')}`;

    await c.query('UPDATE trainings SET seats_taken = seats_taken + 1 WHERE id=$1', [reg.training_id]);
    const r = await c.query(
      `UPDATE training_registrations
       SET status='paid', txn_ref=$2, bank_ref=$3, receipt_no=$4, ticket_no=$5, paid_at=now()
       WHERE id=$1 RETURNING *`,
      [regId, txnRef || null, bankRef || null, receiptNo, ticketNo]);
    await c.query('COMMIT');
    return r.rows[0];
  } catch (e) {
    await c.query('ROLLBACK');
    throw e;
  } finally {
    c.release();
  }
}

async function markFailed(regId) {
  await pool.query(`UPDATE training_registrations SET status='failed' WHERE id=$1 AND status='pending'`, [regId]);
}

module.exports = { finalizePayment, markFailed };