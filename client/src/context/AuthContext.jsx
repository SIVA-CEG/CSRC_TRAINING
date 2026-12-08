import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api';

const Ctx = createContext(null);
export const useAuth = () => useContext(Ctx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(!!localStorage.getItem('trg_token'));

  useEffect(() => {
    if (!localStorage.getItem('trg_token')) return;
    api.get('/auth/me').then((r) => setUser(r.data)).catch(() => localStorage.removeItem('trg_token')).finally(() => setLoading(false));
  }, []);

  const authenticate = (data) => {
    localStorage.setItem('trg_token', data.token);
    setUser(data.user);
  };
  const login = async (email, password) => authenticate((await api.post('/auth/login', { email, password })).data);
  const register = async (form) => authenticate((await api.post('/auth/register', form)).data);
  const logout = () => { localStorage.removeItem('trg_token'); setUser(null); };

  return <Ctx.Provider value={{ user, loading, login, register, logout }}>{children}</Ctx.Provider>;
}