import React, { useContext, useState } from 'react';
import { AppContext } from '../App';
import {
  AlertTriangle, Check, X, Eye, Clock,
  ChevronDown, ShieldCheck, ArrowRight
} from 'lucide-react';

export default function Escalations() {
  const { escalations, setEscalations } = useContext(AppContext);
  const [filter, setFilter] = useState('PENDING');
  const [expandedId, setExpandedId] = useState(null);

  const filtered = escalations.filter(e => filter === 'all' || e.status === filter);
  const counts = {
    PENDING: escalations.filter(e => e.status === 'PENDING').length,
    APPROVED: escalations.filter(e => e.status === 'APPROVED').length,
    DENIED: escalations.filter(e => e.status === 'DENIED').length,
  };

  const handleDecision = (id, decision) => {
    setEscalations(prev => prev.map(e =>
      e.id === id ? { ...e, status: decision, decidedBy: 'You', decidedAt: new Date().toISOString() } : e
    ));
    setExpandedId(null);
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Escalations</h1>
        <p className="page-subtitle">Review and resolve agent decisions that require human approval</p>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-16 mb-24">
        <div className="tabs">
          {['PENDING', 'APPROVED', 'DENIED', 'all'].map(f => (
            <button
              key={f}
              className={`tab${filter === f ? ' active' : ''}`}
              onClick={() => setFilter(f)}
            >
              {f === 'all' ? 'All' : f.charAt(0) + f.slice(1).toLowerCase()}
              {f !== 'all' && counts[f] > 0 && (
                <span style={{
                  marginLeft: 6, fontSize: '0.7rem', fontWeight: 600,
                  background: f === 'PENDING' ? 'var(--amber)' : f === 'APPROVED' ? 'var(--green)' : 'var(--red)',
                  color: 'white', padding: '1px 6px', borderRadius: 8,
                }}>
                  {counts[f]}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* Escalation List */}
      {filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon"><ShieldCheck size={28} /></div>
          <h3>No escalations</h3>
          <p>{filter === 'PENDING' ? 'All agents are running smoothly — nothing requires your attention.' : 'No escalations match this filter.'}</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {filtered.map(esc => {
            const isExpanded = expandedId === esc.id;
            const isPending = esc.status === 'PENDING';
            return (
              <div
                key={esc.id}
                className="card animate-in"
                style={{
                  borderColor: isPending ? 'rgba(245,158,11,0.2)' : 'var(--border-1)',
                  transition: 'all 0.15s'
                }}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-12" style={{ flex: 1 }}>
                    <div style={{
                      width: 40, height: 40, borderRadius: 'var(--r-md)',
                      background: isPending ? 'var(--amber-bg)' : esc.status === 'APPROVED' ? 'var(--green-bg)' : 'var(--red-bg)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0
                    }}>
                      {isPending ? <AlertTriangle size={18} color="var(--amber)" /> :
                       esc.status === 'APPROVED' ? <Check size={18} color="var(--green)" /> :
                       <X size={18} color="var(--red)" />}
                    </div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="flex items-center gap-8">
                        <span style={{ fontSize: '0.9rem', fontWeight: 600, color: 'var(--text-0)' }}>{esc.agentName}</span>
                        <span className={`badge-status ${isPending ? 'badge-pending' : esc.status === 'APPROVED' ? 'badge-active' : 'badge-error'}`}>
                          <span className="badge-dot" />
                          {esc.status.charAt(0) + esc.status.slice(1).toLowerCase()}
                        </span>
                      </div>
                      <p style={{ fontSize: '0.82rem', color: 'var(--text-3)', marginTop: 2 }}>{esc.reason}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-8">
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>
                      <Clock size={12} style={{ display: 'inline', marginRight: 4, verticalAlign: -2 }} />
                      {timeSince(esc.createdAt)}
                    </span>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => setExpandedId(isExpanded ? null : esc.id)}
                    >
                      <ChevronDown size={16} style={{ transform: isExpanded ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }} />
                    </button>
                  </div>
                </div>

                {/* Expanded Details */}
                {isExpanded && (
                  <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border-0)' }} className="animate-in">
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                      <div>
                        <div style={{ fontSize: '0.75rem', fontWeight: 500, color: 'var(--text-3)', marginBottom: 4 }}>Context</div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-1)', background: 'var(--bg-1)', padding: '10px 14px', borderRadius: 'var(--r-sm)', border: '1px solid var(--border-0)' }}>
                          {esc.context}
                        </div>
                      </div>
                      <div>
                        <div style={{ fontSize: '0.75rem', fontWeight: 500, color: 'var(--text-3)', marginBottom: 4 }}>Agent Suggestion</div>
                        <div style={{ fontSize: '0.85rem', color: 'var(--brand-light)', background: 'var(--brand-bg)', padding: '10px 14px', borderRadius: 'var(--r-sm)', border: '1px solid rgba(124,58,237,0.1)' }}>
                          {esc.suggestion}
                        </div>
                      </div>
                    </div>

                    {isPending && (
                      <div className="flex gap-8">
                        <button className="btn btn-success btn-sm" onClick={() => handleDecision(esc.id, 'APPROVED')}>
                          <Check size={14} /> Approve
                        </button>
                        <button className="btn btn-danger btn-sm" onClick={() => handleDecision(esc.id, 'DENIED')}>
                          <X size={14} /> Deny
                        </button>
                      </div>
                    )}

                    {!isPending && esc.decidedBy && (
                      <div style={{ fontSize: '0.78rem', color: 'var(--text-3)' }}>
                        Decided by {esc.decidedBy} · {esc.decidedAt ? timeSince(esc.decidedAt) : ''}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function timeSince(dateStr) {
  const seconds = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const mins = Math.floor(seconds / 60);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}
