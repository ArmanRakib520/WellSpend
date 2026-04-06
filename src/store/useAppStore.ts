import { create } from 'zustand';
import type { AppSettings, BMIRecord, Currency, Expense, Income, Loan } from '../models/types';
import { STORAGE_KEYS } from '../models/types';
import { storageService } from '../services/storageService';

// ─── State shape ──────────────────────────────────────────────────────────────

interface AppState {
  // Expenses
  expenses: Expense[];
  addExpense: (expense: Expense) => void;
  updateExpense: (id: string, updated: Partial<Expense>) => void;
  deleteExpense: (id: string) => void;

  // Incomes
  incomes: Income[];
  addIncome: (income: Income) => void;
  updateIncome: (id: string, updated: Partial<Income>) => void;
  deleteIncome: (id: string) => void;

  // Loans
  loans: Loan[];
  addLoan: (loan: Loan) => void;
  updateLoan: (id: string, updated: Partial<Loan>) => void;
  deleteLoan: (id: string) => void;
  /** Toggle settled state — records settledDate when marking settled */
  toggleLoanSettled: (id: string) => void;

  // BMI Records
  bmiRecords: BMIRecord[];
  addBMIRecord: (record: BMIRecord) => void;
  deleteBMIRecord: (id: string) => void;

  // Settings
  settings: AppSettings;
  setCurrency: (currency: Currency) => void;
  toggleTheme: () => void;

  // Data management
  exportData: () => string;
  importData: (jsonStr: string) => void;
}

// ─── Defaults ─────────────────────────────────────────────────────────────────

const defaultSettings: AppSettings = { currency: 'BDT', theme: 'light' };

function applyTheme(theme: 'light' | 'dark') {
  if (theme === 'dark') document.documentElement.classList.add('dark');
  else document.documentElement.classList.remove('dark');
}

// ─── Store ────────────────────────────────────────────────────────────────────

