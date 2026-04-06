import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import { getCurrencySymbol } from '../../../utils/helpers';
import { useAppStore } from '../../../store/useAppStore';

interface MonthlyDataPoint {
  label: string;
  totalConverted: number;
}

interface MonthlyBarChartProps {
  data: MonthlyDataPoint[];
}

export function MonthlyBarChart({ data }: MonthlyBarChartProps) {
  const currency = useAppStore((s) => s.settings.currency);
  const symbol = getCurrencySymbol(currency);

  if (data.length === 0) {
    return (
      <div className="flex items-center justify-center h-48 text-slate-400 dark:text-slate-600 text-sm">
        No monthly data yet
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={220}>
      <BarChart data={data} barSize={28}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
        <XAxis
          dataKey="label"
          tick={{ fontSize: 11, fill: '#94a3b8' }}
          axisLine={false}
          tickLine={false}
        />
        <YAxis
          tick={{ fontSize: 11, fill: '#94a3b8' }}
          axisLine={false}
          tickLine={false}
          tickFormatter={(v) => `${symbol}${(v / 1000).toFixed(0)}k`}
          width={48}
        />
        <Tooltip
          cursor={{ fill: '#6366f115' }}
          formatter={(value) => [`${symbol}${Number(value).toLocaleString()}`, 'Total']}
          contentStyle={{
            borderRadius: '12px',
            border: 'none',
            boxShadow: '0 4px 24px rgba(0,0,0,0.12)',
            fontSize: '12px',
          }}
        />
        <Bar dataKey="totalConverted" fill="#6366f1" radius={[6, 6, 0, 0]} />
      </BarChart>
    </ResponsiveContainer>
  );
}
