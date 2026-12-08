import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { errMsg } from '../api';

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', phone: '', organization: '', designation: '', password: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    try { await register(f); nav('/trainings'); }
    catch (x) { setErr(errMsg(x)); }
    finally { setBusy(false); }
  };

  return (
    <div className="auth-wrap">
      <form className="auth-card wide" onSubmit={submit}>
        <h1>Create your account</h1>
        <p className="muted">Register once, then enrol in any training.</p>
        {err && <div className="alert">{err}</div>}
        <div className="grid2">
          <label>Full name *<input required value={f.name} onChange={set('name')} /></label>
          <label>Phone *<input required maxLength={10} value={f.phone} onChange={set('phone')} /></label>
          <label>Email *<input type="email" required value={f.email} onChange={set('email')} /></label>
          <label>Password *<input type="password" required minLength={6} value={f.password} onChange={set('password')} /></label>
          <label>Organization / College<input value={f.organization} onChange={set('organization')} /></label>
          <label>Designation / Year<input value={f.designation} onChange={set('designation')} /></label>
        </div>
        <button className="btn primary full" disabled={busy}>{busy ? 'Creating…' : 'Register'}</button>
        <p className="muted center">Already registered? <Link to="/login">Login</Link></p>
      </form>
    </div>
  );
}