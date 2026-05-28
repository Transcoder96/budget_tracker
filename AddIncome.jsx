// ============================================================
// pages/AddIncome.jsx
// ============================================================
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check } from 'lucide-react';
import { TransactionDB } from '../utils/db';
import { INCOME_TYPES, ROUTES } from '../utils/constants';
import { useApp } from '../contexts/AppContext';
import { PageHeader } from '../components/UI';

export default function AddIncome() {
  const navigate = useNavigate();
  const { refreshData, showToast, settings } = useApp();
  const currency = settings.currency || '₹';

  const [amount,   setAmount]   = useState('');
  const [source,   setSource]   = useState('');
  const [category, setCategory] = useState('salary');
  const [date,     setDate]     = useState(new Date().toISOString().split('T')[0]);
  const [notes,    setNotes]    = useState('');
  const [errors,   setErrors]   = useState({});
  const [saved,    setSaved]    = useState(false);

  const validate = () => {
    const e = {};
    if (!amount || parseFloat(amount) <= 0) e.amount = 'Enter a valid amount';
    if (!source.trim()) e.source = 'Enter income source';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    TransactionDB.add({
      type: 'income',
      source: source.trim(),
      amount: parseFloat(amount),
      category,
      date,
      notes,
    });
    setSaved(true);
    refreshData();
    showToast('Income added! 💰', 'success');
    setTimeout(() => navigate(-1), 900);
  };

  if (saved) {
    return (
      <div style={{
        height: '100vh', display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', gap: '16px', background: 'var(--bg-base)',
      }}>
        <div style={{
          width: 80, height: 80, borderRadius: '50%',
          background: 'var(--income-dim)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          animation: 'successPop 0.5s var(--ease-spring)',
        }}>
          <Check size={40} color="var(--income)" />
        </div>
        <h3 style={{ color: 'var(--text-primary)' }}>Income Added!</h3>
      </div>
    );
  }

  return (
    <div style={{ background: 'var(--bg-base)', minHeight: '100vh', paddingBottom: '100px' }}>
      <PageHeader title="Add Income" showBack />

      {/* Amount */}
      <div style={{
        background: 'linear-gradient(180deg, rgba(16,185,129,0.06) 0%, transparent 100%)',
        padding: '8px 24px 24px',
        textAlign: 'center',
      }}>
        <p className="text-xs text-muted" style={{ letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '4px' }}>
          Amount received
        </p>
        <div className="amount-display">
          <span className="amount-currency">{currency}</span>
          <input
            className="amount-value"
            type="number"
            inputMode="decimal"
            value={amount}
            onChange={e => setAmount(e.target.value)}
            placeholder="0"
            autoFocus
            style={{ color: 'var(--income)' }}
          />
        </div>
        {errors.amount && <span className="input-error">{errors.amount}</span>}
      </div>

      {/* Form */}
      <div style={{ padding: '0 16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {/* Income Type */}
        <div className="input-group">
          <label className="input-label">Income Type</label>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: '8px' }}>
            {INCOME_TYPES.map(type => (
              <button
                key={type.id}
                className={`category-chip ${category === type.id ? 'active' : ''}`}
                onClick={() => setCategory(type.id)}
                style={category === type.id ? { borderColor: 'var(--income)', background: 'var(--income-dim)', color: 'var(--income)' } : {}}
              >
                <span className="cat-emoji" style={{ fontSize: '1.25rem' }}>{type.emoji}</span>
                {type.label}
              </button>
            ))}
          </div>
        </div>

        {/* Source */}
        <div className="input-group">
          <label className="input-label">Income Source</label>
          <input
            className={`input-field ${errors.source ? 'error' : ''}`}
            type="text"
            value={source}
            onChange={e => setSource(e.target.value)}
            placeholder="e.g. Monthly Salary, Freelance Project"
          />
          {errors.source && <span className="input-error">{errors.source}</span>}
        </div>

        {/* Date */}
        <div className="input-group">
          <label className="input-label">Date Received</label>
          <input
            className="input-field"
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
          />
        </div>

        {/* Notes */}
        <div className="input-group">
          <label className="input-label">Notes (optional)</label>
          <textarea
            className="input-field"
            value={notes}
            onChange={e => setNotes(e.target.value)}
            placeholder="Add any notes..."
            rows={3}
            style={{ resize: 'none', lineHeight: 1.5 }}
          />
        </div>

        {/* Save */}
        <button
          className="btn btn-primary btn-lg"
          onClick={handleSave}
          style={{
            background: 'linear-gradient(135deg, var(--income), #059669)',
            boxShadow: '0 8px 24px rgba(16,185,129,0.3)',
          }}
        >
          💰 Save Income
        </button>
      </div>
    </div>
  );
}
