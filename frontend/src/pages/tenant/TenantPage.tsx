import { useEffect, useState } from 'react';
import Sidebar from '../../components/common/Sidebar';
import { tenantApi } from '../../services/tenantApi';
import type { Tenant, CreateTenantRequest } from '../../services/tenantApi';

export default function TenantPage() {
    const [tenants, setTenants] = useState<Tenant[]>([]);
    const [loading, setLoading] = useState(true);
    const [showModal, setShowModal] = useState(false);
    const [copiedKey, setCopiedKey] = useState<string | null>(null);
    const [form, setForm] = useState<CreateTenantRequest>({
        name: '',
        aiProvider: 'OLLAMA',
        aiModel: 'qwen2.5-coder:14b',
        internalServerUrl: 'http://localhost:8081',
    });

    useEffect(() => { fetchTenants(); }, []);

    const fetchTenants = async () => {
        try {
            const res = await tenantApi.getAll();
            setTenants(res.data);
        } finally {
            setLoading(false);
        }
    };

    const handleCreate = async () => {
        if (!form.name.trim()) return;
        await tenantApi.create(form);
        setShowModal(false);
        setForm({ name: '', aiProvider: 'OLLAMA', aiModel: 'qwen2.5-coder:14b', internalServerUrl: 'http://localhost:8081' });
        fetchTenants();
    };

    const handleToggleActive = async (t: Tenant) => {
        await tenantApi.update(t.id, { active: !t.active });
        fetchTenants();
    };

    const handleRegenerateKey = async (t: Tenant) => {
        if (!confirm(`"${t.name}" API 키를 재발급하시겠습니까?\n기존 키는 즉시 무효화됩니다.`)) return;
        await tenantApi.regenerateKey(t.id);
        fetchTenants();
    };

    const handleDelete = async (t: Tenant) => {
        if (!confirm(`"${t.name}" 테넌트를 삭제하시겠습니까?`)) return;
        await tenantApi.delete(t.id);
        fetchTenants();
    };

    const handleCopyKey = (key: string) => {
        navigator.clipboard.writeText(key);
        setCopiedKey(key);
        setTimeout(() => setCopiedKey(null), 2000);
    };

    const providerColor: Record<string, string> = {
        OLLAMA: '#6366f1',
        OPENAI: '#10a37f',
        CLAUDE: '#d97706',
        GEMINI: '#3b82f6',
    };

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: 'linear-gradient(135deg, #f0f4ff 0%, #e8eeff 100%)' }}>
            <Sidebar />
            <main style={{ flex: 1, padding: '32px' }}>
                {/* Header */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
                    <div>
                        <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#1a1a2e', margin: 0 }}>테넌트 관리</h1>
                        <p style={{ color: '#666', marginTop: '4px', fontSize: '14px' }}>클라이언트 조직별 API 키 및 AI 설정 관리</p>
                    </div>
                    <button onClick={() => setShowModal(true)} style={{
                        background: 'linear-gradient(135deg, #1E6FFF, #4f8eff)',
                        color: '#fff', border: 'none', borderRadius: '10px',
                        padding: '10px 20px', fontSize: '14px', fontWeight: 600,
                        cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px'
                    }}>
                        + 테넌트 추가
                    </button>
                </div>

                {/* Stats */}
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '24px' }}>
                    {[
                        { label: '전체 테넌트', value: tenants.length, color: '#1E6FFF' },
                        { label: '활성 테넌트', value: tenants.filter(t => t.active).length, color: '#10b981' },
                        { label: '비활성 테넌트', value: tenants.filter(t => !t.active).length, color: '#f59e0b' },
                    ].map(s => (
                        <div key={s.label} style={{
                            background: '#fff', borderRadius: '12px', padding: '20px',
                            boxShadow: '0 2px 8px rgba(0,0,0,0.06)'
                        }}>
                            <div style={{ fontSize: '28px', fontWeight: 700, color: s.color }}>{s.value}</div>
                            <div style={{ fontSize: '13px', color: '#888', marginTop: '4px' }}>{s.label}</div>
                        </div>
                    ))}
                </div>

                {/* Table */}
                <div style={{ background: '#fff', borderRadius: '16px', boxShadow: '0 2px 12px rgba(0,0,0,0.06)', overflow: 'auto' }}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', minWidth: '900px' }}>
                        <thead>
                        <tr style={{ background: '#f8f9ff', borderBottom: '1px solid #e8eeff' }}>
                            {['테넌트명', 'API Key', 'AI 프로바이더', '모델', 'Internal Server', '상태', '관리'].map(h => (
                                <th key={h} style={{ padding: '14px 16px', textAlign: 'left', fontSize: '12px', fontWeight: 600, color: '#888', whiteSpace: 'nowrap' }}>{h}</th>
                            ))}
                        </tr>
                        </thead>
                        <tbody>
                        {loading ? (
                            <tr><td colSpan={7} style={{ textAlign: 'center', padding: '40px', color: '#aaa' }}>불러오는 중...</td></tr>
                        ) : tenants.length === 0 ? (
                            <tr><td colSpan={7} style={{ textAlign: 'center', padding: '40px', color: '#aaa' }}>등록된 테넌트가 없습니다</td></tr>
                        ) : tenants.map(t => (
                            <tr key={t.id} style={{ borderBottom: '1px solid #f0f0f0', transition: 'background 0.15s' }}
                                onMouseEnter={e => (e.currentTarget.style.background = '#fafbff')}
                                onMouseLeave={e => (e.currentTarget.style.background = '')}>
                                <td style={{ padding: '14px 16px', fontWeight: 600, color: '#1a1a2e', fontSize: '14px', whiteSpace: 'nowrap' }}>{t.name}</td>
                                <td style={{ padding: '14px 16px' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                        <code style={{ fontSize: '11px', background: '#f4f4f8', padding: '3px 8px', borderRadius: '6px', color: '#444', fontFamily: 'monospace', whiteSpace: 'nowrap' }}>
                                            {t.apiKey.substring(0, 16)}...
                                        </code>
                                        <button onClick={() => handleCopyKey(t.apiKey)} style={{
                                            background: copiedKey === t.apiKey ? '#10b981' : '#e8eeff',
                                            color: copiedKey === t.apiKey ? '#fff' : '#1E6FFF',
                                            border: 'none', borderRadius: '6px', padding: '3px 8px',
                                            fontSize: '11px', cursor: 'pointer', fontWeight: 600,
                                            whiteSpace: 'nowrap'
                                        }}>
                                            {copiedKey === t.apiKey ? '✓ 복사됨' : '복사'}
                                        </button>
                                    </div>
                                </td>
                                <td style={{ padding: '14px 16px' }}>
                                        <span style={{
                                            background: `${providerColor[t.aiProvider] || '#888'}18`,
                                            color: providerColor[t.aiProvider] || '#888',
                                            padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 600,
                                            whiteSpace: 'nowrap'
                                        }}>{t.aiProvider}</span>
                                </td>
                                <td style={{ padding: '14px 16px', fontSize: '13px', color: '#555', whiteSpace: 'nowrap' }}>{t.aiModel}</td>
                                <td style={{ padding: '14px 16px', fontSize: '12px', color: '#888', whiteSpace: 'nowrap' }}>{t.internalServerUrl || '-'}</td>
                                <td style={{ padding: '14px 16px' }}>
                                        <span style={{
                                            background: t.active ? '#d1fae5' : '#fee2e2',
                                            color: t.active ? '#065f46' : '#991b1b',
                                            padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 600,
                                            whiteSpace: 'nowrap'
                                        }}>{t.active ? '활성' : '비활성'}</span>
                                </td>
                                <td style={{ padding: '14px 16px' }}>
                                    <div style={{ display: 'flex', gap: '6px' }}>
                                        <button onClick={() => handleToggleActive(t)} style={{
                                            background: t.active ? '#fff3cd' : '#d1fae5',
                                            color: t.active ? '#856404' : '#065f46',
                                            border: 'none', borderRadius: '6px', padding: '4px 10px',
                                            fontSize: '12px', cursor: 'pointer', fontWeight: 500,
                                            whiteSpace: 'nowrap'
                                        }}>{t.active ? '비활성화' : '활성화'}</button>
                                        <button onClick={() => handleRegenerateKey(t)} style={{
                                            background: '#e8eeff', color: '#1E6FFF',
                                            border: 'none', borderRadius: '6px', padding: '4px 10px',
                                            fontSize: '12px', cursor: 'pointer', fontWeight: 500,
                                            whiteSpace: 'nowrap'
                                        }}>키 재발급</button>
                                        <button onClick={() => handleDelete(t)} style={{
                                            background: '#fee2e2', color: '#991b1b',
                                            border: 'none', borderRadius: '6px', padding: '4px 10px',
                                            fontSize: '12px', cursor: 'pointer', fontWeight: 500,
                                            whiteSpace: 'nowrap'
                                        }}>삭제</button>
                                    </div>
                                </td>
                            </tr>
                        ))}
                        </tbody>
                    </table>
                </div>

                {/* Modal */}
                {showModal && (
                    <div style={{
                        position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)',
                        display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
                    }}>
                        <div style={{
                            background: '#fff', borderRadius: '16px', padding: '32px',
                            width: '480px', boxShadow: '0 20px 60px rgba(0,0,0,0.2)'
                        }}>
                            <h2 style={{ margin: '0 0 24px', fontSize: '18px', fontWeight: 700, color: '#1a1a2e' }}>새 테넌트 추가</h2>
                            {[
                                { label: '테넌트명 *', key: 'name', type: 'text', placeholder: 'ex) acme-corp' },
                                { label: 'Internal Server URL', key: 'internalServerUrl', type: 'text', placeholder: 'http://localhost:8081' },
                                { label: 'AI 모델', key: 'aiModel', type: 'text', placeholder: 'qwen2.5-coder:14b' },
                            ].map(f => (
                                <div key={f.key} style={{ marginBottom: '16px' }}>
                                    <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#444', marginBottom: '6px' }}>{f.label}</label>
                                    <input
                                        type={f.type}
                                        placeholder={f.placeholder}
                                        value={(form as any)[f.key]}
                                        onChange={e => setForm(prev => ({ ...prev, [f.key]: e.target.value }))}
                                        style={{
                                            width: '100%', padding: '10px 12px', borderRadius: '8px',
                                            border: '1px solid #dde', fontSize: '14px',
                                            outline: 'none', boxSizing: 'border-box'
                                        }}
                                    />
                                </div>
                            ))}
                            <div style={{ marginBottom: '24px' }}>
                                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, color: '#444', marginBottom: '6px' }}>AI 프로바이더</label>
                                <select
                                    value={form.aiProvider}
                                    onChange={e => setForm(prev => ({ ...prev, aiProvider: e.target.value }))}
                                    style={{
                                        width: '100%', padding: '10px 12px', borderRadius: '8px',
                                        border: '1px solid #dde', fontSize: '14px', background: '#fff',
                                        outline: 'none', boxSizing: 'border-box' as const
                                    }}>
                                    <option value="OLLAMA">OLLAMA</option>
                                    <option value="OPENAI">OPENAI</option>
                                    <option value="CLAUDE">CLAUDE</option>
                                    <option value="GEMINI">GEMINI</option>
                                </select>
                            </div>
                            <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                                <button onClick={() => setShowModal(false)} style={{
                                    background: '#f4f4f8', color: '#666', border: 'none',
                                    borderRadius: '8px', padding: '10px 20px', fontSize: '14px', cursor: 'pointer'
                                }}>취소</button>
                                <button onClick={handleCreate} style={{
                                    background: 'linear-gradient(135deg, #1E6FFF, #4f8eff)',
                                    color: '#fff', border: 'none', borderRadius: '8px',
                                    padding: '10px 24px', fontSize: '14px', fontWeight: 600, cursor: 'pointer'
                                }}>생성</button>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
