import React, { useContext, useState } from 'react';
import { AppContext } from '../App';
import {
  Key, Cpu, Shield, User, Plus, Trash2, Check, AlertTriangle,
  Zap, Eye, EyeOff, TestTube, Lock, Copy, RefreshCw
} from 'lucide-react';

const LLM_PROVIDERS = [
  { id: 'openai', name: 'OpenAI', models: 'GPT-4o, GPT-4o-mini', placeholder: 'sk-proj-...', testUrl: 'https://api.openai.com/v1/models', authHeader: (k) => `Bearer ${k}`, color: '#10a37f' },
  { id: 'anthropic', name: 'Anthropic', models: 'Claude Sonnet, Opus', placeholder: 'sk-ant-...', testUrl: 'https://api.anthropic.com/v1/models', authHeader: (k) => k, headerName: 'x-api-key', extraHeaders: { 'anthropic-version': '2023-06-01' }, color: '#d4a27f' },
  { id: 'groq', name: 'Groq', models: 'Llama 3, Mixtral (fast)', placeholder: 'gsk_...', testUrl: 'https://api.groq.com/openai/v1/models', authHeader: (k) => `Bearer ${k}`, color: '#f55036' },
  { id: 'deepseek', name: 'DeepSeek', models: 'DeepSeek-V3, Coder', placeholder: 'sk-...', testUrl: 'https://api.deepseek.com/models', authHeader: (k) => `Bearer ${k}`, color: '#4f8df7' },
  { id: 'together', name: 'Together AI', models: 'Open source models', placeholder: 'tok_...', testUrl: 'https://api.together.xyz/v1/models', authHeader: (k) => `Bearer ${k}`, color: '#6366f1' },
];

