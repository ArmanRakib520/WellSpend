import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from 'recharts';
import type { IncomeSource } from '../../../models/types';
import { convertAmount, getCurrencySymbol } from '../../../utils/helpers';
import { useAppStore } from '../../../store/useAppStore';

interface DataPoint {
  name: IncomeSource;
  value: number;
  fill: string;
}

interface IncomePieChartProps {
  data: DataPoint[];
}

export function IncomePieChart({ data }: IncomePieChartProps) {
  const currency = useAppStore((s) => s.settings.currency);
  const symbol   = getCurrencySymbol(currency);

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-slate-400 dark:text-slate-600 text-sm">
        No income for this month
      </div>
    );
  }

  const displayData = data.map((d) => ({
    ...d,
    displayValue: convertAmount(d.value, currency),
  }));

  return (
    <ResponsiveContainer width="100%" height={260}>
      <PieChart>
        <Pie
          data={displayData}
          cx="50%"
          cy="50%"
          innerRadius={65}
          outerRadius={100}
          paddingAngle={3}
          dataKey="displayValue"
          nameKey="name"
        >
          {displayData.map((entry) => (
            <Cell key={entry.name} fill={entry.fill} />
          ))}
        </Pie>
        <Tooltip
          formatter={(value) => [`${symbol}${Number(value).toLocaleString()}`, '']}
          contentStyle={{
            borderRadius: '12px',
            border: 'none',
            boxShadow: '0 4px 24px rgba(0,0,0,0.12)',
            fontSize: '12px',
          }}
        />
        <Legend
          iconType="circle"
          iconSize={8}
          formatter={(value) => (
            <span className="text-xs text-slate-600 dark:text-slate-400">{value}</span>
          )}
        />
      </PieChart>
    </ResponsiveContainer>
  );
}
