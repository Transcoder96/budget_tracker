// ============================================================
// pages/SplashScreen.jsx
// ============================================================
import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserDB, SettingsDB } from '../utils/db';
import { ROUTES } from '../utils/constants';

export default function SplashScreen() {
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(() => {
      const settings = SettingsDB.get();
      const user = UserDB.getCurrentUser();
      const onboarded = localStorage.getItem('prishika_onboarded');

      if (!onboarded) {
        navigate(ROUTES.ONBOARDING, { replace: true });
      } else if (user) {
        if (settings.appLock && settings.pin) {
          navigate(ROUTES.PIN_LOCK, { replace: true });
        } else {
          navigate(ROUTES.DASHBOARD, { replace: true });
        }
      } else {
        navigate(ROUTES.LOGIN, { replace: true });
      }
    }, 2200);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className="splash-screen">
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '24px',
        animation: 'fadeIn 0.8s var(--ease-out)',
      }}>
        {/* Logo */}
        <div className="logo-ring">
          <span style={{ fontSize: '3rem' }}>💰</span>
        </div>

        {/* App Name */}
        <div style={{ textAlign: 'center' }}>
          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.875rem',
            fontWeight: 800,
            background: 'linear-gradient(135deg, #00D4AA, #F59E0B)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            letterSpacing: '-0.02em',
            marginBottom: '6px',
          }}>
            Prishika
          </h1>
          <p style={{
            fontSize: '0.9375rem',
            color: 'var(--text-secondary)',
            fontWeight: 600,
            letterSpacing: '0.1em',
            textTransform: 'uppercase',
          }}>
            Budget Tracker
          </p>
        </div>

        {/* Tagline */}
        <p style={{
          color: 'var(--text-muted)',
          fontSize: '0.9rem',
          fontStyle: 'italic',
          animation: 'fadeIn 1.2s 0.4s both',
        }}>
          Track Smart. Save More.
        </p>
      </div>

      {/* Loading dots */}
      <div
        style={{
          position: 'absolute',
          bottom: '60px',
          display: 'flex',
          gap: '8px',
          animation: 'fadeIn 1s 0.8s both',
        }}
      >
        {[0, 1, 2].map(i => (
          <div
            key={i}
            style={{
              width: 6, height: 6,
              borderRadius: '50%',
              background: 'var(--primary)',
              opacity: 0.4,
              animation: `pulse 1.2s ${i * 0.2}s infinite`,
            }}
          />
        ))}
      </div>
    </div>
  );
}
