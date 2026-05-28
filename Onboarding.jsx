// ============================================================
// pages/Onboarding.jsx
// ============================================================
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../utils/constants';

const slides = [
  {
    emoji: '📊',
    gradient: 'linear-gradient(135deg, rgba(0,212,170,0.15), rgba(0,212,170,0.03))',
    title: 'Track Expenses Easily',
    description: 'Log every expense in seconds with smart categories, icons, and instant insights into your spending.',
    accent: 'var(--primary)',
  },
  {
    emoji: '🎯',
    gradient: 'linear-gradient(135deg, rgba(245,158,11,0.15), rgba(245,158,11,0.03))',
    title: 'Control Your Budget',
    description: 'Set monthly budgets, get smart alerts before you overspend, and stay in control of your finances.',
    accent: 'var(--accent)',
  },
  {
    emoji: '🚀',
    gradient: 'linear-gradient(135deg, rgba(96,165,250,0.15), rgba(96,165,250,0.03))',
    title: 'Achieve Savings Goals',
    description: 'Create savings goals for anything you dream of and watch your progress grow day by day.',
    accent: 'var(--info)',
  },
];

export default function Onboarding() {
  const [current, setCurrent] = useState(0);
  const navigate = useNavigate();

  const handleDone = () => {
    localStorage.setItem('prishika_onboarded', '1');
    navigate(ROUTES.LOGIN, { replace: true });
  };

  const handleNext = () => {
    if (current < slides.length - 1) setCurrent(c => c + 1);
    else handleDone();
  };

  const slide = slides[current];

  return (
    <div className="onboarding-screen" style={{ background: 'var(--bg-base)' }}>
      {/* Skip */}
      <div style={{
        display: 'flex',
        justifyContent: 'flex-end',
        padding: 'calc(var(--safe-top) + 16px) 16px 0',
      }}>
        <button
          onClick={handleDone}
          style={{
            background: 'none', border: 'none',
            color: 'var(--text-muted)',
            fontSize: '0.9rem', fontWeight: 600,
            cursor: 'pointer',
            fontFamily: 'var(--font-body)',
            padding: '8px 12px',
          }}
        >
          Skip
        </button>
      </div>

      {/* Slide */}
      <div
        key={current}
        className="onboard-slide"
        style={{ flex: 1, animation: 'pageIn 0.35s var(--ease-out)' }}
      >
        {/* Illustration */}
        <div
          className="onboard-illustration"
          style={{ background: slide.gradient, border: `2px solid ${slide.accent}22` }}
        >
          <span style={{ fontSize: '5rem', filter: 'drop-shadow(0 8px 16px rgba(0,0,0,0.3))' }}>
            {slide.emoji}
          </span>
          {/* Decorative rings */}
          <div style={{
            position: 'absolute',
            width: '100%', height: '100%',
            borderRadius: 'inherit',
            border: `1px solid ${slide.accent}22`,
            transform: 'scale(1.1)',
          }} />
          <div style={{
            position: 'absolute',
            width: '100%', height: '100%',
            borderRadius: 'inherit',
            border: `1px solid ${slide.accent}11`,
            transform: 'scale(1.2)',
          }} />
        </div>

        {/* Text */}
        <div style={{ maxWidth: '300px' }}>
          <h2 style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.75rem',
            fontWeight: 800,
            color: 'var(--text-primary)',
            textAlign: 'center',
            marginBottom: '12px',
            letterSpacing: '-0.02em',
          }}>
            {slide.title}
          </h2>
          <p style={{
            fontSize: '1rem',
            color: 'var(--text-secondary)',
            textAlign: 'center',
            lineHeight: 1.6,
          }}>
            {slide.description}
          </p>
        </div>
      </div>

      {/* Bottom controls */}
      <div style={{
        padding: '24px 24px',
        paddingBottom: 'calc(24px + var(--safe-bottom))',
        display: 'flex',
        flexDirection: 'column',
        gap: '24px',
        alignItems: 'center',
      }}>
        {/* Dots */}
        <div className="onboard-dots">
          {slides.map((_, i) => (
            <div
              key={i}
              className={`onboard-dot ${i === current ? 'active' : ''}`}
              onClick={() => setCurrent(i)}
            />
          ))}
        </div>

        {/* Button */}
        <button
          className="btn btn-primary btn-lg"
          onClick={handleNext}
          style={{
            background: `linear-gradient(135deg, ${slide.accent}, ${slide.accent}BB)`,
            boxShadow: `0 8px 24px ${slide.accent}44`,
            color: current === 0 ? '#0A0C10' : '#0A0C10',
          }}
        >
          {current === slides.length - 1 ? '🚀 Get Started' : 'Next →'}
        </button>
      </div>
    </div>
  );
}
