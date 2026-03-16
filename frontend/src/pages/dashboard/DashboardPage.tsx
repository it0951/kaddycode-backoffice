// src/pages/dashboard/DashboardPage.tsx
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import Sidebar from '../../components/common/Sidebar';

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

    const totalUsers = users.length;
    const adminUsers = users.filter((u) => u.role === 'ADMIN').length;
    const activeUsers = users.filter((u) => u.active).length;
    const inactiveUsers = totalUsers - activeUsers;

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

    const stats = [
        { icon: '👥', value: totalUsers, label: '전체 사용자', color: '#1E6FFF', bg: '#EEF3FF' },
        { icon: '🛡️', value: adminUsers, label: '관리자', color: '#7c3aed', bg: '#f3f0ff' },
        { icon: '✅', value: activeUsers, label: '활성 사용자', color: '#00b96b', bg: '#e6f9f0' },
        { icon: '🚫', value: inactiveUsers, label: '비활성 사용자', color: '#ff4d4f', bg: '#fff1f0' },
    ];

    return (
        <div style={styles.container}>
            <Sidebar />

            <main style={styles.main}>
                {/* 헤더 */}
                <div style={styles.header}>
                    <div>
                        <h1 style={styles.pageTitle}>대시보드</h1>
                        <p style={styles.pageSubtitle}>사용자 현황을 한눈에 확인하세요</p>
                    </div>
                </div>

                {/* 통계 카드 */}
                <div style={styles.statsGrid}>
                    {stats.map((s) => (
                        <div key={s.label} style={styles.statCard}>
                            <div style={{ ...styles.statIconWrap, background: s.bg }}>
                                <span style={styles.statIcon}>{s.icon}</span>
                            </div>
                            <div style={styles.statInfo}>
                                <div style={{ ...styles.statValue, color: s.color }}>{s.value}</div>
                                <div style={styles.statLabel}>{s.label}</div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* 사용자 목록 */}
                <div style={styles.card}>
                    <div style={styles.cardHeader}>
                        <h2 style={styles.cardTitle}>사용자 목록</h2>
                        <span style={styles.cardBadge}>총 {totalUsers}명</span>
                    </div>
                    <table style={styles.table}>
                        <thead>
                        <tr style={styles.theadRow}>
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
                                <td style={styles.td}>
                                    <span style={styles.idBadge}>#{user.id}</span>
                                </td>
                                <td style={styles.td}>
                                    <div style={styles.nameCell}>
                                        <div style={styles.avatar}>
                                            {user.name.charAt(0)}
                                        </div>
                                        <span style={styles.nameText}>{user.name}</span>
                                    </div>
                                </td>
                                <td style={styles.td}>
                                    <span style={styles.emailText}>{user.email}</span>
                                </td>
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
                                            {user.active ? '● 활성' : '● 비활성'}
                                        </span>
                                </td>
                                <td style={styles.td}>
                                        <span style={styles.dateText}>
                                            {new Date(user.createdAt).toLocaleDateString('ko-KR')}
                                        </span>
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
    main: {
        flex: 1,
        padding: '32px 36px',
        overflowY: 'auto',
    },
    header: {
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        marginBottom: '28px',
    },
    pageTitle: {
        fontSize: '24px',
        fontWeight: '800',
        color: '#0f172a',
        margin: '0 0 4px',
        letterSpacing: '-0.3px',
    },
    pageSubtitle: {
        fontSize: '14px',
        color: '#94a3b8',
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
        padding: '20px 24px',
        boxShadow: '0 1px 12px rgba(30,111,255,0.06)',
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        border: '1px solid #f1f5f9',
    },
    statIconWrap: {
        width: '48px',
        height: '48px',
        borderRadius: '12px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
    },
    statIcon: {
        fontSize: '22px',
    },
    statInfo: {
        display: 'flex',
        flexDirection: 'column',
        gap: '2px',
    },
    statValue: {
        fontSize: '28px',
        fontWeight: '800',
        lineHeight: 1,
        letterSpacing: '-0.5px',
    },
    statLabel: {
        fontSize: '12px',
        color: '#94a3b8',
        fontWeight: '500',
        marginTop: '2px',
    },
    card: {
        background: '#ffffff',
        borderRadius: '16px',
        padding: '24px',
        boxShadow: '0 1px 12px rgba(30,111,255,0.06)',
        border: '1px solid #f1f5f9',
        overflowX: 'auto',
    },
    cardHeader: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        marginBottom: '20px',
    },
    cardTitle: {
        fontSize: '16px',
        fontWeight: '700',
        color: '#0f172a',
        margin: 0,
    },
    cardBadge: {
        fontSize: '12px',
        fontWeight: '600',
        color: '#1E6FFF',
        background: '#EEF3FF',
        padding: '2px 10px',
        borderRadius: '20px',
    },
    table: {
        width: '100%',
        borderCollapse: 'collapse',
    },
    theadRow: {
        borderBottom: '2px solid #f1f5f9',
    },
    th: {
        padding: '10px 16px',
        textAlign: 'left' as const,
        fontSize: '12px',
        fontWeight: '600',
        color: '#94a3b8',
        textTransform: 'uppercase' as const,
        letterSpacing: '0.5px',
    },
    tr: {
        borderBottom: '1px solid #f8fafc',
    },
    td: {
        padding: '14px 16px',
        fontSize: '14px',
        color: '#1a1a2e',
        verticalAlign: 'middle' as const,
    },
    idBadge: {
        fontSize: '12px',
        fontWeight: '600',
        color: '#94a3b8',
    },
    nameCell: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
    },
    avatar: {
        width: '32px',
        height: '32px',
        borderRadius: '50%',
        background: 'linear-gradient(135deg, #1E6FFF 0%, #4F8FFF 100%)',
        color: '#fff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: '13px',
        fontWeight: '700',
        flexShrink: 0,
    },
    nameText: {
        fontWeight: '600',
        color: '#0f172a',
    },
    emailText: {
        color: '#64748b',
        fontSize: '13px',
    },
    dateText: {
        color: '#94a3b8',
        fontSize: '13px',
    },
    selectAdmin: {
        padding: '4px 10px',
        borderRadius: '20px',
        background: '#EEF3FF',
        color: '#1E6FFF',
        fontSize: '12px',
        fontWeight: '700',
        border: 'none',
        cursor: 'pointer',
    },
    selectUser: {
        padding: '4px 10px',
        borderRadius: '20px',
        background: '#f5f5f5',
        color: '#94a3b8',
        fontSize: '12px',
        fontWeight: '700',
        border: 'none',
        cursor: 'pointer',
    },
    badgeActive: {
        padding: '4px 12px',
        borderRadius: '20px',
        background: '#e6f9f0',
        color: '#00b96b',
        fontSize: '12px',
        fontWeight: '700',
        cursor: 'pointer',
        display: 'inline-block',
    },
    badgeInactive: {
        padding: '4px 12px',
        borderRadius: '20px',
        background: '#fff1f0',
        color: '#ff4d4f',
        fontSize: '12px',
        fontWeight: '700',
        cursor: 'pointer',
        display: 'inline-block',
    },
};