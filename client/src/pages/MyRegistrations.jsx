import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { openPdf, inr, fmtDate, errMsg } from '../api';

export default function MyRegistrations() {
  const [rows, setRows] = useState([]);
  const [err, setErr] = useState('');
  useEffect(() => { api.get('/registrations/mine').then((r) => setRows(r.data)).catch((e) => setErr(errMsg(e))); }, []);

  return (
    <>
      <div className="page-head"><div><h1>My registrations</h1><p className="muted">Your trainings, tickets and receipts.</p></div></div>
      {err && <div className="alert">{err}</div>}
      {rows.length === 0 ? <p className="muted">Nothing yet. <Link to="/trainings">Browse trainings</Link></p> : (
        <div className="panel table-wrap">
          <table>
            <thead><tr><th>Training</th><th>Dates</th><th>Amount</th><th>Status</th><th>Documents</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.id}>
                  <td><b>{r.title}</b><br /><small className="muted">{r.reg_no}</small></td>
                  <td>{fmtDate(r.start_date)} – {fmtDate(r.end_date)}</td>
                  <td>{inr(r.amount)}</td>
                  <td><span className={`status ${r.status}`}>{r.status.replace('_', ' ')}</span></td>
                  <td>
                    {r.status === 'paid' ? (
                      <div className="row gap">
                        <button className="btn sm primary" onClick={() => openPdf(`/registrations/${r.id}/ticket`)}>Ticket</button>
                        <button className="btn sm ghost" onClick={() => openPdf(`/registrations/${r.id}/receipt`)}>Receipt</button>
                      </div>
                    ) : r.status === 'pending' || r.status === 'failed'
                      ? <Link className="btn sm ghost" to={`/trainings/${r.training_id}`}>Complete payment</Link> : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}