// ============================================================
// constants.js — App-wide constants
// ============================================================

export const EXPENSE_CATEGORIES = [
  { id: 'food',          label: 'Food',          emoji: '🍔', color: '#F59E0B' },
  { id: 'shopping',      label: 'Shopping',       emoji: '🛍️', color: '#8B5CF6' },
  { id: 'transport',     label: 'Transport',      emoji: '🚗', color: '#3B82F6' },
  { id: 'education',     label: 'Education',      emoji: '📚', color: '#10B981' },
  { id: 'health',        label: 'Health',         emoji: '💊', color: '#EF4444' },
  { id: 'entertainment', label: 'Entertainment',  emoji: '🎮', color: '#EC4899' },
  { id: 'bills',         label: 'Bills',          emoji: '💡', color: '#F97316' },
  { id: 'travel',        label: 'Travel',         emoji: '✈️', color: '#06B6D4' },
  { id: 'others',        label: 'Others',         emoji: '📦', color: '#6B7280' },
];

export const INCOME_TYPES = [
  { id: 'salary',      label: 'Salary',       emoji: '💼' },
  { id: 'freelancing', label: 'Freelancing',  emoji: '💻' },
  { id: 'business',    label: 'Business',     emoji: '🏢' },
  { id: 'gift',        label: 'Gift',         emoji: '🎁' },
  { id: 'others',      label: 'Others',       emoji: '💰' },
];

export const PAYMENT_METHODS = [
  { id: 'cash',        label: 'Cash',         emoji: '💵' },
  { id: 'upi',         label: 'UPI',          emoji: '📱' },
  { id: 'card',        label: 'Card',         emoji: '💳' },
  { id: 'netbanking',  label: 'Net Banking',  emoji: '🏦' },
  { id: 'wallet',      label: 'Wallet',       emoji: '👛' },
];

export const SAVINGS_GOAL_EMOJIS = [
  '💻', '🏍️', '✈️', '🏠', '📱', '🎓', '💍', '🚗',
  '🏖️', '🛡️', '🎮', '📷', '🎵', '👟', '🌟', '💰',
];

export const CURRENCIES = [
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'AED', symbol: 'AED', name: 'UAE Dirham' },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar' },
];

export const CHART_COLORS = [
  '#00D4AA', '#F59E0B', '#F43F5E', '#60A5FA',
  '#8B5CF6', '#10B981', '#F97316', '#EC4899',
  '#06B6D4', '#6B7280',
];

export const ROUTES = {
  SPLASH:       '/',
  ONBOARDING:   '/onboarding',
  LOGIN:        '/login',
  REGISTER:     '/register',
  DASHBOARD:    '/dashboard',
  ADD_EXPENSE:  '/add-expense',
  ADD_INCOME:   '/add-income',
  TRANSACTIONS: '/transactions',
  ANALYTICS:    '/analytics',
  SAVINGS:      '/savings',
  SETTINGS:     '/settings',
  PIN_LOCK:     '/pin-lock',
};

// Format currency amount
export const formatAmount = (amount, symbol = '₹') => {
  if (amount >= 1_00_00_000) return `${symbol}${(amount / 1_00_00_000).toFixed(2)}Cr`;
  if (amount >= 1_00_000)    return `${symbol}${(amount / 1_00_000).toFixed(2)}L`;
  return `${symbol}${Number(amount).toLocaleString('en-IN', { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`;
};

// Format date nicely
export const formatDate = (dateStr) => {
  const d = new Date(dateStr);
  const today = new Date();
  const yesterday = new Date(today); yesterday.setDate(today.getDate() - 1);
  if (d.toDateString() === today.toDateString()) return 'Today';
  if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
  return d.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: d.getFullYear() !== today.getFullYear() ? 'numeric' : undefined });
};

// Get category info
export const getCategoryInfo = (id) =>
  EXPENSE_CATEGORIES.find(c => c.id === id) || EXPENSE_CATEGORIES[EXPENSE_CATEGORIES.length - 1];

// Get income type info
export const getIncomeInfo = (id) =>
  INCOME_TYPES.find(t => t.id === id) || INCOME_TYPES[INCOME_TYPES.length - 1];
