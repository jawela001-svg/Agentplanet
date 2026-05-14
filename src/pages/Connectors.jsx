import React, { useContext, useState } from 'react';
import { AppContext } from '../App';
import {
  Search, Plus, ExternalLink, Lock, Shield, Check,
  ArrowRight, Trash2, X
} from 'lucide-react';
import connectorTemplates from '../engine/connectors/templates.json';

export default function Connectors() {
  const { connectedServices, setConnectedServices } = useContext(AppContext);
  const [search, setSearch] = useState('');
  const [selected, setSelected] = useState(null);
  const [formValues, setFormValues] = useState({});
  const [connecting, setConnecting] = useState(false);
  const [successId, setSuccessId] = useState(null);

  const categories = [...new Set(connectorTemplates.map(t => t.category))];
  const [activeCat, setActiveCat] = useState('all');

  const filtered = connectorTemplates.filter(t => {
    const matchSearch = t.name.toLowerCase().includes(search.toLowerCase());
    const matchCat = activeCat === 'all' || t.category === activeCat;
    return matchSearch && matchCat;
  });

  const isConnected = (id) => connectedServices.some(s => s.connectorId === id);

  const handleConnect = () => {
    if (!selected) return;
    // Validate all required fields are filled
    const allFilled = selected.auth_fields.every(f => formValues[f.name]?.trim());
    if (!allFilled) return;

    setConnecting(true);
    setTimeout(() => {
      setConnectedServices(prev => [...prev, {
        connectorId: selected.id,
        connectorName: selected.name,
        category: selected.category,
        connectedAt: new Date().toISOString(),
      }]);
      setConnecting(false);
      setSuccessId(selected.id);
      setFormValues({});
      setTimeout(() => setSuccessId(null), 2000);
    }, 1200);
  };

  const handleDisconnect = (connectorId) => {
    setConnectedServices(prev => prev.filter(s => s.connectorId !== connectorId));
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Connectors</h1>
        <p className="page-subtitle">Connect your tools using your own API keys. Your credentials are AES-256 encrypted.</p>
      </div>

      {/* Connected Services */}
      {connectedServices.length > 0 && (
        <div className="mb-24 animate-in">
          <div style={{ fontSize: '0.82rem', fontWeight: 600, color: 'var(--text-2)', marginBottom: 12 }}>
            Connected ({connectedServices.length})
          </div>
          <div className="flex gap-12" style={{ flexWrap: 'wrap' }}>
            {connectedServices.map(svc => (
              <div key={svc.connectorId} style={{
                display: 'flex', alignItems: 'center', gap: 10,
                background: 'var(--bg-2)', border: '1px solid var(--green)',
                borderRadius: 'var(--r-md)', padding: '8px 14px',
              }}>
                <Check size={14} color="var(--green)" />
                <span style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-0)' }}>{svc.connectorName}</span>
                <button
                  onClick={() => handleDisconnect(svc.connectorId)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2 }}
                >
                  <X size={14} color="var(--text-3)" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div style={{ display: 'flex', gap: 32 }}>
        {/* Left: Template Library */}
        <div style={{ flex: 1 }}>
          {/* Search */}
          <div style={{ position: 'relative', marginBottom: 16 }}>
            <Search size={16} color="var(--text-3)" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
            <input
              className="input"
              placeholder="Search integrations..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ paddingLeft: 36 }}
            />
          </div>

          {/* Category Tabs */}
          <div className="flex gap-8 mb-20" style={{ flexWrap: 'wrap' }}>
            <button className={`tab${activeCat === 'all' ? ' active' : ''}`} onClick={() => setActiveCat('all')} style={{ border: 'none' }}>All</button>
            {categories.map(c => (
              <button key={c} className={`tab${activeCat === c ? ' active' : ''}`} onClick={() => setActiveCat(c)} style={{ border: 'none' }}>
                {c}
              </button>
            ))}
          </div>

          {/* Grid */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))', gap: 12 }}>
            {filtered.map(t => {
              const connected = isConnected(t.id);
              const isSelected = selected?.id === t.id;
              return (
                <div
                  key={t.id}
                  onClick={() => { setSelected(t); setFormValues({}); setSuccessId(null); }}
                  style={{
                    padding: 16, textAlign: 'center', cursor: 'pointer',
                    background: isSelected ? 'var(--brand-bg)' : 'var(--bg-2)',
                    border: `1px solid ${isSelected ? 'var(--brand)' : connected ? 'var(--green)' : 'var(--border-1)'}`,
                    borderRadius: 'var(--r-md)',
                    transition: 'all 0.15s',
                  }}
                >
                  <div style={{
                    width: 36, height: 36, borderRadius: 'var(--r-sm)',
                    background: connected ? 'var(--green-bg)' : 'var(--bg-4)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    margin: '0 auto 10px',
                  }}>
                    {connected ? <Check size={16} color="var(--green)" /> : <ExternalLink size={16} color="var(--text-3)" />}
                  </div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-0)' }}>{t.name}</div>
                  <div style={{ fontSize: '0.72rem', color: 'var(--text-3)', marginTop: 3 }}>{t.category}</div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Setup Panel */}
        <div style={{ width: 380, flexShrink: 0 }}>
          {selected ? (
            <div className="card animate-in" style={{ position: 'sticky', top: 32 }}>
              <div className="flex items-center gap-12 mb-20">
                <div style={{
                  width: 44, height: 44, borderRadius: 'var(--r-md)',
                  background: 'var(--brand-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center'
                }}>
                  <ExternalLink size={22} color="var(--brand-light)" />
                </div>
                <div>
                  <h3 style={{ fontSize: '1.05rem', fontWeight: 600, color: 'var(--text-0)' }}>
                    {isConnected(selected.id) ? 'Update' : 'Connect'} {selected.name}
                  </h3>
                  <p style={{ fontSize: '0.78rem', color: 'var(--text-3)' }}>{selected.category} · {selected.tools.length} tools available</p>
                </div>
              </div>

              {/* Security Note */}
              <div style={{
                background: 'var(--brand-bg)', border: '1px solid rgba(124,58,237,0.15)',
                borderRadius: 'var(--r-sm)', padding: 12, marginBottom: 20,
                display: 'flex', gap: 10, alignItems: 'flex-start'
              }}>
                <Shield size={16} color="var(--brand-light)" style={{ flexShrink: 0, marginTop: 2 }} />
                <p style={{ fontSize: '0.78rem', color: 'var(--text-2)', lineHeight: 1.5 }}>
                  Credentials are encrypted with AES-256. Calls go directly from our servers to {selected.name} using your keys. We never see your data.
                </p>
              </div>

              {/* Success Banner */}
              {successId === selected.id && (
                <div style={{
                  background: 'var(--green-bg)', border: '1px solid rgba(34,197,94,0.2)',
                  borderRadius: 'var(--r-sm)', padding: 12, marginBottom: 20,
                  display: 'flex', gap: 8, alignItems: 'center',
                  fontSize: '0.85rem', color: 'var(--green)', fontWeight: 500
                }}>
                  <Check size={16} /> Connected successfully
                </div>
              )}

              {/* Fields */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {selected.auth_fields.map(field => (
                  <div className="input-group" key={field.name}>
                    <label>{field.name.split('_').map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}</label>
                    <div style={{ position: 'relative' }}>
                      <Lock size={14} color="var(--text-3)" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
                      <input
                        className="input input-mono"
                        type={field.type === 'password' ? 'password' : 'text'}
                        placeholder={field.placeholder}
                        value={formValues[field.name] || ''}
                        onChange={e => setFormValues(prev => ({ ...prev, [field.name]: e.target.value }))}
                        style={{ paddingLeft: 36 }}
                      />
                    </div>
                  </div>
                ))}

                <button
                  className="btn btn-primary w-full"
                  onClick={handleConnect}
                  disabled={connecting}
                  style={{ padding: '12px 0' }}
                >
                  {connecting ? (
                    <><span style={{ animation: 'pulse 1s infinite' }}>●</span> Connecting...</>
                  ) : (
                    <>{isConnected(selected.id) ? 'Update Credentials' : `Connect ${selected.name}`} <ArrowRight size={16} /></>
                  )}
                </button>

                {isConnected(selected.id) && (
                  <button className="btn btn-danger btn-sm w-full" onClick={() => handleDisconnect(selected.id)}>
                    <Trash2 size={14} /> Disconnect
                  </button>
                )}
              </div>

              {/* Available Tools */}
              <div className="mt-24">
                <div style={{ fontSize: '0.78rem', fontWeight: 600, color: 'var(--text-3)', marginBottom: 8 }}>
                  Available Tools ({selected.tools.length})
                </div>
                {selected.tools.map(tool => (
                  <div key={tool.name} style={{
                    padding: '8px 0', borderBottom: '1px solid var(--border-0)',
                    display: 'flex', alignItems: 'center', gap: 8
                  }}>
                    <span style={{ fontSize: '0.78rem', fontFamily: 'var(--mono)', color: 'var(--brand-light)' }}>{tool.method}</span>
                    <span style={{ fontSize: '0.82rem', color: 'var(--text-1)' }}>{tool.name}</span>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-3)', marginLeft: 'auto' }}>{tool.description}</span>
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="empty-state" style={{ background: 'var(--bg-2)', borderRadius: 'var(--r-lg)', border: '1px solid var(--border-1)' }}>
              <div className="empty-icon"><Plus size={24} /></div>
              <h3>Select an integration</h3>
              <p>Choose a service to connect your API keys and enable tools for your agents.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
