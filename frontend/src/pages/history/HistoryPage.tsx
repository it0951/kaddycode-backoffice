import { useState, useEffect } from 'react';
import { historyApi } from '../../services/historyApi';
import type { ChatHistoryItem, HistoryStats, HistoryFilter } from '../../services/historyApi';
import type { PageResult } from '../../services/types';
import Sidebar from '../../components/common/Sidebar';
import SearchBar from '../../components/common/SearchBar';
import Pagination from '../../components/common/Pagination';

const FILTERS: { key: HistoryFilter; label: string; icon: string }[] = [
    { key: 'all', label: '전체', icon: '📋' },
    { key: 'slow', label: '느린 응답', icon: '🐢' },
    { key: 'cache', label: '캐시 히트', icon: '⚡' },
    { key: 'error', label: '오류 발생', icon: '🔴' },
    { key: 'token', label: '토큰 다수', icon: '📊' },
];

export default function HistoryPage() {
    const [filter, setFilter] = useState<HistoryFilter>('all');
    const [keyword, setKeyword] = useState('');
    const [page, setPage] = useState(0);
    const [size, setSize] = useState(20);
    const [pageData, setPageData] = useState<PageResult<ChatHistoryItem>>({ content: [], page: 0, size: 20, totalElements: 0, totalPages: 0, first: true, last: true });
    const [stats, setStats] = useState<HistoryStats | null>(null);
    const [loading, setLoading] = useState(false);
    const [selected, setSelected] = useState<ChatHistoryItem | null>(null);
    const tenantId = 1;

    useEffect(() => { fetchHistory(); }, [filter, keyword, page, size]);

    const fetchHistory = async () => {
        setLoading(true);
        try {
            const res = await historyApi.getHistoryPaged(tenantId, filter, keyword, page, size);
            setPageData(res.page);
            setStats(res.stats);
        } catch (e) { console.error(e); }
        finally { setLoading(false); }
    };

    const handleSearch = (kw: string) => { setPage(0); setKeyword(kw); };
    const handleFilter = (f: HistoryFilter) => { setFilter(f); setPage(0); };

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: '#f4f6fb', overflow: 'hidden', fontFamily: "'Pretendard', 'Noto Sans KR', sans-serif" }}>
            <Sidebar />
            <main style={{ flex: 1, padding: '32px 36px', overflowY: 'auto', minWidth: 0 }}>
                <div style={{ marginBottom: 24 }}>
                    <h1 style={{ fontSize: 24, fontWeight: 800, color: '#0f172a', margin: '0 0 4px', letterSpacing: '-0.3px' }}>AI 질문 이력 / 성능 조회</h1>
                    <p style={{ color: '#94a3b8', fontSize: 14, margin: 0 }}>AI 질문·응답 이력을 모니터링하고 응답시간·오류·캐시를 분석합니다.</p>
                </div>

                {/* 통계 카드 */}
                {stats && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 16, marginBottom: 24 }}>
                        {[
                            { label: '전체 질문', value: stats.total.toLocaleString(), color: '#1E6FFF', bg: '#EEF4FF' },
                            { label: '캐시 히트', value: stats.cacheHitCount.toLocaleString(), color: '#00b894', bg: '#e8f8f5' },
                            { label: '캐시 히트율', value: `${stats.cacheHitRate}%`, color: '#6c5ce7', bg: '#f0eeff' },
                            { label: '오류 발생', value: stats.errorCount.toLocaleString(), color: '#e17055', bg: '#fff0ee' },
                        ].map(card => (
                            <div key={card.label} style={{ background: card.bg, borderRadius: 12, padding: 20, borderLeft: `4px solid ${card.color}`, boxShadow: '0 1px 12px rgba(30,111,255,0.06)' }}>
                                <div style={{ fontSize: 13, color: '#666', marginBottom: 8 }}>{card.label}</div>
                                <div style={{ fontSize: 28, fontWeight: 700, color: card.color }}>{card.value}</div>
                            </div>
                        ))}
                    </div>
                )}

                {/* 필터 탭 + 검색 */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20, flexWrap: 'wrap', gap: 12 }}>
                    <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        {FILTERS.map(f => (
                            <button key={f.key} onClick={() => handleFilter(f.key)} style={{
                                padding: '8px 16px', borderRadius: 20, border: 'none', cursor: 'pointer',
                                fontWeight: filter === f.key ? 700 : 400, fontSize: 13,
                                background: filter === f.key ? '#1E6FFF' : '#f0f4ff',
                                color: filter === f.key ? '#fff' : '#444',
                                boxShadow: filter === f.key ? '0 2px 8px rgba(30,111,255,0.3)' : 'none',
                            }}>{f.icon} {f.label}</button>
                        ))}
                    </div>
                    <SearchBar placeholder="질문 내용, 모델명 검색..." onSearch={handleSearch} />
                </div>

                {/* 테이블 */}
                <div style={{ background: '#fff', borderRadius: 16, boxShadow: '0 1px 12px rgba(30,111,255,0.06)', overflow: 'hidden', border: '1px solid #f1f5f9' }}>
                    {loading ? (
                        <div style={{ textAlign: 'center', padding: 60, color: '#888' }}>로딩 중...</div>
                    ) : pageData.content.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: 60, color: '#888' }}>데이터가 없습니다.</div>
                    ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                            <tr style={{ background: '#f8f9ff', borderBottom: '2px solid #e8ecff' }}>
                                {['#', '사용자', '질문', '모델', '응답시간', '토큰', '캐시', '출처', '오류'].map(h => (
                                    <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: 12, color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{h}</th>
                                ))}
                            </tr>
                            </thead>
                            <tbody>
                            {pageData.content.map((item, idx) => (
                                <tr key={item.id} onClick={() => setSelected(item)}
                                    style={{ borderBottom: '1px solid #f0f2ff', cursor: 'pointer', background: selected?.id === item.id ? '#f0f7ff' : idx % 2 === 0 ? '#fff' : '#fafbff' }}
                                    onMouseEnter={e => (e.currentTarget.style.background = '#e8f0ff')}
                                    onMouseLeave={e => (e.currentTarget.style.background = selected?.id === item.id ? '#f0f7ff' : idx % 2 === 0 ? '#fff' : '#fafbff')}>
                                    <td style={{ padding: '12px 16px', fontSize: 13, color: '#999' }}>{item.id}</td>
                                    <td style={{ padding: '12px 16px', fontSize: 12, maxWidth: 120, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.userId}</td>
                                    <td style={{ padding: '12px 16px', fontSize: 13, maxWidth: 250 }}>
                                        <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.userMessage}</div>
                                    </td>
                                    <td style={{ padding: '12px 16px', fontSize: 12, color: '#1E6FFF' }}>{item.model}</td>
                                    <td style={{ padding: '12px 16px', fontSize: 13 }}>
                                        {item.responseTimeMs != null
                                            ? <span style={{ color: item.responseTimeMs > 5000 ? '#e17055' : item.responseTimeMs > 2000 ? '#f39c12' : '#00b894', fontWeight: 600 }}>{item.responseTimeMs.toLocaleString()}ms</span>
                                            : <span style={{ color: '#ccc' }}>-</span>}
                                    </td>
                                    <td style={{ padding: '12px 16px', fontSize: 13 }}>{item.tokenCount != null ? item.tokenCount.toLocaleString() : <span style={{ color: '#ccc' }}>-</span>}</td>
                                    <td style={{ padding: '12px 16px' }}>
                                        <span style={{ padding: '2px 8px', borderRadius: 10, fontSize: 11, fontWeight: 600, background: item.cacheHit ? '#e8f8f5' : '#f5f5f5', color: item.cacheHit ? '#00b894' : '#999' }}>
                                            {item.cacheHit ? '⚡HIT' : 'MISS'}
                                        </span>
                                    </td>
                                    {/* 출처 셀 — 신규 추가 */}
                                    <td style={{ padding: '12px 16px' }}>
                                        {item.responseSource
                                            ? <span style={{
                                                padding: '2px 8px', borderRadius: 10, fontSize: 11, fontWeight: 600,
                                                background: item.responseSource === 'QA_CACHE' ? '#fff8e1' : '#f0f4ff',
                                                color: item.responseSource === 'QA_CACHE' ? '#f39c12' : '#6c7de0'
                                            }}>
                                                {item.responseSource === 'QA_CACHE' ? '💾 캐시' : '🤖 AI'}
                                              </span>
                                            : <span style={{ color: '#ccc', fontSize: 11 }}>-</span>}
                                    </td>
                                    <td style={{ padding: '12px 16px' }}>
                                        {item.error && <span style={{ padding: '2px 8px', borderRadius: 10, fontSize: 11, fontWeight: 600, background: '#fff0ee', color: '#e17055' }}>🔴 오류</span>}
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    )}
                    <div style={{ padding: '0 16px' }}>
                        <Pagination page={page} totalPages={pageData.totalPages} totalElements={pageData.totalElements}
                                    size={size} onPageChange={setPage} onSizeChange={s => { setSize(s); setPage(0); }} />
                    </div>
                </div>

                {/* 상세 모달 */}
                {selected && (
                    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }} onClick={() => setSelected(null)}>
                        <div style={{ background: '#fff', borderRadius: 16, padding: 32, maxWidth: 700, width: '90%', maxHeight: '80vh', overflowY: 'auto', boxShadow: '0 8px 40px rgba(0,0,0,0.2)' }} onClick={e => e.stopPropagation()}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
                                <h2 style={{ margin: 0, fontSize: 18, color: '#1a1a2e' }}>상세 내용 #{selected.id}</h2>
                                <button onClick={() => setSelected(null)} style={{ border: 'none', background: 'none', fontSize: 20, cursor: 'pointer', color: '#888' }}>✕</button>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: 20 }}>
                                {[
                                    ['사용자', selected.userId],
                                    ['모델', selected.model],
                                    ['응답시간', selected.responseTimeMs != null ? `${selected.responseTimeMs.toLocaleString()}ms` : '-'],
                                    ['토큰 수', selected.tokenCount != null ? selected.tokenCount.toLocaleString() : '-'],
                                    ['캐시 히트', selected.cacheHit ? '⚡HIT' : 'MISS'],
                                    ['오류', selected.error ? `🔴 ${selected.errorMessage}` : '없음'],
                                    ['생성일시', selected.createdAt],
                                    // ── 26일차 추가 ──
                                    ['출처', selected.responseSource === 'QA_CACHE' ? '💾 캐시' : selected.responseSource === 'AI_DIRECT' ? '🤖 AI' : '-'],
                                    ['프로바이더', selected.provider ?? '-'],
                                    ...(selected.cachedQuestion ? [['매칭된 원본 질문', selected.cachedQuestion]] : []),
                                ].map(([label, value]) => (
                                    <div key={label} style={{ background: '#f8f9ff', borderRadius: 8, padding: 12 }}>
                                        <div style={{ fontSize: 11, color: '#888', marginBottom: 4 }}>{label}</div>
                                        <div style={{ fontSize: 13, fontWeight: 600, color: '#333', wordBreak: 'break-all' }}>{value}</div>
                                    </div>
                                ))}
                            </div>
                            <div style={{ marginBottom: 16 }}>
                                <div style={{ fontSize: 13, fontWeight: 700, color: '#1E6FFF', marginBottom: 8 }}>사용자 질문</div>
                                <div style={{ background: '#f0f7ff', borderRadius: 8, padding: 16, fontSize: 14, lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{selected.userMessage}</div>
                            </div>
                            <div>
                                <div style={{ fontSize: 13, fontWeight: 700, color: '#00b894', marginBottom: 8 }}>AI 응답</div>
                                <div style={{ background: '#f0fff8', borderRadius: 8, padding: 16, fontSize: 14, lineHeight: 1.6, whiteSpace: 'pre-wrap', maxHeight: 300, overflowY: 'auto' }}>{selected.assistantMessage}</div>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}