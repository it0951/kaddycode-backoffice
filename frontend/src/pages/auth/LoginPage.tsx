import { useState } from 'react';
import axios from 'axios';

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
            const res = await axios.post('http://localhost:8080/api/auth/login', { email, password });
            localStorage.setItem('token', res.data.token);
            window.location.href = '/dashboard';
        } catch {
            setError('이메일 또는 비밀번호가 올바르지 않습니다.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div style={styles.container}>
            <div style={styles.card}>
                {/* 로고 */}
                <div style={styles.logoArea}>
                    <div style={styles.logoBadge}>U</div>
                    <span style={styles.logoText}>UstraCode</span>
                </div>

                <h2 style={styles.title}>BackOffice 로그인</h2>
                <p style={styles.subtitle}>관리자 계정으로 로그인하세요</p>

                <form onSubmit={handleLogin} style={styles.form}>
                    <div style={styles.inputGroup}>
                        <label style={styles.label}>이메일</label>
                        <input
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="admin@ustracode.com"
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

                    {error && <p style={styles.error}>{error}</p>}

                    <button type="submit" style={styles.button} disabled={loading}>
                        {loading ? '로그인 중...' : '로그인'}
                    </button>
                </form>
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
    },
    card: {
        background: '#ffffff',
        borderRadius: '20px',
        padding: '48px 40px',
        width: '100%',
        maxWidth: '420px',
        boxShadow: '0 8px 40px rgba(30, 111, 255, 0.12)',
    },
    logoArea: {
        display: 'flex',
        alignItems: 'center',
        gap: '10px',
        marginBottom: '32px',
    },
    logoBadge: {
        width: '36px',
        height: '36px',
        borderRadius: '50%',
        background: '#1E6FFF',
        color: '#fff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontWeight: 'bold',
        fontSize: '16px',
    },
    logoText: {
        fontSize: '18px',
        fontWeight: '700',
        color: '#1E6FFF',
        letterSpacing: '-0.3px',
    },
    title: {
        fontSize: '24px',
        fontWeight: '700',
        color: '#1a1a2e',
        margin: '0 0 8px',
    },
    subtitle: {
        fontSize: '14px',
        color: '#888',
        margin: '0 0 32px',
    },
    form: {
        display: 'flex',
        flexDirection: 'column',
        gap: '20px',
    },
    inputGroup: {
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
    },
    label: {
        fontSize: '14px',
        fontWeight: '600',
        color: '#444',
    },
    input: {
        padding: '12px 16px',
        borderRadius: '10px',
        border: '1.5px solid #e0e0e0',
        fontSize: '14px',
        outline: 'none',
        transition: 'border-color 0.2s',
        color: '#1a1a2e',
    },
    button: {
        padding: '14px',
        borderRadius: '10px',
        background: '#1E6FFF',
        color: '#fff',
        fontSize: '15px',
        fontWeight: '700',
        border: 'none',
        cursor: 'pointer',
        marginTop: '8px',
        transition: 'background 0.2s',
    },
    error: {
        color: '#ff4d4f',
        fontSize: '13px',
        margin: '0',
    },
};