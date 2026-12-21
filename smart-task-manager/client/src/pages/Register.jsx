import { useState } from 'react';
import { ArrowLeft, ArrowRight, Clock3, Eye, EyeOff } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { getErrorMessage } from '../services/api';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  async function submit(event) {
    event.preventDefault();
    setError('');
    if (values.password.length < 8) return setError('Use at least 8 characters for your password.');
    if (values.password !== values.confirmPassword) return setError('Those passwords do not match.');
    setBusy(true);
    try {
      await register(values);
      navigate('/dashboard', { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally { setBusy(false); }
  }

  return (
    <main className="auth-page">
      <section className="auth-art"><Link className="brand-lockup auth-brand" to="/"><span className="brand-symbol"><Clock3 size={19} /></span><span>daymark<span className="brand-period">.</span></span></Link><div className="auth-art-copy"><p className="eyebrow">A SMALL STEP, A FRESH START</p><h1>Make a little<br />room for <em>more.</em></h1><p>Start with one task. Build a rhythm that works for you.</p></div><div className="auth-art-bottom"><span>MAKE SPACE FOR YOUR BEST WORK</span><span>02 — 03</span></div></section>
      <section className="auth-content"><Link className="auth-back" to="/"><ArrowLeft size={16} />Back to home</Link><div className="auth-form-wrap"><p className="eyebrow">YOUR WORKSPACE, YOURS</p><h2>Create your account</h2><p className="auth-subtitle">A clear head starts with a clear place.</p><form onSubmit={submit} className="auth-form">
        <label className="field">Full name<input type="text" autoComplete="name" placeholder="Your name" maxLength={80} value={values.name} onChange={(event) => setValues({ ...values, name: event.target.value })} required minLength={2} /></label>
        <label className="field">Email address<input type="email" autoComplete="email" placeholder="you@example.com" value={values.email} onChange={(event) => setValues({ ...values, email: event.target.value })} required /></label>
        <label className="field">Password<span className="password-field"><input type={showPassword ? 'text' : 'password'} autoComplete="new-password" placeholder="At least 8 characters" value={values.password} onChange={(event) => setValues({ ...values, password: event.target.value })} required minLength={8} /><button type="button" className="password-toggle" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'}>{showPassword ? <EyeOff size={17} /> : <Eye size={17} />}</button></span></label>
        <label className="field">Confirm password<input type="password" autoComplete="new-password" placeholder="Enter your password again" value={values.confirmPassword} onChange={(event) => setValues({ ...values, confirmPassword: event.target.value })} required minLength={8} /></label>
        {error && <p className="form-error" role="alert">{error}</p>}
        <button className="button button-primary auth-submit" type="submit" disabled={busy}>{busy ? 'Creating account…' : 'Create account'}<ArrowRight size={17} /></button>
      </form><p className="auth-switch">Already have an account? <Link to="/login">Sign in</Link></p></div><p className="auth-footnote">A little more focus, one day at a time.</p></section>
    </main>
  );
}