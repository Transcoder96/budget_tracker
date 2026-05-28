// ============================================================
// pages/Dashboard.jsx — Main Home Screen
// ============================================================
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { TrendingUp, TrendingDown, PiggyBank, Wallet, Bell, Search } from 'lucide-react';
import { useApp } from '../contexts/AppContext';
import { TransactionDB, BudgetDB } from '../utils/db';
import { ROUTES, formatAmount, formatDate, getCategoryInfo, getIncomeInfo } from '../utils/constants';
import { SummaryCard, FAB, BottomSheet, ProgressBar, EmptyState } from '../components/UI';

export default function Dashboard() {
  const navigate = useNavigate();
  const { user, summary, monthSummary, budget, settings, refreshData } = useApp();
  const [recentTxs, setRecentTxs]       = useState([]);
  const [showBudgetSheet, setShowBudgetSheet] = useState(false);
  const [budgetInput, setBudgetInput]    = useState('');
  const currency = settings.currency || '₹';

  useEffect(() => {
    refreshData();
    setRecentTxs(TransactionDB.getAll().slice(0, 6));
  }, []);

  const budgetPercent = budget.amount > 0
    ? (monthSummary.expense / budget.amount) * 100
    : 0;

  const handleSetBudget = () => {
    const amt = parseFloat(budgetInput);
    if (isNaN(amt) || amt <= 0) return;
    BudgetDB.set(amt);
    refreshData();
    setRecentTxs(TransactionDB.getAll().slice(0, 6));
    setShowBudgetSheet(false);
    setBudgetInput('');
  };

  const greeting = () => {
    const h = new Date().getHours();
    if (h < 12) return 'Good Morning';
    if (h < 17) return 'Good Afternoon';
    return 'Good Evening';
  };

  return (
    <>
      <div className="page-container" style={{ paddingTop: 'calc(var(--safe-top))' }}>
        {/* ---- HEADER ---- */}
        <div style={{
          padding: '16px 16px 0',
          background: 'linear-gradient(180deg, rgba(0,212,170,0.06) 0%, transparent 100%)',
        }}>
          <div className="flex items-center justify-between" style={{ marginBottom: '20px' }}>
            <div>
              <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase' }}>
                {greeting()} 👋
              </p>
              <h2 style={{ fontSize: '1.375rem', marginTop: '2px' }}>
                {user?.name?.split(' ')[0] || 'User'}
              </h2>
            </div>
            <div className="flex gap-sm">
              <button className="btn-icon" onClick={() => navigate(ROUTES.TRANSACTIONS)}>
                <Search size={18} />
              </button>
              <button
                className="btn-icon"
                onClick={() => alert('Reminder set for 8 PM daily! 🔔')}
              >
                <Bell size={18} />
              </button>
            </div>
          </div>

          {/* ---- BALANCE CARD ---- */}
          <div className="balance-card" style={{ marginBottom: '20px' }}>
            <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', fontWeight: 600, letterSpacing: '0.12em', textTransform: 'uppercase', marginBottom: '6px' }}>
              Total Balance
            </p>
            <div style={{ position: 'relative', zIndex: 1 }}>
              <h1 style={{
                fontFamily: 'var(--font-display)',
                fontSize: '2.75rem',
                fontWeight: 800,
                letterSpacing: '-0.03em',
                color: '#fff',
                marginBottom: '4px',
                animation: 'countUp 0.5s var(--ease-out)',
              }}>
                {formatAmount(summary.balance, currency)}
              </h1>
              <div className="flex items-center gap-sm">
                <div
                  style={{
                    padding: '4px 10px',
                    background: summary.savings >= 0 ? 'rgba(16,185,129,0.2)' : 'rgba(244,63,94,0.2)',
                    borderRadius: '99px',
                    fontSize: '0.75rem',
                    fontWeight: 700,
                    color: summary.savings >= 0 ? '#10B981' : '#F43F5E',
                  }}
                >
                  {summary.savings >= 0 ? '↑' : '↓'} Net Savings
                </div>
                <span style={{ color: 'rgba(255,255,255,0.4)', fontSize: '0.75rem' }}>
                  {new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}
                </span>
              </div>
            </div>
          </div>

          {/* ---- SUMMARY CARDS ---- */}
          <div className="flex gap-sm" style={{ marginBottom: '20px' }}>
            <SummaryCard label="Income"  amount={summary.income}  icon={TrendingUp}   type="income"  currency={currency} />
            <SummaryCard label="Expense" amount={summary.expense} icon={TrendingDown}  type="expense" currency={currency} />
          </div>
          <div className="flex gap-sm" style={{ marginBottom: '20px' }}>
            <SummaryCard label="Savings" amount={Math.max(0, summary.savings)} icon={PiggyBank} type="savings" currency={currency} />
            <SummaryCard label="Budget Left" amount={Math.max(0, budget.amount - monthSummary.expense)} icon={Wallet} type="budget" currency={currency} />
          </div>
        </div>

        <div style={{ padding: '0 16px' }}>
          {/* ---- MONTHLY BUDGET ---- */}
          <div className="card" style={{ marginBottom: '16px' }}>
            <div className="section-header" style={{ marginBottom: '12px' }}>
              <div>
                <div className="section-title">Monthly Budget</div>
                <div className="text-xs text-secondary" style={{ marginTop: '2px' }}>
                  {new Date().toLocaleString('default', { month: 'long', year: 'numeric' })}
                </div>
              </div>
              <button className="btn btn-sm btn-outline" onClick={() => setShowBudgetSheet(true)}>
                {budget.amount > 0 ? 'Edit' : 'Set Budget'}
              </button>
            </div>

            {budget.amount > 0 ? (
              <>
                <div className="flex justify-between mb-sm">
                  <span className="text-sm text-secondary">
                    {currency}{monthSummary.expense.toLocaleString('en-IN')} spent
                  </span>
                  <span className="text-sm font-bold">
                    of {currency}{budget.amount.toLocaleString('en-IN')}
                  </span>
                </div>
                <ProgressBar percent={budgetPercent} showLabel />
                {budgetPercent >= 90 && (
                  <div style={{
                    marginTop: '10px',
                    padding: '8px 12px',
                    background: 'var(--expense-dim)',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid rgba(244,63,94,0.2)',
                    fontSize: '0.8rem',
                    color: 'var(--expense)',
                    fontWeight: 600,
                  }}>
                    ⚠️ {budgetPercent >= 100 ? 'Budget exceeded!' : 'Approaching budget limit!'}
                  </div>
                )}
              </>
            ) : (
              <div style={{ textAlign: 'center', padding: '12px 0', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                Tap "Set Budget" to track your spending 💡
              </div>
            )}
          </div>

          {/* ---- RECENT TRANSACTIONS ---- */}
          <div className="section-header">
            <div className="section-title">Recent Transactions</div>
            <button className="section-action" onClick={() => navigate(ROUTES.TRANSACTIONS)}>
              See All
            </button>
          </div>

          {recentTxs.length === 0 ? (
            <EmptyState
              emoji="💸"
              title="No transactions yet"
              description="Add your first expense or income to get started"
            />
          ) : (
            <div className="flex-col gap-sm" style={{ paddingBottom: '8px' }}>
              {recentTxs.map(tx => (
                <TransactionItem key={tx.id} tx={tx} currency={currency} />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* FAB */}
      <FAB />

      {/* Budget Sheet */}
      <BottomSheet
        open={showBudgetSheet}
        onClose={() => setShowBudgetSheet(false)}
        title="Set Monthly Budget"
      >
        <div className="flex-col gap-md">
          <div className="input-group">
            <label className="input-label">Budget Amount ({currency})</label>
            <div className="input-wrapper">
              <span className="input-icon" style={{ fontSize: '1rem', fontWeight: 700, color: 'var(--text-secondary)' }}>
                {currency}
              </span>
              <input
                className="input-field with-icon"
                type="number"
                value={budgetInput}
                onChange={e => setBudgetInput(e.target.value)}
                placeholder="e.g. 20000"
                inputMode="numeric"
              />
            </div>
          </div>
          <button className="btn btn-primary btn-lg" onClick={handleSetBudget}>
            💾 Save Budget
          </button>
        </div>
      </BottomSheet>
    </>
  );
}

// ---- Transaction Item ----
function TransactionItem({ tx, currency }) {
  const isIncome = tx.type === 'income';
  const catInfo = isIncome ? getIncomeInfo(tx.category) : getCategoryInfo(tx.category);

  return (
    <div className="transaction-item">
      <div
        className="tx-icon"
        style={{
          background: isIncome ? 'var(--income-dim)' : `${catInfo?.color || '#6B7280'}22`,
        }}
      >
        {catInfo?.emoji || (isIncome ? '💰' : '💸')}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 600, fontSize: '0.9375rem', color: 'var(--text-primary)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {tx.title || tx.source || 'Transaction'}
        </div>
        <div className="flex items-center gap-xs" style={{ marginTop: '2px' }}>
          <span className={`badge ${isIncome ? 'income' : 'expense'}`} style={{ padding: '2px 8px', fontSize: '0.65rem' }}>
            {isIncome ? '↑ Income' : '↓ Expense'}
          </span>
          <span className="text-xs text-muted">{formatDate(tx.date)}</span>
        </div>
      </div>
      <div style={{ fontFamily: 'var(--font-display)', fontWeight: 800, fontSize: '1rem', color: isIncome ? 'var(--income)' : 'var(--expense)', whiteSpace: 'nowrap' }}>
        {isIncome ? '+' : '-'}{formatAmount(tx.amount, currency)}
      </div>
    </div>
  );
}
