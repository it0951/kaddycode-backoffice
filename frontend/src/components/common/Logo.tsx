// src/components/common/Logo.tsx
interface LogoProps {
    size?: 'sm' | 'md' | 'lg';
    showText?: boolean;
}

const sizeMap = {
    sm: { badge: 28, font: 12, textSize: '14px' },
    md: { badge: 36, font: 15, textSize: '17px' },
    lg: { badge: 48, font: 20, textSize: '22px' },
};

export default function Logo({ size = 'md', showText = true }: LogoProps) {
    const s = sizeMap[size];

    return (
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            {/* 원형 파란 뱃지 */}
            <div style={{
                width: s.badge,
                height: s.badge,
                borderRadius: '50%',
                background: 'linear-gradient(135deg, #1E6FFF 0%, #4F8FFF 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 2px 8px rgba(30, 111, 255, 0.35)',
                flexShrink: 0,
            }}>
                <span style={{
                    color: '#fff',
                    fontWeight: '800',
                    fontSize: s.font,
                    fontFamily: "'Pretendard', 'Noto Sans KR', sans-serif",
                    letterSpacing: '-0.5px',
                }}>U</span>
            </div>

            {/* 텍스트 */}
            {showText && (
                <div style={{ display: 'flex', flexDirection: 'column', lineHeight: 1 }}>
                    <span style={{
                        fontSize: s.textSize,
                        fontWeight: '800',
                        color: '#1E6FFF',
                        fontFamily: "'Pretendard', 'Noto Sans KR', sans-serif",
                        letterSpacing: '-0.3px',
                    }}>UstraCode</span>
                    <span style={{
                        fontSize: '9px',
                        fontWeight: '600',
                        color: '#a0aec0',
                        letterSpacing: '1.5px',
                        textTransform: 'uppercase',
                        marginTop: '1px',
                    }}>Ai Code Assistant</span>
                </div>
            )}
        </div>
    );
}