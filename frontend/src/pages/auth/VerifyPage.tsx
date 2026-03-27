import { useState } from 'react';
import { userApi } from '../../services/userApi';
import Logo from '../../components/common/Logo';

export default function VerifyPage() {
    const [email, setEmail] = useState('');
    const [code, setCode] = useState('');
    const [step, setStep] = useState<'input' | 'selectProject' | 'verify' | 'done'>('input');
    const [projects, setProjects] = useState<{ code: string; name: string }[]>([]);
    const [selectedProject, setSelectedProject] = useState('');
    const [orgInfo, setOrgInfo] = useState({ company: '', department: '', project: '' });
    const [devCode, setDevCode] = useState('');
    const [message, setMessage] = useState('');
    const [isError, setIsError] = useState(false);
    const [loading, setLoading] = useState(false);
    const [tenantKey, setTenantKey] = useState('');

    const requestCode = async (projectCode?: string) => {
        setLoading(true); setMessage(''); setIsError(false);
        try {
            const res = await userApi.requestVerification(email.trim(), projectCode);
            if (res.data.requireProjectSelection) {
                setProjects(res.data.projects);
                setStep('selectProject');
            } else {
                setOrgInfo({ company: res.data.company, department: res.data.department, project: res.data.project });
                setDevCode(res.data.verificationCode);
                setStep('verify');
            }
        } catch (e: any) {
            setMessage(e?.response?.data?.message || '인증코드 요청에 실패했습니다.');
            setIsError(true);
        } finally { setLoading(false); }
    };

    const handleRequestCode = async () => {
        if (!email.trim()) { setMessage('이메일을 입력해주세요.'); setIsError(true); return; }
        await requestCode();
    };

    const handleProjectSelect = async () => {
        if (!selectedProject) { setMessage('프로젝트를 선택해주세요.'); setIsError(true); return; }
        await requestCode(selectedProject);
    };

    const handleVerify = async () => {
        if (!code.trim()) { setMessage('인증코드를 입력해주세요.'); setIsError(true); return; }
        setLoading(true); setMessage(''); setIsError(false);
        try {
            await userApi.verifyEmail(email.trim(), code.trim());
            const keyRes = await userApi.sendTenantKey(email.trim());
            setTenantKey(keyRes.data.tenantApiKey || '');
            setStep('done');
        } catch (e: any) {
            setMessage(e?.response?.data?.message || '인증에 실패했습니다.');
            setIsError(true);
        } finally { setLoading(false); }
    };

    const cardStyle: React.CSSProperties = {
        background: '#fff', borderRadius: 24, padding: '48px 44px',
        width: '100%', maxWidth: 460,
        boxShadow: '0 8px 48px rgba(30,111,255,0.12)',
        position: 'relative', zIndex: 1,
    };
    const inputStyle: React.CSSProperties = {
        padding: '13px 16px', borderRadius: 12, border: '1.5px solid #e2e8f0',
        fontSize: 14, outline: 'none', color: '#0f172a', background: '#fafbff',
        width: '100%', boxSizing: 'border-box',
    };
    const labelStyle: React.CSSProperties = {
        fontSize: 13, fontWeight: 700, color: '#475569', display: 'block', marginBottom: 7,
    };
    const btnPrimary: React.CSSProperties = {
        padding: 14, borderRadius: 12,
        background: 'linear-gradient(135deg, #1E6FFF 0%, #4F8FFF 100%)',
        color: '#fff', fontSize: 15, fontWeight: 700, border: 'none',
        cursor: 'pointer', boxShadow: '0 4px 16px rgba(30,111,255,0.35)', width: '100%',
    };
    const btnSecondary: React.CSSProperties = {
        padding: 12, borderRadius: 12, background: '#f8faff', color: '#94a3b8',
        fontSize: 14, fontWeight: 600, border: '1.5px solid #e2e8f0', cursor: 'pointer', width: '100%',
    };

    const ErrorMsg = () => message ? (
        <div style={{ padding: '10px 14px', background: isError ? '#fff1f0' : '#f0f7ff', border: `1px solid ${isError ? '#ffd6d6' : '#d0e4ff'}`, borderRadius: 10, color: isError ? '#ff4d4f' : '#1E6FFF', fontSize: 13 }}>
            {isError ? '⚠️' : 'ℹ️'} {message}
        </div>
    ) : null;

    return (
        <div style={{
            minHeight: '100vh',
            background: 'linear-gradient(135deg, #e8eeff 0%, #f0e8ff 50%, #e8f4ff 100%)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: "'Pretendard', 'Noto Sans KR', sans-serif",
        }}>
            <div style={cardStyle}>
                <div style={{ marginBottom: 24 }}><Logo size="md" showText /></div>
                <div style={{ height: 1, background: 'linear-gradient(90deg, #e0e7ff, transparent)', marginBottom: 24 }} />

                {/* STEP 1: 이메일 입력 */}
                {step === 'input' && (
                    <>
                        <h2 style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', margin: '0 0 6px' }}>이메일 인증</h2>
                        <p style={{ fontSize: 14, color: '#94a3b8', margin: '0 0 28px' }}>회사 이메일을 입력하면 인증코드를 발급해드립니다.</p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                            <div>
                                <label style={labelStyle}>이메일</label>
                                <input type="email" placeholder="your@company.com" value={email}
                                       onChange={e => setEmail(e.target.value)}
                                       onKeyDown={e => e.key === 'Enter' && handleRequestCode()}
                                       style={inputStyle} />
                            </div>
                            <ErrorMsg />
                            <button onClick={handleRequestCode} disabled={loading}
                                    style={{ ...btnPrimary, background: loading ? '#aaa' : 'linear-gradient(135deg, #1E6FFF 0%, #4F8FFF 100%)' }}>
                                {loading ? '요청 중...' : '인증코드 요청'}
                            </button>
                        </div>
                    </>
                )}

                {/* STEP 2: 프로젝트 선택 */}
                {step === 'selectProject' && (
                    <>
                        <h2 style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', margin: '0 0 6px' }}>프로젝트 선택</h2>
                        <p style={{ fontSize: 14, color: '#94a3b8', margin: '0 0 20px' }}>소속 프로젝트를 선택해주세요.</p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                            <div>
                                <label style={labelStyle}>프로젝트</label>
                                <select value={selectedProject} onChange={e => setSelectedProject(e.target.value)}
                                        style={{ ...inputStyle, cursor: 'pointer' }}>
                                    <option value="">-- 프로젝트 선택 --</option>
                                    {projects.map(p => (
                                        <option key={p.code} value={p.code}>{p.name}</option>
                                    ))}
                                </select>
                            </div>
                            <ErrorMsg />
                            <button onClick={handleProjectSelect} disabled={loading}
                                    style={{ ...btnPrimary, background: loading ? '#aaa' : 'linear-gradient(135deg, #1E6FFF 0%, #4F8FFF 100%)' }}>
                                {loading ? '처리 중...' : '선택 완료'}
                            </button>
                            <button onClick={() => { setStep('input'); setMessage(''); setSelectedProject(''); }}
                                    style={btnSecondary}>
                                이메일 다시 입력
                            </button>
                        </div>
                    </>
                )}

                {/* STEP 3: 인증코드 입력 */}
                {step === 'verify' && (
                    <>
                        <h2 style={{ fontSize: 22, fontWeight: 800, color: '#0f172a', margin: '0 0 6px' }}>인증코드 입력</h2>
                        <p style={{ fontSize: 14, color: '#94a3b8', margin: '0 0 20px' }}>{email} 으로 발급된 코드를 입력하세요.</p>

                        <div style={{ background: '#f0f7ff', borderRadius: 12, padding: '14px 18px', marginBottom: 20, fontSize: 13, color: '#334155', lineHeight: 1.8 }}>
                            <div style={{ fontWeight: 700, color: '#1E6FFF', marginBottom: 6 }}>🏢 소속 조직 확인</div>
                            <div>회사: <strong>{orgInfo.company}</strong></div>
                            <div>부서: <strong>{orgInfo.department}</strong></div>
                            <div>프로젝트: <strong>{orgInfo.project}</strong></div>
                        </div>

                        {devCode && (
                            <div style={{ background: '#fffbeb', border: '1.5px solid #fde68a', borderRadius: 12, padding: '12px 16px', marginBottom: 20 }}>
                                <div style={{ fontWeight: 700, color: '#92400e', marginBottom: 4, fontSize: 13 }}>🔑 인증코드 (개발용 임시 표시)</div>
                                <div style={{ fontFamily: 'monospace', fontSize: 24, fontWeight: 800, color: '#1E6FFF', letterSpacing: 8 }}>{devCode}</div>
                            </div>
                        )}

                        <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                            <div>
                                <label style={labelStyle}>인증코드</label>
                                <input type="text" placeholder="6자리 코드" value={code} maxLength={6}
                                       onChange={e => setCode(e.target.value.replace(/[^0-9]/g, ''))}
                                       onKeyDown={e => e.key === 'Enter' && handleVerify()}
                                       style={{ ...inputStyle, fontSize: 24, textAlign: 'center', letterSpacing: 12, fontWeight: 700, color: '#1E6FFF' }} />
                            </div>
                            <ErrorMsg />
                            <button onClick={handleVerify} disabled={loading}
                                    style={{ ...btnPrimary, background: loading ? '#aaa' : 'linear-gradient(135deg, #1E6FFF 0%, #4F8FFF 100%)' }}>
                                {loading ? '인증 중...' : '인증하기'}
                            </button>
                            <button onClick={() => { setStep('input'); setCode(''); setMessage(''); }}
                                    style={btnSecondary}>
                                이메일 다시 입력
                            </button>
                        </div>
                    </>
                )}

                {/* STEP 4: 완료 */}
                {step === 'done' && (
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: 56, marginBottom: 16 }}>OK</div>
                        <h2 style={{ fontSize: 20, fontWeight: 700, color: '#1a1a2e', margin: '0 0 12px' }}>인증 완료!</h2>
                        <p style={{ fontSize: 14, color: '#94a3b8', margin: '0 0 24px' }}>아래 정보를 UstraCode Extension에 입력하세요.</p>

                        {tenantKey && (
                            <div style={{ background: '#f0fff8', border: '1.5px solid #6fcf97', borderRadius: 12, padding: '16px 18px', marginBottom: 16, textAlign: 'left' }}>
                                <div style={{ fontSize: 12, fontWeight: 700, color: '#27ae60', marginBottom: 8 }}>Tenant API Key</div>
                                <div style={{ fontFamily: 'monospace', fontSize: 13, color: '#1a1a2e', wordBreak: 'break-all' }}>{tenantKey}</div>
                            </div>
                        )}

                        <div style={{ background: '#f0f7ff', border: '1.5px solid #bfdbfe', borderRadius: 12, padding: '16px 18px', marginBottom: 16, textAlign: 'left' }}>
                            <div style={{ fontSize: 12, fontWeight: 700, color: '#1E6FFF', marginBottom: 8 }}>Internal Server URL</div>
                            <div style={{ fontFamily: 'monospace', fontSize: 13, color: '#1a1a2e', wordBreak: 'break-all' }}>
                                https://dell-ustracode-in.deepbird.com
                            </div>
                        </div>

                        <div style={{ background: '#faf5ff', border: '1.5px solid #d8b4fe', borderRadius: 12, padding: '16px 18px', marginBottom: 20, textAlign: 'left' }}>
                            <div style={{ fontSize: 12, fontWeight: 700, color: '#7c3aed', marginBottom: 8 }}>VS Code Extension 설치</div>
                            <div style={{ fontSize: 13, color: '#555', marginBottom: 12, lineHeight: 1.6 }}>
                                VSIX 파일을 다운로드 후 VS Code에서 설치하세요.
                            </div>
                            <button
                                onClick={() => { window.location.href = 'https://dell-ustracode-in.deepbird.com/api/extension/download'; }}
                                style={{
                                    padding: '10px 20px',
                                    background: 'linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)',
                                    color: '#fff', borderRadius: 10, fontSize: 14, fontWeight: 700,
                                    border: 'none', cursor: 'pointer',
                                    boxShadow: '0 4px 12px rgba(124,58,237,0.3)',
                                }}
                            >
                                VSIX 다운로드
                            </button>
                        </div>

                        <div style={{ background: '#f8f9ff', borderRadius: 12, padding: '14px 18px', fontSize: 13, color: '#555', lineHeight: 1.8, textAlign: 'left' }}>
                            <strong style={{ color: '#1E6FFF' }}>VS Code Extension 설정 순서</strong>
                            <br />
                            1. VSIX 다운로드 후 VS Code에서 설치
                            <br />
                            2. UstraCode 패널 열기 - 설정 아이콘 클릭
                            <br />
                            3. Internal Server URL + Tenant API Key 입력
                            <br />
                            4. 인증 버튼 클릭
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}