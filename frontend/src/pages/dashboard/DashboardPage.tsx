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

    const totalUsers = users.length;
    const adminUsers = users.filter((u) => u.role === 'ADMIN').length;
    const activeUsers = users.filter((u) => u.active).length;

    const handleToggleActive = async (id: number) => {
        await api.patch(`/users/${id}/toggle-active`);
        const res = await api.get('/users');
        setUsers(res.data);
    };

    const handleRoleChange = async (id: number, role: string) => {
        await api.patch(`/users/${id}/role`, { role });
        const res = await api.get('/users');
        setUsers(res.data);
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
                    <h1 style={styles.pageTitle}>대시보드</h1>
                </div>

                {/* 통계 위젯 */}
                <div style={styles.statsGrid}>
                    <div style={styles.statCard}>
                        <div style={styles.statIcon}>👥</div>
                        <div style={styles.statValue}>{totalUsers}</div>
                        <div style={styles.statLabel}>전체 사용자</div>
                    </div>
                    <div style={styles.statCard}>
                        <div style={styles.statIcon}>🛡️</div>
                        <div style={styles.statValue}>{adminUsers}</div>
                        <div style={styles.statLabel}>관리자</div>
                    </div>
                    <div style={styles.statCard}>
                        <div style={styles.statIcon}>✅</div>
                        <div style={styles.statValue}>{activeUsers}</div>
                        <div style={styles.statLabel}>활성 사용자</div>
                    </div>
                    <div style={styles.statCard}>
                        <div style={styles.statIcon}>🚫</div>
                        <div style={styles.statValue}>{totalUsers - activeUsers}</div>
                        <div style={styles.statLabel}>비활성 사용자</div>
                    </div>
                </div>

                {/* 사용자 목록 */}
                <div style={styles.card}>
                    <h2 style={styles.cardTitle}>사용자 목록</h2>
                    <table style={styles.table}>
                        <thead>
                        <tr>
                            <th style={styles.th}>ID</th>
                            <th style={styles.th}>이름</th>
                            <th style={styles.th}>이메일</th>
                            <th style={styles.th}>권한</th>
                            <th style={styles.th}>상태</th>
                            <th style={styles.th}>가입일</th>
                            <th style={styles.th}>관리</th>
                        </tr>
                        </thead>
                        <tbody>
                        {users.map((user) => (
                            <tr key={user.id} style={styles.tr}>
                                <td style={styles.td}>{user.id}</td>
                                <td style={styles.td}>{user.name}</td>
                                <td style={styles.td}>{user.email}</td>
                                <td style={styles.td}>
                                    <select
                                        value={user.role}
                                        onChange={(e) => handleRoleChange(user.id, e.target.value)}
                                        style={user.role === 'ADMIN' ? styles.selectAdmin : styles.selectUser}
                                    >
                                        <option value="ADMIN">ADMIN</option>
                                        <option value="USER">USER</option>
                                    </select>
                                </td>
                                <td style={styles.td}>
                    <span
                        style={user.active ? styles.badgeActive : styles.badgeInactive}
                        onClick={() => handleToggleActive(user.id)}
                    >
                      {user.active ? '활성' : '비활성'}
                    </span>
                                </td>
                                <td style={styles.td}>{new Date(user.createdAt).toLocaleDateString('ko-KR')}</td>
                                <td style={styles.td}>
                                    <button style={styles.actionBtn}>상세</button>
                                </td>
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
        overflowY: 'auto',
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
    statsGrid: {
        display: 'grid',
        gridTemplateColumns: 'repeat(4, 1fr)',
        gap: '16px',
        marginBottom: '24px',
    },
    statCard: {
        background: '#ffffff',
        borderRadius: '16px',
        padding: '24px',
        boxShadow: '0 2px 16px rgba(30, 111, 255, 0.06)',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
    },
    statIcon: {
        fontSize: '24px',
    },
    statValue: {
        fontSize: '32px',
        fontWeight: '700',
        color: '#1E6FFF',
    },
    statLabel: {
        fontSize: '13px',
        color: '#888',
    },
    card: {
        background: '#ffffff',
        borderRadius: '16px',
        padding: '24px',
        boxShadow: '0 2px 16px rgba(30, 111, 255, 0.06)',
        overflowX: 'auto',
    },
    cardTitle: {
        fontSize: '16px',
        fontWeight: '700',
        color: '#1a1a2e',
        margin: '0 0 20px',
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
    selectAdmin: {
        padding: '4px 8px',
        borderRadius: '20px',
        background: '#EEF3FF',
        color: '#1E6FFF',
        fontSize: '12px',
        fontWeight: '600',
        border: 'none',
        cursor: 'pointer',
    },
    selectUser: {
        padding: '4px 8px',
        borderRadius: '20px',
        background: '#f5f5f5',
        color: '#888',
        fontSize: '12px',
        fontWeight: '600',
        border: 'none',
        cursor: 'pointer',
    },
    badgeActive: {
        padding: '4px 10px',
        borderRadius: '20px',
        background: '#e6f9f0',
        color: '#00b96b',
        fontSize: '12px',
        fontWeight: '600',
        cursor: 'pointer',
    },
    badgeInactive: {
        padding: '4px 10px',
        borderRadius: '20px',
        background: '#fff1f0',
        color: '#ff4d4f',
        fontSize: '12px',
        fontWeight: '600',
        cursor: 'pointer',
    },
    actionBtn: {
        padding: '6px 14px',
        borderRadius: '8px',
        background: '#EEF3FF',
        color: '#1E6FFF',
        fontSize: '13px',
        fontWeight: '600',
        border: 'none',
        cursor: 'pointer',
    },
};