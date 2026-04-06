// ─── Expense Model ───────────────────────────────────────────────────────────

export type ExpenseCategory =
  | 'Food'
  | 'Transport'
  | 'Rent'
  | 'Utilities'
  | 'EMI / Loan'
  | 'Others';

export type Currency = 'BDT' | 'USD';

export interface Expense {
  id: string;
  category: ExpenseCategory;
  description: string;
  amount: number; // stored in BDT
  date: string; // ISO date string YYYY-MM-DD
  createdAt: string;
}

// ─── Income Model ─────────────────────────────────────────────────────────────

export type IncomeSource =
  | 'Salary'
  | 'Freelance'
  | 'Business'
  | 'Investment'
  | 'Rental'
  | 'Others';

export interface Income {
  id: string;
  source: IncomeSource;
  description: string;
  amount: number; // stored in BDT
  date: string; // ISO date string YYYY-MM-DD
  createdAt: string;
}

// ─── Loan / Borrow Tracker ────────────────────────────────────────────────────

/**
 * 'lent'     = I gave money to someone → they owe me → I will RECEIVE
 * 'borrowed' = I took money from someone → I owe them → I must PAY
 */
export type LoanType = 'lent' | 'borrowed';

export interface Loan {
  id: string;
  type: LoanType;
  personName: string;   // who I lent to / borrowed from
  description: string;
  amount: number;       // full amount in BDT
  date: string;         // when the transaction happened (YYYY-MM-DD)
  dueDate?: string;     // optional expected repayment date
  isSettled: boolean;   // checkbox — true when fully received/paid
  settledDate?: string; // date when settled
  createdAt: string;
}

// ─── BMI Model ────────────────────────────────────────────────────────────────

export type HeightUnit = 'cm' | 'ft';
export type WeightUnit = 'kg' | 'lbs';
export type BMICategory = 'Underweight' | 'Normal' | 'Overweight' | 'Obese';

export interface BMIRecord {
  id: string;
  height: number; // stored in cm
  weight: number; // stored in kg
  heightUnit: HeightUnit;
  weightUnit: WeightUnit;
  bmi: number;
  category: BMICategory;
  date: string;
  createdAt: string;
}

// ─── App Settings ─────────────────────────────────────────────────────────────

export interface AppSettings {
  currency: Currency;
  theme: 'light' | 'dark';
}

// ─── Storage Keys ─────────────────────────────────────────────────────────────

export const STORAGE_KEYS = {
  EXPENSES:    'wellspend_expenses',
  INCOMES:     'wellspend_incomes',
  LOANS:       'wellspend_loans',
  BMI_RECORDS: 'wellspend_bmi_records',
  SETTINGS:    'wellspend_settings',
} as const;
