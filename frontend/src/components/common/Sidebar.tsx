// src/components/common/Sidebar.tsx
import { useNavigate, useLocation } from 'react-router-dom';
import Logo from './Logo';

interface NavItem {
    path: string;
    label: string;
    icon: string;
}

const navItems: NavItem[] = [
    { path: '/dashboard', label: '대시보드', icon: '📊' },
    { path: '/masking', label: '마스킹 규칙', icon: '🛡️' },
    { path: '/tenant', label: '테넌트 관리', icon: '🏢' },
    { path: '/users', label: '사용자 관리', icon: '👥' },
    { path: '/history', label: '질문/응답 조회', icon: '💬' },
    { path: '/codes', label: '코드 관리', icon: '🗂️' },
    { path: '/relations', label: '계층 관계 관리', icon: '🔗' },  // ← 추가
];

export default function Sidebar() {
    const navigate = useNavigate();
    const location = useLocation();

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    return (
        <aside style={styles.sidebar}>
            {/* 로고 */}
            <div style={styles.logoArea}>
                <Logo size="sm" showText={true} />
            </div>

            {/* 구분선 */}
            <div style={styles.divider} />

            {/* 네비게이션 */}
            <nav style={styles.nav}>
                {navItems.map((item) => {
                    const isActive = location.pathname === item.path;
                    return (
                        <div
                            key={item.path}
                            style={isActive ? styles.navItemActive : styles.navItem}
                            onClick={() => navigate(item.path)}
                        >
                            <span style={styles.navIcon}>{item.icon}</span>
                            <span>{item.label}</span>
                        </div>
                    );
                })}
            </nav>

            {/* 하단 로그아웃 */}
            <div style={styles.bottom}>
                <div style={styles.divider} />
                <button style={styles.logoutBtn} onClick={handleLogout}>
                    <span>🚪</span>
                    <span>로그아웃</span>
                </button>
            </div>
        </aside>
    );
}

const styles: Record<string, React.CSSProperties> = {
    sidebar: {
        width: '220px',
        minWidth: '220px',
        background: '#ffffff',
        borderRight: '1px solid #eef0f7',
        display: 'flex',
        flexDirection: 'column',
        padding: '20px 12px',
        gap: '4px',
        boxShadow: '2px 0 12px rgba(30,111,255,0.04)',
    },
    logoArea: {
        padding: '4px 8px 16px',
    },
    divider: {
        height: '1px',
        background: '#f0f2f8',
        margin: '8px 0',
    },
    nav: {
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        gap: '2px',
    },
    navItem: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: '10px 12px',
        borderRadius: '10px',
        fontSize: '14px',
        fontWeight: '500',
        color: '#6b7280',
        cursor: 'pointer',
        transition: 'all 0.15s',
    },
    navItemActive: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: '10px 12px',
        borderRadius: '10px',
        fontSize: '14px',
        fontWeight: '700',
        color: '#1E6FFF',
        background: '#EEF3FF',
        cursor: 'pointer',
    },
    navIcon: {
        fontSize: '16px',
        width: '20px',
        textAlign: 'center',
    },
    bottom: {
        display: 'flex',
        flexDirection: 'column',
        gap: '4px',
    },
    logoutBtn: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        padding: '10px 12px',
        borderRadius: '10px',
        border: 'none',
        background: 'transparent',
        color: '#9ca3af',
        fontSize: '14px',
        fontWeight: '500',
        cursor: 'pointer',
        width: '100%',
        textAlign: 'left',
    },
};
