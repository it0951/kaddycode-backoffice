import { useState } from 'react';
import { userApi } from '../../services/userApi';
import Logo from '../../components/common/Logo';

export default function VerifyPage() {
    const [email, setEmail] = useState('');
    const [code, setCode] = useState('');
    const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
    const [message, setMessage] = useState('');
    const [verifiedRole, setVerifiedRole] = useState<string | null>(null);
    const [showKeyModal, setShowKeyModal] = useState(false);
    const [tenantKey, setTenantKey] = useState('');
    const [keySending, setKeySending] = useState(false);
    const [keySent, setKeySent] = useState(false);

    const handleVerify = async () => {
        if (!email.trim()) return setMessage('이메일을 입력해주세요.');
        if (!code.trim()) return setMessage('인증코드를 입력해주세요.');
        setStatus('loading');
        setMessage('');
        try {
            const res = await userApi.verifyEmail(email.trim(), code.trim());
            setStatus('success');

            // 응답에서 role 확인
            const role = res?.data?.role;
            setVerifiedRole(role);

            if (role === 'ADMIN') {
                // ADMIN → 2초 후 로그인 페이지 이동
                setMessage('관리자 계정입니다. 로그인 페이지로 이동합니다...');
                setTimeout(() => { window.location.href = '/login'; }, 2000);
            } else {
                // USER → 테넌트 키 발송 모달 오픈
                setShowKeyModal(true);
            }
        } catch (e: any) {
            setStatus('error');
            setMessage(e?.response?.data?.message || '인증에 실패했습니다. 코드를 확인해주세요.');
        }
    };

    const handleSendTenantKey = async () => {
        setKeySending(true);
        try {
            const res = await userApi.sendTenantKey(email.trim());
            setTenantKey(res?.data?.tenantApiKey ?? '');
            setKeySent(true);
        } catch (e: any) {
            setMessage(e?.response?.data?.message || '발송에 실패했습니다.');
        } finally {
            setKeySending(false);
        }
    };

    return (
        <div style={{
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #e8eeff 0%, #f0e8ff 50%, #e8f4ff 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: "'Pretendard', 'Noto Sans KR', sans-serif",
            position: 'relative', overflow: 'hidden',
        }}>
            {/* 배경 장식 */}
            <div style={{ position: 'absolute', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(30,111,255,0.08) 0%, transparent 70%)', top: -100, left: -100, pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(111,78,255,0.08) 0%, transparent 70%)', bottom: -80, right: -80, pointerEvents: 'none' }} />

            <div style={{
                background: '#fff', borderRadius: 24, padding: '48px 44px',
                width: '100%', maxWidth: 440,
                boxShadow: '0 8px 48px rgba(30,111,255,0.12)',
                position: 'relative', zIndex: 1,
            }}>
                <div style={{ marginBottom: 24 }}><Logo size="md" showText /></div>
                <div style={{ height: 1, background: 'linear-gradient(90deg, #e0e7ff, transparent)', marginBottom: 24 }} />

                {status === 'success' && verifiedRole === 'ADMIN' ? (
                    // ADMIN 인증 완료
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: 56, marginBottom: 16 }}>✅</div>
                        <h2 style={{ fontSize: 20, fontWeight: 700, color: '#1a1a2e', margin: '0 0 12px' }}>인증 완료!</h2>
                        <p style={{ fontSize: 14, color: '#666', lineHeight: 1.6 }}>{message}</p>
                    </div>
                ) : (
                    // 인증 입력 화면
                    <>
                        <h2 style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', margin: '0 0 6px', letterSpacing: '-0.3px' }}>이메일 인증</h2>
                        <p style={{ fontSize: 14, color: '#94a3b8', margin: '0 0 28px' }}>관리자로부터 받은 인증코드를 입력하세요</p>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                                <label style={{ fontSize: 13, fontWeight: 700, color: '#475569' }}>이메일</label>
                                <input type="email" placeholder="your@email.com" value={email}
                                       onChange={e => setEmail(e.target.value)}
                                       onKeyDown={e => e.key === 'Enter' && handleVerify()}
                                       style={{ padding: '13px 16px', borderRadius: 12, border: '1.5px solid #e2e8f0', fontSize: 14, outline: 'none', color: '#0f172a', background: '#fafbff' }} />
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                                <label style={{ fontSize: 13, fontWeight: 700, color: '#475569' }}>인증코드</label>
                                <input type="text" placeholder="6자리 코드" value={code} maxLength={6}
                                       onChange={e => setCode(e.target.value.replace(/[^0-9]/g, ''))}
                                       onKeyDown={e => e.key === 'Enter' && handleVerify()}
                                       style={{ padding: '13px 16px', borderRadius: 12, border: '1.5px solid #e2e8f0', fontSize: 24, outline: 'none', textAlign: 'center', letterSpacing: 12, fontWeight: 700, color: '#1E6FFF', background: '#fafbff' }} />
                            </div>

                            {message && (
                                <div style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '10px 14px', background: status === 'error' ? '#fff1f0' : '#f0f7ff', border: `1px solid ${status === 'error' ? '#ffd6d6' : '#d0e4ff'}`, borderRadius: 10, color: status === 'error' ? '#ff4d4f' : '#1E6FFF', fontSize: 13, fontWeight: 500 }}>
                                    <span>{status === 'error' ? '⚠️' : 'ℹ️'}</span><span>{message}</span>
                                </div>
                            )}

                            <button onClick={handleVerify} disabled={status === 'loading'}
                                    style={{ padding: 14, borderRadius: 12, background: status === 'loading' ? '#aaa' : 'linear-gradient(135deg, #1E6FFF 0%, #4F8FFF 100%)', color: '#fff', fontSize: 15, fontWeight: 700, border: 'none', cursor: status === 'loading' ? 'not-allowed' : 'pointer', boxShadow: '0 4px 16px rgba(30,111,255,0.35)' }}>
                                {status === 'loading' ? '인증 중...' : '인증하기'}
                            </button>
                        </div>
                    </>
                )}
            </div>

            {/* USER 테넌트 키 발송 모달 */}
            {showKeyModal && (
                <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', zIndex: 2000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <div style={{ background: '#fff', borderRadius: 24, padding: '40px 36px', width: '100%', maxWidth: 460, boxShadow: '0 8px 48px rgba(0,0,0,0.2)', position: 'relative' }}>
                        {!keySent ? (
                            <>
                                <div style={{ textAlign: 'center', marginBottom: 28 }}>
                                    <div style={{ fontSize: 52, marginBottom: 12 }}>✅</div>
                                    <h2 style={{ fontSize: 20, fontWeight: 800, color: '#0f172a', margin: '0 0 8px' }}>인증 완료!</h2>
                                    <p style={{ fontSize: 14, color: '#94a3b8', margin: 0 }}>
                                        UstraCode 연결을 위한 인증 코드를<br />이메일로 받으세요.
                                    </p>
                                </div>
                                <div style={{ background: '#f0f7ff', borderRadius: 12, padding: '14px 18px', marginBottom: 24, fontSize: 13, color: '#475569', lineHeight: 1.6 }}>
                                    <strong style={{ color: '#1E6FFF' }}>📧 {email}</strong> 으로<br />
                                    UstraCode Extension 인증 키를 발송합니다.
                                </div>
                                <button onClick={handleSendTenantKey} disabled={keySending}
                                        style={{ width: '100%', padding: 14, borderRadius: 12, background: keySending ? '#aaa' : 'linear-gradient(135deg, #1E6FFF 0%, #4F8FFF 100%)', color: '#fff', fontSize: 15, fontWeight: 700, border: 'none', cursor: keySending ? 'not-allowed' : 'pointer', boxShadow: '0 4px 16px rgba(30,111,255,0.3)', marginBottom: 12 }}>
                                    {keySending ? '발송 중...' : '📨 인증 코드 발송 요청'}
                                </button>
                                <button onClick={() => setShowKeyModal(false)}
                                        style={{ width: '100%', padding: 12, borderRadius: 12, background: '#f8faff', color: '#94a3b8', fontSize: 14, fontWeight: 600, border: '1.5px solid #e2e8f0', cursor: 'pointer' }}>
                                    나중에 하기
                                </button>
                            </>
                        ) : (
                            <>
                                <div style={{ textAlign: 'center', marginBottom: 24 }}>
                                    <div style={{ fontSize: 52, marginBottom: 12 }}>📨</div>
                                    <h2 style={{ fontSize: 20, fontWeight: 800, color: '#0f172a', margin: '0 0 8px' }}>발송 완료!</h2>
                                    <p style={{ fontSize: 14, color: '#94a3b8', margin: 0 }}>이메일을 확인하세요.</p>
                                </div>
                                {/* 임시: 개발 확인용 테넌트 키 노출 */}
                                {tenantKey && (
                                    <div style={{ background: '#f0fff8', border: '1.5px solid #6fcf97', borderRadius: 12, padding: '16px 18px', marginBottom: 20 }}>
                                        <div style={{ fontSize: 12, fontWeight: 700, color: '#27ae60', marginBottom: 8 }}>🔑 Tenant API Key (임시 표시)</div>
                                        <div style={{ fontFamily: 'monospace', fontSize: 13, color: '#1a1a2e', wordBreak: 'break-all', letterSpacing: 0.5 }}>{tenantKey}</div>
                                    </div>
                                )}
                                <div style={{ background: '#f8f9ff', borderRadius: 12, padding: '14px 18px', marginBottom: 20, fontSize: 13, color: '#555', lineHeight: 1.8 }}>
                                    <strong style={{ color: '#1E6FFF' }}>VS Code Extension 연결 방법</strong><br />
                                    1. VS Code에서 UstraCode 확장 열기<br />
                                    2. 이메일 + 발급된 Tenant API Key 입력<br />
                                    3. 인증 버튼 클릭
                                </div>
                                <button onClick={() => setShowKeyModal(false)}
                                        style={{ width: '100%', padding: 14, borderRadius: 12, background: 'linear-gradient(135deg, #1E6FFF 0%, #4F8FFF 100%)', color: '#fff', fontSize: 15, fontWeight: 700, border: 'none', cursor: 'pointer' }}>
                                    확인
                                </button>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
}