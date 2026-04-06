import { useCostCalculator } from '../../viewmodels/useCostCalculator';
import { Card } from '../components/common/Card';
import { MonthlyBarChart } from '../components/cost/MonthlyBarChart';
import { CategoryPieChart } from '../components/cost/CategoryPieChart';
import { formatCurrency, CATEGORY_ICONS } from '../../utils/helpers';
import { EmptyState } from '../components/common/EmptyState';
import type { ExpenseCategory } from '../../models/types';

export function InsightsPage() {
  const { expenses, monthlyTrend, categoryBreakdown, currency, thisMonthExpenses } = useCostCalculator();

  // Top spending category
  const topCategory = categoryBreakdown.reduce<{ name: ExpenseCategory; value: number } | null>(
    (max, c) => (max === null || c.value > max.value ? { name: c.name, value: c.value } : max),
    null
  );

  // Average daily spend (this month)
  const daysInMonth = new Date(new Date().getFullYear(), new Date().getMonth() + 1, 0).getDate();
  const avgDaily = thisMonthExpenses.length > 0
    ? thisMonthExpenses.reduce((a, e) => a + e.amount, 0) / daysInMonth
    : 0;

  // Month-over-month comparison
  const lastTwo = monthlyTrend.slice(-2);
  const momDiff =
    lastTwo.length === 2
      ? ((lastTwo[1].total - lastTwo[0].total) / lastTwo[0].total) * 100
      : null;

  if (expenses.length === 0) {
    return (
      <EmptyState
        icon="📊"
        title="No data yet"
        description="Add some expenses to see your spending insights"
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Quick insight cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Avg daily */}
        <Card className="animate-fade-in">
          <p className="text-sm text-slate-500 dark:text-slate-400">Avg Daily Spend</p>
          <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
            {formatCurrency(avgDaily, currency)}
          </p>
          <p className="text-xs text-slate-400 mt-1">This month</p>
        </Card>

        {/* Top category */}
        {topCategory && (
          <Card className="animate-fade-in">
            <p className="text-sm text-slate-500 dark:text-slate-400">Top Category</p>
            <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1 flex items-center gap-2">
              <span>{CATEGORY_ICONS[topCategory.name]}</span>
              {topCategory.name}
            </p>
            <p className="text-xs text-slate-400 mt-1">{formatCurrency(topCategory.value, currency)}</p>
          </Card>
        )}

        {/* MoM */}
        {momDiff !== null && (
          <Card className="animate-fade-in">
            <p className="text-sm text-slate-500 dark:text-slate-400">vs Last Month</p>
            <p className={`text-2xl font-bold mt-1 ${momDiff > 0 ? 'text-red-500' : 'text-green-500'}`}>
              {momDiff > 0 ? '▲' : '▼'} {Math.abs(momDiff).toFixed(1)}%
            </p>
            <p className="text-xs text-slate-400 mt-1">
              {momDiff > 0 ? 'Spending increased' : 'Spending decreased'}
            </p>
          </Card>
        )}
      </div>

      {/* Monthly trend */}
      <Card>
        <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-4">
          Monthly Spending Trend
        </h3>
        <MonthlyBarChart data={monthlyTrend} />
      </Card>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card>
          <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-4">
            Category Breakdown (This Month)
          </h3>
          <CategoryPieChart data={categoryBreakdown} />
        </Card>

        <Card>
          <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-4">
            Category Totals
          </h3>
          <div className="space-y-3">
            {categoryBreakdown
              .sort((a, b) => b.value - a.value)
              .map((c) => {
                const pct = thisMonthExpenses.length > 0
                  ? (c.value / thisMonthExpenses.reduce((a, e) => a + e.amount, 0)) * 100
                  : 0;
                return (
                  <div key={c.name}>
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2 text-sm text-slate-700 dark:text-slate-300">
                        <span>{CATEGORY_ICONS[c.name]}</span>
                        {c.name}
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs text-slate-400">{pct.toFixed(1)}%</span>
                        <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                          {formatCurrency(c.value, currency)}
                        </span>
                      </div>
                    </div>
                    <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-700"
                        style={{ width: `${pct}%`, backgroundColor: c.fill }}
                      />
                    </div>
                  </div>
                );
              })}
          </div>
        </Card>
      </div>
    </div>
  );
}
