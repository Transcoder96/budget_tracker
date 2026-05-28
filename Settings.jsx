// ============================================================
// pages/Settings.jsx
// ============================================================
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  User, Palette, Bell, Shield, Download, Trash2,
  ChevronRight, LogOut, Info, Globe, Lock, Moon, Sun,
} from 'lucide-react';
import { SettingsDB, UserDB, ExportDB, TransactionDB } from '../utils/db';
import { CURRENCIES, ROUTES } from '../utils/constants';
import { useApp } from '../contexts/AppContext';
import { PageHeader, Toggle, BottomSheet } from '../components/UI';

export default function Settings() {
  const navigate = useNavigate();
  const { user, settings, updateSettings, logout, showToast } = useApp();

  const [showProfileSheet,  setShowProfileSheet]  = useState(false);
  const [showCurrencySheet, setShowCurrencySheet] = useState(false);
  const [showPinSheet,      setShowPinSheet]      = useState(false);
  const [showAbout,         setShowAbout]         = useState(false);

  const [editName,  setEditName]  = useState(user?.name  || '');
  const [editEmail, setEditEmail] = useState(user?.email || '');

  const [pin1, setPin1] = useState('');
  const [pin2, setPin2] = useState('');
  const [pinStep, setPinStep] = useState(1); // 1=set, 2=confirm

  const handleThemeToggle = (isDark) => {
    updateSettings({ theme: isDark ? 'dark' : 'light' });
  };

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to log out?')) {
      logout();
      navigate(ROUTES.LOGIN, { replace: true });
    }
  };

  const handleExportCSV = () => {
    const txs = TransactionDB.getAll();
    if (txs.length === 0) { showToast('No transactions to export', 'info'); return; }
    const csv = ExportDB.exportCSV(txs);
    const date = new Date().toISOString().split('T')[0];
    ExportDB.downloadCSV(csv, `prishika_transactions_${date}.csv`);
    showToast('CSV exported successfully! 📊', 'success');
  };

  const handleClearData = () => {
    if (window.confirm('This will delete ALL your data. Are you absolutely sure?')) {
      ExportDB.clearAll();
      logout();
      navigate(ROUTES.LOGIN, { replace: true });
      showToast('All data cleared', 'info');
    }
  };

  const handleSaveProfile = () => {
    if (!editName.trim()) { showToast('Name cannot be empty', 'error'); return; }
    UserDB.update(user.id, { name: editName.trim(), email: editEmail.trim() });
    setShowProfileSheet(false);
    showToast('Profile updated! ✅', 'success');
    window.location.reload();
  };

  const handleSetPin = () => {
    if (pinStep === 1) {
      if (pin1.length < 4) { showToast('PIN must be at least 4 digits', 'error'); return; }
      setPinStep(2);
    } else {
      if (pin1 !== pin2) {
        showToast('PINs do not match', 'error');
        setPin2(''); setPinStep(1); setPin1('');
        return;
      }
      updateSettings({ appLock: true, pin: pin1 });
      setShowPinSheet(false);
      setPin1(''); setPin2(''); setPinStep(1);
      showToast('App PIN set! 🔐', 'success');
    }
  };

  const handleDisablePin = () => {
    updateSettings({ appLock: false, pin: null });
    showToast('App lock disabled', 'info');
  };

  const Section = ({ title, children }) => (
    <div className="settings-section">
      {title && (
        <div style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--text-muted)', letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '8px', paddingLeft: '4px' }}>
          {title}
        </div>
      )}
      <div className="settings-group">{children}</div>
    </div>
  );

  const Item = ({ icon: Icon, iconBg, label, value, onClick, right, danger }) => (
    <div className="settings-item" onClick={onClick} style={danger ? { cursor: 'pointer' } : {}}>
      <div className="settings-icon" style={{ background: iconBg || 'var(--bg-elevated)' }}>
        <Icon size={17} color={danger ? 'var(--expense)' : 'var(--text-secondary)'} />
      </div>
      <span className="settings-label" style={danger ? { color: 'var(--expense)' } : {}}>
        {label}
      </span>
      {value && <span className="settings-value">{value}</span>}
      {right || <ChevronRight size={16} color="var(--text-muted)" />}
    </div>
  );

  return (
    <>
      <div className="page-container" style={{ paddingTop: 'calc(var(--safe-top))' }}>
        <PageHeader title="Settings" />

        <div style={{ padding: '0 16px' }}>
          {/* ---- PROFILE CARD ---- */}
          <div
            className="card"
            style={{ marginBottom: '20px', cursor: 'pointer' }}
            onClick={() => setShowProfileSheet(true)}
          >
            <div className="flex items-center gap-md">
              <div style={{
                width: 56, height: 56, borderRadius: '50%',
                background: 'linear-gradient(135deg, var(--primary), #00896A)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.5rem', fontWeight: 800, color: '#0A0C10',
                fontFamily: 'var(--font-display)',
                flexShrink: 0,
              }}>
                {user?.name?.charAt(0)?.toUpperCase() || '?'}
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)' }}>
                  {user?.name || 'User'}
                </div>
                <div className="text-sm text-muted" style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {user?.email || user?.phone || ''}
                </div>
              </div>
              <ChevronRight size={18} color="var(--text-muted)" />
            </div>
          </div>

          {/* ---- APPEARANCE ---- */}
          <Section title="Appearance">
            <div className="settings-item">
              <div className="settings-icon" style={{ background: 'rgba(245,158,11,0.15)' }}>
                {settings.theme === 'dark' ? <Moon size={17} color="var(--accent)" /> : <Sun size={17} color="var(--accent)" />}
              </div>
              <span className="settings-label">Dark Mode</span>
              <Toggle
                checked={settings.theme === 'dark'}
                onChange={(v) => handleThemeToggle(v)}
              />
            </div>
          </Section>

          {/* ---- PREFERENCES ---- */}
          <Section title="Preferences">
            <Item
              icon={Globe}
              iconBg="rgba(96,165,250,0.15)"
              label="Currency"
              value={`${settings.currency || '₹'} (${settings.currencyCode || 'INR'})`}
              onClick={() => setShowCurrencySheet(true)}
            />
            <div className="settings-item">
              <div className="settings-icon" style={{ background: 'rgba(0,212,170,0.15)' }}>
                <Bell size={17} color="var(--primary)" />
              </div>
              <span className="settings-label">Notifications</span>
              <Toggle
                checked={settings.notifications !== false}
                onChange={(v) => updateSettings({ notifications: v })}
              />
            </div>
          </Section>

          {/* ---- SECURITY ---- */}
          <Section title="Security">
            <Item
              icon={Lock}
              iconBg="rgba(139,92,246,0.15)"
              label="App Lock (PIN)"
              value={settings.appLock ? 'Enabled' : 'Disabled'}
              onClick={() => settings.appLock ? handleDisablePin() : setShowPinSheet(true)}
            />
          </Section>

          {/* ---- DATA ---- */}
          <Section title="Data">
            <Item
              icon={Download}
              iconBg="rgba(16,185,129,0.15)"
              label="Export as CSV"
              onClick={handleExportCSV}
            />
            <Item
              icon={Trash2}
              iconBg="rgba(244,63,94,0.1)"
              label="Clear All Data"
              danger
              onClick={handleClearData}
            />
          </Section>

          {/* ---- ABOUT ---- */}
          <Section title="About">
            <Item
              icon={Info}
              iconBg="rgba(96,165,250,0.15)"
              label="About App"
              value="v1.0.0"
              onClick={() => setShowAbout(true)}
            />
            <Item
              icon={LogOut}
              iconBg="rgba(244,63,94,0.1)"
              label="Log Out"
              danger
              onClick={handleLogout}
            />
          </Section>
        </div>
      </div>

      {/* ---- EDIT PROFILE SHEET ---- */}
      <BottomSheet open={showProfileSheet} onClose={() => setShowProfileSheet(false)} title="Edit Profile">
        <div className="flex-col gap-md">
          <div className="input-group">
            <label className="input-label">Full Name</label>
            <input className="input-field" value={editName} onChange={e => setEditName(e.target.value)} placeholder="Your name" />
          </div>
          <div className="input-group">
            <label className="input-label">Email</label>
            <input className="input-field" type="email" value={editEmail} onChange={e => setEditEmail(e.target.value)} placeholder="Email address" />
          </div>
          <button className="btn btn-primary btn-lg" onClick={handleSaveProfile}>
            💾 Save Changes
          </button>
        </div>
      </BottomSheet>

      {/* ---- CURRENCY SHEET ---- */}
      <BottomSheet open={showCurrencySheet} onClose={() => setShowCurrencySheet(false)} title="Select Currency">
        <div className="flex-col gap-sm">
          {CURRENCIES.map(cur => (
            <button
              key={cur.code}
              className="settings-item"
              style={{
                borderRadius: 'var(--radius-md)',
                border: settings.currencyCode === cur.code
                  ? '1.5px solid var(--primary)' : '1.5px solid var(--border)',
                background: settings.currencyCode === cur.code ? 'var(--primary-dim)' : 'var(--bg-elevated)',
                cursor: 'pointer',
              }}
              onClick={() => {
                updateSettings({ currency: cur.symbol, currencyCode: cur.code });
                setShowCurrencySheet(false);
                showToast(`Currency set to ${cur.name}`, 'success');
              }}
            >
              <div className="settings-icon" style={{ background: 'transparent', fontSize: '1.2rem' }}>
                {cur.symbol}
              </div>
              <span className="settings-label">{cur.name}</span>
              <span className="settings-value">{cur.code}</span>
              {settings.currencyCode === cur.code && <span style={{ color: 'var(--primary)', fontSize: '1rem' }}>✓</span>}
            </button>
          ))}
        </div>
      </BottomSheet>

      {/* ---- PIN SETUP SHEET ---- */}
      <BottomSheet
        open={showPinSheet}
        onClose={() => { setShowPinSheet(false); setPin1(''); setPin2(''); setPinStep(1); }}
        title={pinStep === 1 ? 'Set New PIN' : 'Confirm PIN'}
      >
        <div className="flex-col gap-lg" style={{ alignItems: 'center' }}>
          <p className="text-secondary" style={{ textAlign: 'center', fontSize: '0.875rem' }}>
            {pinStep === 1 ? 'Enter a 4–6 digit PIN to lock your app' : 'Re-enter your PIN to confirm'}
          </p>
          {/* PIN dots */}
          <div className="flex gap-md">
            {Array.from({ length: 6 }).map((_, i) => (
              <div
                key={i}
                className={`pin-dot ${(pinStep === 1 ? pin1 : pin2).length > i ? 'filled' : ''}`}
              />
            ))}
          </div>
          <input
            className="input-field"
            type="password"
            inputMode="numeric"
            maxLength={6}
            value={pinStep === 1 ? pin1 : pin2}
            onChange={e => pinStep === 1 ? setPin1(e.target.value.replace(/\D/g, '')) : setPin2(e.target.value.replace(/\D/g, ''))}
            placeholder="Enter PIN"
            style={{ textAlign: 'center', letterSpacing: '0.5em', fontSize: '1.5rem', width: '100%' }}
            autoFocus
          />
          <button className="btn btn-primary btn-lg w-full" onClick={handleSetPin}>
            {pinStep === 1 ? 'Next →' : '🔐 Set PIN'}
          </button>
        </div>
      </BottomSheet>

      {/* ---- ABOUT SHEET ---- */}
      <BottomSheet open={showAbout} onClose={() => setShowAbout(false)} title="About App">
        <div className="flex-col gap-md" style={{ alignItems: 'center', textAlign: 'center', padding: '16px 0' }}>
          <div style={{
            width: 72, height: 72, borderRadius: 'var(--radius-xl)',
            background: 'linear-gradient(135deg, var(--primary), #00896A)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '2rem',
            boxShadow: 'var(--shadow-glow)',
          }}>
            💰
          </div>
          <div>
            <h3 style={{ marginBottom: '4px' }}>Prishika Budget Tracker</h3>
            <p className="text-sm text-muted">Version 1.0.0</p>
          </div>
          <p className="text-secondary" style={{ fontSize: '0.875rem', maxWidth: '260px', lineHeight: 1.6 }}>
            A smart, offline-first personal finance app. Track Smart. Save More.
          </p>
          <div className="divider w-full" />
          <p className="text-xs text-muted">
            Built with React + Capacitor · All data stored locally · 100% Private
          </p>
        </div>
      </BottomSheet>
    </>
  );
}
