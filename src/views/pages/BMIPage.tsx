import { Trash2 } from 'lucide-react';
import { useBMI } from '../../viewmodels/useBMI';
import { Card } from '../components/common/Card';
import { EmptyState } from '../components/common/EmptyState';
import { BMIForm } from '../components/bmi/BMIForm';
import { BMIResult } from '../components/bmi/BMIResult';
import { BMIHistoryChart } from '../components/bmi/BMIHistoryChart';
import { getBMICategoryBg, formatDate } from '../../utils/helpers';

export function BMIPage() {
  const { bmiRecords, latestResult, handleCalculate, handleDeleteRecord } = useBMI();

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Calculator */}
        <div className="space-y-5">
          <Card>
            <h2 className="font-semibold text-slate-800 dark:text-slate-200 mb-4">
              BMI Calculator
            </h2>
            <BMIForm onSubmit={handleCalculate} />
          </Card>

          {/* Result */}
          {latestResult && <BMIResult record={latestResult} />}
        </div>

        {/* History */}
        <div className="space-y-5">
          {bmiRecords.length >= 2 && (
            <Card>
              <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-4">
                BMI Trend
              </h3>
              <BMIHistoryChart records={bmiRecords} />
            </Card>
          )}

          <Card padding="none">
            <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-700">
              <h3 className="font-semibold text-slate-800 dark:text-slate-200">History</h3>
              <p className="text-xs text-slate-400 mt-0.5">{bmiRecords.length} record{bmiRecords.length !== 1 ? 's' : ''}</p>
            </div>

            {bmiRecords.length === 0 ? (
              <EmptyState
                icon="⚖️"
                title="No records yet"
                description="Calculate your BMI to start tracking your health journey"
              />
            ) : (
              <div className="divide-y divide-slate-50 dark:divide-slate-800">
                {bmiRecords.map((r) => (
                  <div
                    key={r.id}
                    className="flex items-center gap-3 px-5 py-3.5 hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors group animate-fade-in"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <span className="text-base font-bold text-slate-800 dark:text-slate-200">
                          {r.bmi}
                        </span>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getBMICategoryBg(r.category)}`}>
                          {r.category}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 dark:text-slate-500 mt-0.5">
                        {r.height.toFixed(1)} cm · {r.weight.toFixed(1)} kg · {formatDate(r.date)}
                      </p>
                    </div>
                    <button
                      onClick={() => handleDeleteRecord(r.id)}
                      className="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 transition-all"
                      aria-label="Delete record"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>

      {/* Reference card */}
      <Card>
        <h3 className="font-semibold text-slate-800 dark:text-slate-200 mb-3">BMI Reference</h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 mb-4">
          Body Mass Index (BMI) is a simple screening tool. It should be used alongside other health
          indicators and professional medical advice.
        </p>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { cat: 'Underweight', range: '< 18.5', tip: 'May need nutritional support' },
            { cat: 'Normal',      range: '18.5–24.9', tip: 'Healthy weight range' },
            { cat: 'Overweight',  range: '25–29.9', tip: 'Consider lifestyle changes' },
            { cat: 'Obese',       range: '≥ 30', tip: 'Consult a healthcare provider' },
          ].map(({ cat, range, tip }) => (
            <div
              key={cat}
              className={`p-3 rounded-xl ${getBMICategoryBg(cat as never)}`}
            >
              <p className="font-semibold text-sm">{cat}</p>
              <p className="text-xs font-mono mt-0.5">{range}</p>
              <p className="text-xs mt-1 opacity-75">{tip}</p>
            </div>
          ))}
        </div>
      </Card>
    </div>
  );
}
