import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Wallet,
  Activity,
  Settings,
  X,
  // TrendingUp,
  CircleDollarSign,
  HandCoins,
} from 'lucide-react';

interface SidebarProps {
  open: boolean;
  onClose: () => void;
}

const navItems = [
  { to: '/',         label: 'Dashboard',    icon: LayoutDashboard },
  { to: '/income',   label: 'Income',       icon: CircleDollarSign },
  { to: '/costs',    label: 'Expenses',     icon: Wallet },
  { to: '/loans',    label: 'Loans',        icon: HandCoins },
  { to: '/bmi',      label: 'BMI',          icon: Activity },
  // { to: '/insights', label: 'Insights',     icon: TrendingUp },
  { to: '/settings', label: 'Settings',     icon: Settings },
];

export function Sidebar({ open, onClose }: SidebarProps) {
  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <div
          className="fixed inset-0 bg-black/40 backdrop-blur-sm z-30 lg:hidden animate-fade-in"
          onClick={onClose}
        />
      )}

      {/* Sidebar panel */}
      <aside
        className={[
          'fixed top-0 left-0 h-full w-64 z-40 flex flex-col',
          'bg-white dark:bg-slate-900',
          'border-r border-slate-100 dark:border-slate-800',
          'transition-transform duration-300 ease-in-out',
          open ? 'translate-x-0' : '-translate-x-full',
          'lg:translate-x-0 lg:static lg:z-auto',
        ].join(' ')}
      >
        {/* Logo */}
        <div className="flex items-center justify-between px-5 py-5 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-primary-600 flex items-center justify-center shadow-glow">
              <span className="text-white text-sm font-bold">W</span>
            </div>
            <span className="font-bold text-lg text-slate-900 dark:text-white">WellSpend</span>
          </div>
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
            aria-label="Close sidebar"
          >
            <X size={18} />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              onClick={onClose}
              className={({ isActive }) =>
                [
                  'flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150',
                  isActive
                    ? 'bg-primary-50 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300'
                    : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100',
                ].join(' ')
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Footer */}
        <div className="px-5 py-4 border-t border-slate-100 dark:border-slate-800">
          <p className="text-xs text-slate-400 dark:text-slate-600">
            WellSpend v1.0 · Local only
          </p>
        </div>
      </aside>
    </>
  );
}