export const useAppStore = create<AppState>((set, get) => {
  const initialExpenses  = storageService.getData<Expense[]>(STORAGE_KEYS.EXPENSES)    ?? [];
  const initialIncomes   = storageService.getData<Income[]>(STORAGE_KEYS.INCOMES)      ?? [];
  const initialLoans     = storageService.getData<Loan[]>(STORAGE_KEYS.LOANS)          ?? [];
  const initialBMI       = storageService.getData<BMIRecord[]>(STORAGE_KEYS.BMI_RECORDS) ?? [];
  const initialSettings  = storageService.getData<AppSettings>(STORAGE_KEYS.SETTINGS)  ?? defaultSettings;

  applyTheme(initialSettings.theme);

  return {
    // ── Expenses ──────────────────────────────────────────────────────────────
    expenses: initialExpenses,
    addExpense: (expense) =>
      set((s) => {
        const expenses = [expense, ...s.expenses];
        storageService.setData(STORAGE_KEYS.EXPENSES, expenses);
        return { expenses };
      }),
    updateExpense: (id, updated) =>
      set((s) => {
        const expenses = s.expenses.map((e) => (e.id === id ? { ...e, ...updated } : e));
        storageService.setData(STORAGE_KEYS.EXPENSES, expenses);
        return { expenses };
      }),
    deleteExpense: (id) =>
      set((s) => {
        const expenses = s.expenses.filter((e) => e.id !== id);
        storageService.setData(STORAGE_KEYS.EXPENSES, expenses);
        return { expenses };
      }),

    // ── Incomes ───────────────────────────────────────────────────────────────
    incomes: initialIncomes,
    addIncome: (income) =>
      set((s) => {
        const incomes = [income, ...s.incomes];
        storageService.setData(STORAGE_KEYS.INCOMES, incomes);
        return { incomes };
      }),
    updateIncome: (id, updated) =>
      set((s) => {
        const incomes = s.incomes.map((i) => (i.id === id ? { ...i, ...updated } : i));
        storageService.setData(STORAGE_KEYS.INCOMES, incomes);
        return { incomes };
      }),
    deleteIncome: (id) =>
      set((s) => {
        const incomes = s.incomes.filter((i) => i.id !== id);
        storageService.setData(STORAGE_KEYS.INCOMES, incomes);
        return { incomes };
      }),

    // ── Loans ─────────────────────────────────────────────────────────────────
    loans: initialLoans,
    addLoan: (loan) =>
      set((s) => {
        const loans = [loan, ...s.loans];
        storageService.setData(STORAGE_KEYS.LOANS, loans);
        return { loans };
      }),
    updateLoan: (id, updated) =>
      set((s) => {
        const loans = s.loans.map((l) => (l.id === id ? { ...l, ...updated } : l));
        storageService.setData(STORAGE_KEYS.LOANS, loans);
        return { loans };
      }),
    deleteLoan: (id) =>
      set((s) => {
        const loans = s.loans.filter((l) => l.id !== id);
        storageService.setData(STORAGE_KEYS.LOANS, loans);
        return { loans };
      }),
    toggleLoanSettled: (id) =>
      set((s) => {
        const today = new Date().toISOString().split('T')[0];
        const loans = s.loans.map((l) => {
          if (l.id !== id) return l;
          const isSettled = !l.isSettled;
          return {
            ...l,
            isSettled,
            settledDate: isSettled ? today : undefined,
          };
        });
        storageService.setData(STORAGE_KEYS.LOANS, loans);
        return { loans };
      }),

    // ── BMI Records ───────────────────────────────────────────────────────────
    bmiRecords: initialBMI,
    addBMIRecord: (record) =>
      set((s) => {
        const bmiRecords = [record, ...s.bmiRecords];
        storageService.setData(STORAGE_KEYS.BMI_RECORDS, bmiRecords);
        return { bmiRecords };
      }),
    deleteBMIRecord: (id) =>
      set((s) => {
        const bmiRecords = s.bmiRecords.filter((r) => r.id !== id);
        storageService.setData(STORAGE_KEYS.BMI_RECORDS, bmiRecords);
        return { bmiRecords };
      }),

    // ── Settings ──────────────────────────────────────────────────────────────
    settings: initialSettings,
    setCurrency: (currency) =>
      set((s) => {
        const settings = { ...s.settings, currency };
        storageService.setData(STORAGE_KEYS.SETTINGS, settings);
        return { settings };
      }),
    toggleTheme: () =>
      set((s) => {
        const theme: 'light' | 'dark' = s.settings.theme === 'light' ? 'dark' : 'light';
        const settings: AppSettings = { ...s.settings, theme };
        applyTheme(theme);
        storageService.setData(STORAGE_KEYS.SETTINGS, settings);
        return { settings };
      }),

    // ── Data Management ───────────────────────────────────────────────────────
    exportData: () => {
      const { expenses, incomes, loans, bmiRecords, settings } = get();
      return JSON.stringify({ expenses, incomes, loans, bmiRecords, settings }, null, 2);
    },
    importData: (jsonStr) => {
      try {
        const data = JSON.parse(jsonStr);
        const expenses:   Expense[]     = data.expenses   ?? [];
        const incomes:    Income[]      = data.incomes     ?? [];
        const loans:      Loan[]        = data.loans       ?? [];
        const bmiRecords: BMIRecord[]   = data.bmiRecords  ?? [];
        const settings:   AppSettings   = { ...defaultSettings, ...data.settings };
        storageService.setData(STORAGE_KEYS.EXPENSES,    expenses);
        storageService.setData(STORAGE_KEYS.INCOMES,     incomes);
        storageService.setData(STORAGE_KEYS.LOANS,       loans);
        storageService.setData(STORAGE_KEYS.BMI_RECORDS, bmiRecords);
        storageService.setData(STORAGE_KEYS.SETTINGS,    settings);
        applyTheme(settings.theme);
        set({ expenses, incomes, loans, bmiRecords, settings });
      } catch {
        throw new Error('Invalid import file. Please check the JSON format.');
      }
    },
  };
});
