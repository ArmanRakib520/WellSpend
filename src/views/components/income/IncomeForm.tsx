import { useEffect } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { incomeSchema } from '../../../models/schemas';
import type { IncomeFormValues } from '../../../models/schemas';
import type { Income } from '../../../models/types';
import { INCOME_SOURCES, todayISO, getCurrencySymbol } from '../../../utils/helpers';
import { useAppStore } from '../../../store/useAppStore';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { Button } from '../common/Button';

interface IncomeFormProps {
  onSubmit: (values: IncomeFormValues) => void;
  onCancel: () => void;
  defaultValues?: Partial<Income>;
  isEditing?: boolean;
}

export function IncomeForm({ onSubmit, onCancel, defaultValues, isEditing }: IncomeFormProps) {
  const currency = useAppStore((s) => s.settings.currency);
  const symbol = getCurrencySymbol(currency);

  const {
    register,
    handleSubmit,
    control,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<IncomeFormValues>({
    resolver: zodResolver(incomeSchema),
    defaultValues: {
      source:      defaultValues?.source ?? 'Salary',
      description: defaultValues?.description ?? '',
      amount:      defaultValues?.amount ?? ('' as unknown as number),
      date:        defaultValues?.date ?? todayISO(),
    },
  });

  useEffect(() => {
    if (defaultValues) {
      reset({
        source:      defaultValues.source ?? 'Salary',
        description: defaultValues.description ?? '',
        amount:      defaultValues.amount ?? ('' as unknown as number),
        date:        defaultValues.date ?? todayISO(),
      });
    }
  }, [defaultValues, reset]);

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Controller
        name="source"
        control={control}
        render={({ field }) => (
          <Select
            label="Income Source"
            error={errors.source?.message}
            options={INCOME_SOURCES.map((s) => ({ value: s, label: s }))}
            {...field}
          />
        )}
      />

      <Input
        label="Description"
        placeholder="e.g. Monthly salary from Acme Corp"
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
          {isEditing ? 'Save Changes' : 'Add Income'}
        </Button>
        <Button type="button" variant="secondary" onClick={onCancel} className="flex-1">
          Cancel
        </Button>
      </div>
    </form>
  );
}
