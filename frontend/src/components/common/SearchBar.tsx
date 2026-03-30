import { useState, useEffect, useRef } from 'react';

interface SearchBarProps {
    placeholder?: string;
    onSearch: (keyword: string) => void;
    debounceMs?: number;
}

export default function SearchBar({ placeholder = '검색어를 입력하세요', onSearch, debounceMs = 400 }: SearchBarProps) {
    const [value, setValue] = useState('');
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

    useEffect(() => {
        if (timer.current) clearTimeout(timer.current);
        timer.current = setTimeout(() => onSearch(value.trim()), debounceMs);
        return () => { if (timer.current) clearTimeout(timer.current); };
    }, [value]);

    return (
        <div style={{ position: 'relative', minWidth: 260 }}>
            <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', fontSize: 15, color: '#94a3b8', pointerEvents: 'none' }}>🔍</span>
            <input
                value={value}
                onChange={e => setValue(e.target.value)}
                placeholder={placeholder}
                style={{
                    width: '100%', padding: '9px 12px 9px 36px',
                    border: '1.5px solid #e0e7ff', borderRadius: 10,
                    fontSize: 14, outline: 'none', boxSizing: 'border-box',
                    background: '#fff', color: '#0f172a', transition: 'border-color 0.2s',
                }}
                onFocus={e => (e.target.style.borderColor = '#1E6FFF')}
                onBlur={e => (e.target.style.borderColor = '#e0e7ff')}
            />
            {value && (
                <button onClick={() => setValue('')} style={{
                    position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
                    background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', fontSize: 16, padding: 0,
                }}>✕</button>
            )}
        </div>
    );
}