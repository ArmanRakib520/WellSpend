import type { BMICategory, Currency, ExpenseCategory, IncomeSource } from '../models/types';

// ─── ID Generation ────────────────────────────────────────────────────────────

export function generateId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

// ─── Date Helpers ─────────────────────────────────────────────────────────────

export function todayISO(): string {
  return new Date().toISOString().split('T')[0];
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function getMonthKey(iso: string): string {
  // Returns "YYYY-MM"
  return iso.slice(0, 7);
}

export function currentMonthKey(): string {
  return todayISO().slice(0, 7);
}

// ─── BMI Calculations ─────────────────────────────────────────────────────────

/** Convert feet to cm */
export function ftToCm(ft: number): number {
  return ft * 30.48;
}

/** Convert lbs to kg */
export function lbsToKg(lbs: number): number {
  return lbs * 0.453592;
}

/** Calculate BMI given height in cm and weight in kg */
export function calculateBMI(heightCm: number, weightKg: number): number {
  const heightM = heightCm / 100;
  return parseFloat((weightKg / (heightM * heightM)).toFixed(1));
}

/** Classify BMI value into category */
export function getBMICategory(bmi: number): BMICategory {
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25) return 'Normal';
  if (bmi < 30) return 'Overweight';
  return 'Obese';
}

/** Color class for BMI category */
export function getBMICategoryColor(category: BMICategory): string {
  switch (category) {
    case 'Underweight': return 'text-blue-500';
    case 'Normal':      return 'text-green-500';
    case 'Overweight':  return 'text-yellow-500';
    case 'Obese':       return 'text-red-500';
  }
}

export function getBMICategoryBg(category: BMICategory): string {
  switch (category) {
    case 'Underweight': return 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400';
    case 'Normal':      return 'bg-green-50 dark:bg-green-900/20 text-green-600 dark:text-green-400';
    case 'Overweight':  return 'bg-yellow-50 dark:bg-yellow-900/20 text-yellow-600 dark:text-yellow-400';
    case 'Obese':       return 'bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400';
  }
}

// ─── Currency ─────────────────────────────────────────────────────────────────

const USD_RATE = 110; // 1 USD ≈ 110 BDT

export function convertAmount(amountBDT: number, currency: Currency): number {
  if (currency === 'USD') return parseFloat((amountBDT / USD_RATE).toFixed(2));
  return amountBDT;
}

export function formatCurrency(amountBDT: number, currency: Currency): string {
  const converted = convertAmount(amountBDT, currency);
  if (currency === 'USD') return `$${converted.toLocaleString()}`;
  return `৳${converted.toLocaleString()}`;
}

export function getCurrencySymbol(currency: Currency): string {
  return currency === 'USD' ? '$' : '৳';
}

// ─── Expense Category Helpers ─────────────────────────────────────────────────

export const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  Food:         '#6366f1',
  Transport:    '#22c55e',
  Rent:         '#f59e0b',
  Utilities:    '#3b82f6',
  'EMI / Loan': '#ef4444',
  Others:       '#ec4899',
};

export const CATEGORY_ICONS: Record<ExpenseCategory, string> = {
  Food:         '🍔',
  Transport:    '🚌',
  Rent:         '🏠',
  Utilities:    '💡',
  'EMI / Loan': '🏦',
  Others:       '📦',
};

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  'Food',
  'Transport',
  'Rent',
  'Utilities',
  'EMI / Loan',
  'Others',
];

// ─── Income Source Helpers ────────────────────────────────────────────────────

export const INCOME_SOURCE_COLORS: Record<IncomeSource, string> = {
  Salary:     '#6366f1',
  Freelance:  '#22c55e',
  Business:   '#f59e0b',
  Investment: '#3b82f6',
  Rental:     '#8b5cf6',
  Others:     '#ec4899',
};

export const INCOME_SOURCE_ICONS: Record<IncomeSource, string> = {
  Salary:     '💼',
  Freelance:  '💻',
  Business:   '🏪',
  Investment: '📈',
  Rental:     '🏘️',
  Others:     '💰',
};

export const INCOME_SOURCES: IncomeSource[] = [
  'Salary',
  'Freelance',
  'Business',
  'Investment',
  'Rental',
  'Others',
];
