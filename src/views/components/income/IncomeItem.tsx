import { Pencil, Trash2 } from 'lucide-react';
import type { Currency, Income } from '../../../models/types';
import { INCOME_SOURCE_COLORS, INCOME_SOURCE_ICONS, formatCurrency, formatDate } from '../../../utils/helpers';

interface IncomeItemProps {
  income: Income;
  currency: Currency;
  onEdit: (income: Income) => void;
  onDelete: (id: string) => void;
}

export function IncomeItem({ income, currency, onEdit, onDelete }: IncomeItemProps) {
  const color = INCOME_SOURCE_COLORS[income.source];
  const icon  = INCOME_SOURCE_ICONS[income.source];

  return (
    <div className="flex items-center gap-3 py-3 px-4 hover:bg-slate-50 dark:hover:bg-slate-800/50 rounded-xl transition-colors group animate-fade-in">
      {/* Source icon */}
      <div
        className="w-9 h-9 rounded-xl flex items-center justify-center text-lg flex-shrink-0"
        style={{ backgroundColor: color + '20' }}
      >
        <span role="img" aria-label={income.source}>{icon}</span>
      </div>

      {/* Info */}
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
          {income.description}
        </p>
        <p className="text-xs text-slate-400 dark:text-slate-500">
          {income.source} · {formatDate(income.date)}
        </p>
      </div>

      {/* Amount — green for income */}
      <span className="text-sm font-semibold text-green-600 dark:text-green-400 tabular-nums">
        +{formatCurrency(income.amount, currency)}
      </span>

      {/* Actions — appear on hover */}
      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => onEdit(income)}
          className="p-1.5 rounded-lg text-slate-400 hover:text-primary-600 hover:bg-primary-50 dark:hover:bg-primary-900/20 transition-colors"
          aria-label="Edit"
        >
          <Pencil size={14} />
        </button>
        <button
          onClick={() => onDelete(income.id)}
          className="p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors"
          aria-label="Delete"
        >
          <Trash2 size={14} />
        </button>
      </div>
    </div>
  );
}
