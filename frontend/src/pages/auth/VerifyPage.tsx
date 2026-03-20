import { useState } from 'react';
import { userApi } from '../../services/userApi';
import Logo from '../../components/common/Logo';

export default function VerifyPage() {
    const [email, setEmail] = useState('');
    const [code, setCode] = useState('');
    const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
    const [message, setMessage] = useState('');

    const handleVerify = async () => {
        if (!email.trim()) return setMessage('이메일을 입력해주세요.');
        if (!code.trim()) return setMessage('인증코드를 입력해주세요.');
        setStatus('loading');
        setMessage('');
        try {
            await userApi.verifyEmail(email.trim(), code.trim());
            setStatus('success');
            setMessage('이메일 인증이 완료되었습니다! UstraCode Extension에서 Tenant API Key를 입력하여 사용을 시작하세요.');
        } catch (e: any) {
            setStatus('error');
            setMessage(e?.response?.data?.message || '인증에 실패했습니다. 코드를 확인해주세요.');
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #f0f4ff 0%, #e8eeff 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
            <div style={{
                background: '#fff', borderRadius: 20, padding: 48,
                width: 440, boxShadow: '0 8px 40px rgba(30,111,255,0.12)',
            }}>
                {/* 로고 */}
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 32 }}>
                    <Logo />
                </div>

                {status === 'success' ? (
                    // 인증 완료 화면
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: 56, marginBottom: 16 }}>✅</div>
                        <h2 style={{ fontSize: 20, fontWeight: 700, color: '#1a1a2e', margin: '0 0 12px' }}>
                            인증 완료!
                        </h2>
                        <p style={{ fontSize: 14, color: '#666', lineHeight: 1.6, margin: 0 }}>
                            {message}
                        </p>
                        <div style={{
                            marginTop: 24, background: '#f4f6fb', borderRadius: 12,
                            padding: '16px 20px', textAlign: 'left',
                        }}>
                            <div style={{ fontSize: 13, fontWeight: 700, color: '#1a1a2e', marginBottom: 8 }}>
                                다음 단계
                            </div>
                            <ol style={{ margin: 0, paddingLeft: 18, fontSize: 13, color: '#555', lineHeight: 2 }}>
                                <li>이메일 수신한 링크를 누르면 이동하는 인증화면</li>
                                <li>인증 후 일반 일반 사용자는 UstraCode연결 인증 코드 발송요청 버튼이 있는 모달팝업 오픈</li>
                                <li>인증 후 일반 Admin 사용자는 로그인 페이지 이동</li>
                            </ol>
                        </div>
                    </div>
                ) : (
                    // 인증 입력 화면
                    <>
                        <h2 style={{ fontSize: 22, fontWeight: 700, color: '#1a1a2e', margin: '0 0 8px', textAlign: 'center' }}>
                            이메일 인증
                        </h2>
                        <p style={{ fontSize: 14, color: '#888', textAlign: 'center', margin: '0 0 32px' }}>
                            관리자로부터 받은 인증코드를 입력하세요
                        </p>

                        <div style={{ marginBottom: 16 }}>
                            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#444', marginBottom: 6 }}>
                                이메일
                            </label>
                            <input
                                type="email"
                                placeholder="your@email.com"
                                value={email}
                                onChange={e => setEmail(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && handleVerify()}
                                style={{
                                    width: '100%', padding: '12px 14px', borderRadius: 10,
                                    border: '1.5px solid #e0e0e0', fontSize: 14,
                                    outline: 'none', boxSizing: 'border-box', color: '#1a1a2e',
                                }}
                            />
                        </div>

                        <div style={{ marginBottom: 24 }}>
                            <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#444', marginBottom: 6 }}>
                                인증코드
                            </label>
                            <input
                                type="text"
                                placeholder="6자리 숫자 코드"
                                value={code}
                                maxLength={6}
                                onChange={e => setCode(e.target.value.replace(/[^0-9]/g, ''))}
                                onKeyDown={e => e.key === 'Enter' && handleVerify()}
                                style={{
                                    width: '100%', padding: '12px 14px', borderRadius: 10,
                                    border: '1.5px solid #e0e0e0', fontSize: 24,
                                    outline: 'none', boxSizing: 'border-box',
                                    textAlign: 'center', letterSpacing: 12,
                                    fontWeight: 700, color: '#1E6FFF',
                                }}
                            />
                        </div>

                        {message && (
                            <div style={{
                                background: status === 'error' ? '#fee2e2' : '#f4f6fb',
                                color: status === 'error' ? '#991b1b' : '#555',
                                padding: '10px 14px', borderRadius: 8,
                                fontSize: 13, marginBottom: 16,
                            }}>
                                {message}
                            </div>
                        )}

                        <button
                            onClick={handleVerify}
                            disabled={status === 'loading'}
                            style={{
                                width: '100%', padding: '14px',
                                background: status === 'loading'
                                    ? '#aaa'
                                    : 'linear-gradient(135deg, #1E6FFF, #4f8eff)',
                                color: '#fff', border: 'none', borderRadius: 10,
                                fontSize: 16, fontWeight: 700, cursor: status === 'loading' ? 'not-allowed' : 'pointer',
                            }}
                        >
                            {status === 'loading' ? '인증 중...' : '인증하기'}
                        </button>
                    </>
                )}
            </div>
        </div>
    );
}