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

// ADMIN 전용 라우팅 가드
function AdminRoute({ children }: { children: React.ReactNode }) {
    const token = localStorage.getItem('token');
    if (!token) return <Navigate to="/login" replace />;
    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        // 토큰 만료 체크
        if (payload.exp && payload.exp * 1000 < Date.now()) {
            localStorage.removeItem('token');
            return <Navigate to="/login" replace />;
        }
        if (payload.role !== 'ADMIN') {
            return <Navigate to="/login" replace />;
        }
    } catch {
        return <Navigate to="/login" replace />;
    }
    return <>{children}</>;
}

function App() {
    return (
        <BrowserRouter>
            <Routes>
                {/* 공개 라우트 */}
                <Route path="/login" element={<LoginPage />} />
                <Route path="/verify" element={<VerifyPage />} />

                {/* ADMIN 전용 라우트 */}
                <Route path="/dashboard" element={<AdminRoute><DashboardPage /></AdminRoute>} />
                <Route path="/masking"   element={<AdminRoute><MaskingPage /></AdminRoute>} />
                <Route path="/tenant"    element={<AdminRoute><TenantPage /></AdminRoute>} />
                <Route path="/history"   element={<AdminRoute><HistoryPage /></AdminRoute>} />
                <Route path="/users"     element={<AdminRoute><UsersPage /></AdminRoute>} />
                <Route path="/codes"     element={<AdminRoute><CodeManagementPage /></AdminRoute>} />
                <Route path="/relations" element={<AdminRoute><RelationsPage /></AdminRoute>} />

                <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

export default App;