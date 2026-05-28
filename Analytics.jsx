// ============================================================
// pages/Analytics.jsx
// ============================================================
import { useState, useEffect } from 'react';
import { TrendingUp, TrendingDown, Zap, Calendar } from 'lucide-react';
import {
  PieChart, Pie, Cell, Tooltip, ResponsiveContainer,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  LineChart, Line, Area, AreaChart,
} from 'recharts';
import { TransactionDB } from '../utils/db';
import { CHART_COLORS, EXPENSE_CATEGORIES, formatAmount, getCategoryInfo } from '../utils/constants';
import { useApp } from '../contexts/AppContext';
import { PageHeader, EmptyState } from '../components/UI';

const MONTHS = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

export default function Analytics() {
  const { settings } = useApp();
  const currency = settings.currency || '₹';

  const [period,      setPeriod]      = useState('month');
  const [catBreakdown, setCatBreakdown] = useState([]);
  const [monthlyData,  setMonthlyData]  = useState([]);
  const [insights,     setInsights]     = useState({});

  useEffect(() => {
    const now   = new Date();
    const cat   = TransactionDB.getCategoryBreakdown(now.getFullYear(), now.getMonth());
    const trend = TransactionDB.getLast6MonthsData();
    setCatBreakdown(cat);
    setMonthlyData(trend);

    // Compute insights
    const allTxs   = TransactionDB.getAll();
    const expenses = allTxs.filter(t => t.type === 'expense');
    const topCat   = cat[0] || null;
    const avgMonthly = trend.length
      ? trend.reduce((s, m) => s + m.expense, 0) / trend.filter(m => m.expense > 0).length || 0
      : 0;

    // Most active day
    const dayCounts = {};
    expenses.forEach(t => {
      const day = new Date(t.date).toLocaleDateString('en-IN', { weekday: 'long' });
      dayCounts[day] = (dayCounts[day] || 0) + 1;
    });
    const busiest = Object.entries(dayCounts).sort((a,b) => b[1]-a[1])[0];

    setInsights({ topCat, avgMonthly, busiest });
  }, []);

  const CustomTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null;
    return (
      <div style={{
        background: 'var(--bg-elevated)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-md)',
        padding: '10px 14px',
        fontSize: '0.8rem',
      }}>
        {payload.map((p, i) => (
          <div key={i} style={{ color: p.color, fontWeight: 600 }}>
            {p.name}: {formatAmount(p.value, currency)}
          </div>
        ))}
      </div>
    );
  };

  const PieTooltip = ({ active, payload }) => {
    if (!active || !payload?.length) return null;
    const item = payload[0];
    return (
      <div style={{
        background: 'var(--bg-elevated)',
        border: '1px solid var(--border)',
        borderRadius: 'var(--radius-md)',
        padding: '8px 12px',
        fontSize: '0.8rem',
      }}>
        <div style={{ color: item.payload.fill, fontWeight: 700 }}>{item.name}</div>
        <div style={{ color: 'var(--text-primary)' }}>{formatAmount(item.value, currency)}</div>
        <div style={{ color: 'var(--text-muted)' }}>{((item.value / catBreakdown.reduce((s,c)=>s+c.amount,0))*100).toFixed(1)}%</div>
      </div>
    );
  };

  return (
    <div className="page-container" style={{ paddingTop: 'calc(var(--safe-top))' }}>
      <PageHeader title="Analytics" subtitle="Spending insights" />

      <div style={{ padding: '0 16px' }}>
        {/* ---- PERIOD FILTER ---- */}
        <div className="chip-row" style={{ marginBottom: '16px' }}>
          {['month', '3months', '6months', 'year'].map(p => (
            <button
              key={p}
              className={`chip ${period === p ? 'active' : ''}`}
              onClick={() => setPeriod(p)}
            >
              {p === 'month' ? 'This Month' : p === '3months' ? '3 Months' : p === '6months' ? '6 Months' : 'This Year'}
            </button>
          ))}
        </div>

        {/* ---- PIE CHART: Category Breakdown ---- */}
        <div className="chart-container">
          <div className="chart-title">💸 Expense by Category</div>
          {catBreakdown.length === 0 ? (
            <EmptyState emoji="📊" title="No expense data" description="Add expenses to see breakdown" />
          ) : (
            <>
              <ResponsiveContainer width="100%" height={200}>
                <PieChart>
                  <Pie
                    data={catBreakdown}
                    dataKey="amount"
                    nameKey="category"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={3}
                    strokeWidth={0}
                  >
                    {catBreakdown.map((_, i) => (
                      <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip content={<PieTooltip />} />
                </PieChart>
              </ResponsiveContainer>

              {/* Legend */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '8px' }}>
                {catBreakdown.slice(0, 5).map((item, i) => {
                  const cat = getCategoryInfo(item.category);
                  const total = catBreakdown.reduce((s, c) => s + c.amount, 0);
                  const pct = ((item.amount / total) * 100).toFixed(1);
                  return (
                    <div key={item.category} className="flex items-center gap-sm">
                      <div style={{
                        width: 10, height: 10, borderRadius: '50%', flexShrink: 0,
                        background: CHART_COLORS[i % CHART_COLORS.length],
                      }} />
                      <span style={{ flex: 1, fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                        {cat?.emoji} {cat?.label || item.category}
                      </span>
                      <span className="font-bold" style={{ fontSize: '0.875rem' }}>
                        {pct}%
                      </span>
                      <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)', width: '70px', textAlign: 'right' }}>
                        {formatAmount(item.amount, currency)}
                      </span>
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>

        {/* ---- BAR CHART: Monthly Spending ---- */}
        <div className="chart-container">
          <div className="chart-title">📅 Monthly Spending (6 months)</div>
          {monthlyData.every(m => m.expense === 0 && m.income === 0) ? (
            <EmptyState emoji="📈" title="No data yet" description="Transactions will show here" />
          ) : (
            <ResponsiveContainer width="100%" height={180}>
              <BarChart data={monthlyData} barSize={10}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                />
                <YAxis hide />
                <Tooltip content={<CustomTooltip />} />
                <Bar dataKey="income"  fill="var(--income)"  name="Income"  radius={[4,4,0,0]} />
                <Bar dataKey="expense" fill="var(--expense)" name="Expense" radius={[4,4,0,0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* ---- AREA CHART: Savings Trend ---- */}
        <div className="chart-container">
          <div className="chart-title">💰 Savings Trend</div>
          {monthlyData.every(m => m.savings === 0) ? (
            <EmptyState emoji="📉" title="No savings data" description="Add income and expenses to track savings" />
          ) : (
            <ResponsiveContainer width="100%" height={150}>
              <AreaChart data={monthlyData}>
                <defs>
                  <linearGradient id="savingsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%"  stopColor="var(--primary)" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}   />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" vertical={false} />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: 'var(--text-muted)', fontSize: 11 }}
                />
                <YAxis hide />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="savings"
                  name="Savings"
                  stroke="var(--primary)"
                  strokeWidth={2.5}
                  fill="url(#savingsGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* ---- SMART INSIGHTS ---- */}
        <div className="section-header">
          <div className="section-title">✨ Smart Insights</div>
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '16px' }}>
          {insights.topCat && (
            <div className="insight-card">
              <div className="insight-icon">
                <TrendingDown size={18} />
              </div>
              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  Top Spending Category
                </div>
                <div style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                  {getCategoryInfo(insights.topCat.category)?.emoji} {getCategoryInfo(insights.topCat.category)?.label}
                  {' — '}{formatAmount(insights.topCat.amount, currency)}
                </div>
              </div>
            </div>
          )}

          {insights.avgMonthly > 0 && (
            <div className="insight-card">
              <div className="insight-icon" style={{ background: 'var(--accent-dim)', color: 'var(--accent)' }}>
                <Calendar size={18} />
              </div>
              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  Avg Monthly Expense
                </div>
                <div style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                  {formatAmount(Math.round(insights.avgMonthly), currency)}
                </div>
              </div>
            </div>
          )}

          {insights.busiest && (
            <div className="insight-card">
              <div className="insight-icon" style={{ background: 'rgba(244,63,94,0.15)', color: 'var(--expense)' }}>
                <Zap size={18} />
              </div>
              <div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontWeight: 600 }}>
                  Most Active Spending Day
                </div>
                <div style={{ fontSize: '0.9375rem', fontWeight: 700, color: 'var(--text-primary)', marginTop: '2px' }}>
                  {insights.busiest[0]} ({insights.busiest[1]} transactions)
                </div>
              </div>
            </div>
          )}

          {!insights.topCat && !insights.avgMonthly && !insights.busiest && (
            <EmptyState
              emoji="🔮"
              title="Insights will appear here"
              description="Add more transactions to unlock smart analysis"
            />
          )}
        </div>
      </div>
    </div>
  );
}
