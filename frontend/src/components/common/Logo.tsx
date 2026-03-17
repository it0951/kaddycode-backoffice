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

function UstraIcon({ size }: { size: number }) {
    return (
        <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 34 34">
            <g transform="translate(-234.051 -243.552)">
                <circle cx="17" cy="17" r="17" transform="translate(234.051 243.552)" fill="#0354ff"/>
                <g transform="translate(242.64 251.376)">
                    <path
                        d="M279.06,278.113H276v5.352a3.823,3.823,0,0,1-7.646,0V274.29L265.3,272v11.469a6.847,6.847,0,0,0,1.16,3.823,6.881,6.881,0,0,0,12.6-3.823Z"
                        transform="translate(-265.297 -271.996)"
                        fill="#fff"
                    />
                    <circle cx="1.529" cy="1.529" r="1.529" transform="translate(13.763 15.292)" fill="#fff"/>
                </g>
            </g>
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
                <UstraIcon size={s.badge} />
            </div>
            {showText && (
                <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
                    <span style={{ fontSize: s.textSize, fontWeight: '800', color: '#0354ff', fontFamily: "'Pretendard','Noto Sans KR',sans-serif", letterSpacing: '-0.3px' }}>UstraCode</span>
                    <span style={{ fontSize: s.subSize, fontWeight: '600', color: '#a0aec0', letterSpacing: '1.5px', textTransform: 'uppercase', marginTop: '1px' }}>Ai Code Assistant</span>
                </div>
            )}
        </div>
    );
}