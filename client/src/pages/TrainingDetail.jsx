import { useEffect, useState } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { CalendarDays, MapPin, Clock, User, ArrowLeft } from 'lucide-react';
import api, { fmtDate, inr, errMsg } from '../api';

export default function TrainingDetail() {
  const { id } = useParams();
  const nav = useNavigate();
  const [t, setT] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get(`/trainings/${id}`).then((r) => setT(r.data)).catch((e) => setErr(errMsg(e)));
  }, [id]);

  const pay = async () => {
    setBusy(true); setErr('');
    try {
      const reg = (await api.post('/registrations', { training_id: t.id })).data;
      if (reg.status === 'paid') return nav(`/payment/result/${reg.id}`);   // free training
      const g = (await api.post('/payments/initiate', { registration_id: reg.id })).data;
      if (g.type === 'mock') nav(`/pay/mock/${reg.id}`);
      else window.location.href = g.url;                                       // real SBI redirect
    } catch (e) {
      setErr(errMsg(e));
      if (e.response?.status === 409) nav(`/payment/result/${e.response.data.registration.id}`);
    } finally { setBusy(false); }
  };

  if (err && !t) return <div className="alert">{err}</div>;
  if (!t) return <p className="muted">Loading…</p>;
  const paid = t.my_registration?.status === 'paid';

  return (
    <>
      <Link to="/trainings" className="back"><ArrowLeft size={16} /> All trainings</Link>
      <div className="detail">
        <section className="panel">
          <div className="row gap"><span className="chip">{t.category}</span><span className="chip soft">{t.mode}</span></div>
          <h1>{t.title}</h1>
          <p>{t.description}</p>
          {t.objectives && (<><h3>What you will learn</h3><ul>{t.objectives.split('\n').map((o, i) => <li key={i}>{o}</li>)}</ul></>)}
          {t.eligibility && (<><h3>Eligibility</h3><p>{t.eligibility}</p></>)}
        </section>

        <aside className="panel sticky">
          <div className="fee big">{inr(t.fee)}</div>
          <div className="meta"><CalendarDays size={16} /> {fmtDate(t.start_date)} – {fmtDate(t.end_date)}</div>
          <div className="meta"><Clock size={16} /> {t.duration_text}</div>
          <div className="meta"><MapPin size={16} /> {t.venue}</div>
          <div className="meta"><User size={16} /> {t.coordinator}</div>
          <div className="meta"><b>{t.seats_left}</b>&nbsp;of {t.seats_total} seats available</div>
          {err && <div className="alert">{err}</div>}
          {paid ? (
            <button className="btn success full" onClick={() => nav(`/payment/result/${t.my_registration.id}`)}>Registered – view ticket</button>
          ) : (
            <button className="btn primary full" disabled={busy || t.seats_left < 1} onClick={pay}>
              {t.seats_left < 1 ? 'Seats full' : busy ? 'Please wait…' : Number(t.fee) === 0 ? 'Register (Free)' : 'Register & Pay via UPI'}
            </button>
          )}
          <small className="muted center">Secure payment through SBI</small>
        </aside>
      </div>
    </>
  );
}