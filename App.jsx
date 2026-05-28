// ============================================================
// App.jsx — Root Router + Layout
// ============================================================
import { Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useApp } from './contexts/AppContext';
import { BottomNav, Toast } from './components/UI';
import { ROUTES } from './utils/constants';

import SplashScreen  from './pages/SplashScreen';
import Onboarding    from './pages/Onboarding';
import { Login, Register } from './pages/Auth';
import Dashboard     from './pages/Dashboard';
import AddExpense    from './pages/AddExpense';
import AddIncome     from './pages/AddIncome';
import Transactions  from './pages/Transactions';
import Analytics     from './pages/Analytics';
import Savings       from './pages/Savings';
import Settings      from './pages/Settings';
import PinLock       from './pages/PinLock';

const NAV_ROUTES = [
  ROUTES.DASHBOARD,
  ROUTES.TRANSACTIONS,
  ROUTES.ANALYTICS,
  ROUTES.SAVINGS,
  ROUTES.SETTINGS,
];

function ProtectedRoute({ children }) {
  const { user } = useApp();
  if (!user) return <Navigate to={ROUTES.LOGIN} replace />;
  return children;
}

export default function App() {
  const location = useLocation();
  const showNav  = NAV_ROUTES.includes(location.pathname);

  return (
    <div className="app-shell">
      <Toast />
      <Routes>
        {/* Public */}
        <Route path={ROUTES.SPLASH}      element={<SplashScreen />} />
        <Route path={ROUTES.ONBOARDING}  element={<Onboarding />} />
        <Route path={ROUTES.LOGIN}       element={<Login />} />
        <Route path={ROUTES.REGISTER}    element={<Register />} />
        <Route path={ROUTES.PIN_LOCK}    element={<PinLock />} />

        {/* Protected */}
        <Route path={ROUTES.DASHBOARD}    element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path={ROUTES.ADD_EXPENSE}  element={<ProtectedRoute><AddExpense /></ProtectedRoute>} />
        <Route path={ROUTES.ADD_INCOME}   element={<ProtectedRoute><AddIncome /></ProtectedRoute>} />
        <Route path={ROUTES.TRANSACTIONS} element={<ProtectedRoute><Transactions /></ProtectedRoute>} />
        <Route path={ROUTES.ANALYTICS}    element={<ProtectedRoute><Analytics /></ProtectedRoute>} />
        <Route path={ROUTES.SAVINGS}      element={<ProtectedRoute><Savings /></ProtectedRoute>} />
        <Route path={ROUTES.SETTINGS}     element={<ProtectedRoute><Settings /></ProtectedRoute>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to={ROUTES.SPLASH} replace />} />
      </Routes>

      {showNav && <BottomNav />}
    </div>
  );
}
