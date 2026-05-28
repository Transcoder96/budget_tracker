// ============================================================
// pages/AddExpense.jsx
// ============================================================
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check } from 'lucide-react';
import { TransactionDB } from '../utils/db';
import { EXPENSE_CATEGORIES, PAYMENT_METHODS, ROUTES } from '../utils/constants';
import { useApp } from '../contexts/AppContext';
import { PageHeader } from '../components/UI';

export default function AddExpense() {
  const navigate = useNavigate();
  const { refreshData, showToast, settings } = useApp();
  const currency = settings.currency || '₹';

  const [amount,        setAmount]        = useState('');
  const [title,         setTitle]         = useState('');
  const [category,      setCategory]      = useState('');
  const [date,          setDate]          = useState(new Date().toISOString().split('T')[0]);
  const [notes,         setNotes]         = useState('');
  const [paymentMethod, setPaymentMethod] = useState('upi');
  const [errors,        setErrors]        = useState({});
  const [saved,         setSaved]         = useState(false);

  const validate = () => {
    const e = {};
    if (!amount || parseFloat(amount) <= 0) e.amount = 'Enter a valid amount';
    if (!title.trim())  e.title    = 'Enter expense title';
    if (!category)      e.category = 'Select a category';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    TransactionDB.add({
      type: 'expense',
      title: title.trim(),
      amount: parseFloat(amount),
      category,
      date,
      notes,
      paymentMethod,
    });
    setSaved(true);
    refreshData();
    showToast('Expense added! 💸', 'success');
    setTimeout(() => navigate(-1), 900);
  };

  if (saved) {
    return (
      <div style={{
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '16px',
        background: 'var(--bg-base)',
      }}>
        <div style={{
          width: 80, height: 80,
          borderRadius: '50%',
          background: 'var(--income-dim)',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          animation: 'successPop 0.5s var(--ease-spring)',
        }}>
          <Check size={40} color="var(--income)" />
        </div>
        <h3 style={{ color: 'var(--text-primary)' }}>Expense Saved!</h3>
      </div>
    );
  }

  return (
    <div style={{ background: 'var(--bg-base)', minHeight: '100vh', paddingBottom: '100px' }}>
      <PageHeader title="Add Expense" showBack />

      {/* Amount Display */}
      <div style={{
        background: 'linear-gradient(180deg, rgba(244,63,94,0.06) 0%, transparent 100%)',
        padding: '8px 24px 24px',
        textAlign: 'center',
      }}>
        <p className="text-xs text-muted" style={{ letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '4px' }}>
          How much?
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
          />
        </div>
        {errors.amount && <span className="input-error">{errors.amount}</span>}
      </div>

      {/* Form */}
      <div style={{ padding: '0 16px', display: 'flex', flexDirection: 'column', gap: '16px' }}>

        {/* Title */}
        <div className="input-group">
          <label className="input-label">Expense Title</label>
          <input
            className={`input-field ${errors.title ? 'error' : ''}`}
            type="text"
            value={title}
            onChange={e => setTitle(e.target.value)}
            placeholder="e.g. Lunch at restaurant"
          />
          {errors.title && <span className="input-error">{errors.title}</span>}
        </div>

        {/* Category */}
        <div className="input-group">
          <label className="input-label">Category {errors.category && <span className="input-error" style={{ display: 'inline', marginLeft: '8px' }}>{errors.category}</span>}</label>
          <div className="category-grid">
            {EXPENSE_CATEGORIES.map(cat => (
              <button
                key={cat.id}
                className={`category-chip ${category === cat.id ? 'active' : ''}`}
                onClick={() => setCategory(cat.id)}
                style={category === cat.id ? { borderColor: cat.color, background: `${cat.color}22`, color: cat.color } : {}}
              >
                <span className="cat-emoji">{cat.emoji}</span>
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Payment Method */}
        <div className="input-group">
          <label className="input-label">Payment Method</label>
          <div className="chip-row">
            {PAYMENT_METHODS.map(pm => (
              <button
                key={pm.id}
                className={`chip ${paymentMethod === pm.id ? 'active' : ''}`}
                onClick={() => setPaymentMethod(pm.id)}
              >
                {pm.emoji} {pm.label}
              </button>
            ))}
          </div>
        </div>

        {/* Date */}
        <div className="input-group">
          <label className="input-label">Date</label>
          <input
            className="input-field"
            type="date"
            value={date}
            onChange={e => setDate(e.target.value)}
            max={new Date().toISOString().split('T')[0]}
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
        <button className="btn btn-primary btn-lg" onClick={handleSave}
          style={{ background: 'linear-gradient(135deg, var(--expense), #BE123C)', boxShadow: '0 8px 24px rgba(244,63,94,0.3)' }}>
          💸 Save Expense
        </button>
      </div>
    </div>
  );
}
