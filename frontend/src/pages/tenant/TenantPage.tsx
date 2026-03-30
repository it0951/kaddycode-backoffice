import { useEffect, useState } from 'react';
import Sidebar from '../../components/common/Sidebar';
import SearchBar from '../../components/common/SearchBar';
import Pagination from '../../components/common/Pagination';
import { tenantApi } from '../../services/tenantApi';
import { codeGroupApi, codeApi } from '../../services/codeApi';
import { codeRelationApi } from '../../services/codeRelationApi';
import type { Tenant, CreateTenantRequest, TenantApiKey } from '../../services/tenantApi';
import type { PageResult } from '../../services/types';
import type { CodeDto } from '../../services/codeApi';

// Provider+Model 조합 항목 (등록 모달용)
interface ApiKeyItem {
    _id: number;
    provider: string;
    model: string;
    apiKey: string;
    apiUrl: string;
    active: boolean;
    filteredModels: CodeDto[];
}

const INIT_FORM: CreateTenantRequest = {
    name: '', company: '', department: '', project: '',
    aiProvider: '', aiModel: '',
    internalServerUrl: import.meta.env.VITE_INTERNAL_SERVER_URL || 'http://localhost:8081',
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

let _idSeq = 1;
const newApiKeyItem = (): ApiKeyItem => ({
    _id: _idSeq++, provider: '', model: '', apiKey: '', apiUrl: '', active: true, filteredModels: [],
});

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

    // 조직 Cascade 필터링 - 등록 모달
    const [filteredDeptCodes, setFilteredDeptCodes] = useState<CodeDto[]>([]);
    const [filteredProjCodes, setFilteredProjCodes] = useState<CodeDto[]>([]);

    // 조직 Cascade 필터링 - 수정 모달
    const [editFilteredDeptCodes, setEditFilteredDeptCodes] = useState<CodeDto[]>([]);
    const [editFilteredProjCodes, setEditFilteredProjCodes] = useState<CodeDto[]>([]);

    // 등록 모달
    const [showModal, setShowModal] = useState(false);
    const [form, setForm] = useState<CreateTenantRequest>(INIT_FORM);
    const [apiKeyItems, setApiKeyItems] = useState<ApiKeyItem[]>([newApiKeyItem()]);

    // 수정 모달
    const [editTarget, setEditTarget] = useState<Tenant | null>(null);
    const [editForm, setEditForm] = useState<Partial<CreateTenantRequest>>({});

    // API Key 관리 모달
    const [apiKeyTarget, setApiKeyTarget] = useState<Tenant | null>(null);
    const [apiKeyForm, setApiKeyForm] = useState({ provider: 'OLLAMA', apiKey: '', apiUrl: '', model: '', active: true });
    const [apiKeyFilteredModelCodes, setApiKeyFilteredModelCodes] = useState<CodeDto[]>([]);
    const [apiKeyError, setApiKeyError] = useState('');
    const [editingApiKeyId, setEditingApiKeyId] = useState<number | null>(null); // 수정 중인 항목 ID
    useEffect(() => { loadCodes(); }, []);
    useEffect(() => { fetchData(); }, [page, size, keyword]);

    // API Key 모달 Provider 변경 시 모델 필터링
    const [prevApiKeyProvider, setPrevApiKeyProvider] = useState('');
    useEffect(() => {
        if (modelCodes.length === 0) return;
        loadModelsByProvider(apiKeyForm.provider).then(codes => {
            setApiKeyFilteredModelCodes(codes);
            // provider가 실제로 변경된 경우에만 model 초기화
            if (prevApiKeyProvider && prevApiKeyProvider !== apiKeyForm.provider) {
                setApiKeyForm(p => ({ ...p, model: '' }));
            }
            setPrevApiKeyProvider(apiKeyForm.provider);
        });
    }, [apiKeyForm.provider, modelCodes]);

    // 등록 모달 회사 변경 시 부서 필터링
    useEffect(() => {
        if (!form.company) { setFilteredDeptCodes(departmentCodes); return; }
        loadChildCodes('COMPANY', form.company, departmentCodes, 'DEPARTMENT').then(codes => {
            setFilteredDeptCodes(codes);
            setForm(p => ({ ...p, department: '', project: '' }));
            setFilteredProjCodes([]);
        });
    }, [form.company, departmentCodes]);

    // 등록 모달 부서 변경 시 프로젝트 필터링
    useEffect(() => {
        if (!form.department) { setFilteredProjCodes(projectCodes); return; }
        loadChildCodes('DEPARTMENT', form.department, projectCodes, 'PROJECT').then(codes => {
            setFilteredProjCodes(codes);
            setForm(p => ({ ...p, project: '' }));
        });
    }, [form.department, projectCodes]);

    // 수정 모달 회사 변경 시 부서 필터링
    useEffect(() => {
        if (!editForm.company) { setEditFilteredDeptCodes(departmentCodes); return; }
        loadChildCodes('COMPANY', editForm.company, departmentCodes, 'DEPARTMENT').then(codes => {
            setEditFilteredDeptCodes(codes);
            setEditFilteredProjCodes([]);
        });
    }, [editForm.company, departmentCodes]);

    // 수정 모달 부서 변경 시 프로젝트 필터링
    useEffect(() => {
        if (!editForm.department) { setEditFilteredProjCodes(projectCodes); return; }
        loadChildCodes('DEPARTMENT', editForm.department, projectCodes, 'PROJECT').then(codes => {
            setEditFilteredProjCodes(codes);
        });
    }, [editForm.department, projectCodes]);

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

    const loadModelsByProvider = async (providerCode: string): Promise<CodeDto[]> => {
        if (!providerCode) return modelCodes;
        try {
            const parent = providerCodes.find(c => c.code === providerCode);
            if (!parent) return modelCodes;
            const relations = await codeRelationApi.getChildren(parent.id);
            const childCodes = relations.map(r => r.childCode);
            const filtered = modelCodes.filter(m => childCodes.includes(m.code));
            return filtered.length > 0 ? filtered : modelCodes;
        } catch { return modelCodes; }
    };

    const loadChildCodes = async (
        parentGroupCode: string, parentCode: string,
        allCodes: CodeDto[], childGroupCode: string
    ): Promise<CodeDto[]> => {
        if (!parentCode) return allCodes;
        try {
            // parentGroupCode에 해당하는 코드 목록에서 id 조회
            const allParentCodes = parentGroupCode === 'COMPANY' ? companyCodes
                : parentGroupCode === 'DEPARTMENT' ? departmentCodes
                    : providerCodes;
            const parent = allParentCodes.find(c => c.code === parentCode);
            if (!parent) return allCodes;
            const relations = await codeRelationApi.getChildren(parent.id);
            const childCodes = relations.filter(r => r.childGroupCode === childGroupCode).map(r => r.childCode);
            const filtered = allCodes.filter(c => childCodes.includes(c.code));
            return filtered.length > 0 ? filtered : allCodes;
        } catch { return allCodes; }
    };

    const fetchData = async () => {
        setLoading(true);
        try {
            const res = await tenantApi.getPaged(page, size, keyword);
            setData(res.data);
        } finally { setLoading(false); }
    };

    const handleSearch = (kw: string) => { setPage(0); setKeyword(kw); };

    // 등록 모달 - ApiKeyItem Provider 변경
    const handleApiKeyItemProviderChange = async (id: number, provider: string) => {
        const models = await loadModelsByProvider(provider);
        setApiKeyItems(items => items.map(item =>
            item._id === id ? { ...item, provider, model: '', filteredModels: models } : item
        ));
    };

    const handleAddApiKeyItem = () => setApiKeyItems(items => [...items, newApiKeyItem()]);

    const handleRemoveApiKeyItem = (id: number) =>
        setApiKeyItems(items => items.filter(item => item._id !== id));

    const handleApiKeyItemChange = (id: number, field: keyof ApiKeyItem, value: any) =>
        setApiKeyItems(items => items.map(item =>
            item._id === id ? { ...item, [field]: value } : item
        ));

    const handleCreate = async () => {
        if (!form.name.trim()) return;
        const validItems = apiKeyItems.filter(i => i.provider && i.model);
        const firstItem = validItems[0];
        await tenantApi.create({
            ...form,
            aiProvider: firstItem?.provider || '',
            aiModel: firstItem?.model || '',
            apiKeys: validItems.map(i => ({
                provider: i.provider,
                model: i.model,
                apiKey: i.apiKey,
                apiUrl: i.apiUrl,
                active: i.active,
            })),
        });
        setShowModal(false);
        setForm(INIT_FORM);
        setApiKeyItems([newApiKeyItem()]);
        fetchData();
    };

    const handleEditOpen = (t: Tenant) => {
        setEditTarget(t);
        setEditForm({
            name: t.name,
            companyCodeId: t.companyCodeId || undefined,    // ← 추가
            departmentCodeId: t.departmentCodeId || undefined, // ← 추가
            projectCodeId: t.projectCodeId || undefined,    // ← 추가
            company: t.company || '',
            department: t.department || '',
            project: t.project || '',
            aiProvider: t.aiProvider,
            aiModel: t.aiModel,
            internalServerUrl: t.internalServerUrl || '',
            active: t.active,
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

    const handleApiKeySave = async () => {
        if (!apiKeyTarget) return;
        setApiKeyError('');

        if (editingApiKeyId === null) {
            if (!apiKeyForm.provider) { setApiKeyError('Provider를 선택해주세요.'); return; }
            if (!apiKeyForm.model) { setApiKeyError('Model을 선택해주세요.'); return; }
        }

        try {
            if (editingApiKeyId !== null) {
                await tenantApi.updateApiKey(apiKeyTarget.id, editingApiKeyId, {
                    apiKey: apiKeyForm.apiKey,
                    apiUrl: apiKeyForm.apiUrl,
                    active: apiKeyForm.active,
                });
                setEditingApiKeyId(null);
            } else {
                const providerCode = providerCodes.find(c => c.code === apiKeyForm.provider);
                const modelCode = (apiKeyFilteredModelCodes.length > 0 ? apiKeyFilteredModelCodes : modelCodes)
                    .find(c => c.code === apiKeyForm.model);

                if (!providerCode?.id || !modelCode?.id) {
                    setApiKeyError(`코드 ID를 찾을 수 없습니다. provider=${apiKeyForm.provider}(${providerCode?.id}), model=${apiKeyForm.model}(${modelCode?.id})`);
                    return;
                }

                await tenantApi.saveApiKey(apiKeyTarget.id, {
                    ...apiKeyForm,
                    providerCodeId: providerCode.id,
                    modelCodeId: modelCode.id,
                });
            }
            fetchData();
            setApiKeyForm({ provider: 'OLLAMA', apiKey: '', apiUrl: '', model: '', active: true });
        } catch (e: any) {
            setApiKeyError(e?.response?.data?.message || '저장 실패');
        }
    };

    // 수정 시작: 행 클릭 시 폼에 로드
    const handleApiKeyEditStart = (k: TenantApiKey) => {
        setEditingApiKeyId(k.id);
        setPrevApiKeyProvider(k.provider); // ← provider 먼저 세팅해서 useEffect 오작동 방지
        setApiKeyForm({ provider: k.provider, apiKey: k.apiKey || '', apiUrl: k.apiUrl || '', model: k.model || '', active: k.active });
        setApiKeyError('');
    };

    const handleApiKeyEditCancel = () => {
        setEditingApiKeyId(null);
        setApiKeyForm({ provider: 'OLLAMA', apiKey: '', apiUrl: '', model: '', active: true });
        setApiKeyError('');
    };

    const handleApiKeyDelete = async (tenantId: number, apiKeyId: number) => {
        if (!confirm('삭제하시겠습니까?')) return;
        await tenantApi.deleteApiKey(tenantId, apiKeyId);
        fetchData();
    };

    const currentApiKeyTenant = apiKeyTarget
        ? data.content.find(t => t.id === apiKeyTarget.id) || apiKeyTarget
        : null;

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
                            {['테넌트명', '회사/부서/프로젝트', 'API Key', 'AI Provider/Model', '상태', '관리'].map(h => (
                                <th key={h} style={{ padding: '14px 16px', textAlign: 'left', fontSize: 12, fontWeight: 600, color: '#888', whiteSpace: 'nowrap' }}>{h}</th>
                            ))}
                        </tr>
                        </thead>
                        <tbody>
                        {loading ? (
                            <tr><td colSpan={6} style={{ textAlign: 'center', padding: 40, color: '#aaa' }}>로딩 중...</td></tr>
                        ) : data.content.length === 0 ? (
                            <tr><td colSpan={6} style={{ textAlign: 'center', padding: 40, color: '#aaa' }}>등록된 테넌트가 없습니다</td></tr>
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
                                <td style={{ padding: '14px 16px', fontSize: 12 }}>
                                    {t.apiKeys && t.apiKeys.length > 0 ? (
                                        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                                            {t.apiKeys.map((k: TenantApiKey) => (
                                                <div key={k.id} style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                                    <span style={{
                                                        background: `${PROVIDER_COLOR[k.provider] || '#888'}18`,
                                                        color: PROVIDER_COLOR[k.provider] || '#888',
                                                        padding: '2px 8px', borderRadius: 12, fontSize: 11, fontWeight: 600, whiteSpace: 'nowrap',
                                                    }}>{k.provider}</span>
                                                    <span style={{ color: '#555' }}>{modelCodes.find(m => m.code === k.model)?.codeName || k.model || '-'}</span>
                                                </div>
                                            ))}
                                        </div>
                                    ) : (
                                        <span style={{ color: '#aaa' }}>미설정</span>
                                    )}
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
                                        <button onClick={() => { setApiKeyTarget(t); setApiKeyError(''); }} style={{ background: '#f0fdf4', color: '#16a34a', border: 'none', borderRadius: 6, padding: '4px 10px', fontSize: 12, cursor: 'pointer', fontWeight: 500 }}>AI Key 관리</button>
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
                        <div style={{ background: '#fff', borderRadius: 16, padding: 32, width: 600, boxShadow: '0 20px 60px rgba(0,0,0,0.2)', maxHeight: '90vh', overflowY: 'auto' }}>
                            <h2 style={{ margin: '0 0 24px', fontSize: 18, fontWeight: 700, color: '#1a1a2e' }}>새 테넌트 추가</h2>

                            <div style={{ marginBottom: 16 }}>
                                <label style={labelStyle}>테넌트명 *</label>
                                <input style={inputStyle} placeholder="ex) acme-corp" value={form.name}
                                       onChange={e => setForm(p => ({ ...p, name: e.target.value }))} />
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                                <CodeSelect label="회사" value={form.company || ''} codes={companyCodes}
                                            onChange={v => setForm(p => ({ ...p, company: v, department: '', project: '' }))} />
                                <CodeSelect label="부서" value={form.department || ''} codes={filteredDeptCodes.length > 0 ? filteredDeptCodes : departmentCodes}
                                            onChange={v => setForm(p => ({ ...p, department: v, project: '' }))} />
                            </div>
                            <div style={{ marginBottom: 16 }}>
                                <CodeSelect label="프로젝트" value={form.project || ''} codes={filteredProjCodes.length > 0 ? filteredProjCodes : projectCodes}
                                            onChange={v => setForm(p => ({ ...p, project: v }))} />
                            </div>
                            <div style={{ marginBottom: 20 }}>
                                <label style={labelStyle}>Internal Server URL</label>
                                <input style={inputStyle} placeholder="http://localhost:8081" value={form.internalServerUrl || ''}
                                       onChange={e => setForm(p => ({ ...p, internalServerUrl: e.target.value }))} />
                            </div>

                            {/* AI Provider + Model 다건 등록 */}
                            <div style={{ marginBottom: 20 }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                                    <label style={{ ...labelStyle, marginBottom: 0 }}>AI Provider / Model 설정</label>
                                    <button onClick={handleAddApiKeyItem}
                                            style={{ background: '#e8eeff', color: '#1E6FFF', border: 'none', borderRadius: 8, padding: '5px 14px', fontSize: 12, fontWeight: 600, cursor: 'pointer' }}>
                                        + 추가
                                    </button>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                                    {apiKeyItems.map((item, idx) => (
                                        <div key={item._id} style={{ background: '#f8f9ff', borderRadius: 10, padding: '14px 16px', border: '1px solid #e8eeff' }}>
                                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
                                                <span style={{ fontSize: 12, fontWeight: 700, color: '#1E6FFF' }}>
                                                    {item.provider ? `${item.provider}${item.model ? ` / ${modelCodes.find(m => m.code === item.model)?.codeName || item.model}` : ''}` : `#${idx + 1} 새 항목`}
                                                </span>
                                                {apiKeyItems.length > 1 && (
                                                    <button onClick={() => handleRemoveApiKeyItem(item._id)}
                                                            style={{ background: '#fee2e2', color: '#e53935', border: 'none', borderRadius: 6, padding: '3px 10px', fontSize: 11, cursor: 'pointer', fontWeight: 600 }}>
                                                        삭제
                                                    </button>
                                                )}
                                            </div>
                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginBottom: 10 }}>
                                                <div>
                                                    <label style={{ ...labelStyle, fontSize: 12 }}>Provider</label>
                                                    <select style={selectStyle} value={item.provider}
                                                            onChange={e => handleApiKeyItemProviderChange(item._id, e.target.value)}>
                                                        <option value="">-- 선택 --</option>
                                                        {providerCodes.map(c => <option key={c.id} value={c.code}>{c.codeName}</option>)}
                                                    </select>
                                                </div>
                                                <div>
                                                    <label style={{ ...labelStyle, fontSize: 12 }}>Model</label>
                                                    <select style={selectStyle} value={item.model}
                                                            onChange={e => handleApiKeyItemChange(item._id, 'model', e.target.value)}>
                                                        <option value="">-- 선택 --</option>
                                                        {(item.filteredModels.length > 0 ? item.filteredModels : modelCodes)
                                                            .map(c => <option key={c.id} value={c.code}>{c.codeName}</option>)}
                                                    </select>
                                                </div>
                                            </div>
                                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
                                                <div>
                                                    <label style={{ ...labelStyle, fontSize: 12 }}>API Key <span style={{ color: '#aaa', fontWeight: 400 }}>(Ollama 생략 가능)</span></label>
                                                    <input style={inputStyle} placeholder="sk-..." value={item.apiKey}
                                                           onChange={e => handleApiKeyItemChange(item._id, 'apiKey', e.target.value)} />
                                                </div>
                                                <div>
                                                    <label style={{ ...labelStyle, fontSize: 12 }}>API URL</label>
                                                    <input style={inputStyle} placeholder="http://localhost:11434" value={item.apiUrl}
                                                           onChange={e => handleApiKeyItemChange(item._id, 'apiUrl', e.target.value)} />
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                                <button onClick={() => { setShowModal(false); setForm(INIT_FORM); setApiKeyItems([newApiKeyItem()]); }}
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
                                            onChange={v => {
                                                const found = companyCodes.find(c => c.code === v);
                                                setEditForm(p => ({ ...p, company: v, companyCodeId: found?.id, department: '', departmentCodeId: undefined, project: '', projectCodeId: undefined }));
                                            }} />
                                <CodeSelect label="부서" value={editForm.department || ''} codes={editFilteredDeptCodes.length > 0 ? editFilteredDeptCodes : departmentCodes}
                                            onChange={v => {
                                                const found = (editFilteredDeptCodes.length > 0 ? editFilteredDeptCodes : departmentCodes).find(c => c.code === v);
                                                setEditForm(p => ({ ...p, department: v, departmentCodeId: found?.id, project: '', projectCodeId: undefined }));
                                            }} />
                            </div>
                            <div style={{ marginBottom: 16 }}>
                                <CodeSelect label="프로젝트" value={editForm.project || ''} codes={editFilteredProjCodes.length > 0 ? editFilteredProjCodes : projectCodes}
                                            onChange={v => {
                                                const found = (editFilteredProjCodes.length > 0 ? editFilteredProjCodes : projectCodes).find(c => c.code === v);
                                                setEditForm(p => ({ ...p, project: v, projectCodeId: found?.id }));
                                            }} />
                            </div>
                            <div style={{ marginBottom: 24, background: '#f8f9ff', borderRadius: 10, padding: '14px 16px', border: '1px solid #e8eeff' }}>
                                <div style={{ fontSize: 13, fontWeight: 700, color: '#1E6FFF', marginBottom: 8 }}>AI Provider / Model 설정</div>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 10 }}>
                                    {(editTarget?.apiKeys && editTarget.apiKeys.length > 0) ? editTarget.apiKeys.map((k: TenantApiKey) => (
                                        <div key={k.id} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                            <span style={{
                                                background: `${PROVIDER_COLOR[k.provider] || '#888'}18`,
                                                color: PROVIDER_COLOR[k.provider] || '#888',
                                                padding: '2px 10px', borderRadius: 12, fontSize: 11, fontWeight: 600,
                                            }}>{k.provider}</span>
                                            <span style={{ fontSize: 12, color: '#555' }}>
                                                {modelCodes.find(m => m.code === k.model)?.codeName || k.model}
                                            </span>
                                        </div>
                                    )) : (
                                        <span style={{ fontSize: 12, color: '#aaa' }}>등록된 Provider/Model 없음</span>
                                    )}
                                </div>
                                <div style={{ fontSize: 12, color: '#888' }}>
                                    ※ Provider/Model 추가·삭제는 목록의 <strong style={{ color: '#16a34a' }}>AI Key 관리</strong> 버튼을 이용하세요.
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
                        <div style={{ background: '#fff', borderRadius: 16, padding: 32, width: 600, boxShadow: '0 20px 60px rgba(0,0,0,0.2)', maxHeight: '90vh', overflowY: 'auto' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                                <h2 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: '#1a1a2e' }}>AI Provider / Model 관리</h2>
                                <button onClick={() => setApiKeyTarget(null)}
                                        style={{ background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: '#888' }}>×</button>
                            </div>
                            <p style={{ margin: '0 0 20px', fontSize: 13, color: '#888' }}>{currentApiKeyTenant.name}</p>

                            {/* 등록된 목록 */}
                            <div style={{ marginBottom: 20 }}>
                                <h3 style={{ fontSize: 14, fontWeight: 700, color: '#1a1a2e', marginBottom: 10 }}>
                                    등록된 Provider/Model
                                    <span style={{ marginLeft: 8, fontSize: 12, fontWeight: 400, color: '#888' }}>
                                        {currentApiKeyTenant.apiKeys?.length || 0}건
                                    </span>
                                </h3>
                                {!currentApiKeyTenant.apiKeys || currentApiKeyTenant.apiKeys.length === 0 ? (
                                    <div style={{ textAlign: 'center', padding: '16px 0', color: '#aaa', fontSize: 13, background: '#fafbff', borderRadius: 8 }}>
                                        등록된 항목이 없습니다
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
                                            <tr key={k.id} style={{ borderBottom: '1px solid #f0f0f0', background: editingApiKeyId === k.id ? '#fffbeb' : '' }}>
                                                <td style={{ padding: '8px 10px' }}>
                                                    <span style={{
                                                        background: `${PROVIDER_COLOR[k.provider] || '#888'}18`,
                                                        color: PROVIDER_COLOR[k.provider] || '#888',
                                                        padding: '2px 8px', borderRadius: 12, fontSize: 11, fontWeight: 600,
                                                    }}>{k.provider}</span>
                                                </td>
                                                <td style={{ padding: '8px 10px', color: '#555', fontSize: 12 }}>
                                                    {modelCodes.find(m => m.code === k.model)?.codeName || k.model || '-'}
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
                                                    <div style={{ display: 'flex', gap: 4 }}>
                                                        <button onClick={() => handleApiKeyEditStart(k)}
                                                                style={{ background: '#e8eeff', color: '#1E6FFF', border: 'none', borderRadius: 6, padding: '3px 8px', fontSize: 11, cursor: 'pointer', fontWeight: 500 }}>수정</button>
                                                        <button onClick={() => handleApiKeyDelete(currentApiKeyTenant.id, k.id)}
                                                                style={{ background: '#fee2e2', color: '#991b1b', border: 'none', borderRadius: 6, padding: '3px 8px', fontSize: 11, cursor: 'pointer', fontWeight: 500 }}>삭제</button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                        </tbody>
                                    </table>
                                )}
                            </div>

                            {/* 추가/수정 폼 */}
                            <div style={{ borderTop: '1px solid #f0f0f0', paddingTop: 20 }}>
                                <h3 style={{ fontSize: 14, fontWeight: 700, color: editingApiKeyId !== null ? '#d97706' : '#1a1a2e', marginBottom: 14 }}>
                                    {editingApiKeyId !== null ? '✏️ Provider/Model 수정' : 'Provider/Model 추가'}
                                </h3>
                                {editingApiKeyId !== null && (
                                    <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: 8, padding: '8px 12px', marginBottom: 12, fontSize: 12, color: '#92400e' }}>
                                        Provider/Model은 변경 불가합니다. API Key, URL, 상태만 수정 가능합니다.
                                    </div>
                                )}
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                                    <div>
                                        <label style={labelStyle}>Provider</label>
                                        <select style={{ ...selectStyle, background: editingApiKeyId !== null ? '#f4f4f8' : '#fff' }}
                                                value={apiKeyForm.provider}
                                                disabled={editingApiKeyId !== null}
                                                onChange={e => setApiKeyForm(p => ({ ...p, provider: e.target.value }))}>
                                            {providerCodes.length > 0
                                                ? providerCodes.map(c => <option key={c.id} value={c.code}>{c.codeName}</option>)
                                                : ['OLLAMA','OPENAI','CLAUDE','GEMINI'].map(p => <option key={p} value={p}>{p}</option>)
                                            }
                                        </select>
                                    </div>
                                    <div>
                                        <label style={labelStyle}>Model</label>
                                        <select style={{ ...selectStyle, background: editingApiKeyId !== null ? '#f4f4f8' : '#fff' }}
                                                value={apiKeyForm.model}
                                                disabled={editingApiKeyId !== null}
                                                onChange={e => setApiKeyForm(p => ({ ...p, model: e.target.value }))}>
                                            <option value="">-- 모델 선택 --</option>
                                            {(apiKeyFilteredModelCodes.length > 0 ? apiKeyFilteredModelCodes : modelCodes)
                                                .map(c => <option key={c.id} value={c.code}>{c.codeName}</option>)}
                                        </select>
                                    </div>
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 12 }}>
                                    <div>
                                        <label style={labelStyle}>API Key <span style={{ color: '#aaa', fontWeight: 400 }}>(Ollama 생략 가능)</span></label>
                                        <input style={inputStyle} placeholder="sk-..." value={apiKeyForm.apiKey}
                                               onChange={e => setApiKeyForm(p => ({ ...p, apiKey: e.target.value }))} />
                                    </div>
                                    <div>
                                        <label style={labelStyle}>API URL</label>
                                        <input style={inputStyle} placeholder="http://localhost:11434" value={apiKeyForm.apiUrl}
                                               onChange={e => setApiKeyForm(p => ({ ...p, apiUrl: e.target.value }))} />
                                    </div>
                                </div>
                                <div style={{ marginBottom: 16 }}>
                                    <label style={labelStyle}>상태</label>
                                    <select style={{ ...selectStyle, width: 'auto', minWidth: 120 }} value={String(apiKeyForm.active)}
                                            onChange={e => setApiKeyForm(p => ({ ...p, active: e.target.value === 'true' }))}>
                                        <option value="true">활성</option>
                                        <option value="false">비활성</option>
                                    </select>
                                </div>
                                {apiKeyError && (
                                    <div style={{ background: '#fee2e2', color: '#991b1b', padding: '10px 14px', borderRadius: 8, fontSize: 13, marginBottom: 12 }}>{apiKeyError}</div>
                                )}
                                <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                                    {editingApiKeyId !== null && (
                                        <button onClick={handleApiKeyEditCancel}
                                                style={{ background: '#f4f4f8', color: '#666', border: 'none', borderRadius: 8, padding: '10px 20px', fontSize: 14, cursor: 'pointer' }}>취소</button>
                                    )}
                                    <button onClick={() => { handleApiKeyEditCancel(); setApiKeyTarget(null); }}
                                            style={{ background: '#f4f4f8', color: '#666', border: 'none', borderRadius: 8, padding: '10px 20px', fontSize: 14, cursor: 'pointer' }}>닫기</button>
                                    <button onClick={handleApiKeySave}
                                            style={{ background: editingApiKeyId !== null ? 'linear-gradient(135deg, #d97706, #f59e0b)' : 'linear-gradient(135deg, #1E6FFF, #4f8eff)', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 24px', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>
                                        {editingApiKeyId !== null ? '수정 저장' : '추가'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

            </main>
        </div>
    );
}