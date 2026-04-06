import { useMemo } from 'react';
import type { Income, IncomeSource } from '../models/types';
import type { IncomeFormValues } from '../models/schemas';
import { useAppStore } from '../store/useAppStore';
import {
  convertAmount,
  currentMonthKey,
  generateId,
  getMonthKey,
  INCOME_SOURCE_COLORS,
} from '../utils/helpers';

/**
 * ViewModel for the Income feature.
 * All income business logic lives here — components stay logic-free.
 */
export function useIncome() {
  const { incomes, expenses, loans, addIncome, updateIncome, deleteIncome, settings } =
    useAppStore();

  const currency = settings.currency;

  // ── Derived: this month's incomes ─────────────────────────────────────────
  const thisMonthIncomes = useMemo(() => {
    const mk = currentMonthKey();
    return incomes.filter((i) => getMonthKey(i.date) === mk);
  }, [incomes]);

  // ── Derived: total monthly income ─────────────────────────────────────────
  const totalMonthlyIncome = useMemo(
    () => thisMonthIncomes.reduce((acc, i) => acc + i.amount, 0),
    [thisMonthIncomes]
  );

  // ── Derived: total yearly income (current calendar year) ─────────────────
  const totalYearlyIncome = useMemo(() => {
    const currentYear = new Date().getFullYear().toString();
    return incomes
      .filter((i) => i.date.startsWith(currentYear))
      .reduce((acc, i) => acc + i.amount, 0);
  }, [incomes]);

  // ── Derived: total monthly expenses (for cash-on-hand) ───────────────────
  const totalMonthlyExpenses = useMemo(() => {
    const mk = currentMonthKey();
    return expenses
      .filter((e) => getMonthKey(e.date) === mk)
      .reduce((acc, e) => acc + e.amount, 0);
  }, [expenses]);

  // ── Derived: loan settlements this month ─────────────────────────────────
  // Settled lent = money came back → +cash
  // Settled borrowed = money went out to repay → -cash
  const thisMonthLoanCashEffect = useMemo(() => {
    const mk = currentMonthKey();
    let effect = 0;
    loans.forEach((l) => {
      if (!l.isSettled || !l.settledDate) return;
      if (getMonthKey(l.settledDate) !== mk) return;
      effect += l.type === 'lent' ? l.amount : -l.amount;
    });
    return effect;
  }, [loans]);

  // ── Derived: cash on hand = income − expenses + loan effect (this month) ─
  const cashOnHand = totalMonthlyIncome - totalMonthlyExpenses + thisMonthLoanCashEffect;

  // ── Derived: income breakdown by source ──────────────────────────────────
  const sourceBreakdown = useMemo(() => {
    const map: Partial<Record<IncomeSource, number>> = {};
    thisMonthIncomes.forEach((i) => {
      map[i.source] = (map[i.source] ?? 0) + i.amount;
    });
    return Object.entries(map).map(([name, value]) => ({
      name: name as IncomeSource,
      value: value as number,
      fill: INCOME_SOURCE_COLORS[name as IncomeSource],
    }));
  }, [thisMonthIncomes]);

  // ── Derived: monthly income trend (last 6 months) ────────────────────────
  const monthlyIncomeTrend = useMemo(() => {
    const trendMap: Record<string, number> = {};
    incomes.forEach((i) => {
      const mk = getMonthKey(i.date);
      trendMap[mk] = (trendMap[mk] ?? 0) + i.amount;
    });
    return Object.entries(trendMap)
      .map(([month, total]) => ({
        month,
        total,
        label: new Date(month + '-01').toLocaleString('default', {
          month: 'short',
          year: '2-digit',
        }),
        totalConverted: convertAmount(total, currency),
      }))
      .sort((a, b) => a.month.localeCompare(b.month))
      .slice(-6);
  }, [incomes, currency]);

  // ── Actions ───────────────────────────────────────────────────────────────

  function handleAddIncome(values: IncomeFormValues): Income {
    const income: Income = {
      id: generateId(),
      ...values,
      createdAt: new Date().toISOString(),
    };
    addIncome(income);
    return income;
  }

  function handleUpdateIncome(id: string, values: IncomeFormValues) {
    updateIncome(id, values);
  }

  function handleDeleteIncome(id: string) {
    deleteIncome(id);
  }

  return {
    incomes,
    thisMonthIncomes,
    totalMonthlyIncome,
    totalYearlyIncome,
    totalMonthlyExpenses,
    thisMonthLoanCashEffect,
    cashOnHand,
    sourceBreakdown,
    monthlyIncomeTrend,
    currency,
    handleAddIncome,
    handleUpdateIncome,
    handleDeleteIncome,
  };
}
