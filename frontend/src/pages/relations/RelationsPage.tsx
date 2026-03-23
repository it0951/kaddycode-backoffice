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
        parentGroupCode: GROUP_PAIRS[0].parentGroup, parentCode: '',
        childGroupCode: GROUP_PAIRS[0].childGroup, childCode: '',
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    useEffect(() => { loadGroups(); }, []);
    useEffect(() => { loadRelations(); }, [selectedPair]);
    useEffect(() => { if (groups.length > 0) { loadParentCodes(); loadChildCodes(); } }, [selectedPair, groups]);

    const loadGroups = async () => {
        try { const res = await codeGroupApi.getAll(); setGroups(res.data.map((g: any) => ({ id: g.id, groupCode: g.groupCode, groupName: g.groupName }))); } catch {}
    };
    const loadRelations = async () => {
        try { const data = await codeRelationApi.getByGroupRelation(selectedPair.parentGroup, selectedPair.childGroup); setRelations(data); } catch {}
    };
    const loadParentCodes = async () => {
        const g = groups.find(g => g.groupCode === selectedPair.parentGroup);
        if (!g) return;
        try { const res = await codeApi.getByGroupId(g.id); setParentCodes(res.data.map((c: any) => ({ code: c.code, codeName: c.codeName }))); } catch {}
    };
    const loadChildCodes = async () => {
        const g = groups.find(g => g.groupCode === selectedPair.childGroup);
        if (!g) return;
        try { const res = await codeApi.getByGroupId(g.id); setChildCodes(res.data.map((c: any) => ({ code: c.code, codeName: c.codeName }))); } catch {}
    };
    const handlePairChange = (pair: typeof GROUP_PAIRS[0]) => {
        setSelectedPair(pair);
        setForm({ parentGroupCode: pair.parentGroup, parentCode: '', childGroupCode: pair.childGroup, childCode: '' });
        setError('');
    };
    const handleCreate = async () => {
        if (!form.parentCode || !form.childCode) { setError('부모 코드와 자식 코드를 모두 선택하세요.'); return; }
        setLoading(true); setError('');
        try { await codeRelationApi.create(form); setForm(f => ({ ...f, parentCode: '', childCode: '' })); await loadRelations(); }
        catch (e: any) { setError(e.response?.data?.message || '등록 실패'); }
        finally { setLoading(false); }
    };
    const handleDelete = async (id: number) => {
        if (!confirm('이 관계를 삭제하시겠습니까?')) return;
        try { await codeRelationApi.delete(id); await loadRelations(); } catch {}
    };

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: '#f4f6fb', overflow: 'hidden', fontFamily: "'Pretendard', 'Noto Sans KR', sans-serif" }}>
            <Sidebar />
            <main style={{ flex: 1, padding: '32px 36px', overflowY: 'auto', minWidth: 0 }}>
                {/* 헤더 */}
                <div style={{ marginBottom: 24 }}>
                    <h1 style={{ fontSize: 24, fontWeight: 800, color: '#0f172a', margin: '0 0 4px', letterSpacing: '-0.3px' }}>코드 계층 관계 관리</h1>
                    <p style={{ color: '#94a3b8', fontSize: 14, margin: 0 }}>코드 간 부모-자식 관계를 설정합니다.</p>
                </div>

                {/* 관계 유형 탭 */}
                <div style={{ display: 'flex', gap: 8, marginBottom: 24, flexWrap: 'wrap' }}>
                    {GROUP_PAIRS.map(pair => (
                        <button key={pair.label} onClick={() => handlePairChange(pair)} style={{
                            padding: '8px 18px', borderRadius: 20, border: 'none', cursor: 'pointer',
                            fontWeight: selectedPair.label === pair.label ? 700 : 400, fontSize: 13,
                            background: selectedPair.label === pair.label ? '#1E6FFF' : '#f0f4ff',
                            color: selectedPair.label === pair.label ? '#fff' : '#444',
                            boxShadow: selectedPair.label === pair.label ? '0 2px 8px rgba(30,111,255,0.3)' : 'none',
                            transition: 'all 0.2s',
                        }}>{pair.label}</button>
                    ))}
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: 24, alignItems: 'start' }}>
                    {/* 등록 폼 */}
                    <div style={{ background: '#fff', borderRadius: 16, padding: 24, boxShadow: '0 1px 12px rgba(30,111,255,0.06)', border: '1px solid #f1f5f9' }}>
                        <h3 style={{ margin: '0 0 20px', fontSize: 16, fontWeight: 700, color: '#0f172a' }}>관계 등록</h3>

                        <div style={{ marginBottom: 16 }}>
                            <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#475569', marginBottom: 7 }}>
                                {selectedPair.label.split('→')[0].trim()} (부모)
                            </label>
                            <select value={form.parentCode} onChange={e => setForm(f => ({ ...f, parentCode: e.target.value }))}
                                    style={{ width: '100%', padding: '11px 14px', borderRadius: 10, border: '1.5px solid #e2e8f0', fontSize: 14, outline: 'none', background: '#fafbff', color: '#0f172a', boxSizing: 'border-box' }}>
                                <option value=''>선택하세요</option>
                                {parentCodes.map(c => <option key={c.code} value={c.code}>{c.codeName} ({c.code})</option>)}
                            </select>
                        </div>

                        <div style={{ textAlign: 'center', margin: '10px 0', fontSize: 18, color: '#1E6FFF', fontWeight: 700 }}>↓</div>

                        <div style={{ marginBottom: 20 }}>
                            <label style={{ display: 'block', fontSize: 13, fontWeight: 700, color: '#475569', marginBottom: 7 }}>
                                {selectedPair.label.split('→')[1].trim()} (자식)
                            </label>
                            <select value={form.childCode} onChange={e => setForm(f => ({ ...f, childCode: e.target.value }))}
                                    style={{ width: '100%', padding: '11px 14px', borderRadius: 10, border: '1.5px solid #e2e8f0', fontSize: 14, outline: 'none', background: '#fafbff', color: '#0f172a', boxSizing: 'border-box' }}>
                                <option value=''>선택하세요</option>
                                {childCodes.map(c => <option key={c.code} value={c.code}>{c.codeName} ({c.code})</option>)}
                            </select>
                        </div>

                        {error && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', background: '#fff1f0', border: '1px solid #ffd6d6', borderRadius: 10, color: '#ff4d4f', fontSize: 13, marginBottom: 16 }}>
                                ⚠️ {error}
                            </div>
                        )}

                        <button onClick={handleCreate} disabled={loading} style={{
                            width: '100%', padding: '13px', borderRadius: 12, border: 'none',
                            background: loading ? '#aaa' : 'linear-gradient(135deg, #1E6FFF 0%, #4F8FFF 100%)',
                            color: '#fff', fontWeight: 700, fontSize: 14,
                            cursor: loading ? 'not-allowed' : 'pointer',
                            boxShadow: loading ? 'none' : '0 4px 16px rgba(30,111,255,0.3)',
                        }}>
                            {loading ? '등록 중...' : '+ 관계 등록'}
                        </button>
                    </div>

                    {/* 관계 목록 */}
                    <div style={{ background: '#fff', borderRadius: 16, boxShadow: '0 1px 12px rgba(30,111,255,0.06)', overflow: 'hidden', border: '1px solid #f1f5f9' }}>
                        <div style={{ padding: '20px 24px', borderBottom: '1px solid #f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                            <h3 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#0f172a' }}>
                                {selectedPair.label} 관계 목록
                            </h3>
                            <span style={{ background: '#EEF4FF', color: '#1E6FFF', borderRadius: 20, padding: '3px 12px', fontSize: 13, fontWeight: 600 }}>
                                총 {relations.length}건
                            </span>
                        </div>

                        {relations.length === 0 ? (
                            <div style={{ textAlign: 'center', padding: '60px 0', color: '#94a3b8' }}>
                                <div style={{ fontSize: 40, marginBottom: 12 }}>🔗</div>
                                <p style={{ fontSize: 14, margin: 0 }}>등록된 관계가 없습니다</p>
                            </div>
                        ) : (
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                <tr style={{ background: '#f8f9ff', borderBottom: '2px solid #e8ecff' }}>
                                    {['부모 그룹', '부모 코드', '', '자식 그룹', '자식 코드', '등록일', '관리'].map(h => (
                                        <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 12, color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{h}</th>
                                    ))}
                                </tr>
                                </thead>
                                <tbody>
                                {relations.map((r, idx) => (
                                    <tr key={r.id} style={{ borderBottom: '1px solid #f0f2ff', background: idx % 2 === 0 ? '#fff' : '#fafbff' }}>
                                        <td style={{ padding: '12px 16px' }}>
                                            <span style={{ background: '#EEF4FF', color: '#1E6FFF', borderRadius: 12, padding: '2px 10px', fontSize: 12, fontWeight: 600 }}>{r.parentGroupName || r.parentGroupCode}</span>
                                        </td>
                                        <td style={{ padding: '12px 16px', fontSize: 13, color: '#334155', fontWeight: 500 }}>{r.parentCodeName || r.parentCode}</td>
                                        <td style={{ padding: '12px 16px', textAlign: 'center', color: '#1E6FFF', fontWeight: 700, fontSize: 16 }}>→</td>
                                        <td style={{ padding: '12px 16px' }}>
                                            <span style={{ background: '#f5f0ff', color: '#7c3aed', borderRadius: 12, padding: '2px 10px', fontSize: 12, fontWeight: 600 }}>{r.childGroupName || r.childGroupCode}</span>
                                        </td>
                                        <td style={{ padding: '12px 16px', fontSize: 13, color: '#334155', fontWeight: 500 }}>{r.childCodeName || r.childCode}</td>
                                        <td style={{ padding: '12px 16px', fontSize: 12, color: '#94a3b8' }}>{r.createdAt?.slice(0, 10)}</td>
                                        <td style={{ padding: '12px 16px' }}>
                                            <button onClick={() => handleDelete(r.id)} style={{ padding: '4px 12px', borderRadius: 8, border: '1px solid #ffd6d6', background: '#fff5f5', color: '#e17055', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>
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