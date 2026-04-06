import { useState } from 'react';
import type { BMIRecord } from '../models/types';
import type { BMIFormValues } from '../models/schemas';
import { useAppStore } from '../store/useAppStore';
import {
  calculateBMI,
  ftToCm,
  generateId,
  getBMICategory,
  lbsToKg,
  todayISO,
} from '../utils/helpers';

/**
 * ViewModel for the BMI Calculator feature.
 * All BMI business logic lives here.
 */
export function useBMI() {
  const { bmiRecords, addBMIRecord, deleteBMIRecord } = useAppStore();

  // Transient state: the result of the latest calculation (not persisted yet)
  const [latestResult, setLatestResult] = useState<BMIRecord | null>(null);

  function handleCalculate(values: BMIFormValues): BMIRecord {
    // Convert to SI units for storage
    const heightCm =
      values.heightUnit === 'ft' ? ftToCm(values.height) : values.height;
    const weightKg =
      values.weightUnit === 'lbs' ? lbsToKg(values.weight) : values.weight;

    const bmi = calculateBMI(heightCm, weightKg);
    const category = getBMICategory(bmi);

    const record: BMIRecord = {
      id: generateId(),
      height: heightCm,
      weight: weightKg,
      heightUnit: values.heightUnit,
      weightUnit: values.weightUnit,
      bmi,
      category,
      date: todayISO(),
      createdAt: new Date().toISOString(),
    };

    setLatestResult(record);
    addBMIRecord(record);
    return record;
  }

  function handleDeleteRecord(id: string) {
    deleteBMIRecord(id);
    if (latestResult?.id === id) setLatestResult(null);
  }

  return {
    bmiRecords,
    latestResult,
    handleCalculate,
    handleDeleteRecord,
  };
}
