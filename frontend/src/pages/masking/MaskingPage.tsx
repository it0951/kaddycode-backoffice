import { useEffect, useState } from 'react';
import maskingApi from '../../services/maskingApi';
import type { MaskingRule, MaskingRuleRequest } from '../../services/maskingApi';

const EMPTY: MaskingRuleRequest = {
    name: '', pattern: '', replacement: '', description: '',
    enabled: true, priority: 0, ruleType: 'CUSTOM',
};

export default function MaskingPage() {
    const [rules, setRules] = useState<MaskingRule[]>([]);
    const [loading, setLoading] = useState(true);
    const [modal, setModal] = useState(false);
    const [editing, setEditing] = useState<MaskingRule | null>(null);
    const [form, setForm] = useState<MaskingRuleRequest>(EMPTY);
    const [testText, setTestText] = useState('');
    const [testResult, setTestResult] = useState<{ original: string; masked: string; appliedRules: number } | null>(null);
    const [testLoading, setTestLoading] = useState(false);
    const [error, setError] = useState('');

    const load = async () => {
        try { setRules(await maskingApi.getAllRules()); }
        catch { setError('목록 로드 실패'); }
        finally { setLoading(false); }
    };

    useEffect(() => { load(); }, []);

    const openCreate = () => { setEditing(null); setForm(EMPTY); setModal(true); };
    const openEdit = (r: MaskingRule) => {
        setEditing(r);
        setForm({ name: r.name, pattern: r.pattern, replacement: r.replacement,
            description: r.description ?? '', enabled: r.enabled, priority: r.priority, ruleType: r.ruleType });
        setModal(true);
    };

    const save = async () => {
        try {
            editing ? await maskingApi.updateRule(editing.id, form) : await maskingApi.createRule(form);
            setModal(false); load();
        } catch { setError('저장 실패'); }
    };

    const del = async (id: number) => {
        if (!confirm('삭제하시겠습니까?')) return;
        try { await maskingApi.deleteRule(id); load(); }
        catch { setError('삭제 실패'); }
    };

    const toggle = async (id: number) => {
        try { await maskingApi.toggleRule(id); load(); }
        catch { setError('상태 변경 실패'); }
    };

    const test = async () => {
        if (!testText.trim()) return;
        setTestLoading(true);
        try { setTestResult(await maskingApi.testMasking(testText)); }
        catch { setError('테스트 실패'); }
        finally { setTestLoading(false); }
    };

    const inp = (style?: object) => ({
        width: '100%', padding: '10px 14px', border: '1.5px solid #e0e7ff',
        borderRadius: 10, fontSize: 14, outline: 'none', boxSizing: 'border-box' as const, ...style
    });

    const btn = (bg: string, color: string, extra?: object) => ({
        padding: '10px 20px', background: bg, color, border: 'none',
        borderRadius: 10, cursor: 'pointer', fontWeight: 600, fontSize: 14, ...extra
    });

    return (
        <div style={{ minHeight: '100vh', background: '#f0f4ff', fontFamily: 'sans-serif' }}>
            <div style={{ background: 'linear-gradient(135deg,#1E6FFF,#6B4EFF)', padding: '28px 40px', color: '#fff' }}>
                <div style={{ maxWidth: 1100, margin: '0 auto' }}>
                    <h1 style={{ margin: 0, fontSize: 22, fontWeight: 700 }}>마스킹 규칙 관리</h1>
                    <p style={{ margin: '4px 0 0', opacity: 0.8, fontSize: 13 }}>코드 인덱싱 시 자동 적용되는 민감정보 마스킹 규칙을 관리합니다.</p>
                </div>
            </div>

            <div style={{ maxWidth: 1100, margin: '0 auto', padding: '28px 40px' }}>
                {error && (
                    <div style={{ background: '#fff0f0', border: '1px solid #ffcccc', borderRadius: 8, padding: '10px 14px', marginBottom: 16, color: '#c00', fontSize: 14 }}>
                        {error} <button onClick={() => setError('')} style={{ float: 'right', background: 'none', border: 'none', cursor: 'pointer', color: '#c00' }}>x</button>
                    </div>
                )}

                {/* 테스트 패널 */}
                <div style={{ background: '#fff', borderRadius: 16, padding: 24, marginBottom: 24, boxShadow: '0 2px 12px rgba(30,111,255,0.08)' }}>
                    <h2 style={{ margin: '0 0 14px', fontSize: 15, fontWeight: 600 }}>마스킹 테스트</h2>
                    <div style={{ display: 'flex', gap: 12 }}>
                        <textarea value={testText} onChange={e => setTestText(e.target.value)}
                                  placeholder="테스트할 텍스트 입력 (예: 주민번호 901215-1234567, 전화번호 010-1234-5678)"
                                  style={{ flex: 1, padding: '10px 14px', border: '1.5px solid #e0e7ff', borderRadius: 10, fontSize: 14, resize: 'vertical', minHeight: 72, outline: 'none' }} />
                        <button onClick={test} disabled={testLoading} style={btn('#1E6FFF', '#fff', { whiteSpace: 'nowrap' })}>
                            {testLoading ? '처리중...' : '테스트'}
                        </button>
                    </div>
                    {testResult && (
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginTop: 14 }}>
                            <div style={{ background: '#f8f9ff', borderRadius: 10, padding: '12px 14px' }}>
                                <div style={{ fontSize: 11, color: '#888', marginBottom: 4 }}>원본</div>
                                <div style={{ fontSize: 14, wordBreak: 'break-all' }}>{testResult.original}</div>
                            </div>
                            <div style={{ background: '#f0fff4', borderRadius: 10, padding: '12px 14px' }}>
                                <div style={{ fontSize: 11, color: '#888', marginBottom: 4 }}>
                                    마스킹 결과 <span style={{ color: '#1E6FFF', fontWeight: 600 }}>({testResult.appliedRules}개 규칙 적용)</span>
                                </div>
                                <div style={{ fontSize: 14, wordBreak: 'break-all' }}>{testResult.masked}</div>
                            </div>
                        </div>
                    )}
                </div>

                {/* 규칙 목록 */}
                <div style={{ background: '#fff', borderRadius: 16, padding: 24, boxShadow: '0 2px 12px rgba(30,111,255,0.08)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 18 }}>
                        <h2 style={{ margin: 0, fontSize: 15, fontWeight: 600 }}>규칙 목록 <span style={{ color: '#1E6FFF' }}>({rules.length})</span></h2>
                        <button onClick={openCreate} style={btn('#1E6FFF', '#fff')}>+ 규칙 추가</button>
                    </div>

                    {loading ? <div style={{ textAlign: 'center', padding: 32, color: '#888' }}>로딩중...</div> : (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                            {rules.map(r => (
                                <div key={r.id} style={{ display: 'grid', gridTemplateColumns: '180px 1fr 160px 80px 90px 120px', gap: 10, alignItems: 'center', padding: '12px 16px', background: r.enabled ? '#f8f9ff' : '#fafafa', borderRadius: 12, border: `1.5px solid ${r.enabled ? '#e0e7ff' : '#eee'}`, opacity: r.enabled ? 1 : 0.65 }}>
                                    <div>
                                        <div style={{ fontWeight: 600, fontSize: 13 }}>{r.name}</div>
                                        <div style={{ fontSize: 11, color: r.ruleType === 'AUTO' ? '#1E6FFF' : '#6B4EFF', marginTop: 2 }}>{r.ruleType}</div>
                                    </div>
                                    <div style={{ fontFamily: 'monospace', fontSize: 12, color: '#555', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.pattern}</div>
                                    <div style={{ fontFamily: 'monospace', fontSize: 12, color: '#888', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{r.replacement}</div>
                                    <div style={{ fontSize: 12, color: '#aaa', textAlign: 'center' }}>P{r.priority}</div>
                                    <button onClick={() => toggle(r.id)} style={{ padding: '5px 10px', background: r.enabled ? '#e8f5e9' : '#f5f5f5', color: r.enabled ? '#2e7d32' : '#888', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>
                                        {r.enabled ? '활성' : '비활성'}
                                    </button>
                                    <div style={{ display: 'flex', gap: 6 }}>
                                        <button onClick={() => openEdit(r)} style={{ padding: '5px 10px', background: '#f0f4ff', color: '#1E6FFF', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>수정</button>
                                        <button onClick={() => del(r.id)} style={{ padding: '5px 10px', background: '#fff0f0', color: '#e53935', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>삭제</button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* 모달 */}
            {modal && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.45)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
                    <div style={{ background: '#fff', borderRadius: 20, padding: 32, width: 500, maxHeight: '90vh', overflowY: 'auto' }}>
                        <h3 style={{ margin: '0 0 22px', fontSize: 17, fontWeight: 700 }}>{editing ? '규칙 수정' : '규칙 추가'}</h3>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
                            {([['규칙 이름', 'name', '예: 주민등록번호', false], ['패턴 (정규식)', 'pattern', '예: \\d{6}-[1-4]\\d{6}', true], ['대체 문자열', 'replacement', '예: ******-*******', true], ['설명', 'description', '규칙 설명', false]] as [string, keyof MaskingRuleRequest, string, boolean][]).map(([label, key, ph, mono]) => (
                                <div key={key}>
                                    <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#555', marginBottom: 5 }}>{label}</label>
                                    <input value={form[key] as string} onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                                           placeholder={ph} style={inp(mono ? { fontFamily: 'monospace' } : {})} />
                                </div>
                            ))}
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#555', marginBottom: 5 }}>우선순위</label>
                                    <input type="number" value={form.priority} onChange={e => setForm(f => ({ ...f, priority: +e.target.value }))} style={inp()} />
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#555', marginBottom: 5 }}>유형</label>
                                    <select value={form.ruleType} onChange={e => setForm(f => ({ ...f, ruleType: e.target.value as 'AUTO' | 'CUSTOM' }))} style={inp()}>
                                        <option value="CUSTOM">CUSTOM</option>
                                        <option value="AUTO">AUTO</option>
                                    </select>
                                </div>
                                <div>
                                    <label style={{ display: 'block', fontSize: 12, fontWeight: 600, color: '#555', marginBottom: 5 }}>활성화</label>
                                    <select value={form.enabled ? 'true' : 'false'} onChange={e => setForm(f => ({ ...f, enabled: e.target.value === 'true' }))} style={inp()}>
                                        <option value="true">활성</option>
                                        <option value="false">비활성</option>
                                    </select>
                                </div>
                            </div>
                        </div>
                        <div style={{ display: 'flex', gap: 10, marginTop: 24, justifyContent: 'flex-end' }}>
                            <button onClick={() => setModal(false)} style={btn('#f5f5f5', '#555')}>취소</button>
                            <button onClick={save} style={btn('#1E6FFF', '#fff')}>저장</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}