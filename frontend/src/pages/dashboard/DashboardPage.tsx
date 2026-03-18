import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../../services/api';
import type { PageResult } from '../../services/types';
import Sidebar from '../../components/common/Sidebar';
import SearchBar from '../../components/common/SearchBar';
import Pagination from '../../components/common/Pagination';

interface User { id: number; email: string; name: string; role: string; active: boolean; createdAt: string; }

export default function DashboardPage() {
    const [pageData, setPageData] = useState<PageResult<User>>({ content: [], page: 0, size: 10, totalElements: 0, totalPages: 0, first: true, last: true });
    const [keyword, setKeyword] = useState('');
    const [role, setRole] = useState('');
    const [active, setActive] = useState<string>('');
    const [page, setPage] = useState(0);
    const [size, setSize] = useState(10);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        if (!localStorage.getItem('token')) { navigate('/login'); return; }
        fetchUsers();
    }, [page, size, keyword, role, active]);

    const fetchUsers = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams({ page: String(page), size: String(size), keyword, role });
            if (active !== '') params.set('active', active);
            const res = await api.get(`/users/paged?${params}`);
            setPageData(res.data);
        } finally { setLoading(false); }
    };

    const handleSearch = (kw: string) => { setPage(0); setKeyword(kw); };
    const handleToggleActive = async (id: number) => { await api.patch(`/users/${id}/toggle-active`); fetchUsers(); };
    const handleRoleChange = async (id: number, r: string) => { await api.patch(`/users/${id}/role`, { role: r }); fetchUsers(); };

    const total = pageData.totalElements;
    const stats = [
        { icon: '👥', value: total, label: '전체 사용자', color: '#1E6FFF', bg: '#EEF3FF' },
        { icon: '🔑', value: pageData.content.filter(u => u.role === 'ADMIN').length, label: '관리자', color: '#7c3aed', bg: '#f3f0ff' },
        { icon: '✅', value: pageData.content.filter(u => u.active).length, label: '활성 사용자', color: '#00b96b', bg: '#e6f9f0' },
        { icon: '⛔', value: pageData.content.filter(u => !u.active).length, label: '비활성 사용자', color: '#ff4d4f', bg: '#fff1f0' },
    ];

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: '#f4f6fb', fontFamily: "'Pretendard', 'Noto Sans KR', sans-serif" }}>
            <Sidebar />
            <main style={{ flex: 1, padding: '32px 36px', overflowY: 'auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 28 }}>
                    <div>
                        <h1 style={{ fontSize: 24, fontWeight: 800, color: '#0f172a', margin: '0 0 4px', letterSpacing: '-0.3px' }}>대시보드</h1>
                        <p style={{ fontSize: 14, color: '#94a3b8', margin: 0 }}>사용자 현황을 확인합니다</p>
                    </div>
                </div>

                {/* 통계 카드 */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
                    {stats.map(s => (
                        <div key={s.label} style={{ background: '#fff', borderRadius: 16, padding: '20px 24px', boxShadow: '0 1px 12px rgba(30,111,255,0.06)', display: 'flex', alignItems: 'center', gap: 16, border: '1px solid #f1f5f9' }}>
                            <div style={{ width: 48, height: 48, borderRadius: 12, background: s.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>{s.icon}</div>
                            <div>
                                <div style={{ fontSize: 28, fontWeight: 800, color: s.color, lineHeight: 1 }}>{s.value}</div>
                                <div style={{ fontSize: 12, color: '#94a3b8', fontWeight: 500, marginTop: 2 }}>{s.label}</div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* 검색 + 필터 */}
                <div style={{ display: 'flex', gap: 8, marginBottom: 16, flexWrap: 'wrap', alignItems: 'center' }}>
                    <SearchBar placeholder="이름, 이메일 검색..." onSearch={handleSearch} />
                    <select value={role} onChange={e => { setRole(e.target.value); setPage(0); }}
                            style={{ padding: '9px 12px', borderRadius: 10, border: '1.5px solid #e0e7ff', fontSize: 13, color: '#444', background: '#fff', cursor: 'pointer' }}>
                        <option value="">전체 권한</option>
                        <option value="ADMIN">ADMIN</option>
                        <option value="USER">USER</option>
                    </select>
                    <select value={active} onChange={e => { setActive(e.target.value); setPage(0); }}
                            style={{ padding: '9px 12px', borderRadius: 10, border: '1.5px solid #e0e7ff', fontSize: 13, color: '#444', background: '#fff', cursor: 'pointer' }}>
                        <option value="">전체 상태</option>
                        <option value="true">활성</option>
                        <option value="false">비활성</option>
                    </select>
                </div>

                {/* 테이블 */}
                <div style={{ background: '#fff', borderRadius: 16, padding: 24, boxShadow: '0 1px 12px rgba(30,111,255,0.06)', border: '1px solid #f1f5f9', overflowX: 'auto' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                        <h2 style={{ fontSize: 16, fontWeight: 700, color: '#0f172a', margin: 0 }}>사용자 목록</h2>
                        <span style={{ fontSize: 12, fontWeight: 600, color: '#1E6FFF', background: '#EEF3FF', padding: '2px 10px', borderRadius: 20 }}>총 {total}명</span>
                    </div>
                    {loading ? (
                        <div style={{ textAlign: 'center', padding: 40, color: '#94a3b8' }}>로딩 중...</div>
                    ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                            <tr style={{ borderBottom: '2px solid #f1f5f9' }}>
                                {['ID', '이름', '이메일', '권한', '상태', '가입일'].map(h => (
                                    <th key={h} style={{ padding: '10px 16px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{h}</th>
                                ))}
                            </tr>
                            </thead>
                            <tbody>
                            {pageData.content.map(user => (
                                <tr key={user.id} style={{ borderBottom: '1px solid #f8fafc' }}>
                                    <td style={{ padding: '14px 16px', fontSize: 12, fontWeight: 600, color: '#94a3b8' }}>#{user.id}</td>
                                    <td style={{ padding: '14px 16px' }}>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                                            <div style={{ width: 32, height: 32, borderRadius: '50%', background: 'linear-gradient(135deg, #1E6FFF, #4F8FFF)', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 13, fontWeight: 700, flexShrink: 0 }}>{user.name.charAt(0)}</div>
                                            <span style={{ fontWeight: 600, color: '#0f172a' }}>{user.name}</span>
                                        </div>
                                    </td>
                                    <td style={{ padding: '14px 16px', color: '#64748b', fontSize: 13 }}>{user.email}</td>
                                    <td style={{ padding: '14px 16px' }}>
                                        <select value={user.role} onChange={e => handleRoleChange(user.id, e.target.value)}
                                                style={{ padding: '4px 10px', borderRadius: 20, background: user.role === 'ADMIN' ? '#EEF3FF' : '#f5f5f5', color: user.role === 'ADMIN' ? '#1E6FFF' : '#94a3b8', fontSize: 12, fontWeight: 700, border: 'none', cursor: 'pointer' }}>
                                            <option value="ADMIN">ADMIN</option>
                                            <option value="USER">USER</option>
                                        </select>
                                    </td>
                                    <td style={{ padding: '14px 16px' }}>
                                        <span onClick={() => handleToggleActive(user.id)} style={{ padding: '4px 12px', borderRadius: 20, background: user.active ? '#e6f9f0' : '#fff1f0', color: user.active ? '#00b96b' : '#ff4d4f', fontSize: 12, fontWeight: 700, cursor: 'pointer', display: 'inline-block' }}>
                                            {user.active ? '✅ 활성' : '⛔ 비활성'}
                                        </span>
                                    </td>
                                    <td style={{ padding: '14px 16px', color: '#94a3b8', fontSize: 13 }}>{new Date(user.createdAt).toLocaleDateString('ko-KR')}</td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    )}
                    <Pagination page={page} totalPages={pageData.totalPages} totalElements={pageData.totalElements}
                                size={size} onPageChange={setPage} onSizeChange={s => { setSize(s); setPage(0); }} />
                </div>
            </main>
        </div>
    );
}