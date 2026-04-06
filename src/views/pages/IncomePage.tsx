import { useState } from 'react';
import { Plus, Search, TrendingUp, Wallet, ArrowDownCircle } from 'lucide-react';
import { useIncome } from '../../viewmodels/useIncome';
import type { Income } from '../../models/types';
import type { IncomeFormValues } from '../../models/schemas';
import { Card, StatCard } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { Input } from '../components/common/Input';
import { EmptyState } from '../components/common/EmptyState';
import { IncomeForm } from '../components/income/IncomeForm';
import { IncomeItem } from '../components/income/IncomeItem';
import { IncomePieChart } from '../components/income/IncomePieChart';
import { formatCurrency, INCOME_SOURCE_ICONS } from '../../utils/helpers';

export function IncomePage() {
  const {
    incomes,
    totalMonthlyIncome,
    totalMonthlyExpenses,
    cashOnHand,
    sourceBreakdown,
    currency,
    handleAddIncome,
    handleUpdateIncome,
    handleDeleteIncome,
  } = useIncome();

  const [addOpen, setAddOpen]       = useState(false);
  const [editTarget, setEditTarget] = useState<Income | null>(null);
  const [search, setSearch]         = useState('');
  const [filterSource, setFilterSource] = useState('All');

  const filtered = incomes.filter((i) => {
    const matchSearch =
      i.description.toLowerCase().includes(search.toLowerCase()) ||
      i.source.toLowerCase().includes(search.toLowerCase());
    const matchSrc = filterSource === 'All' || i.source === filterSource;
    return matchSearch && matchSrc;
  });

  function onAdd(values: IncomeFormValues) {
    handleAddIncome(values);
    setAddOpen(false);
  }

  function onEdit(values: IncomeFormValues) {
    if (!editTarget) return;
    handleUpdateIncome(editTarget.id, values);
    setEditTarget(null);
  }

  const sources = ['All', 'Salary', 'Freelance', 'Business', 'Investment', 'Rental', 'Others'];

  const cashPositive = cashOnHand >= 0;

  return (
    <div className="space-y-6">
      {/* Stat row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Monthly Income"
          value={formatCurrency(totalMonthlyIncome, currency)}
          icon={<TrendingUp size={18} />}
          color="bg-green-500"
        />
        <StatCard
          label="Monthly Expenses"
          value={formatCurrency(totalMonthlyExpenses, currency)}
          icon={<Wallet size={18} />}
          color="bg-red-500"
        />
        {/* Cash on hand — dynamic color */}
        <Card className="animate-fade-in">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400">Cash on Hand</p>
              <p className={`mt-1 text-2xl font-bold ${cashPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                {cashPositive ? '' : '-'}{formatCurrency(Math.abs(cashOnHand), currency)}
              </p>
              <p className="mt-1 text-xs text-slate-400">
                {cashPositive ? 'Surplus this month' : 'Deficit this month'}
              </p>
            </div>
            <div className={`p-3 rounded-xl ${cashPositive ? 'bg-green-500' : 'bg-red-500'} text-white`}>
              <ArrowDownCircle size={18} />
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left: income list */}
        <div className="lg:col-span-2 space-y-4">
          {/* Controls */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex-1 min-w-[200px]">
              <Input
                placeholder="Search income…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                leftIcon={<Search size={15} />}
              />
            </div>
            <Button icon={<Plus size={16} />} onClick={() => setAddOpen(true)}>
              Add Income
            </Button>
          </div>

          {/* Source filter pills */}
          <div className="flex gap-2 flex-wrap">
            {sources.map((s) => (
              <button
                key={s}
                onClick={() => setFilterSource(s)}
                className={[
                  'px-3 py-1 rounded-full text-xs font-medium transition-colors',
                  filterSource === s
                    ? 'bg-green-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700',
                ].join(' ')}
              >
                {s !== 'All' && INCOME_SOURCE_ICONS[s as never]} {s}
              </button>
            ))}
          </div>

          {/* List */}
          <Card padding="none">
            {filtered.length === 0 ? (
              <EmptyState
                icon="💰"
                title="No income records found"
                description={
                  search || filterSource !== 'All'
                    ? 'Try adjusting your search or filter'
                    : 'Add your first income entry to start tracking'
                }
                action={
                  !search && filterSource === 'All' ? (
                    <Button size="sm" icon={<Plus size={14} />} onClick={() => setAddOpen(true)}>
                      Add Income
                    </Button>
                  ) : undefined
                }
              />
            ) : (
              <div className="divide-y divide-slate-50 dark:divide-slate-800">
                {filtered.map((i) => (
                  <IncomeItem
                    key={i.id}
                    income={i}
                    currency={currency}
                    onEdit={setEditTarget}
                    onDelete={handleDeleteIncome}
                  />
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Right: pie chart + summary */}
        <div className="space-y-4">
          <Card>
            <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-1">This Month</h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 mb-3">Income by source</p>
            <IncomePieChart data={sourceBreakdown} />
          </Card>

          {/* Income vs Expense bar */}
          {(totalMonthlyIncome > 0 || totalMonthlyExpenses > 0) && (
            <Card>
              <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-4">Budget Health</h3>
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-500 dark:text-slate-400">Income</span>
                    <span className="font-medium text-green-600 dark:text-green-400">
                      {formatCurrency(totalMonthlyIncome, currency)}
                    </span>
                  </div>
                  <div className="h-2.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div className="h-full bg-green-500 rounded-full" style={{ width: '100%' }} />
                  </div>
                </div>

                <div>
                  <div className="flex justify-between text-xs mb-1">
                    <span className="text-slate-500 dark:text-slate-400">Expenses</span>
                    <span className="font-medium text-red-500">
                      {formatCurrency(totalMonthlyExpenses, currency)}
                    </span>
                  </div>
                  <div className="h-2.5 bg-slate-100 dark:bg-slate-700 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-red-500 rounded-full transition-all duration-700"
                      style={{
                        width: totalMonthlyIncome > 0
                          ? `${Math.min((totalMonthlyExpenses / totalMonthlyIncome) * 100, 100)}%`
                          : '100%',
                      }}
                    />
                  </div>
                </div>

                <div className={`flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-700`}>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    {cashPositive ? 'Savings rate' : 'Over budget by'}
                  </span>
                  <span className={`text-sm font-bold ${cashPositive ? 'text-green-600 dark:text-green-400' : 'text-red-500'}`}>
                    {cashPositive && totalMonthlyIncome > 0
                      ? `${((cashOnHand / totalMonthlyIncome) * 100).toFixed(1)}%`
                      : formatCurrency(Math.abs(cashOnHand), currency)}
                  </span>
                </div>
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* Add modal */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Income">
        <IncomeForm onSubmit={onAdd} onCancel={() => setAddOpen(false)} />
      </Modal>

      {/* Edit modal */}
      <Modal open={!!editTarget} onClose={() => setEditTarget(null)} title="Edit Income">
        <IncomeForm
          onSubmit={onEdit}
          onCancel={() => setEditTarget(null)}
          defaultValues={editTarget ?? undefined}
          isEditing
        />
      </Modal>
    </div>
  );
}
