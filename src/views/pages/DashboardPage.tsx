import { Wallet, Activity, ArrowUpCircle, ArrowDownCircle, Banknote, HandCoins, CalendarDays } from 'lucide-react';
import { useCostCalculator } from '../../viewmodels/useCostCalculator';
import { useBMI } from '../../viewmodels/useBMI';
import { useIncome } from '../../viewmodels/useIncome';
import { useLoan } from '../../viewmodels/useLoan';
import { StatCard, Card } from '../components/common/Card';
import { CategoryPieChart } from '../components/cost/CategoryPieChart';
import { MonthlyBarChart } from '../components/cost/MonthlyBarChart';
import { formatCurrency, getBMICategoryBg, formatDate } from '../../utils/helpers';
import { useNavigate } from 'react-router-dom';
import { Button } from '../components/common/Button';
import { EmptyState } from '../components/common/EmptyState';

export function DashboardPage() {
  const { totalMonthly, totalDaily, categoryBreakdown, monthlyTrend, currency, thisMonthExpenses } =
    useCostCalculator();
  const { totalMonthlyIncome, totalYearlyIncome, cashOnHand, thisMonthIncomes, thisMonthLoanCashEffect } = useIncome();
  const { totalPendingReceive, totalPendingPay, pendingLent, pendingBorrowed } = useLoan();
  const { bmiRecords } = useBMI();
  const navigate = useNavigate();

  const latestBMI    = bmiRecords[0] ?? null;
  const cashPositive = cashOnHand >= 0;
  const netLoans     = totalPendingReceive - totalPendingPay;

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-50">
          Good {getGreeting()} 👋
        </h2>
        <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
          {new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}
        </p>
      </div>

      {/* Stat cards — row 1: income & expenses */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <StatCard
          label={`${new Date().getFullYear()} Total Income`}
          value={formatCurrency(totalYearlyIncome, currency)}
          icon={<CalendarDays size={16} />}
          color="bg-teal-600"
        />
        <StatCard
          label="Monthly Income"
          value={formatCurrency(totalMonthlyIncome, currency)}
          icon={<ArrowUpCircle size={16} />}
          color="bg-green-500"
        />
        <StatCard
          label="Monthly Expenses"
          value={formatCurrency(totalMonthly, currency)}
          icon={<Wallet size={16} />}
          color="bg-red-500"
        />
        <StatCard
          label="Today's Spend"
          value={formatCurrency(totalDaily, currency)}
          icon={<ArrowDownCircle size={16} />}
          color="bg-primary-600"
        />
      </div>

      {/* Stat cards — row 2: loans & BMI */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
        <StatCard
          label="To Receive"
          value={formatCurrency(totalPendingReceive, currency)}
          icon={<HandCoins size={16} />}
          color="bg-emerald-500"
        />
        <StatCard
          label="To Pay Back"
          value={formatCurrency(totalPendingPay, currency)}
          icon={<HandCoins size={16} />}
          color="bg-orange-500"
        />
        <StatCard
          label="Latest BMI"
          value={latestBMI ? String(latestBMI.bmi) : '—'}
          icon={<Activity size={16} />}
          color="bg-violet-500"
        />
      </div>

      {/* Cash on hand — prominent card */}
      <Card className={`border-2 ${cashPositive ? 'border-green-200 dark:border-green-800/50' : 'border-red-200 dark:border-red-800/50'}`}>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <p className="text-sm text-slate-500 dark:text-slate-400 font-medium">Cash on Hand (This Month)</p>
            <p className={`text-4xl font-bold mt-1 ${cashPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
              {cashPositive ? '' : '-'}{formatCurrency(Math.abs(cashOnHand), currency)}
            </p>
            <div className="flex flex-wrap gap-3 mt-2 text-xs text-slate-400 dark:text-slate-500">
              <span>Income: <span className="text-green-600 dark:text-green-400 font-medium">{formatCurrency(totalMonthlyIncome, currency)}</span></span>
              <span>Expenses: <span className="text-red-500 font-medium">-{formatCurrency(totalMonthly, currency)}</span></span>
              {thisMonthLoanCashEffect !== 0 && (
                <span>
                  Loans: <span className={`font-medium ${thisMonthLoanCashEffect > 0 ? 'text-green-600 dark:text-green-400' : 'text-red-500'}`}>
                    {thisMonthLoanCashEffect > 0 ? '+' : ''}{formatCurrency(thisMonthLoanCashEffect, currency)}
                  </span>
                </span>
              )}
            </div>
          </div>
          <div className="flex flex-col items-end gap-1">
            <div className={`p-3 rounded-2xl ${cashPositive ? 'bg-green-100 dark:bg-green-900/30' : 'bg-red-100 dark:bg-red-900/30'}`}>
              <Banknote size={28} className={cashPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'} />
            </div>
            <span className={`text-xs font-semibold ${cashPositive ? 'text-green-600 dark:text-green-400' : 'text-red-500'}`}>
              {cashPositive ? '✓ Surplus' : '⚠ Deficit'}
            </span>
          </div>
        </div>

        {/* Budget progress bar */}
        {totalMonthlyIncome > 0 && (
          <div className="mt-4">
            <div className="flex justify-between text-xs text-slate-400 mb-1.5">
              <span>Spent {totalMonthlyIncome > 0 ? Math.min((totalMonthly / totalMonthlyIncome) * 100, 100).toFixed(0) : 0}% of income</span>
              <span>{formatCurrency(totalMonthlyIncome - totalMonthly, currency)} remaining</span>
            </div>
            <div className="h-2 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all duration-700 ${cashPositive ? 'bg-green-500' : 'bg-red-500'}`}
                style={{ width: `${Math.min((totalMonthly / totalMonthlyIncome) * 100, 100)}%` }}
              />
            </div>
          </div>
        )}
      </Card>

      {/* Loan summary quick card */}
      {(pendingLent.length > 0 || pendingBorrowed.length > 0) && (
        <Card className="border border-amber-100 dark:border-amber-800/30 bg-amber-50/50 dark:bg-amber-900/10">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-slate-800 dark:text-slate-200 flex items-center gap-2">
              <HandCoins size={16} className="text-amber-600 dark:text-amber-400" />
              Pending Loans
            </h3>
            <Button variant="ghost" size="sm" onClick={() => navigate('/loans')}>
              Manage
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">{pendingLent.length} people owe you</p>
              <div className="space-y-1">
                {pendingLent.slice(0, 3).map((l) => (
                  <div key={l.id} className="flex justify-between text-xs">
                    <span className="text-slate-600 dark:text-slate-400 truncate mr-2">{l.personName}</span>
                    <span className="text-green-600 dark:text-green-400 font-medium tabular-nums">+{formatCurrency(l.amount, currency)}</span>
                  </div>
                ))}
                {pendingLent.length > 3 && <p className="text-xs text-slate-400">+{pendingLent.length - 3} more</p>}
              </div>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mb-1">You owe {pendingBorrowed.length} people</p>
              <div className="space-y-1">
                {pendingBorrowed.slice(0, 3).map((l) => (
                  <div key={l.id} className="flex justify-between text-xs">
                    <span className="text-slate-600 dark:text-slate-400 truncate mr-2">{l.personName}</span>
                    <span className="text-red-500 font-medium tabular-nums">-{formatCurrency(l.amount, currency)}</span>
                  </div>
                ))}
                {pendingBorrowed.length > 3 && <p className="text-xs text-slate-400">+{pendingBorrowed.length - 3} more</p>}
              </div>
            </div>
          </div>
          <div className="mt-3 pt-3 border-t border-amber-100 dark:border-amber-800/30 flex justify-between text-xs">
            <span className="text-slate-500 dark:text-slate-400">Net position</span>
            <span className={`font-semibold ${netLoans >= 0 ? 'text-green-600 dark:text-green-400' : 'text-red-500'}`}>
              {netLoans >= 0 ? '+' : ''}{formatCurrency(netLoans, currency)}
            </span>
          </div>
        </Card>
      )}

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-800 dark:text-slate-200">Monthly Spending</h3>
            <Button variant="ghost" size="sm" onClick={() => navigate('/insights')}>View all</Button>
          </div>
          <MonthlyBarChart data={monthlyTrend} />
        </Card>
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h3 className="font-semibold text-slate-800 dark:text-slate-200">Expense Breakdown</h3>
            <span className="text-xs text-slate-400 dark:text-slate-500">This month</span>
          </div>
          <CategoryPieChart data={categoryBreakdown} />
        </Card>
      </div>

      {/* Quick lists row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Income */}
        <Card>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-slate-800 dark:text-slate-200">Recent Income</h3>
            <Button variant="ghost" size="sm" onClick={() => navigate('/income')}>Manage</Button>
          </div>
          {thisMonthIncomes.length === 0 ? (
            <EmptyState icon="💰" title="No income yet" description="Add income to track cash on hand"
              action={<Button size="sm" onClick={() => navigate('/income')}>Add Income</Button>} />
          ) : (
            <div className="space-y-1">
              {thisMonthIncomes.slice(0, 4).map((i) => (
                <div key={i.id} className="flex items-center justify-between py-1.5 px-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <div>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300 truncate max-w-[120px]">{i.description}</p>
                    <p className="text-xs text-slate-400">{i.source}</p>
                  </div>
                  <span className="text-sm font-semibold text-green-600 dark:text-green-400">+{formatCurrency(i.amount, currency)}</span>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* Expenses */}
        <Card>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-slate-800 dark:text-slate-200">Recent Expenses</h3>
            <Button variant="ghost" size="sm" onClick={() => navigate('/costs')}>Manage</Button>
          </div>
          {thisMonthExpenses.length === 0 ? (
            <EmptyState icon="💸" title="No expenses yet" description="Add your first expense"
              action={<Button size="sm" onClick={() => navigate('/costs')}>Add Expense</Button>} />
          ) : (
            <div className="space-y-1">
              {thisMonthExpenses.slice(0, 4).map((e) => (
                <div key={e.id} className="flex items-center justify-between py-1.5 px-2 rounded-lg hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                  <div>
                    <p className="text-sm font-medium text-slate-700 dark:text-slate-300 truncate max-w-[120px]">{e.description}</p>
                    <p className="text-xs text-slate-400">{e.category} · {formatDate(e.date)}</p>
                  </div>
                  <span className="text-sm font-semibold text-slate-800 dark:text-slate-200">{formatCurrency(e.amount, currency)}</span>
                </div>
              ))}
            </div>
          )}
        </Card>

        {/* BMI */}
        <Card>
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-semibold text-slate-800 dark:text-slate-200">BMI Status</h3>
            <Button variant="ghost" size="sm" onClick={() => navigate('/bmi')}>Calculate</Button>
          </div>
          {latestBMI ? (
            <div className="flex flex-col items-center py-3">
              <div className={`text-4xl font-bold mb-2 ${getBMICategoryBg(latestBMI.category).split(' ')[1]?.replace('bg-', 'text-') ?? 'text-primary-600'}`}>
                {latestBMI.bmi}
              </div>
              <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getBMICategoryBg(latestBMI.category)}`}>
                {latestBMI.category}
              </span>
              <p className="text-xs text-slate-400 dark:text-slate-500 mt-2">Recorded {formatDate(latestBMI.date)}</p>
            </div>
          ) : (
            <EmptyState icon="⚖️" title="No BMI recorded" description="Calculate your BMI"
              action={<Button size="sm" onClick={() => navigate('/bmi')}>Calculate BMI</Button>} />
          )}
        </Card>
      </div>
    </div>
  );
}

function getGreeting(): string {
  const hour = new Date().getHours();
  if (hour < 12) return 'morning';
  if (hour < 18) return 'afternoon';
  return 'evening';
}
