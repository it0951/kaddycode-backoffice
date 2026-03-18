import { useEffect, useState } from 'react';
import Sidebar from '../../components/common/Sidebar';
import SearchBar from '../../components/common/SearchBar';
import Pagination from '../../components/common/Pagination';
import { tenantApi } from '../../services/tenantApi';
import type { Tenant, CreateTenantRequest } from '../../services/tenantApi';
import type { PageResult } from '../../services/types';

const INIT_FORM: CreateTenantRequest = {
    name: '', aiProvider: 'OLLAMA', aiModel: 'qwen2.5-coder:14b', internalServerUrl: 'http://localhost:8081',
};
const PROVIDER_COLOR: Record<string, string> = {
    OLLAMA: '#6366f1', OPENAI: '#10a37f', CLAUDE: '#d97706', GEMINI: '#3b82f6',
};

export default function TenantPage() {
    const [data, setData] = useState<PageResult<Tenant>>({ content: [], page: 0, size: 10, totalElements: 0, totalPages: 0, first: true, last: true });
    const [keyword, setKeyword] = useState('');
    const [page, setPage] = useState(0);
    const [size, setSize] = useState(10);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [copiedKey, setCopiedKey] = useState<string | null>(null);
    const [form, setForm] = useState<CreateTenantRequest>(INIT_FORM);

    useEffect(() => { fetch(); }, [page, size, keyword]);

    const fetch = async () => {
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
        setShowModal(false); setForm(INIT_FORM); fetch();
    };
    const handleToggle = async (t: Tenant) => { await tenantApi.update(t.id, { active: !t.active }); fetch(); };
    const handleRegen = async (t: Tenant) => {
        if (!confirm(`"${t.name}" API 키를 재발급하시겠습니까?\n기존 키는 즉시 만료됩니다.`)) return;
        await tenantApi.regenerateKey(t.id); fetch();
    };
    const handleDelete = async (t: Tenant) => {
        if (!confirm(`"${t.name}" 테넌트를 삭제하시겠습니까?`)) return;
        await tenantApi.delete(t.id); fetch();
    };
    const handleCopy = (key: string) => {
        navigator.clipboard.writeText(key); setCopiedKey(key);
        setTimeout(() => setCopiedKey(null), 2000);
    };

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
                        <div key={s.label} style={{
                            background: '#fff', borderRadius: 12, padding: 20,
                            boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
                        }}>
                            <div style={{ fontSize: 28, fontWeight: 700, color: s.color }}>{s.value}</div>
                            <div style={{ fontSize: 13, color: '#888', marginTop: 4 }}>{s.label}</div>
                        </div>
                    ))}
                </div>

                {/* 검색 */}
                <div style={{ marginBottom: 16 }}>
                    <SearchBar placeholder="테넌트명, AI 프로바이더, 모델 검색..." onSearch={handleSearch} />
                </div>

                {/* 테이블 */}
                <div style={{ background: '#fff', borderRadius: 16, boxShadow: '0 2px 12px rgba(0,0,0,0.06)', overflow: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: 900 }}>
                        <thead>
                        <tr style={{ background: '#f8f9ff', borderBottom: '1px solid #e8eeff' }}>
                            {['테넌트명', 'API Key', 'AI 프로바이더', '모델', 'Internal Server', '상태', '관리'].map(h => (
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
                                <td style={{ padding: '14px 16px', fontWeight: 600, color: '#1a1a2e', fontSize: 14, whiteSpace: 'nowrap' }}>{t.name}</td>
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
                                    <span style={{ background: `${PROVIDER_COLOR[t.aiProvider] || '#888'}18`, color: PROVIDER_COLOR[t.aiProvider] || '#888', padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>{t.aiProvider}</span>
                                </td>
                                <td style={{ padding: '14px 16px', fontSize: 13, color: '#555', whiteSpace: 'nowrap' }}>{t.aiModel}</td>
                                <td style={{ padding: '14px 16px', fontSize: 12, color: '#888', whiteSpace: 'nowrap' }}>{t.internalServerUrl || '-'}</td>
                                <td style={{ padding: '14px 16px' }}>
                                    <span style={{ background: t.active ? '#d1fae5' : '#fee2e2', color: t.active ? '#065f46' : '#991b1b', padding: '3px 10px', borderRadius: 20, fontSize: 12, fontWeight: 600 }}>
                                        {t.active ? '활성' : '비활성'}
                                    </span>
                                </td>
                                <td style={{ padding: '14px 16px' }}>
                                    <div style={{ display: 'flex', gap: 6 }}>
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

                {/* 페이지네이션 */}
                <Pagination page={page} totalPages={data.totalPages} totalElements={data.totalElements}
                            size={size} onPageChange={setPage} onSizeChange={s => { setSize(s); setPage(0); }} />

                {/* 모달 */}
                {showModal && (
                    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                        <div style={{ background: '#fff', borderRadius: 16, padding: 32, width: 480, boxShadow: '0 20px 60px rgba(0,0,0,0.2)' }}>
                            <h2 style={{ margin: '0 0 24px', fontSize: 18, fontWeight: 700, color: '#1a1a2e' }}>새 테넌트 추가</h2>
                            {[
                                { label: '테넌트명 *', key: 'name', placeholder: 'ex) acme-corp' },
                                { label: 'Internal Server URL', key: 'internalServerUrl', placeholder: 'http://localhost:8081' },
                                { label: 'AI 모델', key: 'aiModel', placeholder: 'qwen2.5-coder:14b' },
                            ].map(f => (
                                <div key={f.key} style={{ marginBottom: 16 }}>
                                    <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#444', marginBottom: 6 }}>{f.label}</label>
                                    <input type="text" placeholder={f.placeholder} value={(form as any)[f.key]}
                                           onChange={e => setForm(p => ({ ...p, [f.key]: e.target.value }))}
                                           style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid #dde', fontSize: 14, outline: 'none', boxSizing: 'border-box' }} />
                                </div>
                            ))}
                            <div style={{ marginBottom: 24 }}>
                                <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#444', marginBottom: 6 }}>AI 프로바이더</label>
                                <select value={form.aiProvider} onChange={e => setForm(p => ({ ...p, aiProvider: e.target.value }))}
                                        style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1px solid #dde', fontSize: 14, background: '#fff', outline: 'none', boxSizing: 'border-box' }}>
                                    {['OLLAMA', 'OPENAI', 'CLAUDE', 'GEMINI'].map(p => <option key={p} value={p}>{p}</option>)}
                                </select>
                            </div>
                            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
                                <button onClick={() => setShowModal(false)} style={{ background: '#f4f4f8', color: '#666', border: 'none', borderRadius: 8, padding: '10px 20px', fontSize: 14, cursor: 'pointer' }}>취소</button>
                                <button onClick={handleCreate} style={{ background: 'linear-gradient(135deg, #1E6FFF, #4f8eff)', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 24px', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>생성</button>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}