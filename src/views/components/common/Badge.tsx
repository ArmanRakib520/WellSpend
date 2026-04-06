import React from 'react';

interface BadgeProps {
  children: React.ReactNode;
  color?: string;
  className?: string;
}

export function Badge({ children, color, className = '' }: BadgeProps) {
  return (
    <span
      className={[
        'inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium',
        color ?? 'bg-primary-100 dark:bg-primary-900/30 text-primary-700 dark:text-primary-300',
        className,
      ].join(' ')}
    >
      {children}
    </span>
  );
}
