import { useEffect, useState } from 'react';
import Sidebar from '../../components/common/Sidebar';
import SearchBar from '../../components/common/SearchBar';
import Pagination from '../../components/common/Pagination';
import { tenantApi } from '../../services/tenantApi';
import { codeGroupApi, codeApi } from '../../services/codeApi';
import type { Tenant, CreateTenantRequest, TenantApiKey } from '../../services/tenantApi';
import type { PageResult } from '../../services/types';
import type { CodeDto } from '../../services/codeApi';

const INIT_FORM: CreateTenantRequest = {
    name: '', company: '', department: '', project: '',
    aiProvider: 'OLLAMA', aiModel: 'qwen2.5-coder:14b',
    internalServerUrl: 'http://localhost:8081',
};

const PROVIDER_COLOR: Record<string, string> = {
    OLLAMA: '#6366f1', OPENAI: '#10a37f', CLAUDE: '#d97706', GEMINI: '#3b82f6',
};

const selectStyle: React.CSSProperties = {
    width: '100%', padding: '10px 12px', borderRadius: 8,
    border: '1px solid #dde', fontSize: 14, background: '#fff',
    outline: 'none', boxSizing: 'border-box', color: '#1a1a2e',
};
const labelStyle: React.CSSProperties = {
    display: 'block', fontSize: 13, fontWeight: 600, color: '#444', marginBottom: 6,
};
const inputStyle: React.CSSProperties = {
    width: '100%', padding: '10px 12px', borderRadius: 8,
    border: '1px solid #dde', fontSize: 14, outline: 'none', boxSizing: 'border-box',
};

