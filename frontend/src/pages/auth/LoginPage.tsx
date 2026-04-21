// src/pages/auth/LoginPage.tsx
import { useState } from 'react';
import axios from 'axios';
import Logo from '../../components/common/Logo';

export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            const res = await axios.post(`${import.meta.env.VITE_API_URL}/api/auth/login`, { email, password });
            const token = res.data.token;
            localStorage.setItem('token', token);

            // JWT payload에서 role 추출
            const payload = JSON.parse(atob(token.split('.')[1]));
            const role = payload.role;

            if (role === 'ADMIN') {
                window.location.href = '/dashboard';
            } else {
                // USER 등 비관리자 → BackOffice 진입 불가, 인증 페이지로
                localStorage.removeItem('token');
                setError('BackOffice 접근 권한이 없습니다. KaddyCode Extension을 통해 이용해주세요.');
            }
        } catch {
            setError('이메일 또는 비밀번호가 올바르지 않습니다.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.container}>
            {/* 배경 장식 */}
            <div style={styles.bgCircle1} />
            <div style={styles.bgCircle2} />

            <div style={styles.card}>
                {/* 로고 */}
                <div style={styles.logoArea}>
                    <Logo size="md" showText={true} />
                </div>

                <div style={styles.divider} />

                <h2 style={styles.title}>BackOffice 로그인</h2>
                <p style={styles.subtitle}>관리자 계정으로 로그인하세요</p>

                <form onSubmit={handleLogin} style={styles.form}>
                    <div style={styles.inputGroup}>
                        <label style={styles.label}>이메일</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="userid@kaddycode.com"
                            style={styles.input}
                            required
                        />
                    </div>

                    <div style={styles.inputGroup}>
                        <label style={styles.label}>비밀번호</label>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="비밀번호 입력"
                            style={styles.input}
                            required
                        />
                    </div>

                    {error && (
                        <div style={styles.errorBox}>
                            <span>⚠️</span>
                            <span>{error}</span>
                        </div>
                    )}

                    <button type="submit" style={styles.button} disabled={loading}>
                        {loading ? (
                            <span>로그인 중...</span>
                        ) : (
                            <span>로그인 →</span>
                        )}
                    </button>
                </form>

                {/* 하단 힌트 */}
                <p style={styles.hint}>KaddyCode BackOffice v1.0</p>
            </div>
        </div>
    );
}

const styles: Record<string, React.CSSProperties> = {
    container: {
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #e8eeff 0%, #f0e8ff 50%, #e8f4ff 100%)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontFamily: "'Pretendard', 'Noto Sans KR', sans-serif",
        position: 'relative',
        overflow: 'hidden',
    },
    bgCircle1: {
        position: 'absolute',
        width: '400px',
        height: '400px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(30,111,255,0.08) 0%, transparent 70%)',
        top: '-100px',
        left: '-100px',
        pointerEvents: 'none',
    },
    bgCircle2: {
        position: 'absolute',
        width: '300px',
        height: '300px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(111,78,255,0.08) 0%, transparent 70%)',
        bottom: '-80px',
        right: '-80px',
        pointerEvents: 'none',
    },
    card: {
        background: '#ffffff',
        borderRadius: '24px',
        padding: '48px 44px',
        width: '100%',
        maxWidth: '420px',
        boxShadow: '0 8px 48px rgba(30, 111, 255, 0.12)',
        position: 'relative',
        zIndex: 1,
    },
    logoArea: {
        marginBottom: '24px',
    },
    divider: {
        height: '1px',
        background: 'linear-gradient(90deg, #e0e7ff, transparent)',
        marginBottom: '24px',
    },
    title: {
        fontSize: '22px',
        fontWeight: '800',
        color: '#0f172a',
        margin: '0 0 6px',
        letterSpacing: '-0.3px',
    },
    subtitle: {
        fontSize: '14px',
        color: '#94a3b8',
        margin: '0 0 28px',
    },
    form: {
        display: 'flex',
        flexDirection: 'column',
        gap: '18px',
    },
    inputGroup: {
        display: 'flex',
        flexDirection: 'column',
        gap: '7px',
    },
    label: {
        fontSize: '13px',
        fontWeight: '700',
        color: '#475569',
        letterSpacing: '0.2px',
    },
    input: {
        padding: '13px 16px',
        borderRadius: '12px',
        border: '1.5px solid #e2e8f0',
        fontSize: '14px',
        outline: 'none',
        color: '#0f172a',
        background: '#fafbff',
        transition: 'border-color 0.2s',
    },
    errorBox: {
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '10px 14px',
        background: '#fff1f0',
        border: '1px solid #ffd6d6',
        borderRadius: '10px',
        color: '#ff4d4f',
        fontSize: '13px',
        fontWeight: '500',
    },
    button: {
        padding: '14px',
        borderRadius: '12px',
        background: 'linear-gradient(135deg, #1E6FFF 0%, #4F8FFF 100%)',
        color: '#fff',
        fontSize: '15px',
        fontWeight: '700',
        border: 'none',
        cursor: 'pointer',
        marginTop: '4px',
        boxShadow: '0 4px 16px rgba(30, 111, 255, 0.35)',
        letterSpacing: '-0.2px',
    },
    hint: {
        textAlign: 'center',
        fontSize: '12px',
        color: '#cbd5e1',
        margin: '24px 0 0',
        letterSpacing: '0.3px',
    },
};