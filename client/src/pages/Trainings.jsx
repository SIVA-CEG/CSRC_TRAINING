import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarDays, MapPin, Clock } from 'lucide-react';
import api, { fmtDate, inr, errMsg } from '../api';

export default function Trainings() {
  const [list, setList] = useState([]);
  const [q, setQ] = useState('');
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/trainings').then((r) => setList(r.data)).catch((e) => setErr(errMsg(e))).finally(() => setLoading(false));
  }, []);

  const shown = list.filter((t) => (t.title + t.category).toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <div className="page-head">
        <div><h1>Trainings offered</h1><p className="muted">Pick a programme to see details and register.</p></div>
        <input className="search" placeholder="Search trainings…" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {err && <div className="alert">{err}</div>}
      {loading ? <p className="muted">Loading…</p> : shown.length === 0 ? <p className="muted">No trainings found.</p> : (
        <div className="cards">
          {shown.map((t) => (
            <Link to={`/trainings/${t.id}`} className="tcard" key={t.id}>
              <div className="row between">
                <span className="chip">{t.category}</span>
                <span className="chip soft">{t.mode}</span>
              </div>
              <h3>{t.title}</h3>
              <p className="muted clamp">{t.description}</p>
              <div className="meta"><CalendarDays size={15} /> {fmtDate(t.start_date)} – {fmtDate(t.end_date)}</div>
              <div className="meta"><Clock size={15} /> {t.duration_text}</div>
              <div className="meta"><MapPin size={15} /> {t.venue}</div>
              <div className="row between foot">
                <b className="fee">{inr(t.fee)}</b>
                <small className={t.seats_left < 6 ? 'warn' : 'muted'}>{t.seats_left} seats left</small>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}