export default function Settings() {
  const { user, llmKeys, setLlmKeys } = useContext(AppContext);
  const [section, setSection] = useState('llm');

  // Profile state
  const [profileName, setProfileName] = useState(user.name);
  const [profileEmail, setProfileEmail] = useState(user.email);
  const [profileOrg, setProfileOrg] = useState(user.organization.name);
  const [profileSaved, setProfileSaved] = useState(false);

  // Security state
  const [currentPw, setCurrentPw] = useState('');
  const [newPw, setNewPw] = useState('');
  const [confirmPw, setConfirmPw] = useState('');
  const [pwError, setPwError] = useState('');
  const [pwSuccess, setPwSuccess] = useState(false);
  const [twoFAEnabled, setTwoFAEnabled] = useState(false);

  // API Keys state
  const [apiKeys, setApiKeys] = useState([
    { id: 'apk_01', name: 'Production Key', key: 'ap_live_' + generateId(24), created: '2026-05-10', lastUsed: '2026-05-14', scopes: ['trigger', 'read'] }
  ]);

  // LLM state
  const [showAddModal, setShowAddModal] = useState(false);
  const [newProvider, setNewProvider] = useState('openai');
  const [newKey, setNewKey] = useState('');
  const [showKey, setShowKey] = useState({});
  const [testing, setTesting] = useState(null);
  const [testResult, setTestResult] = useState({});

  // ── LLM Functions ──
  const handleTestKey = async (entry) => {
    setTesting(entry.id);
    setTestResult(prev => ({ ...prev, [entry.id]: null }));
    const provider = LLM_PROVIDERS.find(p => p.id === entry.provider);
    try {
      const headers = { 'Content-Type': 'application/json' };
      if (provider.headerName) {
        headers[provider.headerName] = provider.authHeader(entry.apiKey);
      } else {
        headers['Authorization'] = provider.authHeader(entry.apiKey);
      }
      if (provider.extraHeaders) Object.assign(headers, provider.extraHeaders);
      const res = await fetch(provider.testUrl, { method: 'GET', headers });
      setTestResult(prev => ({ ...prev, [entry.id]: res.ok ? 'success' : 'error' }));
    } catch {
      setTestResult(prev => ({ ...prev, [entry.id]: 'error' }));
    }
    setTesting(null);
  };

  const handleAddKey = () => {
    if (!newKey.trim()) return;
    const provider = LLM_PROVIDERS.find(p => p.id === newProvider);
    const entry = { id: 'llm_' + Date.now(), provider: newProvider, providerName: provider.name, apiKey: newKey, isDefault: llmKeys.length === 0, createdAt: new Date().toISOString() };
    setLlmKeys(prev => [...prev, entry]);
    // Auto-test the new key
    setTimeout(() => handleTestKey(entry), 300);
    setNewKey('');
    setShowAddModal(false);
  };

  const handleSetDefault = (id) => setLlmKeys(prev => prev.map(k => ({ ...k, isDefault: k.id === id })));
  const handleDeleteKey = (id) => {
    setLlmKeys(prev => {
      const rem = prev.filter(k => k.id !== id);
      if (rem.length > 0 && !rem.some(k => k.isDefault)) rem[0].isDefault = true;
      return rem;
    });
    setTestResult(prev => { const n = { ...prev }; delete n[id]; return n; });
  };

  // ── Profile Save ──
  const handleSaveProfile = () => {
    user.name = profileName;
    user.email = profileEmail;
    user.organization.name = profileOrg;
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 2000);
  };

  // ── Password Change ──
  const handleChangePassword = () => {
    setPwError(''); setPwSuccess(false);
    if (!currentPw) { setPwError('Current password is required'); return; }
    if (newPw.length < 8) { setPwError('New password must be at least 8 characters'); return; }
    if (newPw !== confirmPw) { setPwError('Passwords do not match'); return; }
    setPwSuccess(true);
    setCurrentPw(''); setNewPw(''); setConfirmPw('');
    setTimeout(() => setPwSuccess(false), 3000);
  };

  // ── API Key Generation ──
  const handleGenerateApiKey = () => {
    const newApiKey = { id: 'apk_' + Date.now(), name: 'Key ' + (apiKeys.length + 1), key: 'ap_live_' + generateId(32), created: new Date().toISOString().split('T')[0], lastUsed: 'Never', scopes: ['trigger', 'read'] };
    setApiKeys(prev => [...prev, newApiKey]);
  };

  const handleRevokeKey = (id) => setApiKeys(prev => prev.filter(k => k.id !== id));
  const handleCopyKey = (key) => { navigator.clipboard.writeText(key); };

  const maskKey = (key) => key.length <= 8 ? '••••••••' : key.slice(0, 7) + '•'.repeat(Math.max(key.length - 11, 4)) + key.slice(-4);

  const sections = [
    { id: 'llm', label: 'LLM Providers', icon: Cpu },
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'api', label: 'API Keys', icon: Key },
  ];

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Settings</h1>
        <p className="page-subtitle">Manage LLM providers, profile, security, and API access</p>
      </div>

      <div style={{ display: 'flex', gap: 32 }}>
        {/* Nav */}
        <div style={{ width: 220, flexShrink: 0 }}>
          {sections.map(s => { const I = s.icon; return (
            <div key={s.id} className={`sidebar-item${section === s.id ? ' active' : ''}`} onClick={() => setSection(s.id)}><I size={16} /><span>{s.label}</span></div>
          ); })}
        </div>

        <div style={{ flex: 1 }}>
          {/* ═══ LLM Providers ═══ */}
          {section === 'llm' && (
            <div className="animate-in">
              <div className="flex justify-between items-center mb-20">
                <div>
                  <h2 style={{ fontSize: '1.15rem', fontWeight: 600, color: 'var(--text-0)' }}>LLM Providers (BYOLLM)</h2>
                  <p className="text-sm text-muted mt-8">Your agents use your LLM keys. Keys are validated against the provider's API.</p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowAddModal(true)}><Plus size={16} /> Add Provider</button>
              </div>

              {/* Platform LLM info */}
              <div className="card mb-20" style={{ borderColor: 'rgba(124,58,237,0.2)' }}>
                <div className="flex items-center gap-12">
                  <Zap size={20} color="var(--brand-light)" />
                  <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-0)' }}>Platform LLM (Free Tier)</div>
                    <p className="text-sm text-muted mt-8">Free tier users get limited platform LLM access. The platform admin configures this key in <code style={{ background: 'var(--bg-4)', padding: '1px 6px', borderRadius: 3, fontFamily: 'var(--mono)', fontSize: '0.78rem' }}>.env</code> → <code style={{ background: 'var(--bg-4)', padding: '1px 6px', borderRadius: 3, fontFamily: 'var(--mono)', fontSize: '0.78rem' }}>VITE_PLATFORM_LLM_KEY</code></p>
                    <p className="text-sm text-muted mt-8">Current provider: <strong style={{ color: 'var(--text-0)' }}>{import.meta.env.VITE_PLATFORM_LLM_PROVIDER || 'Not configured'}</strong></p>
                  </div>
                </div>
              </div>

              {llmKeys.length === 0 ? (
                <div className="empty-state" style={{ background: 'var(--bg-2)', border: '1px solid var(--border-1)', borderRadius: 'var(--r-lg)' }}>
                  <div className="empty-icon"><Cpu size={28} /></div>
                  <h3>No LLM providers configured</h3>
                  <p>Add your API key from OpenAI, Anthropic, Groq, or DeepSeek to power your agents.</p>
                  <button className="btn btn-primary mt-16" onClick={() => setShowAddModal(true)}><Plus size={16} /> Add Provider</button>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {llmKeys.map(entry => {
                    const prov = LLM_PROVIDERS.find(p => p.id === entry.provider);
                    const result = testResult[entry.id];
                    return (
                      <div key={entry.id} className="card" style={{ borderColor: entry.isDefault ? 'var(--brand)' : 'var(--border-1)' }}>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-12">
                            <div style={{ width: 40, height: 40, borderRadius: 'var(--r-md)', background: `${prov?.color || '#666'}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '0.85rem', color: prov?.color || 'var(--text-2)' }}>{entry.providerName.charAt(0)}</div>
                            <div>
                              <div className="flex items-center gap-8">
                                <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-0)' }}>{entry.providerName}</span>
                                {entry.isDefault && <span style={{ fontSize: '0.68rem', fontWeight: 600, padding: '2px 8px', borderRadius: 4, background: 'var(--brand-bg)', color: 'var(--brand-light)' }}>DEFAULT</span>}
                                {result === 'success' && <span style={{ fontSize: '0.75rem', color: 'var(--green)' }} className="flex items-center gap-8"><Check size={12} /> Valid</span>}
                                {result === 'error' && <span style={{ fontSize: '0.75rem', color: 'var(--red)' }} className="flex items-center gap-8"><AlertTriangle size={12} /> Invalid</span>}
                              </div>
                              <div className="flex items-center gap-8 mt-8">
                                <span className="text-mono text-muted">{showKey[entry.id] ? entry.apiKey : maskKey(entry.apiKey)}</span>
                                <button className="btn btn-ghost btn-sm" style={{ padding: 2 }} onClick={() => setShowKey(p => ({ ...p, [entry.id]: !p[entry.id] }))}>{showKey[entry.id] ? <EyeOff size={13} /> : <Eye size={13} />}</button>
                              </div>
                            </div>
                          </div>
                          <div className="flex gap-8">
                            <button className="btn btn-secondary btn-sm" onClick={() => handleTestKey(entry)} disabled={testing === entry.id}>
                              {testing === entry.id ? <><RefreshCw size={13} style={{ animation: 'spin 1s linear infinite' }} /> Testing...</> : <><TestTube size={13} /> Test</>}
                            </button>
                            {!entry.isDefault && <button className="btn btn-ghost btn-sm" onClick={() => handleSetDefault(entry.id)}>Set Default</button>}
                            <button className="btn btn-ghost btn-sm" style={{ color: 'var(--red)' }} onClick={() => handleDeleteKey(entry.id)}><Trash2 size={13} /></button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ═══ Profile ═══ */}
          {section === 'profile' && (
            <div className="animate-in" style={{ maxWidth: 480 }}>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 600, color: 'var(--text-0)', marginBottom: 24 }}>Profile</h2>
              {profileSaved && <div style={{ background: 'var(--green-bg)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: 'var(--r-sm)', padding: 12, marginBottom: 20, fontSize: '0.85rem', color: 'var(--green)', fontWeight: 500 }} className="flex items-center gap-8"><Check size={14} /> Profile saved successfully</div>}
              <div className="input-group mb-20"><label>Full Name</label><input className="input" value={profileName} onChange={e => setProfileName(e.target.value)} /></div>
              <div className="input-group mb-20"><label>Email</label><input className="input" type="email" value={profileEmail} onChange={e => setProfileEmail(e.target.value)} /></div>
              <div className="input-group mb-24"><label>Organization Name</label><input className="input" value={profileOrg} onChange={e => setProfileOrg(e.target.value)} /></div>
              <button className="btn btn-primary" onClick={handleSaveProfile}>Save Changes</button>
            </div>
          )}

          {/* ═══ Security ═══ */}
          {section === 'security' && (
            <div className="animate-in" style={{ maxWidth: 480 }}>
              <h2 style={{ fontSize: '1.15rem', fontWeight: 600, color: 'var(--text-0)', marginBottom: 24 }}>Change Password</h2>
              {pwError && <div style={{ background: 'var(--red-bg)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: 'var(--r-sm)', padding: 12, marginBottom: 20, fontSize: '0.85rem', color: 'var(--red)' }}>{pwError}</div>}
              {pwSuccess && <div style={{ background: 'var(--green-bg)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: 'var(--r-sm)', padding: 12, marginBottom: 20, fontSize: '0.85rem', color: 'var(--green)' }} className="flex items-center gap-8"><Check size={14} /> Password updated</div>}
              <div className="input-group mb-20"><label>Current Password</label><input className="input" type="password" value={currentPw} onChange={e => setCurrentPw(e.target.value)} placeholder="Enter current password" /></div>
              <div className="input-group mb-20"><label>New Password</label><input className="input" type="password" value={newPw} onChange={e => setNewPw(e.target.value)} placeholder="Min 8 characters" /></div>
              <div className="input-group mb-24"><label>Confirm New Password</label><input className="input" type="password" value={confirmPw} onChange={e => setConfirmPw(e.target.value)} placeholder="Confirm new password" /></div>
              <button className="btn btn-primary" onClick={handleChangePassword}>Update Password</button>

              <div style={{ marginTop: 40, paddingTop: 24, borderTop: '1px solid var(--border-0)' }}>
                <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-0)', marginBottom: 8 }}>Two-Factor Authentication</h3>
                <p className="text-sm text-muted mb-12">{twoFAEnabled ? '2FA is enabled. Your account is secured with an authenticator app.' : 'Add an extra layer of security to your account using an authenticator app.'}</p>
                <button className={`btn ${twoFAEnabled ? 'btn-danger' : 'btn-secondary'}`} onClick={() => setTwoFAEnabled(!twoFAEnabled)}>
                  <Shield size={16} /> {twoFAEnabled ? 'Disable 2FA' : 'Enable 2FA'}
                </button>
              </div>
            </div>
          )}

          {/* ═══ API Keys ═══ */}
          {section === 'api' && (
            <div className="animate-in">
              <div className="flex justify-between items-center mb-20">
                <div>
                  <h2 style={{ fontSize: '1.15rem', fontWeight: 600, color: 'var(--text-0)' }}>Platform API Keys</h2>
                  <p className="text-sm text-muted mt-8">Use these to trigger agents programmatically from your own apps.</p>
                </div>
                <button className="btn btn-primary" onClick={handleGenerateApiKey}><Plus size={16} /> Generate Key</button>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {apiKeys.map(ak => (
                  <div key={ak.id} className="card">
                    <div className="flex items-center justify-between">
                      <div>
                        <div style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-0)' }}>{ak.name}</div>
                        <div className="text-mono mt-8 text-muted">{showKey[ak.id] ? ak.key : maskKey(ak.key)}</div>
                        <div className="text-sm text-muted mt-8">Created {ak.created} · Last used: {ak.lastUsed}</div>
                      </div>
                      <div className="flex gap-8">
                        <button className="btn btn-ghost btn-sm" onClick={() => setShowKey(p => ({ ...p, [ak.id]: !p[ak.id] }))}>{showKey[ak.id] ? <EyeOff size={13} /> : <Eye size={13} />}</button>
                        <button className="btn btn-secondary btn-sm" onClick={() => handleCopyKey(ak.key)}><Copy size={13} /> Copy</button>
                        <button className="btn btn-ghost btn-sm" style={{ color: 'var(--red)' }} onClick={() => handleRevokeKey(ak.id)}><Trash2 size={13} /> Revoke</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ═══ Add LLM Modal ═══ */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3 className="modal-title">Add LLM Provider</h3>
            <p className="modal-desc">Your key will be validated against the provider's API.</p>
            <div className="input-group mb-20"><label>Provider</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
                {LLM_PROVIDERS.map(p => (
                  <div key={p.id} onClick={() => setNewProvider(p.id)} style={{ padding: '12px 14px', borderRadius: 'var(--r-sm)', background: newProvider === p.id ? 'var(--brand-bg)' : 'var(--bg-1)', border: `1px solid ${newProvider === p.id ? 'var(--brand)' : 'var(--border-1)'}`, cursor: 'pointer' }}>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-0)' }}>{p.name}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-3)', marginTop: 2 }}>{p.models}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="input-group"><label className="flex items-center gap-8"><Lock size={12} /> API Key</label>
              <input className="input input-mono" type="password" placeholder={LLM_PROVIDERS.find(p => p.id === newProvider)?.placeholder} value={newKey} onChange={e => setNewKey(e.target.value)} />
              <span style={{ fontSize: '0.72rem', color: 'var(--text-3)', marginTop: 4 }}>Key will be tested automatically after adding</span>
            </div>
            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={() => { setShowAddModal(false); setNewKey(''); }}>Cancel</button>
              <button className="btn btn-primary" onClick={handleAddKey} disabled={!newKey.trim()}><Plus size={16} /> Add & Validate</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function generateId(len) {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let r = '';
  for (let i = 0; i < len; i++) r += chars.charAt(Math.floor(Math.random() * chars.length));
  return r;
}
