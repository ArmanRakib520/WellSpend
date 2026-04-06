import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ReferenceLine,
  ResponsiveContainer,
} from 'recharts';
import type { BMIRecord } from '../../../models/types';
import { formatDate } from '../../../utils/helpers';

interface BMIHistoryChartProps {
  records: BMIRecord[];
}

export function BMIHistoryChart({ records }: BMIHistoryChartProps) {
  const data = [...records]
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(-10)
    .map((r) => ({
      date: formatDate(r.date),
      bmi: r.bmi,
    }));

  return (
    <ResponsiveContainer width="100%" height={200}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" vertical={false} />
        <XAxis dataKey="date" tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} />
        <YAxis domain={[10, 40]} tick={{ fontSize: 10, fill: '#94a3b8' }} axisLine={false} tickLine={false} width={30} />
        <Tooltip
          contentStyle={{
            borderRadius: '12px',
            border: 'none',
            boxShadow: '0 4px 24px rgba(0,0,0,0.12)',
            fontSize: '12px',
          }}
        />
        {/* Reference lines for BMI categories */}
        <ReferenceLine y={18.5} stroke="#3b82f6" strokeDasharray="4 2" strokeOpacity={0.6} />
        <ReferenceLine y={25}   stroke="#22c55e" strokeDasharray="4 2" strokeOpacity={0.6} />
        <ReferenceLine y={30}   stroke="#f59e0b" strokeDasharray="4 2" strokeOpacity={0.6} />
        <Line
          type="monotone"
          dataKey="bmi"
          stroke="#6366f1"
          strokeWidth={2.5}
          dot={{ r: 4, fill: '#6366f1', strokeWidth: 2, stroke: '#fff' }}
          activeDot={{ r: 6 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
