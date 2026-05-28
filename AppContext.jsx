// ============================================================
// AppContext.jsx — Global State Management
// ============================================================
import { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { UserDB, TransactionDB, BudgetDB, SavingsDB, SettingsDB } from '../utils/db';

const AppContext = createContext(null);

const initialState = {
  user: null,
  transactions: [],
  summary: { income: 0, expense: 0, savings: 0, balance: 0 },
  monthSummary: { income: 0, expense: 0, savings: 0 },
  budget: { amount: 0, period: 'monthly' },
  savingsGoals: [],
  settings: SettingsDB.get(),
  loading: true,
  toast: null,
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_USER':       return { ...state, user: action.payload };
    case 'SET_LOADING':    return { ...state, loading: action.payload };
    case 'SET_SETTINGS':   return { ...state, settings: action.payload };
    case 'SET_TOAST':      return { ...state, toast: action.payload };
    case 'REFRESH_DATA':   return {
      ...state,
      transactions: action.payload.transactions,
      summary: action.payload.summary,
      monthSummary: action.payload.monthSummary,
      budget: action.payload.budget,
      savingsGoals: action.payload.savingsGoals,
    };
    default: return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const refreshData = useCallback(() => {
    const now = new Date();
    const transactions = TransactionDB.getAll();
    const summary = TransactionDB.getSummary();
    const monthSummary = TransactionDB.getMonthSummary(now.getFullYear(), now.getMonth());
    const budget = BudgetDB.get();
    const savingsGoals = SavingsDB.getAll();

    dispatch({
      type: 'REFRESH_DATA',
      payload: { transactions, summary, monthSummary, budget, savingsGoals },
    });
  }, []);

  const loadUser = useCallback(() => {
    const user = UserDB.getCurrentUser();
    dispatch({ type: 'SET_USER', payload: user });
    return user;
  }, []);

  const init = useCallback(() => {
    dispatch({ type: 'SET_LOADING', payload: true });
    loadUser();
    refreshData();
    const settings = SettingsDB.get();
    dispatch({ type: 'SET_SETTINGS', payload: settings });
    dispatch({ type: 'SET_LOADING', payload: false });
  }, [loadUser, refreshData]);

  useEffect(() => {
    init();
  }, [init]);

  // Apply theme
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', state.settings.theme);
  }, [state.settings.theme]);

  const showToast = useCallback((message, type = 'success') => {
    dispatch({ type: 'SET_TOAST', payload: { message, type, id: Date.now() } });
    setTimeout(() => dispatch({ type: 'SET_TOAST', payload: null }), 3000);
  }, []);

  const updateSettings = useCallback((updates) => {
    const updated = SettingsDB.update(updates);
    dispatch({ type: 'SET_SETTINGS', payload: updated });
    return updated;
  }, []);

  const login = useCallback((credential, password) => {
    const result = UserDB.login({ credential, password });
    if (result.success) {
      dispatch({ type: 'SET_USER', payload: result.user });
      refreshData();
    }
    return result;
  }, [refreshData]);

  const logout = useCallback(() => {
    UserDB.logout();
    dispatch({ type: 'SET_USER', payload: null });
  }, []);

  const value = {
    ...state,
    dispatch,
    refreshData,
    loadUser,
    showToast,
    updateSettings,
    login,
    logout,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
};
