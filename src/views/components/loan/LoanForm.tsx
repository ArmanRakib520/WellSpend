import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { loanSchema } from '../../../models/schemas';
import type { LoanFormValues } from '../../../models/schemas';
import type { Loan } from '../../../models/types';
import { todayISO, getCurrencySymbol } from '../../../utils/helpers';
import { useAppStore } from '../../../store/useAppStore';
import { Input } from '../common/Input';
import { Button } from '../common/Button';

interface LoanFormProps {
  onSubmit: (values: LoanFormValues) => void;
  onCancel: () => void;
  defaultValues?: Partial<Loan>;
  isEditing?: boolean;
}

export function LoanForm({ onSubmit, onCancel, defaultValues, isEditing }: LoanFormProps) {
  const currency = useAppStore((s) => s.settings.currency);
  const symbol   = getCurrencySymbol(currency);

  const {
    register,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<LoanFormValues>({
    resolver: zodResolver(loanSchema),
    defaultValues: {
      type:        defaultValues?.type        ?? 'lent',
      personName:  defaultValues?.personName  ?? '',
      description: defaultValues?.description ?? '',
      amount:      defaultValues?.amount      ?? ('' as unknown as number),
      date:        defaultValues?.date        ?? todayISO(),
      dueDate:     defaultValues?.dueDate     ?? '',
    },
  });

  useEffect(() => {
    if (defaultValues) {
      reset({
        type:        defaultValues.type        ?? 'lent',
        personName:  defaultValues.personName  ?? '',
        description: defaultValues.description ?? '',
        amount:      defaultValues.amount      ?? ('' as unknown as number),
        date:        defaultValues.date        ?? todayISO(),
        dueDate:     defaultValues.dueDate     ?? '',
      });
    }
  }, [defaultValues, reset]);

  const loanType = watch('type');

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {/* Type selector */}
      <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 dark:bg-slate-800 rounded-xl">
        {([ ['lent', '💸 I Lent'], ['borrowed', '🤝 I Borrowed'] ] as const).map(([val, label]) => (
          <label
            key={val}
            className={[
              'flex items-center justify-center gap-2 py-2.5 rounded-lg text-sm font-medium cursor-pointer transition-all',
              loanType === val
                ? val === 'lent'
                  ? 'bg-white dark:bg-slate-700 shadow-sm text-green-600 dark:text-green-400'
                  : 'bg-white dark:bg-slate-700 shadow-sm text-red-600 dark:text-red-400'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300',
            ].join(' ')}
          >
            <input type="radio" value={val} className="sr-only" {...register('type')} />
            {label}
          </label>
        ))}
      </div>

      <Input
        label="Person Name"
        placeholder="e.g. Rahim Bhai"
        error={errors.personName?.message}
        {...register('personName')}
      />

      <Input
        label="Description"
        placeholder="e.g. For house rent advance"
        error={errors.description?.message}
        {...register('description')}
      />

      <Input
        label={`Amount (${symbol})`}
        type="number"
        step="0.01"
        min="0"
        placeholder="0.00"
        error={errors.amount?.message}
        {...register('amount', { valueAsNumber: true })}
      />

      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Date"
          type="date"
          error={errors.date?.message}
          {...register('date')}
        />
        <Input
          label="Due Date (optional)"
          type="date"
          hint="Expected return/payment date"
          {...register('dueDate')}
        />
      </div>

      <div className="flex gap-3 pt-2">
        <Button type="submit" loading={isSubmitting} className="flex-1">
          {isEditing ? 'Save Changes' : loanType === 'lent' ? 'Add Lent Entry' : 'Add Borrowed Entry'}
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel} className="flex-1">
          Cancel
        </Button>
      </div>
    </form>
  );
}
