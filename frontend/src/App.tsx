import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './pages/auth/LoginPage';
import DashboardPage from './pages/dashboard/DashboardPage';
import MaskingPage from './pages/masking/MaskingPage';
import TenantPage from './pages/tenant/TenantPage';
import HistoryPage from './pages/history/HistoryPage';
import UsersPage from './pages/users/UsersPage';
import CodeManagementPage from './pages/codes/CodeManagementPage';
import RelationsPage from './pages/relations/RelationsPage';
import VerifyPage from './pages/auth/VerifyPage';

function App() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/login" element={<LoginPage />} />
                <Route path="/dashboard" element={<DashboardPage />} />
                <Route path="/masking" element={<MaskingPage />} />
                <Route path="/tenant" element={<TenantPage />} />
                <Route path="/history" element={<HistoryPage />} />
                <Route path="/users" element={<UsersPage />} />
                <Route path="/codes" element={<CodeManagementPage />} />
                <Route path="/relations" element={<RelationsPage />} />
                <Route path="/verify" element={<VerifyPage />} />
                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;