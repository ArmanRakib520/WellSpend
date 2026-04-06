import { useMemo } from 'react';
import type { Loan } from '../models/types';
import type { LoanFormValues } from '../models/schemas';
import { useAppStore } from '../store/useAppStore';
import {
  currentMonthKey,
  generateId,
  getMonthKey,
  convertAmount,
} from '../utils/helpers';

/**
 * ViewModel for the Loan / Borrow Tracker.
 * 'lent'     → I gave money → others owe me → I will RECEIVE
 * 'borrowed' → I took money → I owe others  → I must PAY
 */
export function useLoan() {
  const { loans, addLoan, updateLoan, deleteLoan, toggleLoanSettled, settings } =
    useAppStore();

  const currency = settings.currency;

  // ── Split by type ─────────────────────────────────────────────────────────
  const lentLoans     = useMemo(() => loans.filter((l) => l.type === 'lent'),     [loans]);
  const borrowedLoans = useMemo(() => loans.filter((l) => l.type === 'borrowed'), [loans]);

  // Pending = not yet settled
  const pendingLent     = useMemo(() => lentLoans.filter((l) => !l.isSettled),     [lentLoans]);
  const pendingBorrowed = useMemo(() => borrowedLoans.filter((l) => !l.isSettled), [borrowedLoans]);
  const settledLent     = useMemo(() => lentLoans.filter((l) => l.isSettled),      [lentLoans]);
  const settledBorrowed = useMemo(() => borrowedLoans.filter((l) => l.isSettled),  [borrowedLoans]);

  // ── Grand totals ──────────────────────────────────────────────────────────
  const totalLent            = useMemo(() => lentLoans.reduce((a, l) => a + l.amount, 0),     [lentLoans]);
  const totalBorrowed        = useMemo(() => borrowedLoans.reduce((a, l) => a + l.amount, 0), [borrowedLoans]);
  // Pending amounts: what is still outstanding
  const totalPendingReceive  = useMemo(() => pendingLent.reduce((a, l) => a + l.amount, 0),     [pendingLent]);
  const totalPendingPay      = useMemo(() => pendingBorrowed.reduce((a, l) => a + l.amount, 0), [pendingBorrowed]);
  // Settled amounts: what has been exchanged
  const totalSettledReceived = useMemo(() => settledLent.reduce((a, l) => a + l.amount, 0),     [settledLent]);
  const totalSettledPaid     = useMemo(() => settledBorrowed.reduce((a, l) => a + l.amount, 0), [settledBorrowed]);

  // Net position: positive = you are owed more than you owe
  const netLoanPosition = totalPendingReceive - totalPendingPay;

  // ── This month settlements → used for cash-on-hand calculation ───────────
  const thisMonthSettledLent = useMemo(() => {
    const mk = currentMonthKey();
    return settledLent
      .filter((l) => getMonthKey(l.settledDate ?? l.date) === mk)
      .reduce((a, l) => a + l.amount, 0);
  }, [settledLent]);

  const thisMonthSettledBorrowed = useMemo(() => {
    const mk = currentMonthKey();
    return settledBorrowed
      .filter((l) => getMonthKey(l.settledDate ?? l.date) === mk)
      .reduce((a, l) => a + l.amount, 0);
  }, [settledBorrowed]);

  /**
   * Loan cash effect this month:
   *  +settled lent     = money came back to you
   *  -settled borrowed = money went out to repay
   */
  const thisMonthLoanCashEffect = thisMonthSettledLent - thisMonthSettledBorrowed;

  // ── Monthly breakdown (last 6 months) for the chart ──────────────────────
  const monthlyLoanSummary = useMemo(() => {
    const map: Record<string, { lent: number; borrowed: number; receivedBack: number; paidBack: number }> = {};

    loans.forEach((l) => {
      const mk = getMonthKey(l.date);
      if (!map[mk]) map[mk] = { lent: 0, borrowed: 0, receivedBack: 0, paidBack: 0 };
      if (l.type === 'lent')     map[mk].lent     += l.amount;
      if (l.type === 'borrowed') map[mk].borrowed  += l.amount;
      if (l.isSettled && l.settledDate) {
        const smk = getMonthKey(l.settledDate);
        if (!map[smk]) map[smk] = { lent: 0, borrowed: 0, receivedBack: 0, paidBack: 0 };
        if (l.type === 'lent')     map[smk].receivedBack += l.amount;
        if (l.type === 'borrowed') map[smk].paidBack     += l.amount;
      }
    });

    return Object.entries(map)
      .map(([month, v]) => ({
        month,
        label: new Date(month + '-01').toLocaleString('default', { month: 'short', year: '2-digit' }),
        lent:          convertAmount(v.lent,          currency),
        borrowed:      convertAmount(v.borrowed,      currency),
        receivedBack:  convertAmount(v.receivedBack,  currency),
        paidBack:      convertAmount(v.paidBack,      currency),
      }))
      .sort((a, b) => a.month.localeCompare(b.month))
      .slice(-6);
  }, [loans, currency]);

  // ── Actions ───────────────────────────────────────────────────────────────

  function handleAddLoan(values: LoanFormValues): Loan {
    const loan: Loan = {
      id: generateId(),
      ...values,
      isSettled: false,
      createdAt: new Date().toISOString(),
    };
    addLoan(loan);
    return loan;
  }

  function handleUpdateLoan(id: string, values: LoanFormValues) {
    updateLoan(id, { ...values });
  }

  function handleDeleteLoan(id: string) {
    deleteLoan(id);
  }

  function handleToggleSettled(id: string) {
    toggleLoanSettled(id);
  }

  return {
    loans,
    lentLoans,
    borrowedLoans,
    pendingLent,
    pendingBorrowed,
    settledLent,
    settledBorrowed,
    totalLent,
    totalBorrowed,
    totalPendingReceive,
    totalPendingPay,
    totalSettledReceived,
    totalSettledPaid,
    netLoanPosition,
    thisMonthSettledLent,
    thisMonthSettledBorrowed,
    thisMonthLoanCashEffect,
    monthlyLoanSummary,
    currency,
    handleAddLoan,
    handleUpdateLoan,
    handleDeleteLoan,
    handleToggleSettled,
  };
}