export default function TenantPage() {
    const [data, setData] = useState<PageResult<Tenant>>({
        content: [], page: 0, size: 10, totalElements: 0, totalPages: 0, first: true, last: true,
    });
    const [keyword, setKeyword] = useState('');
    const [page, setPage] = useState(0);
    const [size, setSize] = useState(10);
    const [loading, setLoading] = useState(true);
    const [copiedKey, setCopiedKey] = useState<string | null>(null);

    // 코드 목록
    const [companyCodes, setCompanyCodes] = useState<CodeDto[]>([]);
    const [departmentCodes, setDepartmentCodes] = useState<CodeDto[]>([]);
    const [projectCodes, setProjectCodes] = useState<CodeDto[]>([]);
    const [providerCodes, setProviderCodes] = useState<CodeDto[]>([]);
    const [modelCodes, setModelCodes] = useState<CodeDto[]>([]);

    // 등록 모달
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState<CreateTenantRequest>(INIT_FORM);

    // 수정 모달
    const [editTarget, setEditTarget] = useState<Tenant | null>(null);
    const [editForm, setEditForm] = useState<Partial<CreateTenantRequest>>({});

    // API Key 관리 모달
    const [apiKeyTarget, setApiKeyTarget] = useState<Tenant | null>(null);
    const [apiKeyForm, setApiKeyForm] = useState({ provider: 'OPENAI', apiKey: '', apiUrl: '', model: '', active: true });
    const [apiKeyError, setApiKeyError] = useState('');

    useEffect(() => { loadCodes(); }, []);
    useEffect(() => { fetchData(); }, [page, size, keyword]);

    // 코드 로드
    const loadCodes = async () => {
        try {
            const res = await codeGroupApi.getAll();
            const groups = res.data;
            const findId = (code: string) => groups.find(g => g.groupCode === code)?.id;

            const [company, department, project, provider, model] = await Promise.all([
                findId('COMPANY')     ? codeApi.getByGroupId(findId('COMPANY')!)     : Promise.resolve({ data: [] }),
                findId('DEPARTMENT')  ? codeApi.getByGroupId(findId('DEPARTMENT')!)  : Promise.resolve({ data: [] }),
                findId('PROJECT')     ? codeApi.getByGroupId(findId('PROJECT')!)     : Promise.resolve({ data: [] }),
                findId('AI_PROVIDER') ? codeApi.getByGroupId(findId('AI_PROVIDER')!) : Promise.resolve({ data: [] }),
                findId('AI_MODEL')    ? codeApi.getByGroupId(findId('AI_MODEL')!)    : Promise.resolve({ data: [] }),
            ]);

            setCompanyCodes(company.data.filter((c: CodeDto) => c.active));
            setDepartmentCodes(department.data.filter((c: CodeDto) => c.active));
            setProjectCodes(project.data.filter((c: CodeDto) => c.active));
            setProviderCodes(provider.data.filter((c: CodeDto) => c.active));
            setModelCodes(model.data.filter((c: CodeDto) => c.active));
        } catch (e) { console.error('코드 로드 실패', e); }
    };

    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await tenantApi.getPaged(page, size, keyword);
            setData(res.data);
        } finally { setLoading(false); }
    };

    const handleSearch = (kw: string) => { setPage(0); setKeyword(kw); };

    const handleCreate = async () => {
        if (!form.name.trim()) return;
        await tenantApi.create(form);
        setShowModal(false); setForm(INIT_FORM); fetchData();
    };

    const handleEditOpen = (t: Tenant) => {
        setEditTarget(t);
        setEditForm({
            name: t.name, company: t.company || '', department: t.department || '',
            project: t.project || '', aiProvider: t.aiProvider, aiModel: t.aiModel,
            internalServerUrl: t.internalServerUrl || '', active: t.active,
        });
    };

    const handleEditSave = async () => {
        if (!editTarget) return;
        await tenantApi.update(editTarget.id, editForm);
        setEditTarget(null); fetchData();
    };

    const handleToggle = async (t: Tenant) => {
        await tenantApi.update(t.id, { active: !t.active }); fetchData();
    };

    const handleRegen = async (t: Tenant) => {
        if (!confirm(`"${t.name}" API 키를 재발급하시겠습니까?\n기존 키는 즉시 만료됩니다.`)) return;
        await tenantApi.regenerateKey(t.id); fetchData();
    };

    const handleDelete = async (t: Tenant) => {
        if (!confirm(`"${t.name}" 테넌트를 삭제하시겠습니까?`)) return;
        await tenantApi.delete(t.id); fetchData();
    };

    const handleCopy = (key: string) => {
        navigator.clipboard.writeText(key); setCopiedKey(key);
        setTimeout(() => setCopiedKey(null), 2000);
    };

    // API Key 저장
    const handleApiKeySave = async () => {
        if (!apiKeyTarget) return;
        setApiKeyError('');
        try {
            await tenantApi.saveApiKey(apiKeyTarget.id, apiKeyForm);
            fetchData();
            setApiKeyForm({ provider: 'OPENAI', apiKey: '', apiUrl: '', model: '', active: true });
        } catch (e: any) {
            setApiKeyError(e?.response?.data?.message || 'API Key 저장 실패');
        }
    };

    // API Key 삭제
    const handleApiKeyDelete = async (tenantId: number, apiKeyId: number) => {
        if (!confirm('API Key를 삭제하시겠습니까?')) return;
        await tenantApi.deleteApiKey(tenantId, apiKeyId);
        fetchData();
    };

    // 현재 apiKeyTarget 최신 데이터
    const currentApiKeyTenant = apiKeyTarget
        ? data.content.find(t => t.id === apiKeyTarget.id) || apiKeyTarget
        : null;

    // ── 공통 코드 Select ────────────────────────────────────────────
    const CodeSelect = ({ label, value, codes, onChange, placeholder }: {
        label: string; value: string; codes: CodeDto[];
        onChange: (v: string) => void; placeholder?: string;
    }) => (
        <div>
            <label style={labelStyle}>{label}</label>
            <select style={selectStyle} value={value} onChange={e => onChange(e.target.value)}>
                <option value="">{placeholder || `-- ${label} 선택 --`}</option>
                {codes.map(c => <option key={c.id} value={c.code}>{c.codeName}</option>)}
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
                        <h1 style={{ fontSize: 24, fontWeight: 700, color: '#1a1a2e', margin: 0 }}>테넌트 관리</h1>
                        <p style={{ color: '#666', marginTop: 4, fontSize: 14, margin: '4px 0 0' }}>클라이언트 조직별 API 키 및 AI 설정 관리</p>
                    </div>
                    <button onClick={() => setShowModal(true)} style={{
                        background: 'linear-gradient(135deg, #1E6FFF, #4f8eff)', color: '#fff',
                        border: 'none', borderRadius: 10, padding: '10px 20px',
                        fontSize: 14, fontWeight: 600, cursor: 'pointer',
                    }}>+ 테넌트 추가</button>
                </div>

                {/* 통계 */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16, marginBottom: 24 }}>
                    {[
                        { label: '전체 테넌트', value: data.totalElements, color: '#1E6FFF' },
                        { label: '활성 테넌트', value: data.content.filter(t => t.active).length, color: '#10b981' },
                        { label: '비활성 테넌트', value: data.content.filter(t => !t.active).length, color: '#f59e0b' },
                    ].map(s => (
                        <div key={s.label} style={{ background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
                            <div style={{ fontSize: 28, fontWeight: 700, color: s.color }}>{s.value}</div>
                            <div style={{ fontSize: 13, color: '#888', marginTop: 4 }}>{s.label}</div>
                        </div>
                    ))}
                </div>

                {/* 검색 */}
                <div style={{ marginBottom: 16 }}>
                    <SearchBar placeholder="테넌트명 검색..." onSearch={handleSearch} />
                </div>

                {/* 테이블 */}
                <div style={{ background: '#fff', borderRadius: 16, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', overflow: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 1000 }}>
                        <thead>
                        <tr style={{ background: '#f8f9ff', borderBottom: '1px solid #e8eeff' }}>
                            {['테넌트명', '회사/부서/프로젝트', 'API Key', 'AI 프로바이더', '모델', '상태', '관리'].map(h => (
                                <th key={h} style={{ padding: '14px 16px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: '#888', whiteSpace: 'nowrap' }}>{h}</th>
                            ))}
                        </tr>
                        </thead>
                        <tbody>
                        {loading ? (
                            <tr><td colSpan={7} style={{ textAlign: 'center', padding: 40, color: '#aaa' }}>로딩 중...</td></tr>
                        ) : data.content.length === 0 ? (
                            <tr><td colSpan={7} style={{ textAlign: 'center', padding: 40, color: '#aaa' }}>등록된 테넌트가 없습니다</td></tr>
                        ) : data.content.map(t => (
                            <tr key={t.id} style={{ borderBottom: '1px solid #f0f0f0' }}
                                onMouseEnter={e => (e.currentTarget.style.background = '#fafbff')}
                                onMouseLeave={e => (e.currentTarget.style.background = '')}>
                                <td style={{ padding: '14px 16px', fontWeight: 600, color: '#1a1a2e', fontSize: 14 }}>{t.name}</td>
                                <td style={{ padding: '14px 16px', fontSize: 12, color: '#555' }}>
                                    <div>{companyCodes.find(c => c.code === t.company)?.codeName || t.company || '-'}</div>
                                    <div style={{ color: '#aaa' }}>{departmentCodes.find(c => c.code === t.department)?.codeName || t.department || '-'}</div>
                                    <div style={{ color: '#aaa' }}>{projectCodes.find(c => c.code === t.project)?.codeName || t.project || '-'}</div>
                                </td>
                                <td style={{ padding: '14px 16px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                        <code style={{ fontSize: 11, background: '#f4f4f8', padding: '3px 8px', borderRadius: 6, color: '#444', whiteSpace: 'nowrap' }}>
                                            {t.apiKey.substring(0, 16)}...
                                        </code>
                                        <button onClick={() => handleCopy(t.apiKey)} style={{
                                            background: copiedKey === t.apiKey ? '#10b981' : '#e8eeff',
                                            color: copiedKey === t.apiKey ? '#fff' : '#1E6FFF',
                                            border: 'none', borderRadius: 6, padding: '3px 8px', fontSize: 11, cursor: 'pointer', fontWeight: 600,
                                        }}>{copiedKey === t.apiKey ? '✓ 복사됨' : '복사'}</button>
                                    </div>
                                </td>
                                <td style={{ padding: '14px 16px' }}>
                                        <span style={{
                                            background: `${PROVIDER_COLOR[t.aiProvider] || '#888'}18`,
                                            color: PROVIDER_COLOR[t.aiProvider] || '#888',
                                            padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600,
                                        }}>{t.aiProvider}</span>
                                </td>
                                <td style={{ padding: '14px 16px', fontSize: 13, color: '#555' }}>
                                    {t.aiModel || '-'}
                                </td>
                                <td style={{ padding: '14px 16px' }}>
                                        <span style={{
                                            background: t.active ? '#d1fae5' : '#fee2e2',
                                            color: t.active ? '#065f46' : '#991b1b',
                                            padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600,
                                        }}>{t.active ? '활성' : '비활성'}</span>
                                </td>
                                <td style={{ padding: '14px 16px' }}>
                                    <div style={{ display: 'flex', gap: 5, flexWrap: 'wrap' }}>
                                        <button onClick={() => handleEditOpen(t)} style={{ background: '#e8eeff', color: '#1E6FFF', border: 'none', borderRadius: 6, padding: '4px 10px', fontSize: 12, cursor: 'pointer', fontWeight: 500 }}>수정</button>
                                        <button onClick={() => { setApiKeyTarget(t); setApiKeyError(''); }} style={{ background: '#f0fdf4', color: '#16a34a', border: 'none', borderRadius: 6, padding: '4px 10px', fontSize: 12, cursor: 'pointer', fontWeight: 500 }}>API Key 관리</button>
                                        <button onClick={() => handleToggle(t)} style={{ background: t.active ? '#fff3cd' : '#d1fae5', color: t.active ? '#856404' : '#065f46', border: 'none', borderRadius: 6, padding: '4px 10px', fontSize: 12, cursor: 'pointer', fontWeight: 500 }}>
                                            {t.active ? '비활성화' : '활성화'}
                                        </button>
                                        <button onClick={() => handleRegen(t)} style={{ background: '#e8eeff', color: '#1E6FFF', border: 'none', borderRadius: 6, padding: '4px 10px', fontSize: 12, cursor: 'pointer', fontWeight: 500 }}>키재발급</button>
                                        <button onClick={() => handleDelete(t)} style={{ background: '#fee2e2', color: '#991b1b', border: 'none', borderRadius: 6, padding: '4px 10px', fontSize: 12, cursor: 'pointer', fontWeight: 500 }}>삭제</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>

                <Pagination page={page} totalPages={data.totalPages} totalElements={data.totalElements}
                            size={size} onPageChange={setPage} onSizeChange={s => { setSize(s); setPage(0); }} />

                {/* ── 테넌트 등록 모달 ── */}
                {showModal && (
                    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                        <div style={{ background: '#fff', borderRadius: 16, padding: 32, width: 520, boxShadow: '0 20px 60px rgba(0,0,0,0.2)', maxHeight: '90vh', overflowY: 'auto' }}>
                            <h2 style={{ margin: '0 0 24px', fontSize: 18, fontWeight: 700, color: '#1a1a2e' }}>새 테넌트 추가</h2>

                            <div style={{ marginBottom: 16 }}>
                                <label style={labelStyle}>테넌트명 *</label>
                                <input style={inputStyle} placeholder="ex) acme-corp" value={form.name}
                                       onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
                            </div>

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
                                    <label style={labelStyle}>AI 프로바이더</label>
                                    <select style={selectStyle} value={form.aiProvider}
                                            onChange={e => setForm(p => ({ ...p, aiProvider: e.target.value }))}>
                                        {providerCodes.length > 0
                                            ? providerCodes.map(c => <option key={c.id} value={c.code}>{c.codeName}</option>)
                                            : ['OLLAMA','OPENAI','CLAUDE','GEMINI'].map(p => <option key={p} value={p}>{p}</option>)
                                        }
                                    </select>
                                </div>
                                <div>
                                    <label style={labelStyle}>AI 모델</label>
                                    <select style={selectStyle} value={form.aiModel}
                                            onChange={e => setForm(p => ({ ...p, aiModel: e.target.value }))}>
                                        {modelCodes.length > 0
                                            ? modelCodes.map(c => <option key={c.id} value={c.code}>{c.codeName}</option>)
                                            : <option value="qwen2.5-coder:14b">qwen2.5-coder:14b</option>
                                        }
                                    </select>
                                </div>
                            </div>
                            <div style={{ marginBottom: 24 }}>
                                <label style={labelStyle}>Internal Server URL</label>
                                <input style={inputStyle} placeholder="http://localhost:8081" value={form.internalServerUrl || ''}
                                       onChange={e => setForm(p => ({ ...p, internalServerUrl: e.target.value }))} />
                            </div>

                            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                                <button onClick={() => { setShowModal(false); setForm(INIT_FORM); }}
                                        style={{ background: '#f4f4f8', color: '#666', border: 'none', borderRadius: 8, padding: '10px 20px', fontSize: 14, cursor: 'pointer' }}>취소</button>
                                <button onClick={handleCreate}
                                        style={{ background: 'linear-gradient(135deg, #1E6FFF, #4f8eff)', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 24px', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>생성</button>
                            </div>
                        </div>
                    </div>
                )}

                {/* ── 테넌트 수정 모달 ── */}
                {editTarget && (
                    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                        <div style={{ background: '#fff', borderRadius: 16, padding: 32, width: 520, boxShadow: '0 20px 60px rgba(0,0,0,0.2)', maxHeight: '90vh', overflowY: 'auto' }}>
                            <h2 style={{ margin: '0 0 4px', fontSize: 18, fontWeight: 700, color: '#1a1a2e' }}>테넌트 수정</h2>
                            <p style={{ margin: '0 0 24px', fontSize: 13, color: '#888' }}>{editTarget.name}</p>

                            <div style={{ marginBottom: 16 }}>
                                <label style={labelStyle}>테넌트명</label>
                                <input style={inputStyle} value={editForm.name || ''}
                                       onChange={e => setEditForm(p => ({ ...p, name: e.target.value }))} />
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                                <CodeSelect label="회사" value={editForm.company || ''} codes={companyCodes}
                                            onChange={v => setEditForm(p => ({ ...p, company: v }))} />
                                <CodeSelect label="부서" value={editForm.department || ''} codes={departmentCodes}
                                            onChange={v => setEditForm(p => ({ ...p, department: v }))} />
                            </div>
                            <div style={{ marginBottom: 16 }}>
                                <CodeSelect label="프로젝트" value={editForm.project || ''} codes={projectCodes}
                                            onChange={v => setEditForm(p => ({ ...p, project: v }))} />
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                                <div>
                                    <label style={labelStyle}>AI 프로바이더</label>
                                    <select style={selectStyle} value={editForm.aiProvider || ''}
                                            onChange={e => setEditForm(p => ({ ...p, aiProvider: e.target.value }))}>
                                        {providerCodes.length > 0
                                            ? providerCodes.map(c => <option key={c.id} value={c.code}>{c.codeName}</option>)
                                            : ['OLLAMA','OPENAI','CLAUDE','GEMINI'].map(p => <option key={p} value={p}>{p}</option>)
                                        }
                                    </select>
                                </div>
                                <div>
                                    <label style={labelStyle}>AI 모델</label>
                                    <select style={selectStyle} value={editForm.aiModel || ''}
                                            onChange={e => setEditForm(p => ({ ...p, aiModel: e.target.value }))}>
                                        {modelCodes.length > 0
                                            ? modelCodes.map(c => <option key={c.id} value={c.code}>{c.codeName}</option>)
                                            : <option value="qwen2.5-coder:14b">qwen2.5-coder:14b</option>
                                        }
                                    </select>
                                </div>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 24 }}>
                                <div>
                                    <label style={labelStyle}>Internal Server URL</label>
                                    <input style={inputStyle} value={editForm.internalServerUrl || ''}
                                           onChange={e => setEditForm(p => ({ ...p, internalServerUrl: e.target.value }))} />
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

                {/* ── API Key 관리 모달 ── */}
                {currentApiKeyTenant && (
                    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                        <div style={{ background: '#fff', borderRadius: 16, padding: 32, width: 560, boxShadow: '0 20px 60px rgba(0,0,0,0.2)', maxHeight: '90vh', overflowY: 'auto' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                                <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: '#1a1a2e' }}>AI Provider API Key 관리</h2>
                                <button onClick={() => setApiKeyTarget(null)}
                                        style={{ background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: '#888' }}>×</button>
                            </div>
                            <p style={{ margin: '0 0 20px', fontSize: 13, color: '#888' }}>{currentApiKeyTenant.name}</p>

                            {/* 등록된 API Key 목록 */}
                            <div style={{ marginBottom: 20 }}>
                                <h3 style={{ fontSize: 14, fontWeight: 700, color: '#1a1a2e', marginBottom: 10 }}>등록된 API Keys</h3>
                                {!currentApiKeyTenant.apiKeys || currentApiKeyTenant.apiKeys.length === 0 ? (
                                    <div style={{ textAlign: 'center', padding: '16px 0', color: '#aaa', fontSize: 13, background: '#fafbff', borderRadius: 8 }}>
                                        등록된 API Key가 없습니다
                                    </div>
                                ) : (
                                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                                        <thead>
                                        <tr style={{ background: '#f4f6fb' }}>
                                            {['Provider', '모델', 'API Key', 'URL', '상태', '관리'].map(h => (
                                                <th key={h} style={{ padding: '8px 10px', textAlign: 'left', fontWeight: 700, color: '#555', borderBottom: '2px solid #e8edf5' }}>{h}</th>
                                            ))}
                                        </tr>
                                        </thead>
                                        <tbody>
                                        {currentApiKeyTenant.apiKeys.map((k: TenantApiKey) => (
                                            <tr key={k.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                                                <td style={{ padding: '8px 10px' }}>
                                                        <span style={{
                                                            background: `${PROVIDER_COLOR[k.provider] || '#888'}18`,
                                                            color: PROVIDER_COLOR[k.provider] || '#888',
                                                            padding: '2px 8px', borderRadius: 12, fontSize: 11, fontWeight: 600,
                                                        }}>{k.provider}</span>
                                                </td>
                                                <td style={{ padding: '8px 10px', color: '#555', fontSize: 12 }}>
                                                    {k.model || '-'}
                                                </td>
                                                <td style={{ padding: '8px 10px', color: '#555' }}>
                                                    {k.apiKey ? `${k.apiKey.substring(0, 12)}...` : '-'}
                                                </td>
                                                <td style={{ padding: '8px 10px', color: '#888', fontSize: 11 }}>
                                                    {k.apiUrl || '-'}
                                                </td>
                                                <td style={{ padding: '8px 10px' }}>
                                                        <span style={{
                                                            background: k.active ? '#d1fae5' : '#fee2e2',
                                                            color: k.active ? '#065f46' : '#991b1b',
                                                            padding: '2px 8px', borderRadius: 12, fontSize: 11, fontWeight: 600,
                                                        }}>{k.active ? '활성' : '비활성'}</span>
                                                </td>
                                                <td style={{ padding: '8px 10px' }}>
                                                    <button onClick={() => handleApiKeyDelete(currentApiKeyTenant.id, k.id)}
                                                            style={{ background: '#fee2e2', color: '#991b1b', border: 'none', borderRadius: 6, padding: '3px 8px', fontSize: 11, cursor: 'pointer', fontWeight: 500 }}>삭제</button>
                                                </td>
                                            </tr>
                                        ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>

                            {/* API Key 추가 폼 */}
                            <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: 20 }}>
                                <h3 style={{ fontSize: 14, fontWeight: 700, color: '#1a1a2e', marginBottom: 14 }}>API Key 등록/수정</h3>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                                    <div>
                                        <label style={labelStyle}>Provider</label>
                                        <select style={selectStyle} value={apiKeyForm.provider}
                                                onChange={e => setApiKeyForm(p => ({ ...p, provider: e.target.value }))}>
                                            {providerCodes.length > 0
                                                ? providerCodes.map(c => <option key={c.id} value={c.code}>{c.codeName}</option>)
                                                : ['OLLAMA','OPENAI','CLAUDE','GEMINI'].map(p => <option key={p} value={p}>{p}</option>)
                                            }
                                        </select>
                                    </div>
                                    <div>
                                        <label style={labelStyle}>상태</label>
                                        <select style={selectStyle} value={String(apiKeyForm.active)}
                                                onChange={e => setApiKeyForm(p => ({ ...p, active: e.target.value === 'true' }))}>
                                            <option value="true">활성</option>
                                            <option value="false">비활성</option>
                                        </select>
                                    </div>
                                </div>
                                <div style={{ marginBottom: 12 }}>
                                    <label style={labelStyle}>AI 모델</label>
                                    <select style={selectStyle} value={apiKeyForm.model}
                                            onChange={e => setApiKeyForm(p => ({ ...p, model: e.target.value }))}>
                                        <option value="">-- 모델 선택 --</option>
                                        {modelCodes
                                            .filter(c => {
                                                const prov = apiKeyForm.provider.toUpperCase();
                                                const code = c.code.toLowerCase();
                                                if (prov === 'OLLAMA') return code.includes('qwen') || code.includes('llama') || code.includes('mistral');
                                                if (prov === 'OPENAI') return code.includes('gpt');
                                                if (prov === 'CLAUDE') return code.includes('claude');
                                                if (prov === 'GEMINI') return code.includes('gemini');
                                                return true;
                                            })
                                            .map(c => <option key={c.id} value={c.code}>{c.codeName}</option>)
                                        }
                                    </select>
                                </div>
                                <div style={{ marginBottom: 12 }}>
                                    <label style={labelStyle}>API Key <span style={{ color: '#aaa', fontWeight: 400 }}>(Ollama는 생략 가능)</span></label>
                                    <input style={inputStyle} placeholder="sk-..." value={apiKeyForm.apiKey}
                                           onChange={e => setApiKeyForm(p => ({ ...p, apiKey: e.target.value }))} />
                                </div>
                                <div style={{ marginBottom: 16 }}>
                                    <label style={labelStyle}>API URL <span style={{ color: '#aaa', fontWeight: 400 }}>(Ollama endpoint 등)</span></label>
                                    <input style={inputStyle} placeholder="http://localhost:11434" value={apiKeyForm.apiUrl}
                                           onChange={e => setApiKeyForm(p => ({ ...p, apiUrl: e.target.value }))} />
                                </div>
                                {apiKeyError && (
                                    <div style={{ background: '#fee2e2', color: '#991b1b', padding: '10px 14px', borderRadius: 8, fontSize: 13, marginBottom: 12 }}>{apiKeyError}</div>
                                )}
                                <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                                    <button onClick={() => setApiKeyTarget(null)}
                                            style={{ background: '#f4f4f8', color: '#666', border: 'none', borderRadius: 8, padding: '10px 20px', fontSize: 14, cursor: 'pointer' }}>닫기</button>
                                    <button onClick={handleApiKeySave}
                                            style={{ background: 'linear-gradient(135deg, #1E6FFF, #4f8eff)', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 24px', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>저장</button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

            </main>
        </div>
    );
}