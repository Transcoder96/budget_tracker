// ============================================================
// db.js — Local Database Layer (localStorage-backed)
// Provides async-style API mimicking SQLite behavior
// ============================================================

const DB_PREFIX = 'prishika_';

// ---- Helpers ----
const key = (table) => `${DB_PREFIX}${table}`;

const getTable = (table) => {
  try {
    return JSON.parse(localStorage.getItem(key(table)) || '[]');
  } catch { return []; }
};

const setTable = (table, data) => {
  localStorage.setItem(key(table), JSON.stringify(data));
};

const getMeta = (metaKey) => {
  try {
    return JSON.parse(localStorage.getItem(`${DB_PREFIX}meta_${metaKey}`));
  } catch { return null; }
};

const setMeta = (metaKey, value) => {
  localStorage.setItem(`${DB_PREFIX}meta_${metaKey}`, JSON.stringify(value));
};

const genId = () => `${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;

// ============================================================
// USER AUTH
// ============================================================
export const UserDB = {
  register(user) {
    const users = getTable('users');
    const exists = users.find(u => u.email === user.email || u.phone === user.phone);
    if (exists) return { success: false, error: 'User already exists' };
    const newUser = { ...user, id: genId(), createdAt: Date.now() };
    delete newUser.confirmPassword;
    setTable('users', [...users, newUser]);
    return { success: true, user: newUser };
  },

  login({ credential, password }) {
    const users = getTable('users');
    const user = users.find(
      u => (u.email === credential || u.phone === credential) && u.password === password
    );
    if (!user) return { success: false, error: 'Invalid credentials' };
    setMeta('current_user', user.id);
    return { success: true, user };
  },

  logout() {
    localStorage.removeItem(`${DB_PREFIX}meta_current_user`);
  },

  getCurrentUser() {
    const uid = getMeta('current_user');
    if (!uid) return null;
    const users = getTable('users');
    return users.find(u => u.id === uid) || null;
  },

  update(uid, updates) {
    const users = getTable('users');
    const idx = users.findIndex(u => u.id === uid);
    if (idx === -1) return null;
    users[idx] = { ...users[idx], ...updates };
    setTable('users', users);
    return users[idx];
  },

  setRememberMe(value) { setMeta('remember_me', value); },
  getRememberMe() { return getMeta('remember_me'); },
};

// ============================================================
// TRANSACTIONS (expenses + income combined)
// ============================================================
export const TransactionDB = {
  add(tx) {
    const transactions = getTable('transactions');
    const newTx = {
      ...tx,
      id: genId(),
      createdAt: Date.now(),
      date: tx.date || new Date().toISOString().split('T')[0],
    };
    transactions.unshift(newTx);
    setTable('transactions', transactions);
    return newTx;
  },

  getAll() {
    return getTable('transactions').sort((a, b) => new Date(b.date) - new Date(a.date) || b.createdAt - a.createdAt);
  },

  getByType(type) {
    return this.getAll().filter(tx => tx.type === type);
  },

  getByMonth(year, month) {
    return this.getAll().filter(tx => {
      const d = new Date(tx.date);
      return d.getFullYear() === year && d.getMonth() === month;
    });
  },

  getByDateRange(from, to) {
    const fromD = new Date(from), toD = new Date(to);
    return this.getAll().filter(tx => {
      const d = new Date(tx.date);
      return d >= fromD && d <= toD;
    });
  },

  update(id, updates) {
    const transactions = getTable('transactions');
    const idx = transactions.findIndex(tx => tx.id === id);
    if (idx === -1) return null;
    transactions[idx] = { ...transactions[idx], ...updates };
    setTable('transactions', transactions);
    return transactions[idx];
  },

  delete(id) {
    const transactions = getTable('transactions').filter(tx => tx.id !== id);
    setTable('transactions', transactions);
  },

  search(query) {
    const q = query.toLowerCase();
    return this.getAll().filter(tx =>
      tx.title?.toLowerCase().includes(q) ||
      tx.category?.toLowerCase().includes(q) ||
      tx.notes?.toLowerCase().includes(q) ||
      tx.source?.toLowerCase().includes(q)
    );
  },

  getSummary() {
    const all = this.getAll();
    const income = all.filter(tx => tx.type === 'income').reduce((s, tx) => s + tx.amount, 0);
    const expense = all.filter(tx => tx.type === 'expense').reduce((s, tx) => s + tx.amount, 0);
    return { income, expense, savings: income - expense, balance: income - expense };
  },

  getMonthSummary(year, month) {
    const txs = this.getByMonth(year, month);
    const income = txs.filter(tx => tx.type === 'income').reduce((s, tx) => s + tx.amount, 0);
    const expense = txs.filter(tx => tx.type === 'expense').reduce((s, tx) => s + tx.amount, 0);
    return { income, expense, savings: income - expense };
  },

  getCategoryBreakdown(year, month) {
    const txs = this.getByMonth(year, month).filter(tx => tx.type === 'expense');
    const map = {};
    txs.forEach(tx => {
      map[tx.category] = (map[tx.category] || 0) + tx.amount;
    });
    return Object.entries(map).map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount);
  },

  getLast6MonthsData() {
    const result = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const summary = this.getMonthSummary(d.getFullYear(), d.getMonth());
      result.push({
        month: d.toLocaleString('default', { month: 'short' }),
        ...summary,
      });
    }
    return result;
  },
};

// ============================================================
// BUDGET
// ============================================================
export const BudgetDB = {
  get() {
    const uid = getMeta('current_user');
    return getMeta(`budget_${uid}`) || { amount: 0, period: 'monthly' };
  },

  set(amount, period = 'monthly') {
    const uid = getMeta('current_user');
    setMeta(`budget_${uid}`, { amount, period, updatedAt: Date.now() });
  },

  reset() {
    const uid = getMeta('current_user');
    setMeta(`budget_${uid}`, { amount: 0, period: 'monthly' });
  },
};

// ============================================================
// SAVINGS GOALS
// ============================================================
export const SavingsDB = {
  getAll() {
    return getTable('savings_goals').sort((a, b) => b.createdAt - a.createdAt);
  },

  add(goal) {
    const goals = getTable('savings_goals');
    const newGoal = {
      ...goal,
      id: genId(),
      savedAmount: 0,
      createdAt: Date.now(),
    };
    goals.unshift(newGoal);
    setTable('savings_goals', goals);
    return newGoal;
  },

  addFunds(id, amount) {
    const goals = getTable('savings_goals');
    const idx = goals.findIndex(g => g.id === id);
    if (idx === -1) return null;
    goals[idx].savedAmount = Math.min(goals[idx].savedAmount + amount, goals[idx].targetAmount);
    goals[idx].updatedAt = Date.now();
    setTable('savings_goals', goals);
    return goals[idx];
  },

  update(id, updates) {
    const goals = getTable('savings_goals');
    const idx = goals.findIndex(g => g.id === id);
    if (idx === -1) return null;
    goals[idx] = { ...goals[idx], ...updates };
    setTable('savings_goals', goals);
    return goals[idx];
  },

  delete(id) {
    setTable('savings_goals', getTable('savings_goals').filter(g => g.id !== id));
  },
};

// ============================================================
// APP SETTINGS
// ============================================================
export const SettingsDB = {
  get() {
    return getMeta('settings') || {
      theme: 'dark',
      currency: '₹',
      currencyCode: 'INR',
      notifications: true,
      reminderTime: '20:00',
      appLock: false,
      pin: null,
      dailyLimit: 0,
    };
  },

  update(updates) {
    const current = this.get();
    const updated = { ...current, ...updates };
    setMeta('settings', updated);
    return updated;
  },
};

// ============================================================
// DATA EXPORT
// ============================================================
export const ExportDB = {
  exportCSV(transactions) {
    const headers = ['Date', 'Type', 'Title/Source', 'Category', 'Amount', 'Payment Method', 'Notes'];
    const rows = transactions.map(tx => [
      tx.date,
      tx.type,
      tx.title || tx.source || '',
      tx.category || '',
      tx.amount,
      tx.paymentMethod || '',
      tx.notes || '',
    ]);
    const csv = [headers, ...rows].map(r => r.map(c => `"${c}"`).join(',')).join('\n');
    return csv;
  },

  downloadCSV(csv, filename) {
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    a.click();
    URL.revokeObjectURL(url);
  },

  clearAll() {
    const keysToRemove = Object.keys(localStorage).filter(k => k.startsWith(DB_PREFIX));
    keysToRemove.forEach(k => localStorage.removeItem(k));
  },
};
