import { z } from 'zod';

// ─── Expense Form Schema ───────────────────────────────────────────────────────

export const expenseSchema = z.object({
  category: z.enum(['Food', 'Transport', 'Rent', 'Utilities', 'EMI / Loan', 'Others']),
  description: z.string().min(1, 'Description is required').max(100),
  amount: z
    .number({ error: 'Amount must be a number' })
    .positive('Amount must be greater than 0')
    .max(10_000_000, 'Amount too large'),
  date: z.string().min(1, 'Date is required'),
});

export type ExpenseFormValues = z.infer<typeof expenseSchema>;

// ─── Income Form Schema ───────────────────────────────────────────────────────

export const incomeSchema = z.object({
  source: z.enum(['Salary', 'Freelance', 'Business', 'Investment', 'Rental', 'Others']),
  description: z.string().min(1, 'Description is required').max(100),
  amount: z
    .number({ error: 'Amount must be a number' })
    .positive('Amount must be greater than 0')
    .max(100_000_000, 'Amount too large'),
  date: z.string().min(1, 'Date is required'),
});

export type IncomeFormValues = z.infer<typeof incomeSchema>;

// ─── Loan Form Schema ─────────────────────────────────────────────────────────

export const loanSchema = z.object({
  type: z.enum(['lent', 'borrowed']),
  personName: z.string().min(1, 'Person name is required').max(100),
  description: z.string().min(1, 'Description is required').max(200),
  amount: z
    .number({ error: 'Amount must be a number' })
    .positive('Amount must be greater than 0')
    .max(100_000_000, 'Amount too large'),
  date: z.string().min(1, 'Date is required'),
  dueDate: z.string().optional(),
});

export type LoanFormValues = z.infer<typeof loanSchema>;

// ─── BMI Form Schema ──────────────────────────────────────────────────────────

export const bmiSchema = z.object({
  height: z
    .number({ error: 'Height must be a number' })
    .positive('Height must be greater than 0'),
  heightUnit: z.enum(['cm', 'ft']),
  weight: z
    .number({ error: 'Weight must be a number' })
    .positive('Weight must be greater than 0'),
  weightUnit: z.enum(['kg', 'lbs']),
});

export type BMIFormValues = z.infer<typeof bmiSchema>;
