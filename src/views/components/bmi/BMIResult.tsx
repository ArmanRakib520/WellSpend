import type { BMIRecord } from '../../../models/types';
import { getBMICategoryBg, getBMICategoryColor } from '../../../utils/helpers';
import { Card } from '../common/Card';

interface BMIResultProps {
  record: BMIRecord;
}

const BMI_RANGES = [
  { label: 'Underweight', range: '< 18.5', min: 0, max: 18.5 },
  { label: 'Normal',      range: '18.5 – 24.9', min: 18.5, max: 25 },
  { label: 'Overweight',  range: '25 – 29.9', min: 25, max: 30 },
  { label: 'Obese',       range: '≥ 30', min: 30, max: 40 },
];

const RANGE_COLORS: Record<string, string> = {
  Underweight: '#3b82f6',
  Normal:      '#22c55e',
  Overweight:  '#f59e0b',
  Obese:       '#ef4444',
};

export function BMIResult({ record }: BMIResultProps) {
  const colorClass = getBMICategoryColor(record.category);
  const badgeCls = getBMICategoryBg(record.category);

  // Pointer position on gauge bar (0–100%)
  const gaugePercent = Math.min(((record.bmi - 10) / 30) * 100, 100);

  return (
    <Card className="animate-slide-up">
      {/* BMI value */}
      <div className="flex items-center justify-between mb-5">
        <div>
          <p className="text-sm text-slate-500 dark:text-slate-400">Your BMI</p>
          <p className={`text-4xl font-bold mt-0.5 ${colorClass}`}>
            {record.bmi}
          </p>
        </div>
        <span className={`px-3 py-1.5 rounded-full text-sm font-semibold ${badgeCls}`}>
          {record.category}
        </span>
      </div>

      {/* Gauge bar */}
      <div className="mb-5">
        <div className="relative h-3 rounded-full overflow-hidden bg-gradient-to-r from-blue-400 via-green-400 via-yellow-400 to-red-500">
          <div
            className="absolute top-0 w-0.5 h-full bg-white/90 shadow-sm transition-all duration-700"
            style={{ left: `${gaugePercent}%` }}
          />
        </div>
        <div className="flex justify-between mt-1 text-[10px] text-slate-400 dark:text-slate-500">
          <span>10</span>
          <span>18.5</span>
          <span>25</span>
          <span>30</span>
          <span>40+</span>
        </div>
      </div>

      {/* Range table */}
      <div className="space-y-2">
        {BMI_RANGES.map((r) => (
          <div
            key={r.label}
            className={`flex items-center justify-between px-3 py-2 rounded-lg text-sm ${
              record.category === r.label
                ? 'bg-slate-100 dark:bg-slate-700/60 font-semibold'
                : ''
            }`}
          >
            <div className="flex items-center gap-2">
              <span
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: RANGE_COLORS[r.label] }}
              />
              <span className="text-slate-700 dark:text-slate-300">{r.label}</span>
            </div>
            <span className="text-slate-500 dark:text-slate-400">{r.range}</span>
          </div>
        ))}
      </div>

      {/* Measurements used */}
      <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700 flex gap-4 text-xs text-slate-500 dark:text-slate-400">
        <span>Height: {record.height.toFixed(1)} cm</span>
        <span>Weight: {record.weight.toFixed(1)} kg</span>
      </div>
    </Card>
  );
}
