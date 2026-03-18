import { useEffect, useState } from 'react';
import Sidebar from '../../components/common/Sidebar';
import SearchBar from '../../components/common/SearchBar';
import Pagination from '../../components/common/Pagination';
import { userApi } from '../../services/userApi';
import type { User, CreateUserRequest } from '../../services/userApi';
import type { PageResult } from '../../services/types';

const INIT_FORM: CreateUserRequest = {
    email: '', password: '', name: '', company: '', project: '', role: 'USER', active: true,
};

const ROLE_COLOR: Record<string, { bg: string; color: string }> = {
    ADMIN: { bg: '#fef3c7', color: '#d97706' },
    USER:  { bg: '#e8eeff', color: '#1E6FFF' },
};

export default function UsersPage() {
    const [data, setData] = useState<PageResult<User>>({
        content: [], page: 0, size: 10, totalElements: 0, totalPages: 0, first: true, last: true,
    });
    const [keyword, setKeyword] = useState('');
    const [roleFilter, setRoleFilter] = useState('');
    const [activeFilter, setActiveFilter] = useState('');
    const [page, setPage] = useState(0);
    const [size, setSize] = useState(10);
    const [loading, setLoading] = useState(true);

    // 등록 모달
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [form, setForm] = useState<CreateUserRequest>(INIT_FORM);
    const [formError, setFormError] = useState('');

    // 수정 모달
    const [editTarget, setEditTarget] = useState<User | null>(null);
    const [editForm, setEditForm] = useState({ name: '', company: '', project: '', role: 'USER', active: true });

    useEffect(() => { fetchData(); }, [page, size, keyword, roleFilter, activeFilter]);

    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await userApi.getPaged(page, size, keyword, roleFilter, activeFilter);
            setData(res.data);
        } finally { setLoading(false); }
    };

    const handleSearch = (kw: string) => { setPage(0); setKeyword(kw); };

    const handleCreate = async () => {
        setFormError('');
        if (!form.email.trim()) return setFormError('이메일을 입력해주세요.');
        if (!form.password.trim()) return setFormError('비밀번호를 입력해주세요.');
        if (!form.name.trim()) return setFormError('이름을 입력해주세요.');
        try {
            await userApi.create(form);
            setShowCreateModal(false);
            setForm(INIT_FORM);
            fetchData();
        } catch (e: any) {
            setFormError(e?.response?.data?.message || '등록 중 오류가 발생했습니다.');
        }
    };

    const handleEditOpen = (u: User) => {
        setEditTarget(u);
        setEditForm({ name: u.name, company: u.company || '', project: u.project || '', role: u.role, active: u.active });
    };

    const handleEditSave = async () => {
        if (!editTarget) return;
        await userApi.update(editTarget.id, editForm);
        setEditTarget(null);
        fetchData();
    };

    const handleToggle = async (u: User) => {
        await userApi.toggleActive(u.id);
        fetchData();
    };

    const handleDelete = async (u: User) => {
        if (!confirm(`"${u.name}" 사용자를 삭제하시겠습니까?`)) return;
        await userApi.delete(u.id);
        fetchData();
    };

    const totalAdmins = data.content.filter(u => u.role === 'ADMIN').length;
    const totalActive = data.content.filter(u => u.active).length;

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: 'linear-gradient(135deg, #f0f4ff 0%, #e8eeff 100%)' }}>
            <Sidebar />
            <main style={{ flex: 1, padding: '32px' }}>

                {/* 헤더 */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 28 }}>
                    <div>
                        <h1 style={{ fontSize: 24, fontWeight: 700, color: '#1a1a2e', margin: 0 }}>사용자 관리</h1>
                        <p style={{ color: '#666', marginTop: 4, fontSize: 14, margin: '4px 0 0' }}>
                            시스템 사용자 계정 및 권한 관리
                        </p>
                    </div>
                    <button onClick={() => { setShowCreateModal(true); setFormError(''); }}
                            style={{
                                background: 'linear-gradient(135deg, #1E6FFF, #4f8eff)', color: '#fff',
                                border: 'none', borderRadius: 10, padding: '10px 20px',
                                fontSize: 14, fontWeight: 600, cursor: 'pointer',
                            }}>+ 사용자 추가</button>
                </div>

                {/* 통계 카드 */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
                    {[
                        { label: '전체 사용자', value: data.totalElements, color: '#1E6FFF' },
                        { label: '활성 사용자', value: totalActive, color: '#10b981' },
                        { label: '비활성 사용자', value: data.content.length - totalActive, color: '#f59e0b' },
                        { label: '관리자', value: totalAdmins, color: '#8b5cf6' },
                    ].map(s => (
                        <div key={s.label} style={{
                            background: '#fff', borderRadius: 12, padding: 20,
                            boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
                        }}>
                            <div style={{ fontSize: 28, fontWeight: 700, color: s.color }}>{s.value}</div>
                            <div style={{ fontSize: 13, color: '#888', marginTop: 4 }}>{s.label}</div>
                        </div>
                    ))}
                </div>

                {/* 검색 + 필터 */}
                <div style={{ display: 'flex', gap: 10, marginBottom: 16, alignItems: 'center' }}>
                    <div style={{ flex: 1 }}>
                        <SearchBar placeholder="이름, 이메일, 회사, 프로젝트 검색..." onSearch={handleSearch} />
                    </div>
                    <select value={roleFilter} onChange={e => { setRoleFilter(e.target.value); setPage(0); }}
                            style={{ padding: '10px 14px', borderRadius: 8, border: '1px solid #dde', fontSize: 13, background: '#fff', color: '#444', outline: 'none', cursor: 'pointer' }}>
                        <option value="">전체 역할</option>
                        <option value="ADMIN">ADMIN</option>
                        <option value="USER">USER</option>
                    </select>
                    <select value={activeFilter} onChange={e => { setActiveFilter(e.target.value); setPage(0); }}
                            style={{ padding: '10px 14px', borderRadius: 8, border: '1px solid #dde', fontSize: 13, background: '#fff', color: '#444', outline: 'none', cursor: 'pointer' }}>
                        <option value="">전체 상태</option>
                        <option value="true">활성</option>
                        <option value="false">비활성</option>
                    </select>
                </div>

                {/* 테이블 */}
                <div style={{ background: '#fff', borderRadius: 16, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', overflow: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 900 }}>
                        <thead>
                        <tr style={{ background: '#f8f9ff', borderBottom: '1px solid #e8eeff' }}>
                            {['이름', '이메일', '회사', '프로젝트', '테넌트', '역할', '상태', '가입일', '관리'].map(h => (
                                <th key={h} style={{ padding: '14px 16px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: '#888', whiteSpace: 'nowrap' }}>{h}</th>
                            ))}
                        </tr>
                        </thead>
                        <tbody>
                        {loading ? (
                            <tr><td colSpan={9} style={{ textAlign: 'center', padding: 40, color: '#aaa' }}>로딩 중...</td></tr>
                        ) : data.content.length === 0 ? (
                            <tr><td colSpan={9} style={{ textAlign: 'center', padding: 40, color: '#aaa' }}>등록된 사용자가 없습니다</td></tr>
                        ) : data.content.map(u => (
                            <tr key={u.id} style={{ borderBottom: '1px solid #f0f0f0' }}
                                onMouseEnter={e => (e.currentTarget.style.background = '#fafbff')}
                                onMouseLeave={e => (e.currentTarget.style.background = '')}>
                                <td style={{ padding: '14px 16px', fontWeight: 600, color: '#1a1a2e', fontSize: 14, whiteSpace: 'nowrap' }}>{u.name}</td>
                                <td style={{ padding: '14px 16px', fontSize: 13, color: '#555' }}>{u.email}</td>
                                <td style={{ padding: '14px 16px', fontSize: 13, color: '#555', whiteSpace: 'nowrap' }}>{u.company || '-'}</td>
                                <td style={{ padding: '14px 16px', fontSize: 13, color: '#555', whiteSpace: 'nowrap' }}>{u.project || '-'}</td>
                                <td style={{ padding: '14px 16px', fontSize: 13, color: '#888', whiteSpace: 'nowrap' }}>
                                    {u.tenantName ? (
                                        <span style={{ background: '#f0f4ff', color: '#1E6FFF', padding: '2px 8px', borderRadius: 6, fontSize: 12, fontWeight: 500 }}>{u.tenantName}</span>
                                    ) : '-'}
                                </td>
                                <td style={{ padding: '14px 16px' }}>
                                        <span style={{
                                            background: ROLE_COLOR[u.role]?.bg || '#f4f4f8',
                                            color: ROLE_COLOR[u.role]?.color || '#888',
                                            padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600,
                                        }}>{u.role}</span>
                                </td>
                                <td style={{ padding: '14px 16px' }}>
                                        <span style={{
                                            background: u.active ? '#d1fae5' : '#fee2e2',
                                            color: u.active ? '#065f46' : '#991b1b',
                                            padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600,
                                        }}>{u.active ? '활성' : '비활성'}</span>
                                </td>
                                <td style={{ padding: '14px 16px', fontSize: 12, color: '#aaa', whiteSpace: 'nowrap' }}>
                                    {u.createdAt ? new Date(u.createdAt).toLocaleDateString('ko-KR') : '-'}
                                </td>
                                <td style={{ padding: '14px 16px' }}>
                                    <div style={{ display: 'flex', gap: 6 }}>
                                        <button onClick={() => handleEditOpen(u)}
                                                style={{ background: '#e8eeff', color: '#1E6FFF', border: 'none', borderRadius: 6, padding: '4px 10px', fontSize: 12, cursor: 'pointer', fontWeight: 500 }}>수정</button>
                                        <button onClick={() => handleToggle(u)}
                                                style={{ background: u.active ? '#fff3cd' : '#d1fae5', color: u.active ? '#856404' : '#065f46', border: 'none', borderRadius: 6, padding: '4px 10px', fontSize: 12, cursor: 'pointer', fontWeight: 500 }}>
                                            {u.active ? '비활성화' : '활성화'}
                                        </button>
                                        <button onClick={() => handleDelete(u)}
                                                style={{ background: '#fee2e2', color: '#991b1b', border: 'none', borderRadius: 6, padding: '4px 10px', fontSize: 12, cursor: 'pointer', fontWeight: 500 }}>삭제</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>

                {/* 페이지네이션 */}
                <Pagination page={page} totalPages={data.totalPages} totalElements={data.totalElements}
                            size={size} onPageChange={setPage} onSizeChange={s => { setSize(s); setPage(0); }} />

                {/* 등록 모달 */}
                {showCreateModal && (
                    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                        <div style={{ background: '#fff', borderRadius: 16, padding: 32, width: 500, boxShadow: '0 20px 60px rgba(0,0,0,0.2)', maxHeight: '90vh', overflowY: 'auto' }}>
                            <h2 style={{ margin: '0 0 24px', fontSize: 18, fontWeight: 700, color: '#1a1a2e' }}>새 사용자 추가</h2>
                            {[
                                { label: '이메일 *', key: 'email', type: 'email', placeholder: 'user@example.com' },
                                { label: '비밀번호 *', key: 'password', type: 'password', placeholder: '8자 이상' },
                                { label: '이름 *', key: 'name', type: 'text', placeholder: '홍길동' },
                                { label: '회사명', key: 'company', type: 'text', placeholder: '(주)유스트라' },
                                { label: '프로젝트명', key: 'project', type: 'text', placeholder: 'UstraCode' },
                            ].map(f => (
                                <div key={f.key} style={{ marginBottom: 16 }}>
                                    <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#444', marginBottom: 6 }}>{f.label}</label>
                                    <input type={f.type} placeholder={f.placeholder}
                                           value={(form as any)[f.key]}
                                           onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                                           style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid #dde', fontSize: 14, outline: 'none', boxSizing: 'border-box' }} />
                                </div>
                            ))}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#444', marginBottom: 6 }}>역할</label>
                                    <select value={form.role} onChange={e => setForm(p => ({ ...p, role: e.target.value }))}
                                            style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid #dde', fontSize: 14, background: '#fff', outline: 'none', boxSizing: 'border-box' }}>
                                        <option value="USER">USER</option>
                                        <option value="ADMIN">ADMIN</option>
                                    </select>
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#444', marginBottom: 6 }}>상태</label>
                                    <select value={String(form.active)} onChange={e => setForm(p => ({ ...p, active: e.target.value === 'true' }))}
                                            style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid #dde', fontSize: 14, background: '#fff', outline: 'none', boxSizing: 'border-box' }}>
                                        <option value="true">활성</option>
                                        <option value="false">비활성</option>
                                    </select>
                                </div>
                            </div>
                            {formError && (
                                <div style={{ background: '#fee2e2', color: '#991b1b', padding: '10px 14px', borderRadius: 8, fontSize: 13, marginBottom: 16 }}>{formError}</div>
                            )}
                            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                                <button onClick={() => { setShowCreateModal(false); setForm(INIT_FORM); }}
                                        style={{ background: '#f4f4f8', color: '#666', border: 'none', borderRadius: 8, padding: '10px 20px', fontSize: 14, cursor: 'pointer' }}>취소</button>
                                <button onClick={handleCreate}
                                        style={{ background: 'linear-gradient(135deg, #1E6FFF, #4f8eff)', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 24px', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>등록</button>
                            </div>
                        </div>
                    </div>
                )}

                {/* 수정 모달 */}
                {editTarget && (
                    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                        <div style={{ background: '#fff', borderRadius: 16, padding: 32, width: 500, boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
                            <h2 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 700, color: '#1a1a2e' }}>사용자 수정</h2>
                            <p style={{ margin: '0 0 24px', fontSize: 13, color: '#888' }}>{editTarget.email}</p>
                            {[
                                { label: '이름', key: 'name', placeholder: '홍길동' },
                                { label: '회사명', key: 'company', placeholder: '(주)유스트라' },
                                { label: '프로젝트명', key: 'project', placeholder: 'UstraCode' },
                            ].map(f => (
                                <div key={f.key} style={{ marginBottom: 16 }}>
                                    <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#444', marginBottom: 6 }}>{f.label}</label>
                                    <input type="text" placeholder={f.placeholder}
                                           value={(editForm as any)[f.key]}
                                           onChange={e => setEditForm(p => ({ ...p, [f.key]: e.target.value }))}
                                           style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid #dde', fontSize: 14, outline: 'none', boxSizing: 'border-box' }} />
                                </div>
                            ))}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#444', marginBottom: 6 }}>역할</label>
                                    <select value={editForm.role} onChange={e => setEditForm(p => ({ ...p, role: e.target.value }))}
                                            style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid #dde', fontSize: 14, background: '#fff', outline: 'none', boxSizing: 'border-box' }}>
                                        <option value="USER">USER</option>
                                        <option value="ADMIN">ADMIN</option>
                                    </select>
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#444', marginBottom: 6 }}>상태</label>
                                    <select value={String(editForm.active)} onChange={e => setEditForm(p => ({ ...p, active: e.target.value === 'true' }))}
                                            style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid #dde', fontSize: 14, background: '#fff', outline: 'none', boxSizing: 'border-box' }}>
                                        <option value="true">활성</option>
                                        <option value="false">비활성</option>
                                    </select>
                                </div>
                            </div>
                            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                                <button onClick={() => setEditTarget(null)}
                                        style={{ background: '#f4f4f8', color: '#666', border: 'none', borderRadius: 8, padding: '10px 20px', fontSize: 14, cursor: 'pointer' }}>취소</button>
                                <button onClick={handleEditSave}
                                        style={{ background: 'linear-gradient(135deg, #1E6FFF, #4f8eff)', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 24px', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>저장</button>
                            </div>
                        </div>
                    </div>
                )}

            </main>
        </div>
    );
}