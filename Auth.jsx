// ============================================================
// pages/Auth.jsx — Login + Register
// ============================================================
import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Eye, EyeOff, Mail, Phone, Lock, User } from 'lucide-react';
import { UserDB } from '../utils/db';
import { ROUTES } from '../utils/constants';
import { useApp } from '../contexts/AppContext';

// ---- Shared Input Component ----
function FormInput({ label, type = 'text', value, onChange, placeholder, icon: Icon, error, rightAction }) {
  return (
    <div className="input-group">
      {label && <label className="input-label">{label}</label>}
      <div className="input-wrapper">
        {Icon && <Icon size={16} className="input-icon" />}
        <input
          className={`input-field ${Icon ? 'with-icon' : ''} ${error ? 'error' : ''}`}
          type={type}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
        />
        {rightAction && (
          <button type="button" className="input-icon-right" onClick={rightAction.onClick}>
            {rightAction.icon}
          </button>
        )}
      </div>
      {error && <span className="input-error">{error}</span>}
    </div>
  );
}

// ============================================================
// LOGIN PAGE
// ============================================================
export function Login() {
  const navigate = useNavigate();
  const { loadUser, refreshData, showToast } = useApp();

  const [credential, setCredential] = useState('');
  const [password, setPassword]     = useState('');
  const [showPw, setShowPw]         = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [errors, setErrors]         = useState({});
  const [loading, setLoading]       = useState(false);

  const validate = () => {
    const e = {};
    if (!credential.trim()) e.credential = 'Enter email or phone';
    if (!password)           e.password   = 'Enter password';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleLogin = () => {
    if (!validate()) return;
    setLoading(true);
    setTimeout(() => {
      const result = UserDB.login({ credential: credential.trim(), password });
      if (result.success) {
        if (rememberMe) UserDB.setRememberMe(true);
        loadUser();
        refreshData();
        navigate(ROUTES.DASHBOARD, { replace: true });
      } else {
        setErrors({ password: result.error });
        showToast(result.error, 'error');
      }
      setLoading(false);
    }, 600);
  };

  return (
    <div className="auth-screen">
      {/* Header */}
      <div style={{
        padding: 'calc(var(--safe-top) + 48px) 24px 32px',
        background: 'radial-gradient(ellipse at top, rgba(0,212,170,0.08) 0%, transparent 60%)',
      }}>
        <div style={{ fontSize: '3rem', marginBottom: '16px' }}>💰</div>
        <h1 style={{ fontSize: '1.75rem', marginBottom: '6px' }}>Welcome Back</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Sign in to Prishika Budget Tracker
        </p>
      </div>

      {/* Form */}
      <div style={{ padding: '0 24px', display: 'flex', flexDirection: 'column', gap: '16px', flex: 1 }}>
        <FormInput
          label="Email or Phone"
          value={credential}
          onChange={setCredential}
          placeholder="Enter email or phone number"
          icon={Mail}
          error={errors.credential}
        />
        <FormInput
          label="Password"
          type={showPw ? 'text' : 'password'}
          value={password}
          onChange={setPassword}
          placeholder="Enter your password"
          icon={Lock}
          error={errors.password}
          rightAction={{
            onClick: () => setShowPw(!showPw),
            icon: showPw ? <EyeOff size={16} /> : <Eye size={16} />,
          }}
        />

        {/* Remember Me + Forgot */}
        <div className="flex items-center justify-between" style={{ marginTop: '4px' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }}>
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={e => setRememberMe(e.target.checked)}
              style={{ accentColor: 'var(--primary)', width: 16, height: 16 }}
            />
            <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', fontWeight: 500 }}>
              Remember me
            </span>
          </label>
          <button
            style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer', fontFamily: 'var(--font-body)' }}
            onClick={() => showToast('Reset link sent to your email!', 'info')}
          >
            Forgot Password?
          </button>
        </div>

        {/* Login Button */}
        <button
          className="btn btn-primary btn-lg"
          onClick={handleLogin}
          disabled={loading}
          style={{ marginTop: '8px', opacity: loading ? 0.7 : 1 }}
        >
          {loading ? '⏳ Signing In...' : '🔐 Sign In'}
        </button>

        {/* Register Link */}
        <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: '24px' }}>
          Don't have an account?{' '}
          <Link to={ROUTES.REGISTER} style={{ color: 'var(--primary)', fontWeight: 700, textDecoration: 'none' }}>
            Create Account
          </Link>
        </p>
      </div>
    </div>
  );
}

