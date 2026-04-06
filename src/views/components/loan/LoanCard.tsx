import { Pencil, Trash2, Clock, CheckCircle2, Circle } from 'lucide-react';
import type { Currency, Loan } from '../../../models/types';
import { formatCurrency, formatDate, todayISO } from '../../../utils/helpers';

interface LoanCardProps {
  loan: Loan;
  currency: Currency;
  onEdit: (loan: Loan) => void;
  onDelete: (id: string) => void;
  onToggleSettled: (id: string) => void;
}

export function LoanCard({ loan, currency, onEdit, onDelete, onToggleSettled }: LoanCardProps) {
  const isLent    = loan.type === 'lent';
  const isOverdue = !loan.isSettled && loan.dueDate && loan.dueDate < todayISO();

  return (
    <div
      className={[
        'group flex items-start gap-3 p-4 rounded-2xl border transition-all duration-200 animate-fade-in',
        loan.isSettled
          ? 'bg-slate-50 dark:bg-slate-800/40 border-slate-100 dark:border-slate-700/50 opacity-70'
          : isOverdue
            ? 'bg-red-50/50 dark:bg-red-900/10 border-red-100 dark:border-red-800/40'
            : 'bg-white dark:bg-slate-800 border-slate-100 dark:border-slate-700 shadow-card dark:shadow-card-dark',
      ].join(' ')}
    >
      {/* Checkbox */}
      <button
        onClick={() => onToggleSettled(loan.id)}
        className={[
          'mt-0.5 flex-shrink-0 transition-colors',
          loan.isSettled
            ? isLent ? 'text-green-500' : 'text-blue-500'
            : 'text-slate-300 dark:text-slate-600 hover:text-slate-400 dark:hover:text-slate-500',
        ].join(' ')}
        title={loan.isSettled ? 'Mark as pending' : 'Mark as settled'}
        aria-label={loan.isSettled ? 'Mark as pending' : 'Mark as settled'}
      >
        {loan.isSettled
          ? <CheckCircle2 size={22} />
          : <Circle size={22} />
        }
      </button>

      {/* Content */}
      <div className="flex-1 min-w-0">
        {/* Header row */}
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className={`font-semibold text-sm ${loan.isSettled ? 'line-through text-slate-400 dark:text-slate-500' : 'text-slate-800 dark:text-slate-200'}`}>
                {loan.personName}
              </span>
              <span className={[
                'text-xs px-2 py-0.5 rounded-full font-medium',
                isLent
                  ? 'bg-green-100 dark:bg-green-900/30 text-green-700 dark:text-green-400'
                  : 'bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400',
              ].join(' ')}>
                {isLent ? '↗ Will Receive' : '↙ Will Pay'}
              </span>
              {loan.isSettled && (
                <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-slate-100 dark:bg-slate-700 text-slate-500 dark:text-slate-400">
                  Settled
                </span>
              )}
              {isOverdue && !loan.isSettled && (
                <span className="text-xs px-2 py-0.5 rounded-full font-medium bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400">
                  Overdue
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 truncate">
              {loan.description}
            </p>
          </div>

          {/* Amount */}
          <span className={[
            'text-base font-bold tabular-nums flex-shrink-0',
            loan.isSettled
              ? 'text-slate-400 dark:text-slate-500'
              : isLent
                ? 'text-green-600 dark:text-green-400'
                : 'text-red-600 dark:text-red-400',
          ].join(' ')}>
            {isLent ? '+' : '-'}{formatCurrency(loan.amount, currency)}
          </span>
        </div>

        {/* Dates row */}
        <div className="flex items-center gap-3 mt-2 text-xs text-slate-400 dark:text-slate-500">
          <span>📅 {formatDate(loan.date)}</span>
          {loan.dueDate && (
            <span className={`flex items-center gap-1 ${isOverdue && !loan.isSettled ? 'text-red-500' : ''}`}>
              <Clock size={11} />
              Due {formatDate(loan.dueDate)}
            </span>
          )}
          {loan.isSettled && loan.settledDate && (
            <span className="text-green-600 dark:text-green-500">
              ✓ Settled {formatDate(loan.settledDate)}
            </span>
          )}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
        {!loan.isSettled && (
          <button
            onClick={() => onEdit(loan)}
            className="p-1.5 rounded-lg text-slate-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"
            aria-label="Edit"
          >
            <Pencil size={14} />
          </button>
        )}
        <button
          onClick={() => onDelete(loan.id)}
          className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
          aria-label="Delete"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}
