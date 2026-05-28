// ============================================================
// components/UI.jsx — Reusable UI Components
// ============================================================
import { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Home, ArrowLeftRight, BarChart3, Target, Settings,
  Plus, TrendingUp, TrendingDown, DollarSign, ChevronLeft,
  CheckCircle, AlertCircle, Info, X
} from 'lucide-react';
import { ROUTES } from '../utils/constants';
import { useApp } from '../contexts/AppContext';

// ---- BOTTOM NAVIGATION ----
export function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();

  const tabs = [
    { path: ROUTES.DASHBOARD,    icon: Home,            label: 'Home' },
    { path: ROUTES.TRANSACTIONS, icon: ArrowLeftRight,  label: 'Transactions' },
    { path: ROUTES.ANALYTICS,    icon: BarChart3,       label: 'Analytics' },
    { path: ROUTES.SAVINGS,      icon: Target,          label: 'Savings' },
    { path: ROUTES.SETTINGS,     icon: Settings,        label: 'Settings' },
  ];

  return (
    <nav className="bottom-nav">
      {tabs.map(({ path, icon: Icon, label }) => {
        const active = location.pathname === path;
        return (
          <button
            key={path}
            className={`nav-item ${active ? 'active' : ''}`}
            onClick={() => navigate(path)}
          >
            <div className="nav-icon-wrap">
              <Icon size={20} className="icon" />
            </div>
            <span className="nav-label">{label}</span>
          </button>
        );
      })}
    </nav>
  );
}

// ---- FAB (Floating Action Button) ----
export function FAB() {
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();

  const actions = [
    { label: 'Add Expense', icon: TrendingDown, color: 'var(--expense)', path: ROUTES.ADD_EXPENSE },
    { label: 'Add Income',  icon: TrendingUp,   color: 'var(--income)',  path: ROUTES.ADD_INCOME  },
  ];

  return (
    <>
      {open && (
        <div className="overlay" style={{ zIndex: 80 }} onClick={() => setOpen(false)} />
      )}
      <div className="fab-container">
        {open && actions.map(({ label, icon: Icon, color, path }, i) => (
          <div
            key={label}
            className="fab-action"
            style={{ animationDelay: `${i * 60}ms` }}
            onClick={() => { setOpen(false); navigate(path); }}
          >
            <span className="fab-action-label">{label}</span>
            <button
              className="fab-action-btn"
              style={{ background: color, color: 'white' }}
            >
              <Icon size={18} />
            </button>
          </div>
        ))}
        <button className={`fab ${open ? 'open' : ''}`} onClick={() => setOpen(!open)}>
          <Plus size={24} />
        </button>
      </div>
    </>
  );
}

// ---- PAGE HEADER ----
export function PageHeader({ title, showBack, rightAction, subtitle }) {
  const navigate = useNavigate();
  return (
    <div className="page-header animate-fade">
      {showBack && (
        <button className="btn-icon" onClick={() => navigate(-1)}>
          <ChevronLeft size={20} />
        </button>
      )}
      <div style={{ flex: 1 }}>
        <div className="page-title">{title}</div>
        {subtitle && <div className="text-sm text-secondary">{subtitle}</div>}
      </div>
      {rightAction}
    </div>
  );
}

// ---- TOAST NOTIFICATION ----
export function Toast() {
  const { toast } = useApp();
  if (!toast) return null;

  const icons = {
    success: <CheckCircle size={18} color="var(--income)" />,
    error:   <AlertCircle size={18} color="var(--expense)" />,
    info:    <Info        size={18} color="var(--info)"    />,
  };

  return (
    <div
      style={{
        position: 'fixed',
        top: 'calc(var(--safe-top) + 16px)',
        left: '16px', right: '16px',
        background: 'var(--bg-elevated)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-lg)',
        padding: '14px 16px',
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        zIndex: 999,
        boxShadow: 'var(--shadow-lg)',
        animation: 'slideDown 0.25s var(--ease-out)',
        maxWidth: '480px',
        margin: '0 auto',
      }}
      key={toast.id}
    >
      {icons[toast.type]}
      <span style={{ flex: 1, fontSize: '0.9rem', fontWeight: 500, color: 'var(--text-primary)' }}>
        {toast.message}
      </span>
    </div>
  );
}

