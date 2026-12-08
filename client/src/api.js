import axios from 'axios';

const api = axios.create({ baseURL: '/api' });

api.interceptors.request.use((c) => {
  const t = localStorage.getItem('trg_token');
  if (t) c.headers.Authorization = `Bearer ${t}`;
  return c;
});

api.interceptors.response.use(
  (r) => r,
  (e) => {
    if (e.response?.status === 401 && !location.pathname.startsWith('/login')) {
      localStorage.removeItem('trg_token');
      location.href = '/login';
    }
    return Promise.reject(e);
  }
);

export const errMsg = (e) => e.response?.data?.message || 'Something went wrong';
export const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '-';
export const inr = (n) => (Number(n) === 0 ? 'Free' : `₹${Number(n).toLocaleString('en-IN')}`);

export async function openPdf(path) {
  const r = await api.get(path, { responseType: 'blob' });
  window.open(URL.createObjectURL(r.data), '_blank');
}

export default api;