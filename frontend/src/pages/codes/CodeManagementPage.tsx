import { useState, useEffect, useCallback } from 'react';
import Sidebar from '../../components/common/Sidebar';
import Pagination from '../../components/common/Pagination';
import { codeGroupApi, codeApi } from '../../services/codeApi';
import type { CodeGroupDto, CodeDto, CodeGroupRequest, CodeRequest } from '../../services/codeApi';

// ── 폼 공통 스타일 ────────────────────────────────────────────────
const inputStyle: React.CSSProperties = {
    width: '100%', padding: '9px 12px', border: '1.5px solid #e0e0e0',
    borderRadius: 8, fontSize: 14, boxSizing: 'border-box',
    outline: 'none', color: '#1a1a2e', background: '#fafbff',
};
const labelStyle: React.CSSProperties = {
    display: 'block', fontSize: 13, fontWeight: 600, color: '#555', marginBottom: 5,
};
const btnPrimary: React.CSSProperties = {
    background: 'linear-gradient(135deg, #1E6FFF, #4f8eff)', color: '#fff', border: 'none',
    borderRadius: 8, padding: '9px 20px', fontSize: 14, fontWeight: 600, cursor: 'pointer',
};
const btnSecondary: React.CSSProperties = {
    background: '#e8eeff', color: '#1E6FFF', border: 'none',
    borderRadius: 6, padding: '4px 10px', fontSize: 12, cursor: 'pointer', fontWeight: 500,
};
const btnDanger: React.CSSProperties = {
    background: '#fee2e2', color: '#991b1b', border: 'none',
    borderRadius: 6, padding: '4px 10px', fontSize: 12, cursor: 'pointer', fontWeight: 500,
};

// ── 모달 ──────────────────────────────────────────────────────────
function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
    return (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 }}>
            <div style={{ background: '#fff', borderRadius: 16, padding: 32, minWidth: 440, boxShadow: '0 20px 60px rgba(0,0,0,0.2)', maxHeight: '90vh', overflowY: 'auto' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
                    <h3 style={{ margin: 0, fontSize: 18, fontWeight: 700, color: '#1a1a2e' }}>{title}</h3>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', fontSize: 22, cursor: 'pointer', color: '#888' }}>×</button>
                </div>
                {children}
            </div>
        </div>
    );
}

