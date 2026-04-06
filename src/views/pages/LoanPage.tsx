import { useState } from 'react';
import { Plus, TrendingDown, TrendingUp, Scale } from 'lucide-react';
import { useLoan } from '../../viewmodels/useLoan';
import type { Loan } from '../../models/types';
import type { LoanFormValues } from '../../models/schemas';
import { Card, StatCard } from '../components/common/Card';
import { Button } from '../components/common/Button';
import { Modal } from '../components/common/Modal';
import { EmptyState } from '../components/common/EmptyState';
import { LoanForm } from '../components/loan/LoanForm';
import { LoanCard } from '../components/loan/LoanCard';
import { formatCurrency } from '../../utils/helpers';

type FilterTab = 'all' | 'lent' | 'borrowed' | 'settled';

const TAB_LABELS: Record<FilterTab, string> = {
  all:      'All',
  lent:     '↗ To Receive',
  borrowed: '↙ To Pay',
  settled:  '✓ Settled',
};

export function LoanPage() {
  const {
    loans,
    pendingLent,
    pendingBorrowed,
    settledLent,
    settledBorrowed,
    totalPendingReceive,
    totalPendingPay,
    netLoanPosition,
    totalSettledReceived,
    totalSettledPaid,
    currency,
    handleAddLoan,
    handleUpdateLoan,
    handleDeleteLoan,
    handleToggleSettled,
  } = useLoan();

  const [tab, setTab]           = useState<FilterTab>('all');
  const [addOpen, setAddOpen]   = useState(false);
  const [editTarget, setEdit]   = useState<Loan | null>(null);

  function onAdd(values: LoanFormValues) {
    handleAddLoan(values);
    setAddOpen(false);
  }

  function onEdit(values: LoanFormValues) {
    if (!editTarget) return;
    handleUpdateLoan(editTarget.id, values);
    setEdit(null);
  }

  // Filtered list based on active tab
  const visibleLoans: Loan[] = (() => {
    switch (tab) {
      case 'lent':     return pendingLent;
      case 'borrowed': return pendingBorrowed;
      case 'settled':  return [...settledLent, ...settledBorrowed].sort((a, b) =>
        (b.settledDate ?? b.date).localeCompare(a.settledDate ?? a.date)
      );
      default:         return [
        ...pendingLent,
        ...pendingBorrowed,
        ...settledLent,
        ...settledBorrowed,
      ].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }
  })();

  const netPositive = netLoanPosition >= 0;

  return (
    <div className="space-y-6">
      {/* Stat row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total to Receive"
          value={formatCurrency(totalPendingReceive, currency)}
          icon={<TrendingUp size={18} />}
          color="bg-green-500"
        />
        <StatCard
          label="Total to Pay"
          value={formatCurrency(totalPendingPay, currency)}
          icon={<TrendingDown size={18} />}
          color="bg-red-500"
        />

        {/* Net position — dynamic */}
        <Card className="animate-fade-in col-span-2 lg:col-span-1">
          <div className="flex items-start justify-between">
            <div>
              <p className="text-sm text-slate-500 dark:text-slate-400">Net Position</p>
              <p className={`mt-1 text-xl font-bold ${netPositive ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                {netPositive ? '+' : ''}{formatCurrency(netLoanPosition, currency)}
              </p>
              <p className="text-xs text-slate-400 mt-0.5">
                {netPositive ? 'Others owe you more' : 'You owe others more'}
              </p>
            </div>
            <div className={`p-2.5 rounded-xl ${netPositive ? 'bg-green-500' : 'bg-red-500'} text-white`}>
              <Scale size={16} />
            </div>
          </div>
        </Card>

        {/* Settled summary */}
        <Card className="animate-fade-in">
          <p className="text-sm text-slate-500 dark:text-slate-400">Settled</p>
          <div className="mt-1 space-y-0.5">
            <p className="text-sm font-semibold text-green-600 dark:text-green-400">
              +{formatCurrency(totalSettledReceived, currency)} received
            </p>
            <p className="text-sm font-semibold text-red-500">
              -{formatCurrency(totalSettledPaid, currency)} paid
            </p>
          </div>
        </Card>
      </div>

      {/* Main panel */}
      <div className="space-y-4">
        {/* Tab bar + Add button */}
        <div className="flex items-center justify-between flex-wrap gap-3">
          <div className="flex gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl">
            {(Object.keys(TAB_LABELS) as FilterTab[]).map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={[
                  'px-3 py-1.5 rounded-lg text-xs font-medium transition-all whitespace-nowrap',
                  tab === t
                    ? 'bg-white dark:bg-slate-700 shadow-sm text-slate-900 dark:text-slate-100'
                    : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300',
                ].join(' ')}
              >
                {TAB_LABELS[t]}
                {t === 'lent'     && pendingLent.length     > 0 && <span className="ml-1.5 bg-green-100 dark:bg-green-900/40 text-green-700 dark:text-green-400 text-[10px] px-1.5 py-0.5 rounded-full">{pendingLent.length}</span>}
                {t === 'borrowed' && pendingBorrowed.length  > 0 && <span className="ml-1.5 bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-400 text-[10px] px-1.5 py-0.5 rounded-full">{pendingBorrowed.length}</span>}
              </button>
            ))}
          </div>
          <Button icon={<Plus size={16} />} onClick={() => setAddOpen(true)}>
            Add Entry
          </Button>
        </div>

        {/* List */}
        {visibleLoans.length === 0 ? (
          <EmptyState
            icon={tab === 'settled' ? '✅' : tab === 'lent' ? '💸' : tab === 'borrowed' ? '🤝' : '🏦'}
            title={
              tab === 'settled' ? 'No settled entries'
              : tab === 'lent' ? 'No pending receivables'
              : tab === 'borrowed' ? 'No pending payables'
              : 'No entries yet'
            }
            description={
              loans.length === 0
                ? 'Track money you lent or borrowed to see who owes what'
                : 'Nothing to show for this filter'
            }
            action={
              loans.length === 0 ? (
                <Button size="sm" icon={<Plus size={14} />} onClick={() => setAddOpen(true)}>
                  Add Entry
                </Button>
              ) : undefined
            }
          />
        ) : (
          <div className="space-y-3">
            {visibleLoans.map((loan) => (
              <LoanCard
                key={loan.id}
                loan={loan}
                currency={currency}
                onEdit={setEdit}
                onDelete={handleDeleteLoan}
                onToggleSettled={handleToggleSettled}
              />
            ))}
          </div>
        )}
      </div>

      {/* How it works info */}
      {loans.length === 0 && (
        <Card className="border-dashed border-2 border-slate-200 dark:border-slate-700 shadow-none">
          <h3 className="font-semibold text-slate-700 dark:text-slate-300 mb-3">How it works</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-slate-500 dark:text-slate-400">
            <div className="flex gap-3">
              <span className="text-2xl">💸</span>
              <div>
                <p className="font-medium text-green-600 dark:text-green-400">I Lent (To Receive)</p>
                <p className="text-xs mt-0.5">Money you gave to someone. They owe you. Check it off when you get it back — it adds to your cash on hand.</p>
              </div>
            </div>
            <div className="flex gap-3">
              <span className="text-2xl">🤝</span>
              <div>
                <p className="font-medium text-red-600 dark:text-red-400">I Borrowed (To Pay)</p>
                <p className="text-xs mt-0.5">Money you took from someone. You owe them. Check it off when you pay it back — it subtracts from your cash on hand.</p>
              </div>
            </div>
          </div>
        </Card>
      )}

      {/* Add modal */}
      <Modal open={addOpen} onClose={() => setAddOpen(false)} title="Add Loan / Borrow Entry" maxWidth="md">
        <LoanForm onSubmit={onAdd} onCancel={() => setAddOpen(false)} />
      </Modal>

      {/* Edit modal */}
      <Modal open={!!editTarget} onClose={() => setEdit(null)} title="Edit Entry" maxWidth="md">
        <LoanForm
          onSubmit={onEdit}
          onCancel={() => setEdit(null)}
          defaultValues={editTarget ?? undefined}
          isEditing
        />
      </Modal>
    </div>
  );
}
