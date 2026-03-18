import { useState, useEffect } from 'react';
import { historyApi } from '../../services/historyApi';
import type { ChatHistoryItem, HistoryStats, HistoryFilter } from '../../services/historyApi';
import Sidebar from '../../components/common/Sidebar';

const FILTERS: { key: HistoryFilter; label: string; icon: string }[] = [
    { key: 'all',   label: '전체',           icon: '📋' },
    { key: 'slow',  label: '응답 느린 것',   icon: '🐢' },
    { key: 'cache', label: '자주 조회된 것', icon: '⚡' },
    { key: 'error', label: '오류 발생',      icon: '⚠️' },
    { key: 'token', label: '토큰 많은 것',   icon: '📦' },
];

export default function HistoryPage() {
    const [filter, setFilter] = useState<HistoryFilter>('all');
    const [items, setItems] = useState<ChatHistoryItem[]>([]);
    const [stats, setStats] = useState<HistoryStats | null>(null);
    const [loading, setLoading] = useState(false);
    const [selected, setSelected] = useState<ChatHistoryItem | null>(null);
    const tenantId = 1; // TODO: 15일차 사용자 인증 후 동적으로 변경

    useEffect(() => {
        fetchHistory();
    }, [filter]);

    const fetchHistory = async () => {
        setLoading(true);
        try {
            const data = await historyApi.getHistory(tenantId, filter);
            setItems(data.items);
            setStats(data.stats);
        } catch (e) {
            console.error(e);
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: '#f4f6fb', overflow: 'hidden', fontFamily: "'Pretendard', 'Noto Sans KR', sans-serif" }}>
            <Sidebar />

            <main style={{ flex: 1, padding: '32px 36px', overflowY: 'auto', overflowX: 'hidden', minWidth: 0 }}>

                {/* 헤더 */}
                <div style={{ marginBottom: '24px' }}>
                    <h1 style={{ fontSize: '24px', fontWeight: 800, color: '#0f172a', margin: '0 0 4px', letterSpacing: '-0.3px' }}>
                        📊 질문/응답 조회
                    </h1>
                    <p style={{ color: '#94a3b8', marginTop: '4px', fontSize: '14px', margin: 0 }}>
                        AI 질문·응답 히스토리를 분석하고 캐시·오류·성능을 모니터링합니다.
                    </p>
                </div>

                {/* 통계 카드 */}
                {stats && (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
                        {[
                            { label: '전체 질문',  value: stats.total.toLocaleString(),        color: '#1E6FFF', bg: '#EEF4FF' },
                            { label: '캐시 히트',  value: stats.cacheHitCount.toLocaleString(), color: '#00b894', bg: '#e8f8f5' },
                            { label: '캐시 히트율', value: `${stats.cacheHitRate}%`,             color: '#6c5ce7', bg: '#f0eeff' },
                            { label: '오류 발생',  value: stats.errorCount.toLocaleString(),    color: '#e17055', bg: '#fff0ee' },
                        ].map(card => (
                            <div key={card.label} style={{
                                background: card.bg, borderRadius: '12px', padding: '20px',
                                borderLeft: `4px solid ${card.color}`,
                                boxShadow: '0 1px 12px rgba(30,111,255,0.06)',
                            }}>
                                <div style={{ fontSize: '13px', color: '#666', marginBottom: '8px' }}>{card.label}</div>
                                <div style={{ fontSize: '28px', fontWeight: 700, color: card.color }}>{card.value}</div>
                            </div>
                        ))}
                    </div>
                )}

                {/* 필터 탭 */}
                <div style={{ display: 'flex', gap: '8px', marginBottom: '20px', flexWrap: 'wrap' }}>
                    {FILTERS.map(f => (
                        <button key={f.key} onClick={() => setFilter(f.key)} style={{
                            padding: '8px 16px', borderRadius: '20px', border: 'none', cursor: 'pointer',
                            fontWeight: filter === f.key ? 700 : 400,
                            background: filter === f.key ? '#1E6FFF' : '#f0f4ff',
                            color: filter === f.key ? '#fff' : '#444',
                            fontSize: '13px', transition: 'all 0.2s',
                            boxShadow: filter === f.key ? '0 2px 8px rgba(30,111,255,0.3)' : 'none',
                        }}>
                            {f.icon} {f.label}
                        </button>
                    ))}
                </div>

                {/* 테이블 */}
                <div style={{ background: '#fff', borderRadius: '16px', boxShadow: '0 1px 12px rgba(30,111,255,0.06)', overflow: 'hidden', border: '1px solid #f1f5f9' }}>
                    {loading ? (
                        <div style={{ textAlign: 'center', padding: '60px', color: '#888' }}>로딩 중...</div>
                    ) : items.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: '60px', color: '#888' }}>데이터가 없습니다.</div>
                    ) : (
                        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                            <thead>
                            <tr style={{ background: '#f8f9ff', borderBottom: '2px solid #e8ecff' }}>
                                {['#', '사용자', '질문', '모델', '응답시간', '토큰', '캐시', '오류'].map(h => (
                                    <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '12px', color: '#94a3b8', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.5px' }}>{h}</th>
                                ))}
                            </tr>
                            </thead>
                            <tbody>
                            {items.map((item, idx) => (
                                <tr key={item.id}
                                    onClick={() => setSelected(item)}
                                    style={{
                                        borderBottom: '1px solid #f0f2ff', cursor: 'pointer',
                                        background: selected?.id === item.id ? '#f0f7ff' : idx % 2 === 0 ? '#fff' : '#fafbff',
                                        transition: 'background 0.15s',
                                    }}
                                    onMouseEnter={e => (e.currentTarget.style.background = '#e8f0ff')}
                                    onMouseLeave={e => (e.currentTarget.style.background = selected?.id === item.id ? '#f0f7ff' : idx % 2 === 0 ? '#fff' : '#fafbff')}
                                >
                                    <td style={{ padding: '12px 16px', fontSize: '13px', color: '#999' }}>{item.id}</td>
                                    <td style={{ padding: '12px 16px', fontSize: '12px', maxWidth: '120px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.userId}</td>
                                    <td style={{ padding: '12px 16px', fontSize: '13px', maxWidth: '250px' }}>
                                        <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.userMessage}</div>
                                    </td>
                                    <td style={{ padding: '12px 16px', fontSize: '12px', color: '#1E6FFF' }}>{item.model}</td>
                                    <td style={{ padding: '12px 16px', fontSize: '13px' }}>
                                        {item.responseTimeMs != null ? (
                                            <span style={{ color: item.responseTimeMs > 5000 ? '#e17055' : item.responseTimeMs > 2000 ? '#f39c12' : '#00b894', fontWeight: 600 }}>
                                                {item.responseTimeMs.toLocaleString()}ms
                                            </span>
                                        ) : <span style={{ color: '#ccc' }}>-</span>}
                                    </td>
                                    <td style={{ padding: '12px 16px', fontSize: '13px' }}>
                                        {item.tokenCount != null ? item.tokenCount.toLocaleString() : <span style={{ color: '#ccc' }}>-</span>}
                                    </td>
                                    <td style={{ padding: '12px 16px' }}>
                                        <span style={{
                                            padding: '2px 8px', borderRadius: '10px', fontSize: '11px', fontWeight: 600,
                                            background: item.cacheHit ? '#e8f8f5' : '#f5f5f5',
                                            color: item.cacheHit ? '#00b894' : '#999'
                                        }}>{item.cacheHit ? '✅ HIT' : 'MISS'}</span>
                                    </td>
                                    <td style={{ padding: '12px 16px' }}>
                                        {item.error && <span style={{ padding: '2px 8px', borderRadius: '10px', fontSize: '11px', fontWeight: 600, background: '#fff0ee', color: '#e17055' }}>⚠️ 오류</span>}
                                    </td>

                                </tr>
                            ))}
                            </tbody>
                        </table>
                    )}
                </div>

                {/* 상세 모달 */}
                {selected && (
                    <div style={{
                        position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                        background: 'rgba(0,0,0,0.5)', zIndex: 1000,
                        display: 'flex', alignItems: 'center', justifyContent: 'center'
                    }} onClick={() => setSelected(null)}>
                        <div style={{
                            background: '#fff', borderRadius: '16px', padding: '32px',
                            maxWidth: '700px', width: '90%', maxHeight: '80vh', overflowY: 'auto',
                            boxShadow: '0 8px 40px rgba(0,0,0,0.2)'
                        }} onClick={e => e.stopPropagation()}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                                <h2 style={{ margin: 0, fontSize: '18px', color: '#1a1a2e' }}>상세 보기 #{selected.id}</h2>
                                <button onClick={() => setSelected(null)} style={{ border: 'none', background: 'none', fontSize: '20px', cursor: 'pointer', color: '#888' }}>✕</button>
                            </div>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '20px' }}>
                                {[
                                    ['사용자', selected.userId],
                                    ['모델', selected.model],
                                    ['응답시간', selected.responseTimeMs != null ? `${selected.responseTimeMs.toLocaleString()}ms` : '-'],
                                    ['토큰 수', selected.tokenCount != null ? selected.tokenCount.toLocaleString() : '-'],
                                    ['캐시 히트', selected.cacheHit ? '✅ HIT' : 'MISS'],
                                    ['오류', selected.error ? `⚠️ ${selected.errorMessage}` : '없음'],
                                    ['생성일시', selected.createdAt],
                                ].map(([label, value]) => (
                                    <div key={label} style={{ background: '#f8f9ff', borderRadius: '8px', padding: '12px' }}>
                                        <div style={{ fontSize: '11px', color: '#888', marginBottom: '4px' }}>{label}</div>
                                        <div style={{ fontSize: '13px', fontWeight: 600, color: '#333', wordBreak: 'break-all' }}>{value}</div>
                                    </div>
                                ))}
                            </div>
                            <div style={{ marginBottom: '16px' }}>
                                <div style={{ fontSize: '13px', fontWeight: 700, color: '#1E6FFF', marginBottom: '8px' }}>💬 질문</div>
                                <div style={{ background: '#f0f7ff', borderRadius: '8px', padding: '16px', fontSize: '14px', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                                    {selected.userMessage}
                                </div>
                            </div>
                            <div>
                                <div style={{ fontSize: '13px', fontWeight: 700, color: '#00b894', marginBottom: '8px' }}>🤖 응답</div>
                                <div style={{ background: '#f0fff8', borderRadius: '8px', padding: '16px', fontSize: '14px', lineHeight: 1.6, whiteSpace: 'pre-wrap', maxHeight: '300px', overflowY: 'auto' }}>
                                    {selected.assistantMessage}
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </main>
        </div>
    );
}
