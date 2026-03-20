import { useEffect, useState } from 'react';
import Sidebar from '../../components/common/Sidebar';
import { codeRelationApi } from '../../services/codeRelationApi';
import type { CodeRelationDto, CodeRelationRequest } from '../../services/codeRelationApi';
import { codeGroupApi, codeApi } from '../../services/codeApi';

interface CodeGroupOption { id: number; groupCode: string; groupName: string; }
interface CodeOption { code: string; codeName: string; }

const GROUP_PAIRS = [
    { label: '회사 → 부서', parentGroup: 'COMPANY', childGroup: 'DEPARTMENT' },
    { label: '부서 → 프로젝트', parentGroup: 'DEPARTMENT', childGroup: 'PROJECT' },
    { label: 'AI Provider → AI Model', parentGroup: 'AI_PROVIDER', childGroup: 'AI_MODEL' },
];

export default function RelationsPage() {
    const [relations, setRelations] = useState<CodeRelationDto[]>([]);
    const [groups, setGroups] = useState<CodeGroupOption[]>([]);
    const [selectedPair, setSelectedPair] = useState(GROUP_PAIRS[0]);
    const [parentCodes, setParentCodes] = useState<CodeOption[]>([]);
    const [childCodes, setChildCodes] = useState<CodeOption[]>([]);
    const [form, setForm] = useState<CodeRelationRequest>({
        parentGroupCode: GROUP_PAIRS[0].parentGroup,
        parentCode: '',
        childGroupCode: GROUP_PAIRS[0].childGroup,
        childCode: '',
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => { loadGroups(); }, []);
    useEffect(() => { loadRelations(); }, [selectedPair]);
    useEffect(() => { if (groups.length > 0) { loadParentCodes(); loadChildCodes(); } }, [selectedPair, groups]);

    const loadGroups = async () => {
        try {
            const res = await codeGroupApi.getAll();
            setGroups(res.data.map(g => ({ id: g.id, groupCode: g.groupCode, groupName: g.groupName })));
        } catch {}
    };

    const loadRelations = async () => {
        try {
            const data = await codeRelationApi.getByGroupRelation(selectedPair.parentGroup, selectedPair.childGroup);
            setRelations(data);
        } catch {}
    };

    const loadParentCodes = async () => {
        const g = groups.find(g => g.groupCode === selectedPair.parentGroup);
        if (!g) return;
        try {
            const res = await codeApi.getByGroupId(g.id);
            setParentCodes(res.data.map(c => ({ code: c.code, codeName: c.codeName })));
        } catch {}
    };

    const loadChildCodes = async () => {
        const g = groups.find(g => g.groupCode === selectedPair.childGroup);
        if (!g) return;
        try {
            const res = await codeApi.getByGroupId(g.id);
            setChildCodes(res.data.map(c => ({ code: c.code, codeName: c.codeName })));
        } catch {}
    };

    const handlePairChange = (pair: typeof GROUP_PAIRS[0]) => {
        setSelectedPair(pair);
        setForm({ parentGroupCode: pair.parentGroup, parentCode: '', childGroupCode: pair.childGroup, childCode: '' });
        setError('');
    };

    const handleCreate = async () => {
        if (!form.parentCode || !form.childCode) { setError('부모 코드와 자식 코드를 모두 선택하세요.'); return; }
        setLoading(true); setError('');
        try {
            await codeRelationApi.create(form);
            setForm(f => ({ ...f, parentCode: '', childCode: '' }));
            await loadRelations();
        } catch (e: any) {
            setError(e.response?.data?.message || '등록 실패');
        } finally { setLoading(false); }
    };

    const handleDelete = async (id: number) => {
        if (!confirm('이 관계를 삭제하시겠습니까?')) return;
        try {
            await codeRelationApi.delete(id);
            await loadRelations();
        } catch {}
    };

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
            <Sidebar />
            <main style={{ flex: 1, padding: '32px', overflowY: 'auto' }}>
                <div style={{ marginBottom: 28 }}>
                    <h1 style={{ color: '#fff', fontSize: 26, fontWeight: 700, margin: 0 }}>코드 계층 관계 관리</h1>
                    <p style={{ color: 'rgba(255,255,255,0.75)', marginTop: 6, fontSize: 14 }}>
                        코드 간 부모-자식 관계를 설정합니다
                    </p>
                </div>

                {/* 관계 유형 탭 */}
                <div style={{ display: 'flex', gap: 10, marginBottom: 24 }}>
                    {GROUP_PAIRS.map(pair => (
                        <button key={pair.label} onClick={() => handlePairChange(pair)}
                                style={{
                                    padding: '8px 20px', borderRadius: 20, border: 'none', cursor: 'pointer',
                                    fontWeight: 600, fontSize: 13,
                                    background: selectedPair.label === pair.label ? '#1E6FFF' : 'rgba(255,255,255,0.2)',
                                    color: '#fff', transition: 'all 0.2s',
                                }}>
                            {pair.label}
                        </button>
                    ))}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '340px 1fr', gap: 24 }}>
                    {/* 등록 폼 */}
                    <div style={{ background: '#fff', borderRadius: 16, padding: 24, boxShadow: '0 4px 20px rgba(0,0,0,0.1)', height: 'fit-content' }}>
                        <h3 style={{ margin: '0 0 20px', fontSize: 16, fontWeight: 700, color: '#1a1a2e' }}>관계 등록</h3>

                        <div style={{ marginBottom: 16 }}>
                            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#666', marginBottom: 6 }}>
                                {selectedPair.label.split('→')[0].trim()} (부모)
                            </label>
                            <select value={form.parentCode}
                                    onChange={e => setForm(f => ({ ...f, parentCode: e.target.value }))}
                                    style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1.5px solid #e0e0e0', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}>
                                <option value=''>선택하세요</option>
                                {parentCodes.map(c => (
                                    <option key={c.code} value={c.code}>{c.codeName} ({c.code})</option>
                                ))}
                            </select>
                        </div>

                        <div style={{ textAlign: 'center', margin: '8px 0', fontSize: 20, color: '#1E6FFF' }}>↓</div>

                        <div style={{ marginBottom: 20 }}>
                            <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#666', marginBottom: 6 }}>
                                {selectedPair.label.split('→')[1].trim()} (자식)
                            </label>
                            <select value={form.childCode}
                                    onChange={e => setForm(f => ({ ...f, childCode: e.target.value }))}
                                    style={{ width: '100%', padding: '10px 12px', borderRadius: 8, border: '1.5px solid #e0e0e0', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}>
                                <option value=''>선택하세요</option>
                                {childCodes.map(c => (
                                    <option key={c.code} value={c.code}>{c.codeName} ({c.code})</option>
                                ))}
                            </select>
                        </div>

                        {error && <p style={{ color: '#e53935', fontSize: 13, marginBottom: 12 }}>{error}</p>}

                        <button onClick={handleCreate} disabled={loading}
                                style={{
                                    width: '100%', padding: '12px', borderRadius: 10, border: 'none',
                                    background: loading ? '#ccc' : '#1E6FFF', color: '#fff',
                                    fontWeight: 700, fontSize: 14, cursor: loading ? 'not-allowed' : 'pointer',
                                }}>
                            {loading ? '등록 중...' : '관계 등록'}
                        </button>
                    </div>

                    {/* 관계 목록 */}
                    <div style={{ background: '#fff', borderRadius: 16, padding: 24, boxShadow: '0 4px 20px rgba(0,0,0,0.1)' }}>
                        <h3 style={{ margin: '0 0 20px', fontSize: 16, fontWeight: 700, color: '#1a1a2e' }}>
                            {selectedPair.label} 관계 목록
                            <span style={{ marginLeft: 10, fontSize: 13, fontWeight: 400, color: '#888' }}>
                총 {relations.length}건
              </span>
                        </h3>

                        {relations.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '60px 0', color: '#bbb' }}>
                                <div style={{ fontSize: 40, marginBottom: 12 }}>🔗</div>
                                <p style={{ fontSize: 14 }}>등록된 관계가 없습니다</p>
                            </div>
                        ) : (
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                <tr style={{ background: '#f8f9fa' }}>
                                    {['부모 그룹', '부모 코드', '→', '자식 그룹', '자식 코드', '등록일', '삭제'].map(h => (
                                        <th key={h} style={thStyle}>{h}</th>
                                    ))}
                                </tr>
                                </thead>
                                <tbody>
                                {relations.map(r => (
                                    <tr key={r.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                                        <td style={tdStyle}><span style={badgeStyle('#e3f0ff', '#1E6FFF')}>{r.parentGroupName || r.parentGroupCode}</span></td>
                                        <td style={tdStyle}>{r.parentCodeName || r.parentCode}</td>
                                        <td style={{ ...tdStyle, textAlign: 'center', color: '#1E6FFF', fontWeight: 700 }}>→</td>
                                        <td style={tdStyle}><span style={badgeStyle('#f0e6ff', '#764ba2')}>{r.childGroupName || r.childGroupCode}</span></td>
                                        <td style={tdStyle}>{r.childCodeName || r.childCode}</td>
                                        <td style={{ ...tdStyle, color: '#aaa', fontSize: 12 }}>{r.createdAt?.slice(0, 10)}</td>
                                        <td style={tdStyle}>
                                            <button onClick={() => handleDelete(r.id)}
                                                    style={{ padding: '4px 12px', borderRadius: 6, border: '1px solid #ffcdd2', background: '#fff5f5', color: '#e53935', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>
                                                삭제
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </main>
        </div>
    );
}

const thStyle: React.CSSProperties = { padding: '10px 14px', textAlign: 'left', fontSize: 12, fontWeight: 700, color: '#666', borderBottom: '2px solid #e0e0e0' };
const tdStyle: React.CSSProperties = { padding: '12px 14px', fontSize: 14, color: '#333' };
const badgeStyle = (bg: string, color: string): React.CSSProperties => ({ background: bg, color, borderRadius: 12, padding: '2px 10px', fontSize: 12, fontWeight: 600 });