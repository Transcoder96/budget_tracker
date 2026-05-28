// ============================================================
// pages/PinLock.jsx
// ============================================================
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Delete } from 'lucide-react';
import { SettingsDB, UserDB } from '../utils/db';
import { ROUTES } from '../utils/constants';
import { useApp } from '../contexts/AppContext';

export default function PinLock() {
  const navigate = useNavigate();
  const { loadUser, refreshData, logout } = useApp();

  const [input,  setInput]  = useState('');
  const [shake,  setShake]  = useState(false);
  const [error,  setError]  = useState('');

  const settings = SettingsDB.get();

  const handleKey = (key) => {
    if (input.length >= 6) return;
    const next = input + key;
    setInput(next);
    setError('');

    if (next.length >= 4 && next.length === settings.pin?.length) {
      if (next === settings.pin) {
        loadUser();
        refreshData();
        navigate(ROUTES.DASHBOARD, { replace: true });
      } else {
        setShake(true);
        setError('Incorrect PIN');
        setTimeout(() => { setShake(false); setInput(''); }, 600);
      }
    }
  };

  const handleDelete = () => setInput(i => i.slice(0, -1));

  const keys = ['1','2','3','4','5','6','7','8','9','','0','⌫'];
  const user = UserDB.getCurrentUser();

  return (
    <div style={{
      height: '100dvh',
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', justifyContent: 'center',
      background: 'var(--bg-base)',
      padding: '24px',
      gap: '32px',
    }}>
      {/* Avatar + name */}
      <div style={{ textAlign: 'center' }}>
        <div style={{
          width: 72, height: 72, borderRadius: '50%',
          background: 'linear-gradient(135deg, var(--primary), #00896A)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: '1.75rem', fontWeight: 800, color: '#0A0C10',
          fontFamily: 'var(--font-display)',
          margin: '0 auto 12px',
        }}>
          {user?.name?.charAt(0)?.toUpperCase() || '?'}
        </div>
        <h3 style={{ marginBottom: '4px' }}>{user?.name || 'Welcome back'}</h3>
        <p className="text-sm text-muted">Enter PIN to continue</p>
      </div>

      {/* PIN dots */}
      <div
        className="flex gap-md"
        style={shake ? { animation: 'shake 0.4s var(--ease-out)' } : {}}
      >
        {Array.from({ length: settings.pin?.length || 4 }).map((_, i) => (
          <div
            key={i}
            className={`pin-dot ${input.length > i ? 'filled' : ''}`}
            style={{ width: 16, height: 16 }}
          />
        ))}
      </div>

      {error && (
        <p style={{ color: 'var(--expense)', fontSize: '0.875rem', fontWeight: 600, marginTop: '-16px' }}>
          {error}
        </p>
      )}

      {/* Numpad */}
      <div className="pin-pad" style={{ width: '240px' }}>
        {keys.map((key, i) => (
          key === '' ? (
            <div key={i} />
          ) : key === '⌫' ? (
            <button key={i} className="pin-key" onClick={handleDelete}>
              <Delete size={22} />
            </button>
          ) : (
            <button key={i} className="pin-key" onClick={() => handleKey(key)}>
              {key}
            </button>
          )
        ))}
      </div>

      {/* Logout */}
      <button
        onClick={() => { logout(); navigate(ROUTES.LOGIN, { replace: true }); }}
        style={{
          background: 'none', border: 'none',
          color: 'var(--text-muted)', fontSize: '0.875rem',
          fontWeight: 600, cursor: 'pointer',
          fontFamily: 'var(--font-body)',
        }}
      >
        Use different account
      </button>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20%       { transform: translateX(-8px); }
          40%       { transform: translateX(8px); }
          60%       { transform: translateX(-6px); }
          80%       { transform: translateX(6px); }
        }
      `}</style>
    </div>
  );
}
