// ============================================================
// pages/Savings.jsx
// ============================================================
import { useState, useEffect } from 'react';
import { Plus, Trash2, PlusCircle } from 'lucide-react';
import { SavingsDB } from '../utils/db';
import { SAVINGS_GOAL_EMOJIS, formatAmount } from '../utils/constants';
import { useApp } from '../contexts/AppContext';
import { PageHeader, EmptyState, ProgressBar, BottomSheet } from '../components/UI';

export default function Savings() {
  const { refreshData, showToast, settings } = useApp();
  const currency = settings.currency || '₹';

  const [goals,         setGoals]         = useState([]);
  const [showAdd,       setShowAdd]        = useState(false);
  const [showFund,      setShowFund]       = useState(null);  // goal id
  const [fundAmount,    setFundAmount]     = useState('');
  const [newGoal,       setNewGoal]        = useState({ name: '', targetAmount: '', emoji: '💰', deadline: '' });
  const [newGoalErrors, setNewGoalErrors]  = useState({});

  const load = () => setGoals(SavingsDB.getAll());
  useEffect(() => { load(); }, []);

  const totalSaved  = goals.reduce((s, g) => s + g.savedAmount, 0);
  const totalTarget = goals.reduce((s, g) => s + g.targetAmount, 0);

  const validateGoal = () => {
    const e = {};
    if (!newGoal.name.trim())               e.name         = 'Enter goal name';
    if (!newGoal.targetAmount || parseFloat(newGoal.targetAmount) <= 0) e.targetAmount = 'Enter target amount';
    setNewGoalErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleAddGoal = () => {
    if (!validateGoal()) return;
    SavingsDB.add({
      name:         newGoal.name.trim(),
      targetAmount: parseFloat(newGoal.targetAmount),
      emoji:        newGoal.emoji,
      deadline:     newGoal.deadline || null,
    });
    setNewGoal({ name: '', targetAmount: '', emoji: '💰', deadline: '' });
    setShowAdd(false);
    showToast('Savings goal created! 🎯', 'success');
    load();
    refreshData();
  };

  const handleAddFunds = () => {
    const amt = parseFloat(fundAmount);
    if (isNaN(amt) || amt <= 0) return;
    SavingsDB.addFunds(showFund, amt);
    setFundAmount('');
    setShowFund(null);
    showToast('Funds added! 💪', 'success');
    load();
    refreshData();
  };

  const handleDelete = (id) => {
    SavingsDB.delete(id);
    showToast('Goal removed', 'info');
    load();
    refreshData();
  };

  return (
    <>
      <div className="page-container" style={{ paddingTop: 'calc(var(--safe-top))' }}>
        <PageHeader
          title="Savings Goals"
          subtitle={`${goals.length} active goals`}
          rightAction={
            <button className="btn btn-primary btn-sm" onClick={() => setShowAdd(true)}>
              <Plus size={16} /> New Goal
            </button>
          }
        />

        <div style={{ padding: '0 16px' }}>
          {/* ---- TOTAL SAVINGS OVERVIEW ---- */}
          {goals.length > 0 && (
            <div className="balance-card" style={{ marginBottom: '20px' }}>
              <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: '6px', fontWeight: 600 }}>
                Total Saved
              </p>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2.25rem', fontWeight: 800, color: '#fff', marginBottom: '8px', position: 'relative', zIndex: 1 }}>
                {formatAmount(totalSaved, currency)}
              </h2>
              <div style={{ position: 'relative', zIndex: 1 }}>
                <div className="flex justify-between mb-sm">
                  <span style={{ color: 'rgba(255,255,255,0.5)', fontSize: '0.8rem' }}>
                    {((totalSaved / totalTarget) * 100).toFixed(1)}% of total target
                  </span>
                  <span style={{ color: 'rgba(255,255,255,0.7)', fontSize: '0.8rem' }}>
                    {formatAmount(totalTarget, currency)}
                  </span>
                </div>
                <div className="progress-bar">
                  <div
                    className="progress-fill safe"
                    style={{ width: `${Math.min((totalSaved / totalTarget) * 100, 100)}%` }}
                  />
                </div>
              </div>
            </div>
          )}

          {/* ---- GOALS LIST ---- */}
          {goals.length === 0 ? (
            <EmptyState
              emoji="🏆"
              title="No savings goals yet"
              description="Create a goal to start tracking your savings"
              action={
                <button className="btn btn-primary" onClick={() => setShowAdd(true)}>
                  <Plus size={16} /> Create First Goal
                </button>
              }
            />
          ) : (
            <div className="flex-col gap-md">
              {goals.map(goal => (
                <GoalCard
                  key={goal.id}
                  goal={goal}
                  currency={currency}
                  onAddFunds={() => setShowFund(goal.id)}
                  onDelete={() => handleDelete(goal.id)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ---- ADD GOAL SHEET ---- */}
      <BottomSheet open={showAdd} onClose={() => setShowAdd(false)} title="New Savings Goal">
        <div className="flex-col gap-md">
          {/* Emoji picker */}
          <div className="input-group">
            <label className="input-label">Choose Icon</label>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
              {SAVINGS_GOAL_EMOJIS.map(em => (
                <button
                  key={em}
                  onClick={() => setNewGoal(g => ({ ...g, emoji: em }))}
                  style={{
                    width: 40, height: 40,
                    fontSize: '1.375rem',
                    borderRadius: 'var(--radius-sm)',
                    border: newGoal.emoji === em ? '2px solid var(--primary)' : '1.5px solid var(--border)',
                    background: newGoal.emoji === em ? 'var(--primary-dim)' : 'var(--bg-elevated)',
                    cursor: 'pointer',
                    transition: 'all 0.15s',
                  }}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>

          <div className="input-group">
            <label className="input-label">Goal Name</label>
            <input
              className={`input-field ${newGoalErrors.name ? 'error' : ''}`}
              type="text"
              value={newGoal.name}
              onChange={e => setNewGoal(g => ({ ...g, name: e.target.value }))}
              placeholder="e.g. New Laptop, Vacation"
            />
            {newGoalErrors.name && <span className="input-error">{newGoalErrors.name}</span>}
          </div>

          <div className="input-group">
            <label className="input-label">Target Amount ({currency})</label>
            <input
              className={`input-field ${newGoalErrors.targetAmount ? 'error' : ''}`}
              type="number"
              inputMode="numeric"
              value={newGoal.targetAmount}
              onChange={e => setNewGoal(g => ({ ...g, targetAmount: e.target.value }))}
              placeholder="e.g. 50000"
            />
            {newGoalErrors.targetAmount && <span className="input-error">{newGoalErrors.targetAmount}</span>}
          </div>

          <div className="input-group">
            <label className="input-label">Target Date (optional)</label>
            <input
              className="input-field"
              type="date"
              value={newGoal.deadline}
              onChange={e => setNewGoal(g => ({ ...g, deadline: e.target.value }))}
              min={new Date().toISOString().split('T')[0]}
            />
          </div>

          <button className="btn btn-primary btn-lg" onClick={handleAddGoal}>
            🎯 Create Goal
          </button>
        </div>
      </BottomSheet>

      {/* ---- ADD FUNDS SHEET ---- */}
      <BottomSheet
        open={!!showFund}
        onClose={() => { setShowFund(null); setFundAmount(''); }}
        title="Add Funds"
      >
        <div className="flex-col gap-md">
          {showFund && (() => {
            const goal = goals.find(g => g.id === showFund);
            if (!goal) return null;
            const remaining = goal.targetAmount - goal.savedAmount;
            return (
              <>
                <div style={{
                  padding: '14px',
                  background: 'var(--bg-elevated)',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border)',
                }}>
                  <div style={{ fontSize: '1.5rem', marginBottom: '4px' }}>{goal.emoji}</div>
                  <div style={{ fontWeight: 700, color: 'var(--text-primary)' }}>{goal.name}</div>
                  <div className="text-sm text-muted">
                    {formatAmount(goal.savedAmount, currency)} saved · {formatAmount(remaining, currency)} remaining
                  </div>
                </div>
                <div className="input-group">
                  <label className="input-label">Amount to Add ({currency})</label>
                  <input
                    className="input-field"
                    type="number"
                    inputMode="numeric"
                    value={fundAmount}
                    onChange={e => setFundAmount(e.target.value)}
                    placeholder={`Max ${formatAmount(remaining, currency)}`}
                    autoFocus
                  />
                </div>
                <button className="btn btn-primary btn-lg" onClick={handleAddFunds}>
                  💪 Add Funds
                </button>
              </>
            );
          })()}
        </div>
      </BottomSheet>
    </>
  );
}

// ---- Goal Card ----
function GoalCard({ goal, currency, onAddFunds, onDelete }) {
  const pct = goal.targetAmount > 0
    ? (goal.savedAmount / goal.targetAmount) * 100
    : 0;
  const completed = pct >= 100;

  const daysLeft = goal.deadline
    ? Math.max(0, Math.ceil((new Date(goal.deadline) - new Date()) / 86400000))
    : null;

  return (
    <div className="goal-card">
      {completed && (
        <div style={{
          position: 'absolute', top: 8, right: 8,
          background: 'var(--income-dim)',
          borderRadius: 'var(--radius-full)',
          padding: '3px 10px',
          fontSize: '0.7rem',
          fontWeight: 700,
          color: 'var(--income)',
        }}>
          ✅ Completed!
        </div>
      )}

      <div className="flex items-center gap-md" style={{ marginBottom: '14px' }}>
        {/* Circular Progress */}
        <div style={{ position: 'relative', flexShrink: 0 }}>
          <svg className="goal-progress-ring" viewBox="0 0 60 60">
            <circle cx="30" cy="30" r="24" fill="none" stroke="var(--bg-elevated)" strokeWidth="5" />
            <circle
              cx="30" cy="30" r="24" fill="none"
              stroke={completed ? 'var(--income)' : 'var(--primary)'}
              strokeWidth="5"
              strokeDasharray={`${2 * Math.PI * 24}`}
              strokeDashoffset={`${2 * Math.PI * 24 * (1 - pct / 100)}`}
              strokeLinecap="round"
              style={{ transform: 'rotate(-90deg)', transformOrigin: 'center', transition: 'stroke-dashoffset 1s var(--ease-out)' }}
            />
          </svg>
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '1.375rem',
          }}>
            {goal.emoji}
          </div>
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: '1rem', color: 'var(--text-primary)', marginBottom: '3px' }}>
            {goal.name}
          </div>
          <div className="flex items-center gap-sm">
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
              {formatAmount(goal.savedAmount, currency)}
              <span className="text-muted"> / {formatAmount(goal.targetAmount, currency)}</span>
            </span>
            {daysLeft !== null && (
              <span className="tag">{daysLeft === 0 ? 'Due today!' : `${daysLeft}d left`}</span>
            )}
          </div>
        </div>

        <div style={{ textAlign: 'right', flexShrink: 0 }}>
          <div style={{
            fontFamily: 'var(--font-display)',
            fontSize: '1.25rem',
            fontWeight: 800,
            color: completed ? 'var(--income)' : 'var(--primary)',
          }}>
            {Math.round(pct)}%
          </div>
        </div>
      </div>

      <ProgressBar percent={pct} />

      {/* Actions */}
      <div className="flex gap-sm" style={{ marginTop: '12px' }}>
        {!completed && (
          <button
            className="btn btn-primary"
            style={{ flex: 1, padding: '10px', fontSize: '0.875rem', borderRadius: 'var(--radius-md)' }}
            onClick={onAddFunds}
          >
            <PlusCircle size={15} /> Add Funds
          </button>
        )}
        <button
          className="btn btn-secondary"
          style={{ padding: '10px 14px', borderRadius: 'var(--radius-md)' }}
          onClick={onDelete}
        >
          <Trash2 size={15} />
        </button>
      </div>
    </div>
  );
}
