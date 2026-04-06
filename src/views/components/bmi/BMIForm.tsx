import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { bmiSchema } from '../../../models/schemas';
import type { BMIFormValues } from '../../../models/schemas';
import { Input } from '../common/Input';
import { Select } from '../common/Select';
import { Button } from '../common/Button';

interface BMIFormProps {
  onSubmit: (values: BMIFormValues) => void;
  loading?: boolean;
}

export function BMIForm({ onSubmit, loading }: BMIFormProps) {
  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<BMIFormValues>({
    resolver: zodResolver(bmiSchema),
    defaultValues: {
      height: '' as unknown as number,
      heightUnit: 'cm',
      weight: '' as unknown as number,
      weightUnit: 'kg',
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      {/* Height row */}
      <div className="flex gap-3">
        <div className="flex-1">
          <Input
            label="Height"
            type="number"
            step="0.1"
            min="0"
            placeholder="e.g. 170"
            error={errors.height?.message}
            {...register('height', { valueAsNumber: true })}
          />
        </div>
        <div className="w-28">
          <Controller
            name="heightUnit"
            control={control}
            render={({ field }) => (
              <Select
                label="Unit"
                options={[
                  { value: 'cm', label: 'cm' },
                  { value: 'ft', label: 'ft' },
                ]}
                error={errors.heightUnit?.message}
                {...field}
              />
            )}
          />
        </div>
      </div>

      {/* Weight row */}
      <div className="flex gap-3">
        <div className="flex-1">
          <Input
            label="Weight"
            type="number"
            step="0.1"
            min="0"
            placeholder="e.g. 65"
            error={errors.weight?.message}
            {...register('weight', { valueAsNumber: true })}
          />
        </div>
        <div className="w-28">
          <Controller
            name="weightUnit"
            control={control}
            render={({ field }) => (
              <Select
                label="Unit"
                options={[
                  { value: 'kg', label: 'kg' },
                  { value: 'lbs', label: 'lbs' },
                ]}
                error={errors.weightUnit?.message}
                {...field}
              />
            )}
          />
        </div>
      </div>

      <Button type="submit" loading={loading} className="w-full mt-2">
        Calculate BMI
      </Button>
    </form>
  );
}