// ── CodeGroup 모달 ────────────────────────────────────────────────
function CodeGroupModal({ initial, onSave, onClose }: {
    initial?: CodeGroupDto; onSave: (data: CodeGroupRequest) => void; onClose: () => void;
}) {
    const [form, setForm] = useState<CodeGroupRequest>({
        groupCode: initial?.groupCode ?? '',
        groupName: initial?.groupName ?? '',
        description: initial?.description ?? '',
        sortOrder: initial?.sortOrder ?? 0,
        active: initial?.active ?? true,
    });
    return (
        <Modal title={initial ? '코드그룹 수정' : '코드그룹 추가'} onClose={onClose}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                    <label style={labelStyle}>그룹 코드 *</label>
                    <input style={inputStyle} value={form.groupCode} disabled={!!initial}
                           onChange={e => setForm(f => ({ ...f, groupCode: e.target.value.toUpperCase() }))}
                           placeholder="예: USER_ROLE" />
                </div>
                <div>
                    <label style={labelStyle}>그룹명 *</label>
                    <input style={inputStyle} value={form.groupName}
                           onChange={e => setForm(f => ({ ...f, groupName: e.target.value }))}
                           placeholder="예: 사용자 역할" />
                </div>
                <div>
                    <label style={labelStyle}>설명</label>
                    <input style={inputStyle} value={form.description}
                           onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                           placeholder="코드그룹 설명" />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div>
                        <label style={labelStyle}>정렬순서</label>
                        <input style={inputStyle} type="number" value={form.sortOrder}
                               onChange={e => setForm(f => ({ ...f, sortOrder: Number(e.target.value) }))} />
                    </div>
                    <div>
                        <label style={labelStyle}>활성여부</label>
                        <select style={inputStyle} value={String(form.active)}
                                onChange={e => setForm(f => ({ ...f, active: e.target.value === 'true' }))}>
                            <option value="true">활성</option>
                            <option value="false">비활성</option>
                        </select>
                    </div>
                </div>
                <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
                    <button style={{ background: '#f4f4f8', color: '#666', border: 'none', borderRadius: 8, padding: '10px 20px', fontSize: 14, cursor: 'pointer' }} onClick={onClose}>취소</button>
                    <button style={{ background: 'linear-gradient(135deg, #1E6FFF, #4f8eff)', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 24px', fontSize: 14, fontWeight: 600, cursor: 'pointer' }} onClick={() => onSave(form)}>저장</button>
                </div>
            </div>
        </Modal>
    );
}

// ── Code 모달 ─────────────────────────────────────────────────────
function CodeModal({ groupId, initial, onSave, onClose }: {
    groupId: number; initial?: CodeDto; onSave: (data: CodeRequest) => void; onClose: () => void;
}) {
    const [form, setForm] = useState<CodeRequest>({
        groupId,
        code: initial?.code ?? '',
        codeName: initial?.codeName ?? '',
        description: initial?.description ?? '',
        sortOrder: initial?.sortOrder ?? 0,
        active: initial?.active ?? true,
    });
    return (
        <Modal title={initial ? '코드 수정' : '코드 추가'} onClose={onClose}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                    <label style={labelStyle}>코드 *</label>
                    <input style={inputStyle} value={form.code} disabled={!!initial}
                           onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))}
                           placeholder="예: ADMIN" />
                </div>
                <div>
                    <label style={labelStyle}>코드명 *</label>
                    <input style={inputStyle} value={form.codeName}
                           onChange={e => setForm(f => ({ ...f, codeName: e.target.value }))}
                           placeholder="예: 관리자" />
                </div>
                <div>
                    <label style={labelStyle}>설명</label>
                    <input style={inputStyle} value={form.description}
                           onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                           placeholder="코드 설명" />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                    <div>
                        <label style={labelStyle}>정렬순서</label>
                        <input style={inputStyle} type="number" value={form.sortOrder}
                               onChange={e => setForm(f => ({ ...f, sortOrder: Number(e.target.value) }))} />
                    </div>
                    <div>
                        <label style={labelStyle}>활성여부</label>
                        <select style={inputStyle} value={String(form.active)}
                                onChange={e => setForm(f => ({ ...f, active: e.target.value === 'true' }))}>
                            <option value="true">활성</option>
                            <option value="false">비활성</option>
                        </select>
                    </div>
                </div>
                <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end', marginTop: 8 }}>
                    <button style={{ background: '#f4f4f8', color: '#666', border: 'none', borderRadius: 8, padding: '10px 20px', fontSize: 14, cursor: 'pointer' }} onClick={onClose}>취소</button>
                    <button style={{ background: 'linear-gradient(135deg, #1E6FFF, #4f8eff)', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 24px', fontSize: 14, fontWeight: 600, cursor: 'pointer' }} onClick={() => onSave(form)}>저장</button>
                </div>
            </div>
        </Modal>
    );
}

// ── 페이징 헬퍼 ───────────────────────────────────────────────────
function paginate<T>(items: T[], page: number, size: number) {
    const total = items.length;
    const totalPages = Math.max(1, Math.ceil(total / size));
    const safePage = Math.min(page, totalPages - 1);
    const start = safePage * size;
    return {
        content: items.slice(start, start + size),
        page: safePage,
        totalPages,
        totalElements: total,
        first: safePage === 0,
        last: safePage >= totalPages - 1,
        size,
    };
}

// ── 메인 페이지 ───────────────────────────────────────────────────
export default function CodeManagementPage() {
    // 코드그룹
    const [allGroups, setAllGroups] = useState<CodeGroupDto[]>([]);
    const [groupKeyword, setGroupKeyword] = useState('');
    const [groupPage, setGroupPage] = useState(0);
    const [groupSize, setGroupSize] = useState(10);
    const [selectedGroup, setSelectedGroup] = useState<CodeGroupDto | null>(null);

    // 코드
    const [allCodes, setAllCodes] = useState<CodeDto[]>([]);
    const [codeKeyword, setCodeKeyword] = useState('');
    const [codePage, setCodePage] = useState(0);
    const [codeSize, setCodeSize] = useState(10);

    // 모달
    const [groupModal, setGroupModal] = useState<{ open: boolean; data?: CodeGroupDto }>({ open: false });
    const [codeModal, setCodeModal] = useState<{ open: boolean; data?: CodeDto }>({ open: false });

    // 코드그룹 로드
    const loadGroups = useCallback(async (kw?: string) => {
        const res = await codeGroupApi.getAll(kw);
        setAllGroups(res.data);
        setGroupPage(0);
    }, []);

    // 코드 로드
    const loadCodes = useCallback(async (groupId: number, kw?: string) => {
        const res = await codeApi.getByGroupId(groupId, kw);
        setAllCodes(res.data);
        setCodePage(0);
    }, []);

    useEffect(() => { loadGroups(); }, [loadGroups]);

    useEffect(() => {
        if (selectedGroup) loadCodes(selectedGroup.id, codeKeyword);
        else setAllCodes([]);
    }, [selectedGroup]);

    // 필터링된 데이터
    const filteredGroups = allGroups.filter(g =>
        !groupKeyword || g.groupCode.includes(groupKeyword.toUpperCase()) || g.groupName.includes(groupKeyword)
    );
    const filteredCodes = allCodes.filter(c =>
        !codeKeyword || c.code.includes(codeKeyword.toUpperCase()) || c.codeName.includes(codeKeyword)
    );

    // 페이징 적용
    const groupPaged = paginate(filteredGroups, groupPage, groupSize);
    const codePaged = paginate(filteredCodes, codePage, codeSize);

    // 검색
    const handleGroupSearch = (kw: string) => { setGroupKeyword(kw); setGroupPage(0); };
    const handleCodeSearch = (kw: string) => { setCodeKeyword(kw); setCodePage(0); };

    // 그룹 저장
    const handleGroupSave = async (data: CodeGroupRequest) => {
        if (groupModal.data) await codeGroupApi.update(groupModal.data.id, data);
        else await codeGroupApi.create(data);
        setGroupModal({ open: false });
        loadGroups(groupKeyword);
    };

    // 그룹 삭제
    const handleGroupDelete = async (id: number) => {
        if (!confirm('코드그룹을 삭제하면 하위 코드도 모두 삭제됩니다. 삭제하시겠습니까?')) return;
        await codeGroupApi.delete(id);
        if (selectedGroup?.id === id) { setSelectedGroup(null); setAllCodes([]); }
        loadGroups(groupKeyword);
    };

    // 코드 저장
    const handleCodeSave = async (data: CodeRequest) => {
        if (codeModal.data) await codeApi.update(codeModal.data.id, data);
        else await codeApi.create(data);
        setCodeModal({ open: false });
        if (selectedGroup) loadCodes(selectedGroup.id, codeKeyword);
    };

    // 코드 삭제
    const handleCodeDelete = async (id: number) => {
        if (!confirm('코드를 삭제하시겠습니까?')) return;
        await codeApi.delete(id);
        if (selectedGroup) loadCodes(selectedGroup.id, codeKeyword);
    };

    return (
        <div style={{ display: 'flex', minHeight: '100vh', background: 'linear-gradient(135deg, #f0f4ff 0%, #e8eeff 100%)' }}>
            <Sidebar />
            <main style={{ flex: 1, padding: '32px', overflowY: 'auto' }}>

                {/* 헤더 */}
                <div style={{ marginBottom: 28 }}>
                    <h1 style={{ fontSize: 24, fontWeight: 700, color: '#1a1a2e', margin: 0 }}>코드 관리</h1>
                    <p style={{ color: '#666', marginTop: 4, fontSize: 14, margin: '4px 0 0' }}>시스템 공통 코드를 관리합니다</p>
                </div>

                {/* 2-panel */}
                <div style={{ display: 'grid', gridTemplateColumns: '380px 1fr', gap: 20, alignItems: 'start' }}>

                    {/* ── 좌측: 코드그룹 패널 ── */}
                    <div style={{ background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                            <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#1a1a2e' }}>
                                코드 그룹
                                <span style={{ fontSize: 13, color: '#888', fontWeight: 400, marginLeft: 6 }}>
                                    ({groupPaged.totalElements}건)
                                </span>
                            </h2>
                            <button style={btnPrimary} onClick={() => setGroupModal({ open: true })}>+ 추가</button>
                        </div>

                        {/* 그룹 검색 */}
                        <input style={{ ...inputStyle, marginBottom: 12 }}
                               placeholder="그룹코드, 그룹명 검색..."
                               value={groupKeyword}
                               onChange={e => handleGroupSearch(e.target.value)} />

                        {/* 그룹 목록 */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 6, minHeight: 200 }}>
                            {groupPaged.content.length === 0 ? (
                                <div style={{ textAlign: 'center', color: '#aaa', padding: '30px 0', fontSize: 14 }}>
                                    코드그룹이 없습니다
                                </div>
                            ) : groupPaged.content.map(group => (
                                <div key={group.id}
                                     onClick={() => { setSelectedGroup(group); setCodeKeyword(''); setCodePage(0); }}
                                     style={{
                                         padding: '11px 14px', borderRadius: 10, cursor: 'pointer',
                                         border: selectedGroup?.id === group.id ? '2px solid #1E6FFF' : '2px solid transparent',
                                         background: selectedGroup?.id === group.id ? '#eef4ff' : '#fafbff',
                                         display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                                         transition: 'all 0.15s',
                                     }}>
                                    <div>
                                        <div style={{ fontWeight: 700, fontSize: 14, color: '#1a1a2e' }}>{group.groupCode}</div>
                                        <div style={{ fontSize: 12, color: '#888', marginTop: 2 }}>{group.groupName}</div>
                                    </div>
                                    <div style={{ display: 'flex', gap: 5, alignItems: 'center' }}
                                         onClick={e => e.stopPropagation()}>
                                        <span style={{
                                            fontSize: 11, padding: '2px 8px', borderRadius: 20,
                                            background: group.active ? '#e8f4fd' : '#f5f5f5',
                                            color: group.active ? '#1E6FFF' : '#aaa', fontWeight: 600,
                                        }}>{group.active ? '활성' : '비활성'}</span>
                                        <button style={btnSecondary}
                                                onClick={() => setGroupModal({ open: true, data: group })}>수정</button>
                                        <button style={btnDanger}
                                                onClick={() => handleGroupDelete(group.id)}>삭제</button>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* 그룹 페이징 */}
                        <Pagination
                            page={groupPaged.page}
                            totalPages={groupPaged.totalPages}
                            totalElements={groupPaged.totalElements}
                            size={groupSize}
                            onPageChange={setGroupPage}
                            onSizeChange={s => { setGroupSize(s); setGroupPage(0); }}
                        />
                    </div>

                    {/* ── 우측: 코드 패널 ── */}
                    <div style={{ background: '#fff', borderRadius: 12, padding: 20, boxShadow: '0 2px 8px rgba(0,0,0,0.06)' }}>
                        {selectedGroup ? (
                            <>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
                                    <h2 style={{ margin: 0, fontSize: 16, fontWeight: 700, color: '#1a1a2e' }}>
                                        {selectedGroup.groupCode}
                                        <span style={{ fontSize: 13, color: '#888', fontWeight: 400, marginLeft: 8 }}>
                                            {selectedGroup.groupName}
                                        </span>
                                        <span style={{ fontSize: 13, color: '#888', fontWeight: 400, marginLeft: 6 }}>
                                            ({codePaged.totalElements}건)
                                        </span>
                                    </h2>
                                    <button style={btnPrimary}
                                            onClick={() => setCodeModal({ open: true })}>+ 코드 추가</button>
                                </div>

                                {/* 코드 검색 */}
                                <input style={{ ...inputStyle, marginBottom: 14 }}
                                       placeholder="코드, 코드명 검색..."
                                       value={codeKeyword}
                                       onChange={e => handleCodeSearch(e.target.value)} />

                                {/* 코드 테이블 */}
                                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 14 }}>
                                    <thead>
                                    <tr style={{ background: '#f4f6fb' }}>
                                        {['코드', '코드명', '설명', '순서', '상태', '관리'].map(h => (
                                            <th key={h} style={{
                                                padding: '10px 12px', textAlign: 'left',
                                                fontWeight: 700, color: '#555', fontSize: 13,
                                                borderBottom: '2px solid #e8edf5',
                                            }}>{h}</th>
                                        ))}
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {codePaged.content.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} style={{ textAlign: 'center', padding: '30px 0', color: '#aaa' }}>
                                                코드가 없습니다
                                            </td>
                                        </tr>
                                    ) : codePaged.content.map(code => (
                                        <tr key={code.id} style={{ borderBottom: '1px solid #f0f0f0' }}>
                                            <td style={{ padding: '11px 12px', fontWeight: 700, color: '#1E6FFF' }}>{code.code}</td>
                                            <td style={{ padding: '11px 12px', color: '#1a1a2e' }}>{code.codeName}</td>
                                            <td style={{ padding: '11px 12px', color: '#888', maxWidth: 200 }}>{code.description}</td>
                                            <td style={{ padding: '11px 12px', color: '#555', textAlign: 'center' }}>{code.sortOrder}</td>
                                            <td style={{ padding: '11px 12px' }}>
                                                    <span style={{
                                                        fontSize: 12, padding: '2px 10px', borderRadius: 20,
                                                        background: code.active ? '#e8f4fd' : '#f5f5f5',
                                                        color: code.active ? '#1E6FFF' : '#aaa', fontWeight: 600,
                                                    }}>{code.active ? '활성' : '비활성'}</span>
                                            </td>
                                            <td style={{ padding: '11px 12px' }}>
                                                <div style={{ display: 'flex', gap: 6 }}>
                                                    <button style={btnSecondary}
                                                            onClick={() => setCodeModal({ open: true, data: code })}>수정</button>
                                                    <button style={btnDanger}
                                                            onClick={() => handleCodeDelete(code.id)}>삭제</button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>

                                {/* 코드 페이징 */}
                                <Pagination
                                    page={codePaged.page}
                                    totalPages={codePaged.totalPages}
                                    totalElements={codePaged.totalElements}
                                    size={codeSize}
                                    onPageChange={setCodePage}
                                    onSizeChange={s => { setCodeSize(s); setCodePage(0); }}
                                />
                            </>
                        ) : (
                            <div style={{
                                display: 'flex', flexDirection: 'column', alignItems: 'center',
                                justifyContent: 'center', height: 400, color: '#aaa'
                            }}>
                                <div style={{ fontSize: 52, marginBottom: 14 }}>📋</div>
                                <div style={{ fontSize: 15, fontWeight: 600 }}>좌측에서 코드그룹을 선택하세요</div>
                            </div>
                        )}
                    </div>
                </div>

                {/* 모달 */}
                {groupModal.open && (
                    <CodeGroupModal
                        initial={groupModal.data}
                        onSave={handleGroupSave}
                        onClose={() => setGroupModal({ open: false })}
                    />
                )}
                {codeModal.open && selectedGroup && (
                    <CodeModal
                        groupId={selectedGroup.id}
                        initial={codeModal.data}
                        onSave={handleCodeSave}
                        onClose={() => setCodeModal({ open: false })}
                    />
                )}
            </main>
        </div>
    );
}