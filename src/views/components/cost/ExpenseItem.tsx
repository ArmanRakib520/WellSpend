import { Pencil, Trash2 } from 'lucide-react';
import type { Currency, Expense } from '../../../models/types';
import { CATEGORY_COLORS, CATEGORY_ICONS, formatCurrency, formatDate } from '../../../utils/helpers';

interface ExpenseItemProps {
  expense: Expense;
  currency: Currency;
  onEdit: (expense: Expense) => void;
  onDelete: (id: string) => void;
}

export function ExpenseItem({ expense, currency, onEdit, onDelete }: ExpenseItemProps) {
  const color = CATEGORY_COLORS[expense.category];
  const icon = CATEGORY_ICONS[expense.category];

  return (
    <div className="flex items-center gap-3 py-3 px-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-xl transition-colors group animate-fade-in">
      {/* Category dot + icon */}
      <div
        className="w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
        style={{ backgroundColor: color + '20' }}
      >
        <span role="img" aria-label={expense.category}>{icon}</span>
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
          {expense.description}
        </p>
        <p className="text-xs text-slate-400 dark:text-slate-500">
          {expense.category} · {formatDate(expense.date)}
        </p>
      </div>

      {/* Amount */}
      <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 tabular-nums">
        {formatCurrency(expense.amount, currency)}
      </span>

      {/* Actions — appear on hover */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => onEdit(expense)}
          className="p-1.5 rounded-lg text-slate-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"
          aria-label="Edit"
        >
          <Pencil size={14} />
        </button>
        <button
          onClick={() => onDelete(expense.id)}
          className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
          aria-label="Delete"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}
