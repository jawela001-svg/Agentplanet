import React, { useContext, useState } from 'react';
import { AppContext } from '../App';
import {
  Settings as SettingsIcon, Key, Cpu, Shield, User,
  Plus, Trash2, Check, AlertTriangle, Zap, Eye, EyeOff,
  TestTube, Loader2, Globe, Lock
} from 'lucide-react';

const LLM_PROVIDERS = [
  { id: 'openai', name: 'OpenAI', models: 'GPT-4o, GPT-4o-mini', placeholder: 'sk-proj-...', testEndpoint: 'https://api.openai.com/v1/models', color: '#10a37f' },
  { id: 'anthropic', name: 'Anthropic', models: 'Claude Sonnet, Opus', placeholder: 'sk-ant-...', testEndpoint: 'https://api.anthropic.com/v1/messages', color: '#d4a27f' },
  { id: 'groq', name: 'Groq', models: 'Llama 3, Mixtral (fast & cheap)', placeholder: 'gsk_...', testEndpoint: 'https://api.groq.com/openai/v1/models', color: '#f55036' },
  { id: 'together', name: 'Together AI', models: 'Open source models', placeholder: 'tok_...', testEndpoint: 'https://api.together.xyz/v1/models', color: '#6366f1' },
];

export default function Settings() {
  const { user, llmKeys, setLlmKeys } = useContext(AppContext);
  const [activeSection, setActiveSection] = useState('llm');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newProvider, setNewProvider] = useState('openai');
  const [newKey, setNewKey] = useState('');
  const [showKey, setShowKey] = useState({});
  const [testing, setTesting] = useState(null);
  const [testResult, setTestResult] = useState({});

  const handleAddKey = () => {
    if (!newKey.trim()) return;
    const provider = LLM_PROVIDERS.find(p => p.id === newProvider);
    const isFirst = llmKeys.length === 0;
    const entry = {
      id: 'llm_' + Date.now(),
      provider: newProvider,
      providerName: provider.name,
      apiKey: newKey,
      isDefault: isFirst,
      createdAt: new Date().toISOString(),
      status: 'active',
    };
    setLlmKeys(prev => [...prev, entry]);
    setNewKey('');
    setShowAddModal(false);
  };

  const handleSetDefault = (id) => {
    setLlmKeys(prev => prev.map(k => ({ ...k, isDefault: k.id === id })));
  };

  const handleDelete = (id) => {
    setLlmKeys(prev => {
      const remaining = prev.filter(k => k.id !== id);
      // If we deleted the default, make the first remaining one default
      if (remaining.length > 0 && !remaining.some(k => k.isDefault)) {
        remaining[0].isDefault = true;
      }
      return remaining;
    });
  };

  const handleTestKey = (entry) => {
    setTesting(entry.id);
    setTestResult(prev => ({ ...prev, [entry.id]: null }));
    // Simulate API test
    setTimeout(() => {
      const success = entry.apiKey.length > 10;
      setTestResult(prev => ({ ...prev, [entry.id]: success ? 'success' : 'error' }));
      setTesting(null);
    }, 1500);
  };

  const maskKey = (key) => {
    if (key.length <= 8) return '••••••••';
    return key.slice(0, 7) + '•'.repeat(Math.max(key.length - 11, 4)) + key.slice(-4);
  };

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
        <p className="page-subtitle">Manage your LLM providers, profile, and platform configuration</p>
      </div>

      <div style={{ display: 'flex', gap: 32 }}>
        {/* Settings Nav */}
        <div style={{ width: 220, flexShrink: 0 }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            {sections.map(s => {
              const Icon = s.icon;
              return (
                <div
                  key={s.id}
                  className={`sidebar-item${activeSection === s.id ? ' active' : ''}`}
                  onClick={() => setActiveSection(s.id)}
                >
                  <Icon size={16} />
                  <span>{s.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Content */}
        <div style={{ flex: 1 }}>
          {/* ── LLM Providers ── */}
          {activeSection === 'llm' && (
            <div className="animate-in">
              <div className="flex justify-between items-center mb-20">
                <div>
                  <h2 style={{ fontSize: '1.15rem', fontWeight: 600, color: 'var(--text-0)' }}>LLM Providers</h2>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-3)', marginTop: 4 }}>
                    Bring your own LLM keys. Your agents use these to think, summarize, and analyze.
                  </p>
                </div>
                <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
                  <Plus size={16} /> Add Provider
                </button>
              </div>

              {/* Info Banner */}
              <div style={{
                background: 'var(--brand-bg)', border: '1px solid rgba(124,58,237,0.15)',
                borderRadius: 'var(--r-md)', padding: 16, marginBottom: 24,
                display: 'flex', gap: 12, alignItems: 'flex-start'
              }}>
                <Zap size={18} color="var(--brand-light)" style={{ flexShrink: 0, marginTop: 2 }} />
                <div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-0)' }}>How BYOLLM Works</div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-2)', marginTop: 4, lineHeight: 1.5 }}>
                    When your agents need AI reasoning (summarizing, analyzing, generating alerts), they call your LLM provider using YOUR API key.
                    This means you control costs, rate limits, and model selection. Keys are encrypted with AES-256.
                  </p>
                </div>
              </div>

              {/* Free tier notice */}
              {user.organization.plan === 'FREE' && (
                <div style={{
                  background: 'var(--amber-bg)', border: '1px solid rgba(245,158,11,0.2)',
                  borderRadius: 'var(--r-md)', padding: 16, marginBottom: 24,
                  display: 'flex', gap: 12, alignItems: 'flex-start'
                }}>
                  <AlertTriangle size={18} color="var(--amber)" style={{ flexShrink: 0, marginTop: 2 }} />
                  <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--amber)' }}>Free Tier</div>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-2)', marginTop: 2 }}>
                      Free plan includes limited platform LLM access (100 calls/month). Upgrade to add your own keys for unlimited usage.
                    </p>
                  </div>
                </div>
              )}

              {/* Keys List */}
              {llmKeys.length === 0 ? (
                <div className="empty-state" style={{ background: 'var(--bg-2)', border: '1px solid var(--border-1)', borderRadius: 'var(--r-lg)' }}>
                  <div className="empty-icon"><Cpu size={28} /></div>
                  <h3>No LLM providers configured</h3>
                  <p>Add your first API key to enable AI-powered reasoning for your agents.</p>
                  <button className="btn btn-primary mt-16" onClick={() => setShowAddModal(true)}>
                    <Plus size={16} /> Add Provider
                  </button>
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {llmKeys.map(entry => {
                    const provider = LLM_PROVIDERS.find(p => p.id === entry.provider);
                    const result = testResult[entry.id];
                    return (
                      <div key={entry.id} className="card" style={{ borderColor: entry.isDefault ? 'var(--brand)' : 'var(--border-1)' }}>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-12">
                            <div style={{
                              width: 40, height: 40, borderRadius: 'var(--r-md)',
                              background: `${provider?.color || 'var(--text-3)'}18`,
                              display: 'flex', alignItems: 'center', justifyContent: 'center',
                              fontWeight: 700, fontSize: '0.85rem', color: provider?.color || 'var(--text-2)'
                            }}>
                              {entry.providerName.charAt(0)}
                            </div>
                            <div>
                              <div className="flex items-center gap-8">
                                <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-0)' }}>{entry.providerName}</span>
                                {entry.isDefault && (
                                  <span style={{
                                    fontSize: '0.68rem', fontWeight: 600, padding: '2px 8px',
                                    borderRadius: 4, background: 'var(--brand-bg)', color: 'var(--brand-light)'
                                  }}>
                                    DEFAULT
                                  </span>
                                )}
                                {result === 'success' && (
                                  <span style={{ fontSize: '0.75rem', color: 'var(--green)', display: 'flex', alignItems: 'center', gap: 4 }}>
                                    <Check size={12} /> Connected
                                  </span>
                                )}
                                {result === 'error' && (
                                  <span style={{ fontSize: '0.75rem', color: 'var(--red)', display: 'flex', alignItems: 'center', gap: 4 }}>
                                    <AlertTriangle size={12} /> Invalid key
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-8 mt-8">
                                <span className="text-mono" style={{ color: 'var(--text-3)' }}>
                                  {showKey[entry.id] ? entry.apiKey : maskKey(entry.apiKey)}
                                </span>
                                <button
                                  className="btn btn-ghost btn-sm"
                                  style={{ padding: 2 }}
                                  onClick={() => setShowKey(prev => ({ ...prev, [entry.id]: !prev[entry.id] }))}
                                >
                                  {showKey[entry.id] ? <EyeOff size={13} /> : <Eye size={13} />}
                                </button>
                              </div>
                            </div>
                          </div>

                          <div className="flex gap-8">
                            <button
                              className="btn btn-secondary btn-sm"
                              onClick={() => handleTestKey(entry)}
                              disabled={testing === entry.id}
                            >
                              {testing === entry.id ? <><Loader2 size={13} style={{ animation: 'spin 1s linear infinite' }} /> Testing...</> : <><TestTube size={13} /> Test</>}
                            </button>
                            {!entry.isDefault && (
                              <button className="btn btn-ghost btn-sm" onClick={() => handleSetDefault(entry.id)}>Set Default</button>
                            )}
                            <button className="btn btn-ghost btn-sm" style={{ color: 'var(--red)' }} onClick={() => handleDelete(entry.id)}>
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* ── Profile Section ── */}
          {activeSection === 'profile' && (
            <div className="animate-in">
              <h2 style={{ fontSize: '1.15rem', fontWeight: 600, color: 'var(--text-0)', marginBottom: 24 }}>Profile</h2>
              <div style={{ maxWidth: 480 }}>
                <div className="input-group mb-20">
                  <label>Full Name</label>
                  <input className="input" defaultValue={user.name} />
                </div>
                <div className="input-group mb-20">
                  <label>Email</label>
                  <input className="input" defaultValue={user.email} type="email" />
                </div>
                <div className="input-group mb-20">
                  <label>Organization</label>
                  <input className="input" defaultValue={user.organization.name} />
                </div>
                <button className="btn btn-primary">Save Changes</button>
              </div>
            </div>
          )}

          {/* ── Security Section ── */}
          {activeSection === 'security' && (
            <div className="animate-in">
              <h2 style={{ fontSize: '1.15rem', fontWeight: 600, color: 'var(--text-0)', marginBottom: 24 }}>Security</h2>
              <div style={{ maxWidth: 480 }}>
                <div className="input-group mb-20">
                  <label>Current Password</label>
                  <input className="input" type="password" placeholder="Enter current password" />
                </div>
                <div className="input-group mb-20">
                  <label>New Password</label>
                  <input className="input" type="password" placeholder="Enter new password" />
                </div>
                <div className="input-group mb-24">
                  <label>Confirm New Password</label>
                  <input className="input" type="password" placeholder="Confirm new password" />
                </div>
                <button className="btn btn-primary">Update Password</button>

                <div style={{ marginTop: 40, paddingTop: 24, borderTop: '1px solid var(--border-0)' }}>
                  <h3 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-0)', marginBottom: 12 }}>Two-Factor Authentication</h3>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-3)', marginBottom: 16 }}>Add an extra layer of security to your account.</p>
                  <button className="btn btn-secondary"><Shield size={16} /> Enable 2FA</button>
                </div>
              </div>
            </div>
          )}

          {/* ── API Keys Section ── */}
          {activeSection === 'api' && (
            <div className="animate-in">
              <div className="flex justify-between items-center mb-20">
                <div>
                  <h2 style={{ fontSize: '1.15rem', fontWeight: 600, color: 'var(--text-0)' }}>Platform API Keys</h2>
                  <p style={{ fontSize: '0.82rem', color: 'var(--text-3)', marginTop: 4 }}>
                    Use these keys to trigger agents programmatically from your own applications.
                  </p>
                </div>
                <button className="btn btn-primary"><Plus size={16} /> Generate Key</button>
              </div>
              <div className="card">
                <div className="flex items-center justify-between">
                  <div>
                    <div style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-0)' }}>Production Key</div>
                    <div className="text-mono mt-8" style={{ color: 'var(--text-3)' }}>ap_live_••••••••••••hx4k</div>
                  </div>
                  <div className="flex gap-8">
                    <button className="btn btn-secondary btn-sm">Copy</button>
                    <button className="btn btn-ghost btn-sm" style={{ color: 'var(--red)' }}><Trash2 size={13} /> Revoke</button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Add LLM Provider Modal ── */}
      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3 className="modal-title">Add LLM Provider</h3>
            <p className="modal-desc">Paste your API key from your LLM provider dashboard.</p>

            <div className="input-group mb-20">
              <label>Provider</label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 8 }}>
                {LLM_PROVIDERS.map(p => (
                  <div
                    key={p.id}
                    onClick={() => setNewProvider(p.id)}
                    style={{
                      padding: '12px 14px', borderRadius: 'var(--r-sm)',
                      background: newProvider === p.id ? 'var(--brand-bg)' : 'var(--bg-1)',
                      border: `1px solid ${newProvider === p.id ? 'var(--brand)' : 'var(--border-1)'}`,
                      cursor: 'pointer', transition: 'all 0.15s'
                    }}
                  >
                    <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-0)' }}>{p.name}</div>
                    <div style={{ fontSize: '0.72rem', color: 'var(--text-3)', marginTop: 2 }}>{p.models}</div>
                  </div>
                ))}
              </div>
            </div>

            <div className="input-group">
              <label className="flex items-center gap-8">
                <Lock size={12} /> API Key
              </label>
              <input
                className="input input-mono"
                type="password"
                placeholder={LLM_PROVIDERS.find(p => p.id === newProvider)?.placeholder}
                value={newKey}
                onChange={e => setNewKey(e.target.value)}
              />
              <span style={{ fontSize: '0.72rem', color: 'var(--text-3)', marginTop: 4 }}>
                Encrypted with AES-256 · Never logged or exposed
              </span>
            </div>

            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={() => { setShowAddModal(false); setNewKey(''); }}>Cancel</button>
              <button className="btn btn-primary" onClick={handleAddKey} disabled={!newKey.trim()}>
                <Plus size={16} /> Add Provider
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
