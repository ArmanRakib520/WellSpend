import { useMemo } from 'react';
import type { ExpenseCategory, Expense } from '../models/types';
import { useAppStore } from '../store/useAppStore';
import {
  convertAmount,
  CATEGORY_COLORS,
  currentMonthKey,
  generateId,
  getMonthKey,
  todayISO,
} from '../utils/helpers';
import type { ExpenseFormValues } from '../models/schemas';

/**
 * ViewModel for the Cost Calculator feature.
 * Contains all business logic — components only call these methods.
 */
export function useCostCalculator() {
  const {
    expenses,
    addExpense,
    updateExpense,
    deleteExpense,
    settings,
  } = useAppStore();

  const currency = settings.currency;

  // ── Derived: current month expenses ─────────────────────────────────────────
  const thisMonthExpenses = useMemo(() => {
    const mk = currentMonthKey();
    return expenses.filter((e) => getMonthKey(e.date) === mk);
  }, [expenses]);

  // ── Derived: total amounts ────────────────────────────────────────────────
  const totalMonthly = useMemo(
    () => thisMonthExpenses.reduce((acc, e) => acc + e.amount, 0),
    [thisMonthExpenses]
  );

  const totalDaily = useMemo(() => {
    const today = todayISO();
    return expenses
      .filter((e) => e.date === today)
      .reduce((acc, e) => acc + e.amount, 0);
  }, [expenses]);

  // ── Derived: category breakdown (current month) ───────────────────────────
  const categoryBreakdown = useMemo(() => {
    const map: Partial<Record<ExpenseCategory, number>> = {};
    thisMonthExpenses.forEach((e) => {
      map[e.category] = (map[e.category] ?? 0) + e.amount;
    });
    return Object.entries(map).map(([name, value]) => ({
      name: name as ExpenseCategory,
      value: value as number,
      fill: CATEGORY_COLORS[name as ExpenseCategory],
    }));
  }, [thisMonthExpenses]);

  // ── Derived: monthly trend (last 6 months) ────────────────────────────────
  const monthlyTrend = useMemo(() => {
    const trendMap: Record<string, number> = {};
    expenses.forEach((e) => {
      const mk = getMonthKey(e.date);
      trendMap[mk] = (trendMap[mk] ?? 0) + e.amount;
    });

    // Build sorted array of last 6 months
    const months: { month: string; total: number }[] = Object.entries(trendMap)
      .map(([month, total]) => ({ month, total }))
      .sort((a, b) => a.month.localeCompare(b.month))
      .slice(-6);

    return months.map((m) => ({
      ...m,
      label: new Date(m.month + '-01').toLocaleString('default', {
        month: 'short',
        year: '2-digit',
      }),
      totalConverted: convertAmount(m.total, currency),
    }));
  }, [expenses, currency]);

  // ── Actions ───────────────────────────────────────────────────────────────

  function handleAddExpense(values: ExpenseFormValues): Expense {
    const expense: Expense = {
      id: generateId(),
      ...values,
      createdAt: new Date().toISOString(),
    };
    addExpense(expense);
    return expense;
  }

  function handleUpdateExpense(id: string, values: ExpenseFormValues) {
    updateExpense(id, values);
  }

  function handleDeleteExpense(id: string) {
    deleteExpense(id);
  }

  return {
    expenses,
    thisMonthExpenses,
    totalMonthly,
    totalDaily,
    categoryBreakdown,
    monthlyTrend,
    currency,
    handleAddExpense,
    handleUpdateExpense,
    handleDeleteExpense,
  };
}
