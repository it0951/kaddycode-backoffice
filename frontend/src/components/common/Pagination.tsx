interface PaginationProps {
    page: number;
    totalPages: number;
    totalElements: number;
    size: number;
    onPageChange: (page: number) => void;
    onSizeChange?: (size: number) => void;
}

export default function Pagination({ page, totalPages, totalElements, size, onPageChange, onSizeChange }: PaginationProps) {
    if (totalPages <= 0) return null;

    const start = page * size + 1;
    const end = Math.min((page + 1) * size, totalElements);

    const getPages = (): (number | '...')[] => {
        if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i);
        const pages: (number | '...')[] = [0];
        if (page > 2) pages.push('...');
        for (let i = Math.max(1, page - 1); i <= Math.min(totalPages - 2, page + 1); i++) pages.push(i);
        if (page < totalPages - 3) pages.push('...');
        pages.push(totalPages - 1);
        return pages;
    };

    const btn = (active: boolean, disabled = false): React.CSSProperties => ({
        padding: '6px 11px', borderRadius: 8, border: 'none',
        cursor: disabled ? 'not-allowed' : 'pointer', fontSize: 13,
        fontWeight: active ? 700 : 500, minWidth: 34, transition: 'all 0.15s',
        background: active ? '#1E6FFF' : disabled ? '#f8f9ff' : '#f0f4ff',
        color: active ? '#fff' : disabled ? '#c0c8e0' : '#1E6FFF',
    });

    return (
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 20, flexWrap: 'wrap', gap: 10 }}>
            <div style={{ fontSize: 13, color: '#94a3b8' }}>
                전체 <span style={{ fontWeight: 700, color: '#1E6FFF' }}>{totalElements.toLocaleString()}</span>건
                {totalElements > 0 && <>&nbsp;({start}–{end} 표시)</>}
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                {onSizeChange && (
                    <select value={size} onChange={e => onSizeChange(Number(e.target.value))} style={{
                        padding: '5px 8px', borderRadius: 8, border: '1.5px solid #e0e7ff',
                        fontSize: 13, color: '#1E6FFF', background: '#fff', cursor: 'pointer', marginRight: 4,
                    }}>
                        {[10, 20, 50].map(s => <option key={s} value={s}>{s}개</option>)}
                    </select>
                )}
                <button onClick={() => onPageChange(0)} disabled={page === 0} style={btn(false, page === 0)}>«</button>
                <button onClick={() => onPageChange(page - 1)} disabled={page === 0} style={btn(false, page === 0)}>‹</button>
                {getPages().map((p, i) =>
                    p === '...'
                        ? <span key={`d${i}`} style={{ padding: '6px 4px', color: '#94a3b8', fontSize: 13 }}>…</span>
                        : <button key={p} onClick={() => onPageChange(p as number)} style={btn(p === page)}>{(p as number) + 1}</button>
                )}
                <button onClick={() => onPageChange(page + 1)} disabled={page >= totalPages - 1} style={btn(false, page >= totalPages - 1)}>›</button>
                <button onClick={() => onPageChange(totalPages - 1)} disabled={page >= totalPages - 1} style={btn(false, page >= totalPages - 1)}>»</button>
            </div>
        </div>
    );
}