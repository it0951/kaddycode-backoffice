// src/components/common/Logo.tsx
interface LogoProps {
    size?: 'sm' | 'md' | 'lg';
    showText?: boolean;
}

const sizeMap = {
    sm: { badge: 28, textSize: '14px', subSize: '8px' },
    md: { badge: 36, textSize: '17px', subSize: '9px' },
    lg: { badge: 48, textSize: '22px', subSize: '10px' },
};

function KaddyIcon({ size }: { size: number }) {
    return (
        <svg xmlns="..." width={size} height={size} viewBox="0 0 128 128" fill="none">
            <defs>
                <clipPath id="k">
                    <rect x="14" y="8" width="24" height="112" rx="12"/>
                    <polygon points="29.9,56.6 46.1,71.4 92.1,21.4 75.9,6.6"/>
                    <circle cx="84" cy="14" r="11"/>
                    <polygon points="29.9,71.4 46.1,56.6 92.1,106.6 75.9,121.4"/>
                    <circle cx="84" cy="114" r="11"/>
                </clipPath>
                <linearGradient id="gOr" x1="14" y1="0" x2="92" y2="0" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#FCB811"/>
                    <stop offset="1" stopColor="#F06820"/>
                </linearGradient>
                <linearGradient id="gBl" x1="14" y1="0" x2="92" y2="0" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#3EA8D5"/>
                    <stop offset="1" stopColor="#00B9C5"/>
                </linearGradient>
                <linearGradient id="gGr" x1="14" y1="0" x2="54" y2="0" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#82C241"/>
                    <stop offset="1" stopColor="#00A89B"/>
                </linearGradient>
            </defs>
            {/* 파랑 베이스 */}
            <rect x="0" y="0" width="128" height="128" fill="url(#gBl)" clipPath="url(#k)"/>
            {/* 초록 하단좌 */}
            <rect x="0" y="84" width="54" height="44" fill="url(#gGr)" clipPath="url(#k)"/>
            {/* 오렌지 상단 */}
            <rect x="0" y="0" width="128" height="46" fill="url(#gOr)" clipPath="url(#k)"/>
        </svg>
    );
}

export default function Logo({ size = 'md', showText = true }: LogoProps) {
    const s = sizeMap[size];
    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div style={{
                width: s.badge, height: s.badge,
                borderRadius: '50%',
                boxShadow: '0 2px 8px rgba(3,84,255,0.35)',
                flexShrink: 0, overflow: 'hidden'
            }}>
                <KaddyIcon size={s.badge} />
            </div>
            {showText && (
                <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
                    <span style={{ fontSize: s.textSize, fontWeight: '800', color: '#0354ff', fontFamily: "'Pretendard','Noto Sans KR',sans-serif", letterSpacing: '-0.3px' }}>KaddyCode</span>
                    <span style={{ fontSize: s.subSize, fontWeight: '600', color: '#a0aec0', letterSpacing: '1.5px', textTransform: 'uppercase', marginTop: '1px' }}>Ai Code Assistant</span>
                </div>
            )}
        </div>
    );
}