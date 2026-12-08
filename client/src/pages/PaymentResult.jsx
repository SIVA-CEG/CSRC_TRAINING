import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, XCircle, Clock } from 'lucide-react';
import api, { openPdf, inr, fmtDate, errMsg } from '../api';

export default function PaymentResult() {
  const { id } = useParams();
  const [r, setR] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => { api.get(`/registrations/${id}`).then((x) => setR(x.data)).catch((e) => setErr(errMsg(e))); }, [id]);

  if (err) return <div className="alert">{err}</div>;
  if (!r) return <p className="muted">Loading…</p>;

  return (
    <div className="panel narrow center">
      {r.status === 'paid' && (<>
        <CheckCircle2 size={56} color="#16a34a" />
        <h2>Registration confirmed</h2>
        <p className="muted">You are registered for <b>{r.title}</b>.</p>
        <div className="kv"><span>Ticket No</span><b>{r.ticket_no}</b></div>
        <div className="kv"><span>Receipt No</span><b>{r.receipt_no}</b></div>
        <div className="kv"><span>Amount</span><b>{inr(r.amount)}</b></div>
        <div className="kv"><span>Dates</span><b>{fmtDate(r.start_date)} – {fmtDate(r.end_date)}</b></div>
        <div className="row gap">
          <button className="btn primary full" onClick={() => openPdf(`/registrations/${id}/ticket`)}>Download ticket</button>
          <button className="btn ghost full" onClick={() => openPdf(`/registrations/${id}/receipt`)}>Download receipt</button>
        </div>
      </>)}
      {r.status === 'failed' && (<>
        <XCircle size={56} color="#dc2626" />
        <h2>Payment failed</h2>
        <p className="muted">Your payment was not completed. No ticket was issued.</p>
        <Link className="btn primary" to={`/trainings/${r.training_id}`}>Try again</Link>
      </>)}
      {r.status === 'pending' && (<>
        <Clock size={56} color="#d97706" />
        <h2>Payment pending</h2>
        <p className="muted">We have not received confirmation yet. Check My Registrations in a few minutes.</p>
      </>)}
      {r.status === 'refund_pending' && (<>
        <Clock size={56} color="#d97706" />
        <h2>Seats filled up</h2>
        <p className="muted">Your payment was received but the last seat was taken. The CSRC office will refund you. Quote ref {r.txn_ref}.</p>
      </>)}
    </div>
  );
}