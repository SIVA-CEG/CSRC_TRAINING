import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api, { inr, errMsg } from '../api';

export default function MockGateway() {
  const { id } = useParams();
  const nav = useNavigate();
  const [reg, setReg] = useState(null);
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => { api.get(`/registrations/${id}`).then((r) => setReg(r.data)).catch((e) => setErr(errMsg(e))); }, [id]);

  const finish = async (outcome) => {
    setBusy(true);
    try { await api.post('/payments/mock/complete', { registration_id: Number(id), outcome }); nav(`/payment/result/${id}`); }
    catch (e) { setErr(errMsg(e)); setBusy(false); }
  };

  if (!reg) return err ? <div className="alert">{err}</div> : <p className="muted">Loading…</p>;
  return (
    <div className="panel narrow">
      <div className="alert info">TEST MODE – this simulates the SBI Secure UPI page. No real money is charged.</div>
      <h2>SBI Secure Payment (UPI)</h2>
      <div className="kv"><span>Training</span><b>{reg.title}</b></div>
      <div className="kv"><span>Registration</span><b>{reg.reg_no}</b></div>
      <div className="kv"><span>Amount</span><b>{inr(reg.amount)}</b></div>
      {err && <div className="alert">{err}</div>}
      <div className="row gap">
        <button className="btn success full" disabled={busy} onClick={() => finish('success')}>Simulate success</button>
        <button className="btn danger full" disabled={busy} onClick={() => finish('failure')}>Simulate failure</button>
      </div>
    </div>
  );
}