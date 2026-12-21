import { useState } from 'react';
import { ArrowLeft, ArrowRight, Clock3, Eye, EyeOff } from 'lucide-react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [values, setValues] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError(''); setBusy(true);
    try {
      await login(values);
      navigate(location.state?.from?.pathname || '/dashboard', { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally { setBusy(false); }
  }

  return (
    <main className="auth-page">
      <section className="auth-art"><Link className="brand-lockup auth-brand" to="/"><span className="brand-symbol"><Clock3 size={19} /></span><span>daymark<span className="brand-period">.</span></span></Link><div className="auth-art-copy"><p className="eyebrow">A CALMER PLACE TO BEGIN</p><h1>Come back<br />to what <em>matters.</em></h1><p>Your tasks are right where you left them.</p></div><div className="auth-art-bottom"><span>MAKE SPACE FOR YOUR BEST WORK</span><span>01 — 03</span></div></section>
      <section className="auth-content"><Link className="auth-back" to="/"><ArrowLeft size={16} />Back to home</Link><div className="auth-form-wrap"><p className="eyebrow">WELCOME BACK</p><h2>Sign in to Daymark</h2><p className="auth-subtitle">Pick up where you left off.</p><form onSubmit={submit} className="auth-form">
        <label className="field">Email address<input type="email" autoComplete="email" placeholder="you@example.com" value={values.email} onChange={(event) => setValues({ ...values, email: event.target.value })} required /></label>
        <label className="field">Password<span className="password-field"><input type={showPassword ? 'text' : 'password'} autoComplete="current-password" placeholder="Your password" value={values.password} onChange={(event) => setValues({ ...values, password: event.target.value })} required /><button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="button button-primary auth-submit" type="submit" disabled={busy}>{busy ? 'Signing in…' : 'Sign in'}<ArrowRight size={17} /></button>
      </form><p className="auth-switch">New to Daymark? <Link to="/register">Create an account</Link></p></div><p className="auth-footnote">A little more focus, one day at a time.</p></section>
    </main>
  );
}