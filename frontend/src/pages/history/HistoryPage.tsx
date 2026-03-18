import { useState, useEffect } from 'react';
import { historyApi } from '../../services/historyApi';
import type { ChatHistoryItem, HistoryStats, HistoryFilter } from '../../services/historyApi';

const FILTERS: { key: HistoryFilter; label: string; icon: string; desc: string }[] = [
    { key: 'all',   label: '전체',           icon: '📋', desc: '전체 질문/응답 내역' },
    { key: 'slow',  label: '응답 느린 것',   icon: '🐢', desc: '응답시간 오래 걸린 순' },
    { key: 'cache', label: '자주 조회된 것', icon: '⚡', desc: '캐시 히트된 반복 질문' },
    { key: 'error', label: '오류 발생',      icon: '⚠️', desc: 'AI 호출 오류 발생한 것' },
    { key: 'token', label: '토큰 많은 것',   icon: '📦', desc: '토큰 사용량 많은 순' },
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
        <div style={{ padding: '32px', fontFamily: 'Noto Sans KR, sans-serif' }}>

            {/* 헤더 */}
            <div style={{ marginBottom: '24px' }}>
                <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#1a1a2e', margin: 0 }}>
                    📊 질문/응답 조회
                </h1>
                <p style={{ color: '#666', marginTop: '6px', fontSize: '14px' }}>
                    AI 질문·응답 히스토리를 분석하고 캐시·오류·성능을 모니터링합니다.
                </p>
            </div>

            {/* 통계 카드 */}
            {stats && (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '16px', marginBottom: '24px' }}>
                    {[
                        { label: '전체 질문', value: stats.total.toLocaleString(), color: '#1E6FFF', bg: '#EEF4FF' },
                        { label: '캐시 히트', value: stats.cacheHitCount.toLocaleString(), color: '#00b894', bg: '#e8f8f5' },
                        { label: '캐시 히트율', value: `${stats.cacheHitRate}%`, color: '#6c5ce7', bg: '#f0eeff' },
                        { label: '오류 발생', value: stats.errorCount.toLocaleString(), color: '#e17055', bg: '#fff0ee' },
                    ].map(card => (
                        <div key={card.label} style={{
                            background: card.bg, borderRadius: '12px', padding: '20px',
                            borderLeft: `4px solid ${card.color}`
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
            <div style={{ background: '#fff', borderRadius: '12px', boxShadow: '0 2px 12px rgba(0,0,0,0.08)', overflow: 'hidden' }}>
                {loading ? (
                    <div style={{ textAlign: 'center', padding: '60px', color: '#888' }}>로딩 중...</div>
                ) : items.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '60px', color: '#888' }}>데이터가 없습니다.</div>
                ) : (
                    <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                        <thead>
                        <tr style={{ background: '#f8f9ff', borderBottom: '2px solid #e8ecff' }}>
                            {['#', '사용자', '질문', '모델', '응답시간', '토큰', '캐시', '오류', '시간'].map(h => (
                                <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontSize: '13px', color: '#555', fontWeight: 600 }}>{h}</th>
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
                                <td style={{ padding: '12px 16px', fontSize: '13px' }}>{item.userId}</td>
                                <td style={{ padding: '12px 16px', fontSize: '13px', maxWidth: '300px' }}>
                                    <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                        {item.userMessage}
                                    </div>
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
                                <td style={{ padding: '12px 16px', fontSize: '12px', color: '#888', whiteSpace: 'nowrap' }}>{item.createdAt}</td>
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
                                    <div style={{ fontSize: '13px', fontWeight: 600, color: '#333' }}>{value}</div>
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
        </div>
    );
}
