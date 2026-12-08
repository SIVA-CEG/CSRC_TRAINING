import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { GraduationCap, Ticket, User, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Layout() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const link = ({ isActive }) => 'nav-link' + (isActive ? ' active' : '');

  return (
    <div className="shell">
      <aside className="sidebar">
        <div className="brand">
          <div className="brand-mark">CSRC</div>
          <div><b>Training Portal</b><small>Anna University</small></div>
        </div>
        <nav>
          <NavLink to="/trainings" className={link}><GraduationCap size={18} /> Trainings</NavLink>
          <NavLink to="/my-registrations" className={link}><Ticket size={18} /> My Registrations</NavLink>
          <NavLink to="/profile" className={link}><User size={18} /> Profile</NavLink>
        </nav>
        <div className="sidebar-foot">
          <div className="who"><b>{user.name}</b><small>{user.email}</small></div>
          <button className="btn ghost full" onClick={() => { logout(); nav('/login'); }}><LogOut size={16} /> Logout</button>
        </div>
      </aside>
      <main className="content"><Outlet /></main>
    </div>
  );
}