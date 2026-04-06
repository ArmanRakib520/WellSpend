import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AppLayout } from './views/components/layout/AppLayout';
import { DashboardPage } from './views/pages/DashboardPage';
import { IncomePage } from './views/pages/IncomePage';
import { CostPage } from './views/pages/CostPage';
import { LoanPage } from './views/pages/LoanPage';
import { BMIPage } from './views/pages/BMIPage';
import { InsightsPage } from './views/pages/InsightsPage';
import { SettingsPage } from './views/pages/SettingsPage';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<AppLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="income"   element={<IncomePage />} />
          <Route path="costs"    element={<CostPage />} />
          <Route path="loans"    element={<LoanPage />} />
          <Route path="bmi"      element={<BMIPage />} />
          <Route path="insights" element={<InsightsPage />} />
          <Route path="settings" element={<SettingsPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
