// ============================================================
// pages/Transactions.jsx
// ============================================================
import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Filter, Trash2, Edit3, X } from 'lucide-react';
import { TransactionDB } from '../utils/db';
import { EXPENSE_CATEGORIES, ROUTES, formatAmount, formatDate, getCategoryInfo, getIncomeInfo } from '../utils/constants';
import { useApp } from '../contexts/AppContext';
import { PageHeader, EmptyState, FAB } from '../components/UI';

const FILTERS = ['All', 'Income', 'Expense', ...EXPENSE_CATEGORIES.map(c => c.label)];

export default function Transactions() {
  const { refreshData, showToast, settings } = useApp();
  const currency = settings.currency || '₹';
  const navigate = useNavigate();

  const [transactions, setTransactions] = useState([]);
  const [searchQuery,  setSearchQuery]  = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const [sortBy,       setSortBy]       = useState('date');
  const [showFilters,  setShowFilters]  = useState(false);
  const [editingTx,    setEditingTx]    = useState(null);

  const load = () => {
    let txs = searchQuery
      ? TransactionDB.search(searchQuery)
      : TransactionDB.getAll();

    if (activeFilter === 'Income')  txs = txs.filter(tx => tx.type === 'income');
    else if (activeFilter === 'Expense') txs = txs.filter(tx => tx.type === 'expense');
    else if (activeFilter !== 'All') {
      const cat = EXPENSE_CATEGORIES.find(c => c.label === activeFilter);
      if (cat) txs = txs.filter(tx => tx.category === cat.id);
    }

    if (sortBy === 'amount-asc')  txs = [...txs].sort((a, b) => a.amount - b.amount);
    if (sortBy === 'amount-desc') txs = [...txs].sort((a, b) => b.amount - a.amount);
    if (sortBy === 'date')        txs = [...txs].sort((a, b) => new Date(b.date) - new Date(a.date));

    setTransactions(txs);
  };

  useEffect(() => { load(); }, [searchQuery, activeFilter, sortBy]);

  const handleDelete = (id) => {
    TransactionDB.delete(id);
    refreshData();
    showToast('Transaction deleted', 'info');
    load();
  };

  // Group by date
  const grouped = transactions.reduce((acc, tx) => {
    const label = formatDate(tx.date);
    if (!acc[label]) acc[label] = [];
    acc[label].push(tx);
    return acc;
  }, {});

  const totalFiltered = {
    income: transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0),
    expense: transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0),
  };

  return (
    <>
      <div className="page-container" style={{ paddingTop: 'calc(var(--safe-top))' }}>
        <PageHeader title="Transactions" subtitle={`${transactions.length} records`} />

        {/* Search */}
        <div style={{ padding: '0 16px 12px' }}>
          <div className="input-wrapper">
            <Search size={16} className="input-icon" />
            <input
              className="input-field with-icon"
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search transactions..."
            />
            {searchQuery && (
              <button className="input-icon-right" onClick={() => setSearchQuery('')}>
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Filters */}
        <div style={{ padding: '0 16px 12px' }}>
          <div className="chip-row">
            {['All', 'Income', 'Expense'].map(f => (
              <button
                key={f}
                className={`chip ${activeFilter === f ? 'active' : ''}`}
                onClick={() => setActiveFilter(f)}
              >
                {f === 'Income' ? '↑ ' : f === 'Expense' ? '↓ ' : ''}{f}
              </button>
            ))}
            {EXPENSE_CATEGORIES.map(cat => (
              <button
                key={cat.id}
                className={`chip ${activeFilter === cat.label ? 'active' : ''}`}
                onClick={() => setActiveFilter(cat.label)}
              >
                {cat.emoji} {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Sort + Summary */}
        <div style={{ padding: '0 16px 12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <select
            className="input-field"
            value={sortBy}
            onChange={e => setSortBy(e.target.value)}
            style={{ flex: 1 }}
          >
            <option value="date">Sort: Latest First</option>
            <option value="amount-desc">Sort: Highest Amount</option>
            <option value="amount-asc">Sort: Lowest Amount</option>
          </select>
        </div>

        {/* Summary strip */}
        {transactions.length > 0 && (
          <div style={{
            margin: '0 16px 16px',
            padding: '12px',
            background: 'var(--bg-card)',
            borderRadius: 'var(--radius-md)',
            border: '1px solid var(--border)',
            display: 'flex',
            justifyContent: 'space-around',
          }}>
            <div style={{ textAlign: 'center' }}>
              <div className="text-xs text-muted">Filtered Income</div>
              <div className="font-bold text-income">{formatAmount(totalFiltered.income, currency)}</div>
            </div>
            <div style={{ width: 1, background: 'var(--border)' }} />
            <div style={{ textAlign: 'center' }}>
              <div className="text-xs text-muted">Filtered Expense</div>
              <div className="font-bold text-expense">{formatAmount(totalFiltered.expense, currency)}</div>
            </div>
          </div>
        )}

        {/* List */}
        <div style={{ padding: '0 16px' }}>
          {transactions.length === 0 ? (
            <EmptyState
              emoji="🔍"
              title="No transactions found"
              description={searchQuery ? 'Try a different search term' : 'Add your first transaction'}
            />
          ) : (
            Object.entries(grouped).map(([date, txs]) => (
              <div key={date} style={{ marginBottom: '16px' }}>
                <div style={{
                  fontSize: '0.75rem',
                  fontWeight: 700,
                  color: 'var(--text-muted)',
                  letterSpacing: '0.08em',
                  textTransform: 'uppercase',
                  marginBottom: '8px',
                  paddingLeft: '4px',
                }}>
                  {date}
                </div>
                <div className="flex-col gap-sm">
                  {txs.map(tx => (
                    <SwipeableTransaction
                      key={tx.id}
                      tx={tx}
                      currency={currency}
                      onDelete={() => handleDelete(tx.id)}
                      onEdit={() => setEditingTx(tx)}
                    />
                  ))}
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Edit Sheet */}
      {editingTx && (
        <EditSheet
          tx={editingTx}
          currency={currency}
          onClose={() => setEditingTx(null)}
          onSave={(updated) => {
            TransactionDB.update(editingTx.id, updated);
            refreshData();
            showToast('Transaction updated!', 'success');
            setEditingTx(null);
            load();
          }}
        />
      )}

      <FAB />
    </>
  );
}

// ---- Swipeable Transaction Item ----
function SwipeableTransaction({ tx, currency, onDelete, onEdit }) {
  const [swipeX, setSwipeX]       = useState(0);
  const [dragging, setDragging]   = useState(false);
  const startX = useRef(0);
  const isIncome = tx.type === 'income';
  const catInfo = isIncome ? getIncomeInfo(tx.category) : getCategoryInfo(tx.category);

  const onTouchStart = e => { startX.current = e.touches[0].clientX; setDragging(true); };
  const onTouchMove  = e => {
    const dx = e.touches[0].clientX - startX.current;
    setSwipeX(Math.max(-144, Math.min(0, dx)));
  };
  const onTouchEnd = () => {
    if (swipeX < -72) setSwipeX(-144);
    else setSwipeX(0);
    setDragging(false);
  };

  return (
    <div style={{ position: 'relative', overflow: 'hidden', borderRadius: 'var(--radius-md)' }}>
      {/* Swipe actions backdrop */}
      {swipeX < 0 && (
        <div style={{
          position: 'absolute', top: 0, right: 0, bottom: 0,
          display: 'flex', alignItems: 'center',
          borderRadius: 'var(--radius-md)',
          overflow: 'hidden',
        }}>
          <button
            onClick={onEdit}
            style={{
              width: 72, height: '100%',
              background: 'var(--info)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: 'none', color: 'white', cursor: 'pointer',
            }}
          >
            <Edit3 size={20} />
          </button>
          <button
            onClick={onDelete}
            style={{
              width: 72, height: '100%',
              background: 'var(--expense)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              border: 'none', color: 'white', cursor: 'pointer',
            }}
          >
            <Trash2 size={20} />
          </button>
        </div>
      )}

      {/* Item */}
      <div
        className="transaction-item"
        style={{
          transform: `translateX(${swipeX}px)`,
          transition: dragging ? 'none' : 'transform 0.3s var(--ease-out)',
        }}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
      >
        <div
          className="tx-icon"
          style={{ background: isIncome ? 'var(--income-dim)' : `${catInfo?.color || '#6B7280'}22` }}
        >
          {catInfo?.emoji || (isIncome ? '💰' : '💸')}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontWeight: 600, fontSize: '0.9375rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {tx.title || tx.source || 'Transaction'}
          </div>
          <div className="flex items-center gap-xs" style={{ marginTop: '3px' }}>
            <span className={`badge ${isIncome ? 'income' : 'expense'}`} style={{ padding: '2px 7px', fontSize: '0.6rem' }}>
              {isIncome ? '↑ ' : '↓ '}{tx.category}
            </span>
            {tx.paymentMethod && (
              <span className="tag">{tx.paymentMethod}</span>
            )}
          </div>
          {tx.notes && (
            <div className="text-xs text-muted" style={{ marginTop: '2px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {tx.notes}
            </div>
          )}
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{
            fontFamily: 'var(--font-display)',
            fontWeight: 800,
            fontSize: '1rem',
            color: isIncome ? 'var(--income)' : 'var(--expense)',
          }}>
            {isIncome ? '+' : '-'}{formatAmount(tx.amount, currency)}
          </div>
          <div className="text-xs text-muted">{tx.paymentMethod || ''}</div>
        </div>
      </div>
    </div>
  );
}

// ---- Quick Edit Sheet ----
function EditSheet({ tx, currency, onClose, onSave }) {
  const [amount, setAmount] = useState(String(tx.amount));
  const [title,  setTitle]  = useState(tx.title || tx.source || '');
  const [notes,  setNotes]  = useState(tx.notes || '');

  return (
    <>
      <div className="overlay" onClick={onClose} />
      <div className="bottom-sheet">
        <div className="sheet-handle" />
        <h3 style={{ marginBottom: '16px' }}>Edit Transaction</h3>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <div className="input-group">
            <label className="input-label">Amount ({currency})</label>
            <input className="input-field" type="number" value={amount} onChange={e => setAmount(e.target.value)} />
          </div>
          <div className="input-group">
            <label className="input-label">Title / Source</label>
            <input className="input-field" type="text" value={title} onChange={e => setTitle(e.target.value)} />
          </div>
          <div className="input-group">
            <label className="input-label">Notes</label>
            <textarea className="input-field" value={notes} onChange={e => setNotes(e.target.value)} rows={2} style={{ resize: 'none' }} />
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button className="btn btn-secondary btn-lg" style={{ flex: 1 }} onClick={onClose}>Cancel</button>
            <button
              className="btn btn-primary btn-lg"
              style={{ flex: 1 }}
              onClick={() => onSave({
                amount: parseFloat(amount),
                [tx.type === 'income' ? 'source' : 'title']: title,
                notes,
              })}
            >
              Save
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
