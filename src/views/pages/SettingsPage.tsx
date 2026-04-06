import { useRef, useState } from 'react';
import { Download, Upload, Trash2, Moon, Sun } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { storageService } from '../../services/storageService';
import { STORAGE_KEYS } from '../../models/types';
import { Card } from '../components/common/Card';
import { Button } from '../components/common/Button';

export function SettingsPage() {
  const { settings, toggleTheme, setCurrency, exportData, importData } = useAppStore();
  const [importError, setImportError] = useState('');
  const [importSuccess, setImportSuccess] = useState(false);
  const [clearConfirm, setClearConfirm] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  function handleExport() {
    const json = exportData();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `wellspend-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        importData(ev.target?.result as string);
        setImportSuccess(true);
        setImportError('');
        setTimeout(() => setImportSuccess(false), 3000);
      } catch (err: unknown) {
        setImportError(err instanceof Error ? err.message : 'Import failed');
      }
    };
    reader.readAsText(file);
    // Reset so same file can be re-imported
    e.target.value = '';
  }

  function handleClearAll() {
    if (!clearConfirm) {
      setClearConfirm(true);
      return;
    }
    storageService.removeData(STORAGE_KEYS.EXPENSES);
    storageService.removeData(STORAGE_KEYS.BMI_RECORDS);
    window.location.reload();
  }

  return (
    <div className="max-w-2xl space-y-5">
      {/* Appearance */}
      <Card>
        <h2 className="font-semibold text-slate-800 dark:text-slate-200 mb-4">Appearance</h2>
        <div className="flex items-center justify-between py-2">
          <div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Theme</p>
            <p className="text-xs text-slate-400">Switch between light and dark mode</p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            icon={settings.theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            onClick={toggleTheme}
          >
            {settings.theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
          </Button>
        </div>
      </Card>

      {/* Currency */}
      <Card>
        <h2 className="font-semibold text-slate-800 dark:text-slate-200 mb-4">Currency</h2>
        <div className="flex items-center justify-between py-2">
          <div>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Display currency</p>
            <p className="text-xs text-slate-400">Amounts are stored in BDT; USD uses 1 USD ≈ 110 BDT</p>
          </div>
          <div className="flex gap-2">
            {(['BDT', 'USD'] as const).map((c) => (
              <button
                key={c}
                onClick={() => setCurrency(c)}
                className={[
                  'px-4 py-2 rounded-xl text-sm font-medium transition-all',
                  settings.currency === c
                    ? 'bg-primary-600 text-white shadow-sm'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200 dark:hover:bg-slate-700',
                ].join(' ')}
              >
                {c}
              </button>
            ))}
          </div>
        </div>
      </Card>

      {/* Data management */}
      <Card>
        <h2 className="font-semibold text-slate-800 dark:text-slate-200 mb-4">Data Management</h2>
        <div className="space-y-3">
          {/* Export */}
          <div className="flex items-center justify-between py-2">
            <div>
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Export data</p>
              <p className="text-xs text-slate-400">Download all your data as JSON</p>
            </div>
            <Button variant="secondary" size="sm" icon={<Download size={15} />} onClick={handleExport}>
              Export
            </Button>
          </div>

          {/* Import */}
          <div className="flex items-center justify-between py-2">
            <div>
              <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Import data</p>
              <p className="text-xs text-slate-400">Restore from a previously exported JSON file</p>
            </div>
            <Button
              variant="secondary"
              size="sm"
              icon={<Upload size={15} />}
              onClick={() => fileRef.current?.click()}
            >
              Import
            </Button>
          </div>
          <input ref={fileRef} type="file" accept=".json" className="hidden" onChange={handleImportFile} />

          {importError && (
            <p className="text-xs text-red-500 bg-red-50 dark:bg-red-900/20 rounded-lg px-3 py-2">
              {importError}
            </p>
          )}
          {importSuccess && (
            <p className="text-xs text-green-600 bg-green-50 dark:bg-green-900/20 rounded-lg px-3 py-2">
              Data imported successfully!
            </p>
          )}

          {/* Clear */}
          <div className="flex items-center justify-between py-2 border-t border-slate-100 dark:border-slate-700 mt-2 pt-4">
            <div>
              <p className="text-sm font-medium text-red-600 dark:text-red-400">Clear all data</p>
              <p className="text-xs text-slate-400">
                {clearConfirm
                  ? '⚠️ Click again to confirm — this cannot be undone'
                  : 'Permanently delete all expenses and BMI records'}
              </p>
            </div>
            <Button
              variant="danger"
              size="sm"
              icon={<Trash2 size={15} />}
              onClick={handleClearAll}
            >
              {clearConfirm ? 'Confirm' : 'Clear'}
            </Button>
          </div>
        </div>
      </Card>

      {/* About */}
      <Card>
        <h2 className="font-semibold text-slate-800 dark:text-slate-200 mb-2">About</h2>
        <p className="text-sm text-slate-500 dark:text-slate-400">
          WellSpend v1.0 — A local-first daily life cost and health tracker built with React, TypeScript,
          Zustand, and Recharts. All data is stored in your browser's Local Storage.
        </p>
      </Card>
    </div>
  );
}
