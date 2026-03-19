import { useEffect, useState } from 'react';
import Sidebar from '../../components/common/Sidebar';
import SearchBar from '../../components/common/SearchBar';
import Pagination from '../../components/common/Pagination';
import { userApi } from '../../services/userApi';
import { codeApi } from '../../services/codeApi';
import type { User, CreateUserRequest } from '../../services/userApi';
import type { PageResult } from '../../services/types';
import type { CodeDto } from '../../services/codeApi';

const INIT_FORM: CreateUserRequest = {
    email: '', password: '', name: '',
    company: '', department: '', project: '',
    role: 'USER', active: true,
};

const ROLE_COLOR: Record<string, { bg: string; color: string }> = {
    ADMIN: { bg: '#fef3c7', color: '#d97706' },
    USER:  { bg: '#e8eeff', color: '#1E6FFF' },
};

// ── 코드 select 공통 스타일 ────────────────────────────────────────
const selectStyle: React.CSSProperties = {
    width: '100%', padding: '10px 12px', borderRadius: 8,
    border: '1px solid #dde', fontSize: 14, background: '#fff',
    outline: 'none', boxSizing: 'border-box', color: '#1a1a2e',
};
const labelStyle: React.CSSProperties = {
    display: 'block', fontSize: 13, fontWeight: 600, color: '#444', marginBottom: 6,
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

    // 코드 목록
    const [companyCodes, setCompanyCodes] = useState<CodeDto[]>([]);
    const [departmentCodes, setDepartmentCodes] = useState<CodeDto[]>([]);
    const [projectCodes, setProjectCodes] = useState<CodeDto[]>([]);
    const [roleCodes, setRoleCodes] = useState<CodeDto[]>([]);

    // 등록 모달
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [form, setForm] = useState<CreateUserRequest>(INIT_FORM);
    const [formError, setFormError] = useState('');

    // 수정 모달
    const [editTarget, setEditTarget] = useState<User | null>(null);
    const [editForm, setEditForm] = useState({
        name: '', company: '', department: '', project: '', role: 'USER', active: true
    });

    // 인증코드 모달
    const [verifyTarget, setVerifyTarget] = useState<User | null>(null);

    useEffect(() => {
        loadCodes();
    }, []);

    useEffect(() => { fetchData(); }, [page, size, keyword, roleFilter, activeFilter]);

    // 코드 목록 로드
    const loadCodes = async () => {
        try {
            const [groupsRes] = await Promise.all([
                import('../../services/codeApi').then(m => m.codeGroupApi.getAll())
            ]);
            const groups = groupsRes.data;

            const findGroupId = (code: string) => groups.find(g => g.groupCode === code)?.id;

            const [company, department, project, role] = await Promise.all([
                findGroupId('COMPANY')    ? codeApi.getByGroupId(findGroupId('COMPANY')!)    : Promise.resolve({ data: [] }),
                findGroupId('DEPARTMENT') ? codeApi.getByGroupId(findGroupId('DEPARTMENT')!) : Promise.resolve({ data: [] }),
                findGroupId('PROJECT')    ? codeApi.getByGroupId(findGroupId('PROJECT')!)    : Promise.resolve({ data: [] }),
                findGroupId('USER_ROLE')  ? codeApi.getByGroupId(findGroupId('USER_ROLE')!)  : Promise.resolve({ data: [] }),
            ]);

            setCompanyCodes(company.data.filter((c: CodeDto) => c.active));
            setDepartmentCodes(department.data.filter((c: CodeDto) => c.active));
            setProjectCodes(project.data.filter((c: CodeDto) => c.active));
            setRoleCodes(role.data.filter((c: CodeDto) => c.active));
        } catch (e) {
            console.error('코드 로드 실패', e);
        }
    };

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
        setEditForm({
            name: u.name,
            company: u.company || '',
            department: u.department || '',
            project: u.project || '',
            role: u.role,
            active: u.active,
        });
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

    const handleIssueCode = async (u: User) => {
        try {
            const res = await userApi.issueVerificationCode(u.id);
            setVerifyTarget(res.data);
            fetchData();
        } catch (e: any) {
            alert(e?.response?.data?.message || '인증코드 발급 실패');
        }
    };

    const totalAdmins = data.content.filter(u => u.role === 'ADMIN').length;
    const totalActive = data.content.filter(u => u.active).length;

    // ── 공통 Select 컴포넌트 ───────────────────────────────────────
    const CodeSelect = ({ label, value, codes, onChange, placeholder }: {
        label: string;
        value: string;
        codes: CodeDto[];
        onChange: (v: string) => void;
        placeholder?: string;
    }) => (
        <div>
            <label style={labelStyle}>{label}</label>
            <select style={selectStyle} value={value} onChange={e => onChange(e.target.value)}>
                <option value="">{placeholder || `-- ${label} 선택 --`}</option>
                {codes.map(c => (
                    <option key={c.id} value={c.code}>{c.codeName}</option>
                ))}
            </select>
        </div>
    );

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
                            <div style={{ fontSize: 13, color: '#888', marginBottom: 6 }}>{s.label}</div>
                            <div style={{ fontSize: 28, fontWeight: 700, color: s.color }}>{s.value}</div>
                        </div>
                    ))}
                </div>

                {/* 검색 필터 */}
                <div style={{ background: '#fff', borderRadius: 12, padding: '16px 20px', marginBottom: 20, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', display: 'flex', gap: 12, alignItems: 'center' }}>
                    <div style={{ flex: 1 }}>
                        <SearchBar placeholder="이름, 이메일 검색..." onSearch={handleSearch} />
                    </div>
                    <select value={roleFilter} onChange={e => { setRoleFilter(e.target.value); setPage(0); }}
                            style={{ padding: '9px 14px', borderRadius: 8, border: '1px solid #dde', fontSize: 14, background: '#fff', outline: 'none', minWidth: 130 }}>
                        <option value="">전체 권한</option>
                        {roleCodes.map(c => <option key={c.id} value={c.code}>{c.codeName}</option>)}
                    </select>
                    <select value={activeFilter} onChange={e => { setActiveFilter(e.target.value); setPage(0); }}
                            style={{ padding: '9px 14px', borderRadius: 8, border: '1px solid #dde', fontSize: 14, background: '#fff', outline: 'none', minWidth: 120 }}>
                        <option value="">전체 상태</option>
                        <option value="true">활성</option>
                        <option value="false">비활성</option>
                    </select>
                </div>

                {/* 테이블 */}
                <div style={{ background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
                    <h2 style={{ fontSize: 16, fontWeight: 700, color: '#1a1a2e', margin: '0 0 16px' }}>
                        사용자 목록
                        <span style={{ fontSize: 13, color: '#888', fontWeight: 400, marginLeft: 8 }}>총 {data.totalElements}명</span>
                    </h2>
                    {loading ? (
                        <div style={{ textAlign: 'center', padding: '40px 0', color: '#aaa' }}>로딩 중...</div>
                    ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                            <thead>
                            <tr style={{ background: '#f4f6fb' }}>
                                {['이름', '이메일', '회사', '부서', '프로젝트', '역할', '인증', '상태', '가입일', '관리'].map(h => (
                                    <th key={h} style={{ padding: '10px 12px', textAlign: 'left', fontWeight: 700, color: '#555', fontSize: 13, borderBottom: '2px solid #e8edf5' }}>{h}</th>
                                ))}
                            </tr>
                            </thead>
                            <tbody>
                            {data.content.map(u => (
                                <tr key={u.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                                    <td style={{ padding: '11px 12px', fontWeight: 600, color: '#1a1a2e' }}>{u.name}</td>
                                    <td style={{ padding: '11px 12px', color: '#555' }}>{u.email}</td>
                                    <td style={{ padding: '11px 12px', color: '#555' }}>
                                        {companyCodes.find(c => c.code === u.company)?.codeName || u.company || '-'}
                                    </td>
                                    <td style={{ padding: '11px 12px', color: '#555' }}>
                                        {departmentCodes.find(c => c.code === u.department)?.codeName || u.department || '-'}
                                    </td>
                                    <td style={{ padding: '11px 12px', color: '#555' }}>
                                        {projectCodes.find(c => c.code === u.project)?.codeName || u.project || '-'}
                                    </td>
                                    <td style={{ padding: '11px 12px' }}>
                                            <span style={{
                                                padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600,
                                                background: ROLE_COLOR[u.role]?.bg || '#f0f0f0',
                                                color: ROLE_COLOR[u.role]?.color || '#555',
                                            }}>{roleCodes.find(c => c.code === u.role)?.codeName || u.role}</span>
                                    </td>
                                    <td style={{ padding: '11px 12px' }}>
                                        {u.emailVerified ? (
                                            <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600, background: '#d1fae5', color: '#065f46' }}>✓ 인증</span>
                                        ) : (
                                            <span style={{ padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600, background: '#fef3c7', color: '#d97706' }}>미인증</span>
                                        )}
                                    </td>
                                    <td style={{ padding: '11px 12px' }}>
                                            <span style={{
                                                padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600,
                                                background: u.active ? '#d1fae5' : '#fee2e2',
                                                color: u.active ? '#065f46' : '#991b1b',
                                            }}>{u.active ? '활성' : '비활성'}</span>
                                    </td>
                                    <td style={{ padding: '11px 12px', color: '#888', fontSize: 12 }}>
                                        {new Date(u.createdAt).toLocaleDateString('ko-KR')}
                                    </td>
                                    <td style={{ padding: '11px 12px' }}>
                                        <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                                            <button onClick={() => handleEditOpen(u)}
                                                    style={{ background: '#e8eeff', color: '#1E6FFF', border: 'none', borderRadius: 6, padding: '4px 10px', fontSize: 12, cursor: 'pointer', fontWeight: 500 }}>수정</button>
                                            {!u.emailVerified && (
                                                <button onClick={() => handleIssueCode(u)}
                                                        style={{ background: '#fef3c7', color: '#d97706', border: 'none', borderRadius: 6, padding: '4px 10px', fontSize: 12, cursor: 'pointer', fontWeight: 500 }}>
                                                    인증코드
                                                </button>
                                            )}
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
                    )}

                    <Pagination page={page} totalPages={data.totalPages} totalElements={data.totalElements}
                                size={size} onPageChange={setPage} onSizeChange={s => { setSize(s); setPage(0); }} />
                </div>

                {/* 등록 모달 */}
                {showCreateModal && (
                    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                        <div style={{ background: '#fff', borderRadius: 16, padding: 32, width: 520, boxShadow: '0 20px 60px rgba(0,0,0,0.2)', maxHeight: '90vh', overflowY: 'auto' }}>
                            <h2 style={{ margin: '0 0 24px', fontSize: 18, fontWeight: 700, color: '#1a1a2e' }}>새 사용자 추가</h2>

                            {/* 기본 정보 */}
                            {[
                                { label: '이메일 *', key: 'email', type: 'email', placeholder: 'user@example.com' },
                                { label: '비밀번호 *', key: 'password', type: 'password', placeholder: '8자 이상' },
                                { label: '이름 *', key: 'name', type: 'text', placeholder: '홍길동' },
                            ].map(f => (
                                <div key={f.key} style={{ marginBottom: 16 }}>
                                    <label style={labelStyle}>{f.label}</label>
                                    <input type={f.type} placeholder={f.placeholder}
                                           value={(form as any)[f.key]}
                                           onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                                           style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid #dde', fontSize: 14, outline: 'none', boxSizing: 'border-box' }} />
                                </div>
                            ))}

                            {/* 코드 select 필드 */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                                <CodeSelect label="회사" value={form.company || ''} codes={companyCodes}
                                            onChange={v => setForm(p => ({ ...p, company: v }))} />
                                <CodeSelect label="부서" value={form.department || ''} codes={departmentCodes}
                                            onChange={v => setForm(p => ({ ...p, department: v }))} />
                            </div>
                            <div style={{ marginBottom: 16 }}>
                                <CodeSelect label="프로젝트" value={form.project || ''} codes={projectCodes}
                                            onChange={v => setForm(p => ({ ...p, project: v }))} />
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                                <div>
                                    <label style={labelStyle}>역할</label>
                                    <select style={selectStyle} value={form.role}
                                            onChange={e => setForm(p => ({ ...p, role: e.target.value }))}>
                                        {roleCodes.length > 0
                                            ? roleCodes.map(c => <option key={c.id} value={c.code}>{c.codeName}</option>)
                                            : <><option value="USER">USER</option><option value="ADMIN">ADMIN</option></>
                                        }
                                    </select>
                                </div>
                                <div>
                                    <label style={labelStyle}>상태</label>
                                    <select style={selectStyle} value={String(form.active)}
                                            onChange={e => setForm(p => ({ ...p, active: e.target.value === 'true' }))}>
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
                        <div style={{ background: '#fff', borderRadius: 16, padding: 32, width: 520, boxShadow: '0 20px 60px rgba(0,0,0,0.2)', maxHeight: '90vh', overflowY: 'auto' }}>
                            <h2 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 700, color: '#1a1a2e' }}>사용자 수정</h2>
                            <p style={{ margin: '0 0 24px', fontSize: 13, color: '#888' }}>{editTarget.email}</p>

                            <div style={{ marginBottom: 16 }}>
                                <label style={labelStyle}>이름</label>
                                <input type="text" placeholder="홍길동" value={editForm.name}
                                       onChange={e => setEditForm(p => ({ ...p, name: e.target.value }))}
                                       style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid #dde', fontSize: 14, outline: 'none', boxSizing: 'border-box' }} />
                            </div>

                            {/* 코드 select 필드 */}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                                <CodeSelect label="회사" value={editForm.company} codes={companyCodes}
                                            onChange={v => setEditForm(p => ({ ...p, company: v }))} />
                                <CodeSelect label="부서" value={editForm.department} codes={departmentCodes}
                                            onChange={v => setEditForm(p => ({ ...p, department: v }))} />
                            </div>
                            <div style={{ marginBottom: 16 }}>
                                <CodeSelect label="프로젝트" value={editForm.project} codes={projectCodes}
                                            onChange={v => setEditForm(p => ({ ...p, project: v }))} />
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
                                <div>
                                    <label style={labelStyle}>역할</label>
                                    <select style={selectStyle} value={editForm.role}
                                            onChange={e => setEditForm(p => ({ ...p, role: e.target.value }))}>
                                        {roleCodes.length > 0
                                            ? roleCodes.map(c => <option key={c.id} value={c.code}>{c.codeName}</option>)
                                            : <><option value="USER">USER</option><option value="ADMIN">ADMIN</option></>
                                        }
                                    </select>
                                </div>
                                <div>
                                    <label style={labelStyle}>상태</label>
                                    <select style={selectStyle} value={String(editForm.active)}
                                            onChange={e => setEditForm(p => ({ ...p, active: e.target.value === 'true' }))}>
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

                {/* 인증코드 모달 */}
                {verifyTarget && (
                    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                        <div style={{ background: '#fff', borderRadius: 16, padding: 32, width: 420, boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
                            <h2 style={{ margin: '0 0 8px', fontSize: 18, fontWeight: 700, color: '#1a1a2e' }}>이메일 인증코드</h2>
                            <p style={{ margin: '0 0 24px', fontSize: 13, color: '#888' }}>{verifyTarget.email}</p>
                            <div style={{ background: '#f4f6fb', borderRadius: 12, padding: '20px', textAlign: 'center', marginBottom: 20 }}>
                                <div style={{ fontSize: 13, color: '#888', marginBottom: 8 }}>인증코드 (30분 유효)</div>
                                <div style={{ fontSize: 36, fontWeight: 800, color: '#1E6FFF', letterSpacing: 8 }}>
                                    {verifyTarget.verificationCode}
                                </div>
                            </div>
                            <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 8, padding: '12px 16px', marginBottom: 20, fontSize: 13, color: '#92400e' }}>
                                📋 이 코드를 사용자에게 전달하세요.<br />
                                사용자는 인증 페이지에서 이메일과 코드를 입력하여 인증합니다.
                            </div>
                            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                                <button onClick={() => { navigator.clipboard.writeText(verifyTarget.verificationCode || ''); alert('인증코드가 복사되었습니다!'); }}
                                        style={{ background: '#e8eeff', color: '#1E6FFF', border: 'none', borderRadius: 8, padding: '10px 20px', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
                                    📋 복사
                                </button>
                                <button onClick={() => setVerifyTarget(null)}
                                        style={{ background: 'linear-gradient(135deg, #1E6FFF, #4f8eff)', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 24px', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
                                    확인
                                </button>
                            </div>
                        </div>
                    </div>
                )}

            </main>
        </div>
    );
}