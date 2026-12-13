import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import api from '../api/axiosInstance.js';
import { useAuth } from '../context/AuthContext.jsx';

function AuthForm({ register = false }) {
  const [form, setForm] = useState({ name: '', email: '', password: '' }); const [error, setError] = useState(''); const [busy, setBusy] = useState(false);
  const { login } = useAuth(); const navigate = useNavigate(); const location = useLocation();
  async function submit(event) {
    event.preventDefault(); setError(''); setBusy(true);
    try {
      const { data } = await api.post(`/auth/${register ? 'register' : 'login'}`, form);
      login(data.data); navigate(data.data.user.role === 'admin' ? '/dashboard' : (location.state?.from?.pathname || '/dashboard'), { replace: true });
    } catch (err) { setError(err.response?.data?.errors?.[0]?.message || err.response?.data?.message || 'Could not connect. Make sure the API is running.'); }
    finally { setBusy(false); }
  }
  return <section className="auth-shell"><div className="auth-art"><div className="art-orbit orbit-one"/><div className="art-orbit orbit-two"/><div className="art-card"><span className="art-dot"/><span className="art-line long"/><span className="art-line"/><div className="art-check">✓</div></div><div className="art-note"><span>✦</span> Here to help, every step.</div></div>
    <div className="auth-panel"><p className="eyebrow">SUPPORTDESK AI</p><h1>{register ? 'A better way to get help.' : 'Welcome back.'}</h1><p className="muted">{register ? 'Create your account and we’ll get you to the right answer.' : 'Sign in to pick up where you left off.'}</p>
      <form className="form-stack auth-form" onSubmit={submit}>
        {register && <label>Your name<input autoComplete="name" placeholder="Sam Taylor" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required minLength={2} maxLength={80}/></label>}
        <label>Email address<input type="email" autoComplete="email" placeholder="you@company.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required/></label>
        <label>Password<input type="password" autoComplete={register ? 'new-password' : 'current-password'} placeholder={register ? 'At least 8 characters' : 'Your password'} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required minLength={register ? 8 : undefined}/></label>
        {error && <p className="notice notice-error">{error}</p>}<button className="button button-primary button-wide" disabled={busy}>{busy ? 'Please wait…' : register ? 'Create account' : 'Sign in'} <span>→</span></button>
      </form><p className="auth-switch">{register ? 'Already have an account?' : 'New to SupportDesk?'} <Link to={register ? '/login' : '/register'}>{register ? 'Sign in' : 'Create an account'}</Link></p>
      <p className="auth-hint">Admins: use the credentials configured in <code>server/.env</code>.</p>
    </div></section>;
}
export function LoginPage() { return <AuthForm/>; }
export function RegisterPage() { return <AuthForm register/>; }
