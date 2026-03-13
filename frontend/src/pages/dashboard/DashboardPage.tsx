import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';

interface User {
    id: number;
    email: string;
    name: string;
    role: string;
    active: boolean;
    createdAt: string;
}

export default function DashboardPage() {
    const [users, setUsers] = useState<User[]>([]);
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem('token');
        if (!token) {
            navigate('/login');
            return;
        }
        api.get('/users').then((res) => setUsers(res.data));
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem('token');
        navigate('/login');
    };

    return (
        <div style={styles.container}>
            {/* 사이드바 */}
            <aside style={styles.sidebar}>
                <div style={styles.logoArea}>
                    <div style={styles.logoBadge}>U</div>
                    <span style={styles.logoText}>UstraCode</span>
                </div>
                <nav style={styles.nav}>
                    <div style={styles.navItemActive}>👥 사용자 관리</div>
                </nav>
                <button style={styles.logoutBtn} onClick={handleLogout}>로그아웃</button>
            </aside>

            {/* 메인 */}
            <main style={styles.main}>
                <div style={styles.header}>
                    <h1 style={styles.pageTitle}>사용자 관리</h1>
                </div>

                <div style={styles.card}>
                    <table style={styles.table}>
                        <thead>
                        <tr>
                            <th style={styles.th}>ID</th>
                            <th style={styles.th}>이름</th>
                            <th style={styles.th}>이메일</th>
                            <th style={styles.th}>권한</th>
                            <th style={styles.th}>상태</th>
                            <th style={styles.th}>가입일</th>
                        </tr>
                        </thead>
                        <tbody>
                        {users.map((user) => (
                            <tr key={user.id} style={styles.tr}>
                                <td style={styles.td}>{user.id}</td>
                                <td style={styles.td}>{user.name}</td>
                                <td style={styles.td}>{user.email}</td>
                                <td style={styles.td}>
                    <span style={user.role === 'ADMIN' ? styles.badgeAdmin : styles.badgeUser}>
                      {user.role}
                    </span>
                                </td>
                                <td style={styles.td}>
                    <span style={user.active ? styles.badgeActive : styles.badgeInactive}>
                      {user.active ? '활성' : '비활성'}
                    </span>
                                </td>
                                <td style={styles.td}>{new Date(user.createdAt).toLocaleDateString('ko-KR')}</td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>
            </main>
        </div>
    );
}

const styles: Record<string, React.CSSProperties> = {
    container: {
        display: 'flex',
        minHeight: '100vh',
        background: '#f4f6fb',
        fontFamily: "'Pretendard', 'Noto Sans KR', sans-serif",
    },
    sidebar: {
        width: '240px',
        background: '#ffffff',
        borderRight: '1px solid #e8ecf4',
        display: 'flex',
        flexDirection: 'column',
        padding: '24px 16px',
        gap: '8px',
    },
    logoArea: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        marginBottom: '32px',
        padding: '0 8px',
    },
    logoBadge: {
        width: '32px',
        height: '32px',
        borderRadius: '50%',
        background: '#1E6FFF',
        color: '#fff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 'bold',
        fontSize: '14px',
    },
    logoText: {
        fontSize: '16px',
        fontWeight: '700',
        color: '#1E6FFF',
    },
    nav: {
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        gap: '4px',
    },
    navItemActive: {
        padding: '10px 12px',
        borderRadius: '10px',
        background: '#EEF3FF',
        color: '#1E6FFF',
        fontWeight: '600',
        fontSize: '14px',
        cursor: 'pointer',
    },
    logoutBtn: {
        padding: '10px',
        borderRadius: '10px',
        border: '1.5px solid #e0e0e0',
        background: '#fff',
        color: '#888',
        fontSize: '14px',
        cursor: 'pointer',
    },
    main: {
        flex: 1,
        padding: '32px',
    },
    header: {
        marginBottom: '24px',
    },
    pageTitle: {
        fontSize: '22px',
        fontWeight: '700',
        color: '#1a1a2e',
        margin: 0,
    },
    card: {
        background: '#ffffff',
        borderRadius: '16px',
        padding: '24px',
        boxShadow: '0 2px 16px rgba(30, 111, 255, 0.06)',
        overflowX: 'auto',
    },
    table: {
        width: '100%',
        borderCollapse: 'collapse',
    },
    th: {
        padding: '12px 16px',
        textAlign: 'left',
        fontSize: '13px',
        fontWeight: '600',
        color: '#888',
        borderBottom: '1px solid #f0f0f0',
    },
    tr: {
        borderBottom: '1px solid #f8f8f8',
    },
    td: {
        padding: '14px 16px',
        fontSize: '14px',
        color: '#1a1a2e',
    },
    badgeAdmin: {
        padding: '4px 10px',
        borderRadius: '20px',
        background: '#EEF3FF',
        color: '#1E6FFF',
        fontSize: '12px',
        fontWeight: '600',
    },
    badgeUser: {
        padding: '4px 10px',
        borderRadius: '20px',
        background: '#f5f5f5',
        color: '#888',
        fontSize: '12px',
        fontWeight: '600',
    },
    badgeActive: {
        padding: '4px 10px',
        borderRadius: '20px',
        background: '#e6f9f0',
        color: '#00b96b',
        fontSize: '12px',
        fontWeight: '600',
    },
    badgeInactive: {
        padding: '4px 10px',
        borderRadius: '20px',
        background: '#fff1f0',
        color: '#ff4d4f',
        fontSize: '12px',
        fontWeight: '600',
    },
};