// ============================================================
// REGISTER PAGE
// ============================================================
export function Register() {
  const navigate = useNavigate();
  const { loadUser, refreshData, showToast } = useApp();

  const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', confirmPassword: '' });
  const [showPw, setShowPw]     = useState(false);
  const [errors, setErrors]     = useState({});
  const [loading, setLoading]   = useState(false);

  const set = (field) => (val) => setForm(f => ({ ...f, [field]: val }));

  const validate = () => {
    const e = {};
    if (!form.name.trim())            e.name            = 'Full name is required';
    if (!form.email.includes('@'))    e.email           = 'Enter a valid email';
    if (form.phone.length < 10)       e.phone           = 'Enter a valid phone number';
    if (form.password.length < 6)     e.password        = 'Minimum 6 characters';
    if (form.password !== form.confirmPassword) e.confirmPassword = 'Passwords do not match';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleRegister = () => {
    if (!validate()) return;
    setLoading(true);
    setTimeout(() => {
      const result = UserDB.register(form);
      if (result.success) {
        UserDB.login({ credential: form.email, password: form.password });
        loadUser();
        refreshData();
        showToast('Account created successfully! 🎉', 'success');
        navigate(ROUTES.DASHBOARD, { replace: true });
      } else {
        setErrors({ email: result.error });
        showToast(result.error, 'error');
      }
      setLoading(false);
    }, 700);
  };

  return (
    <div className="auth-screen">
      {/* Header */}
      <div style={{
        padding: 'calc(var(--safe-top) + 32px) 24px 24px',
        background: 'radial-gradient(ellipse at top, rgba(0,212,170,0.06) 0%, transparent 60%)',
      }}>
        <div style={{ fontSize: '2.5rem', marginBottom: '12px' }}>✨</div>
        <h1 style={{ fontSize: '1.75rem', marginBottom: '6px' }}>Create Account</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
          Start your financial journey with Prishika
        </p>
      </div>

      {/* Form */}
      <div style={{ padding: '0 24px 32px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
        <FormInput label="Full Name" value={form.name} onChange={set('name')}
          placeholder="Your full name" icon={User} error={errors.name} />
        <FormInput label="Email" type="email" value={form.email} onChange={set('email')}
          placeholder="your@email.com" icon={Mail} error={errors.email} />
        <FormInput label="Phone Number" type="tel" value={form.phone} onChange={set('phone')}
          placeholder="+91 9999999999" icon={Phone} error={errors.phone} />
        <FormInput
          label="Password"
          type={showPw ? 'text' : 'password'}
          value={form.password}
          onChange={set('password')}
          placeholder="Min. 6 characters"
          icon={Lock}
          error={errors.password}
          rightAction={{
            onClick: () => setShowPw(!showPw),
            icon: showPw ? <EyeOff size={16} /> : <Eye size={16} />,
          }}
        />
        <FormInput
          label="Confirm Password"
          type="password"
          value={form.confirmPassword}
          onChange={set('confirmPassword')}
          placeholder="Re-enter password"
          icon={Lock}
          error={errors.confirmPassword}
        />

        <button
          className="btn btn-primary btn-lg"
          onClick={handleRegister}
          disabled={loading}
          style={{ marginTop: '8px', opacity: loading ? 0.7 : 1 }}
        >
          {loading ? '⏳ Creating Account...' : '🚀 Create Account'}
        </button>

        <p style={{ textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
          Already have an account?{' '}
          <Link to={ROUTES.LOGIN} style={{ color: 'var(--primary)', fontWeight: 700, textDecoration: 'none' }}>
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
}
