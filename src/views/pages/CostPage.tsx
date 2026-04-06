import { useState } from 'react';
import { Plus, Search } from 'lucide-react';
import { useCostCalculator } from '../../viewmodels/useCostCalculator';
import type { Expense } from '../../models/types';
import type { ExpenseFormValues } from '../../models/schemas';
import { Card, StatCard } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { Input } from '../components/common/Input';
import { EmptyState } from '../components/common/EmptyState';
import { ExpenseForm } from '../components/cost/ExpenseForm';
import { ExpenseItem } from '../components/cost/ExpenseItem';
import { CategoryPieChart } from '../components/cost/CategoryPieChart';
import { formatCurrency } from '../../utils/helpers';
import { Wallet, Calendar, Tag } from 'lucide-react';

export function CostPage() {
  const {
    expenses,
    totalMonthly,
    totalDaily,
    categoryBreakdown,
    currency,
    handleAddExpense,
    handleUpdateExpense,
    handleDeleteExpense,
  } = useCostCalculator();

  const [addOpen, setAddOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Expense | null>(null);
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');

  // Filtered & searched expenses
  const filtered = expenses.filter((e) => {
    const matchSearch =
      e.description.toLowerCase().includes(search.toLowerCase()) ||
      e.category.toLowerCase().includes(search.toLowerCase());
    const matchCat = filterCategory === 'All' || e.category === filterCategory;
    return matchSearch && matchCat;
  });

  function onAdd(values: ExpenseFormValues) {
    handleAddExpense(values);
    setAddOpen(false);
  }

  function onEdit(values: ExpenseFormValues) {
    if (!editTarget) return;
    handleUpdateExpense(editTarget.id, values);
    setEditTarget(null);
  }

  const categories = ['All', 'Food', 'Transport', 'Rent', 'Utilities', 'Others'];

  return (
    <div className="space-y-6">
      {/* Stat row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard label="Today" value={formatCurrency(totalDaily, currency)} icon={<Calendar size={18} />} color="bg-primary-600" />
        <StatCard label="This Month" value={formatCurrency(totalMonthly, currency)} icon={<Wallet size={18} />} color="bg-violet-500" />
        <StatCard label="Categories" value={String(categoryBreakdown.length)} icon={<Tag size={18} />} color="bg-emerald-500" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left: expense list */}
        <div className="lg:col-span-2 space-y-4">
          {/* Controls */}
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex-1 min-w-[200px]">
              <Input
                placeholder="Search expenses…"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                leftIcon={<Search size={15} />}
              />
            </div>
            <Button icon={<Plus size={16} />} onClick={() => setAddOpen(true)}>
              Add Expense
            </Button>
          </div>

          {/* Category filter pills */}
          <div className="flex gap-2 flex-wrap">
            {categories.map((c) => (
              <button
                key={c}
                onClick={() => setFilterCategory(c)}
                className={[
                  'px-3 py-1 rounded-full text-xs font-medium transition-colors',
                  filterCategory === c
                    ? 'bg-primary-600 text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700',
                ].join(' ')}
              >
                {c}
              </button>
            ))}
          </div>

          {/* List */}
          <Card padding="none">
            {filtered.length === 0 ? (
              <EmptyState
                icon="💸"
                title="No expenses found"
                description={
                  search || filterCategory !== 'All'
                    ? 'Try adjusting your search or filter'
                    : 'Add your first expense to get started'
                }
                action={
                  !search && filterCategory === 'All' ? (
                    <Button size="sm" icon={<Plus size={14} />} onClick={() => setAddOpen(true)}>
                      Add Expense
                    </Button>
                  ) : undefined
                }
              />
            ) : (
              <div className="divide-y divide-slate-50 dark:divide-slate-800">
                {filtered.map((e) => (
                  <ExpenseItem
                    key={e.id}
                    expense={e}
                    currency={currency}
                    onEdit={setEditTarget}
                    onDelete={handleDeleteExpense}
                  />
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Right: pie chart */}
        <div className="space-y-4">
          <Card>
            <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-1">This Month</h3>
            <p className="text-xs text-slate-400 dark:text-slate-500 mb-3">Category breakdown</p>
            <CategoryPieChart data={categoryBreakdown} />
          </Card>
        </div>
      </div>

      {/* Add modal */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Expense">
        <ExpenseForm onSubmit={onAdd} onCancel={() => setAddOpen(false)} />
      </Modal>

      {/* Edit modal */}
      <Modal open={!!editTarget} onClose={() => setEditTarget(null)} title="Edit Expense">
        <ExpenseForm
          onSubmit={onEdit}
          onCancel={() => setEditTarget(null)}
          defaultValues={editTarget ?? undefined}
          isEditing
        />
      </Modal>
    </div>
  );
}
