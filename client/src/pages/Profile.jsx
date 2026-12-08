import { useAuth } from '../context/AuthContext';

export default function Profile() {
  const { user } = useAuth();
  const rows = [['Name', user.name], ['Email', user.email], ['Phone', user.phone], ['Organization', user.organization], ['Designation', user.designation]];
  return (
    <>
      <div className="page-head"><div><h1>My profile</h1></div></div>
      <div className="panel narrow">
        {rows.map(([k, v]) => <div className="kv" key={k}><span>{k}</span><b>{v || '-'}</b></div>)}
      </div>
    </>
  );
}