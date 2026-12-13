import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import api from '../api/axiosInstance.js';

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('supportdesk-user') || 'null'); } catch { return null; }
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem('supportdesk-token')));
  useEffect(() => {
    if (!localStorage.getItem('supportdesk-token')) { setLoading(false); return; }
    api.get('/auth/me').then(({ data }) => setUser(data.data.user)).catch(() => {
      localStorage.removeItem('supportdesk-token'); localStorage.removeItem('supportdesk-user'); setUser(null);
    }).finally(() => setLoading(false));
  }, []);
  const login = (payload) => {
    localStorage.setItem('supportdesk-token', payload.token); localStorage.setItem('supportdesk-user', JSON.stringify(payload.user)); setUser(payload.user);
  };
  const logout = () => { localStorage.removeItem('supportdesk-token'); localStorage.removeItem('supportdesk-user'); setUser(null); };
  const value = useMemo(() => ({ user, loading, login, logout }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export const useAuth = () => useContext(AuthContext);