// ---- LOADING SKELETON ----
export function Skeleton({ count = 3 }) {
  return (
    <div className="flex-col gap-sm" style={{ padding: '0 16px' }}>
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="skeleton skeleton-card" />
      ))}
    </div>
  );
}

// ---- EMPTY STATE ----
export function EmptyState({ emoji = '📭', title, description, action }) {
  return (
    <div className="empty-state animate-fade">
      <div className="empty-icon">{emoji}</div>
      <div className="empty-title">{title}</div>
      {description && <p className="empty-desc">{description}</p>}
      {action}
    </div>
  );
}

// ---- BOTTOM SHEET ----
export function BottomSheet({ open, onClose, title, children }) {
  if (!open) return null;
  return (
    <>
      <div className="overlay" onClick={onClose} />
      <div className="bottom-sheet">
        <div className="sheet-handle" />
        {title && (
          <div className="flex items-center justify-between mb-md">
            <h3 style={{ margin: 0 }}>{title}</h3>
            <button className="btn-icon btn-sm" onClick={onClose}><X size={18} /></button>
          </div>
        )}
        {children}
      </div>
    </>
  );
}

// ---- PROGRESS BAR ----
export function ProgressBar({ percent, showLabel = false }) {
  const status = percent < 70 ? 'safe' : percent < 90 ? 'warn' : 'danger';
  return (
    <div>
      <div className="progress-bar">
        <div
          className={`progress-fill ${status}`}
          style={{ width: `${Math.min(percent, 100)}%` }}
        />
      </div>
      {showLabel && (
        <div className="flex justify-between mt-sm">
          <span className={`text-xs font-bold ${status === 'safe' ? 'text-income' : status === 'warn' ? 'text-accent' : 'text-expense'}`}>
            {Math.round(percent)}% used
          </span>
        </div>
      )}
    </div>
  );
}

// ---- SUMMARY CARD ----
export function SummaryCard({ label, amount, icon: Icon, type, currency = '₹' }) {
  const [displayed, setDisplayed] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = amount;
    if (end === 0) { setDisplayed(0); return; }
    const step = end / 30;
    const timer = setInterval(() => {
      start += step;
      if (start >= end) { setDisplayed(end); clearInterval(timer); }
      else setDisplayed(Math.round(start));
    }, 20);
    return () => clearInterval(timer);
  }, [amount]);

  const colors = { income: 'var(--income)', expense: 'var(--expense)', savings: 'var(--info)', budget: 'var(--accent)' };

  return (
    <div className={`summary-card ${type}`}>
      <div className="flex items-center gap-sm mb-sm">
        <div style={{
          width: 32, height: 32, borderRadius: 'var(--radius-sm)',
          background: `${colors[type]}22`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Icon size={16} color={colors[type]} />
        </div>
        <span className="text-xs font-bold" style={{ color: colors[type], textTransform: 'uppercase', letterSpacing: '0.05em' }}>
          {label}
        </span>
      </div>
      <div className="font-display font-bold" style={{ fontSize: '1.1rem', color: 'var(--text-primary)', animation: 'countUp 0.4s var(--ease-out)' }}>
        {currency}{displayed.toLocaleString('en-IN')}
      </div>
    </div>
  );
}

// ---- TOGGLE SWITCH ----
export function Toggle({ checked, onChange, label }) {
  return (
    <div className="flex items-center justify-between" style={{ gap: '12px' }}>
      {label && <span className="settings-label" style={{ textTransform: 'none', letterSpacing: 0, fontSize: '0.9375rem', fontWeight: 500, color: 'var(--text-primary)' }}>{label}</span>}
      <label className="toggle">
        <input type="checkbox" checked={checked} onChange={e => onChange(e.target.checked)} />
        <div className="toggle-track" />
        <div className="toggle-thumb" />
      </label>
    </div>
  );
}
