import { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { expenseSchema } from '../../../models/schemas';
import type { ExpenseFormValues } from '../../../models/schemas';
import type { Expense } from '../../../models/types';
import { EXPENSE_CATEGORIES, todayISO, getCurrencySymbol } from '../../../utils/helpers';
import { useAppStore } from '../../../store/useAppStore';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { Button } from '../common/Button';

interface ExpenseFormProps {
  onSubmit: (values: ExpenseFormValues) => void;
  onCancel: () => void;
  defaultValues?: Partial<Expense>;
  isEditing?: boolean;
}

export function ExpenseForm({ onSubmit, onCancel, defaultValues, isEditing }: ExpenseFormProps) {
  const currency = useAppStore((s) => s.settings.currency);
  const symbol = getCurrencySymbol(currency);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ExpenseFormValues>({
    resolver: zodResolver(expenseSchema),
    defaultValues: {
      category: defaultValues?.category ?? 'Food',
      description: defaultValues?.description ?? '',
      amount: defaultValues?.amount ?? ('' as unknown as number),
      date: defaultValues?.date ?? todayISO(),
    },
  });

  // Reset form if defaultValues change (e.g. opening edit modal for different expense)
  useEffect(() => {
    if (defaultValues) {
      reset({
        category: defaultValues.category ?? 'Food',
        description: defaultValues.description ?? '',
        amount: defaultValues.amount ?? ('' as unknown as number),
        date: defaultValues.date ?? todayISO(),
      });
    }
  }, [defaultValues, reset]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Controller
        name="category"
        control={control}
        render={({ field }) => (
          <Select
            label="Category"
            error={errors.category?.message}
            options={EXPENSE_CATEGORIES.map((c) => ({ value: c, label: c }))}
            {...field}
          />
        )}
      />

      <Input
        label="Description"
        placeholder="e.g. Lunch at cafe"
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

      <Input
        label="Date"
        type="date"
        error={errors.date?.message}
        {...register('date')}
      />

      <div className="flex gap-3 pt-2">
        <Button type="submit" loading={isSubmitting} className="flex-1">
          {isEditing ? 'Save Changes' : 'Add Expense'}
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel} className="flex-1">
          Cancel
        </Button>
      </div>
    </form>
  );
}
