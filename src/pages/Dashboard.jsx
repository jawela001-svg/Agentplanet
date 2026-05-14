import React, { useContext, useState } from 'react';
import { AppContext } from '../App';
import {
  TrendingUp, Activity, AlertTriangle, ArrowUpRight, ArrowDownRight,
  Bot, Clock, DollarSign, Zap, ChevronRight, Check, X, Eye, ShieldCheck
} from 'lucide-react';

export default function Dashboard() {
  const { agents, escalations, setEscalations, executions, setPage } = useContext(AppContext);
  const [reviewModal, setReviewModal] = useState(null);

  const totalRuns = agents.reduce((s, a) => s + a.stats.runs, 0);
  const avgSuccess = agents.length > 0 ? (agents.reduce((s, a) => s + a.stats.successRate, 0) / agents.length).toFixed(1) : 0;
  const totalCost = agents.reduce((s, a) => s + a.stats.cost, 0).toFixed(2);
  const pending = escalations.filter(e => e.status === 'PENDING');
  const recentExecs = executions.slice(0, 5);

  const handleApprove = (id) => {
    setEscalations(prev => prev.map(e => e.id === id ? { ...e, status: 'APPROVED', decidedBy: 'You', decidedAt: new Date().toISOString() } : e));
    setReviewModal(null);
  };

  const handleDeny = (id) => {
    setEscalations(prev => prev.map(e => e.id === id ? { ...e, status: 'DENIED', decidedBy: 'You', decidedAt: new Date().toISOString() } : e));
    setReviewModal(null);
  };

  return (
    <div className="page">
      <div className="page-header flex justify-between items-center">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Overview of your agents and platform activity</p>
        </div>
        <button className="btn btn-primary" onClick={() => setPage('builder')}><Zap size={16} /> New Agent</button>
      </div>

      {/* Stats */}
      <div className="grid grid-4 mb-24">
        <div className="stat-card animate-in">
          <div className="stat-icon" style={{ background: 'var(--brand-bg)' }}><Activity size={20} color="var(--brand-light)" /></div>
          <div className="stat-label">Total Executions</div>
          <div className="stat-value">{totalRuns.toLocaleString()}</div>
          <div className="stat-change up"><ArrowUpRight size={14} /> 12.3% from last week</div>
        </div>
        <div className="stat-card animate-in" style={{ animationDelay: '0.05s' }}>
          <div className="stat-icon" style={{ background: 'var(--green-bg)' }}><TrendingUp size={20} color="var(--green)" /></div>
          <div className="stat-label">Success Rate</div>
          <div className="stat-value">{avgSuccess}%</div>
          <div className="stat-change up"><ArrowUpRight size={14} /> 0.4% from last week</div>
        </div>
        <div className="stat-card animate-in" style={{ animationDelay: '0.1s' }}>
          <div className="stat-icon" style={{ background: 'var(--amber-bg)' }}><AlertTriangle size={20} color="var(--amber)" /></div>
          <div className="stat-label">Pending Escalations</div>
          <div className="stat-value">{pending.length}</div>
          {pending.length > 0 ? <div className="stat-change down"><ArrowDownRight size={14} /> Needs attention</div> : <div className="stat-change up"><Check size={14} /> All clear</div>}
        </div>
        <div className="stat-card animate-in" style={{ animationDelay: '0.15s' }}>
          <div className="stat-icon" style={{ background: 'var(--blue-bg)' }}><DollarSign size={20} color="var(--blue)" /></div>
          <div className="stat-label">Total Cost (MTD)</div>
          <div className="stat-value">${totalCost}</div>
          <div className="stat-change up"><ArrowUpRight size={14} /> Within budget</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: 20 }}>
        {/* Recent Executions */}
        <div className="table-wrap animate-in" style={{ animationDelay: '0.2s' }}>
          <div className="table-header">
            <span className="table-title">Recent Executions</span>
            <button className="btn btn-ghost btn-sm" onClick={() => setPage('executions')}>View all <ChevronRight size={14} /></button>
          </div>
          <table>
            <thead><tr><th>Agent</th><th>Status</th><th>Duration</th><th>Trigger</th><th>Time</th></tr></thead>
            <tbody>
              {recentExecs.map(ex => (
                <tr key={ex.id}>
                  <td style={{ fontWeight: 500, color: 'var(--text-0)' }}>{ex.agentName}</td>
                  <td><span className={`badge-status badge-${ex.status === 'COMPLETED' ? 'active' : ex.status === 'ESCALATED' ? 'pending' : 'error'}`}><span className="badge-dot" />{ex.status.charAt(0) + ex.status.slice(1).toLowerCase()}</span></td>
                  <td style={{ color: 'var(--text-2)' }}>{(ex.duration / 1000).toFixed(1)}s</td>
                  <td style={{ color: 'var(--text-2)' }}>{ex.trigger}</td>
                  <td style={{ color: 'var(--text-3)', fontSize: '0.8rem' }}>{new Date(ex.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Right Panel */}
        <div className="animate-in" style={{ animationDelay: '0.25s' }}>
          {/* Escalations */}
          <div className="table-wrap" style={{ marginBottom: 20 }}>
            <div className="table-header">
              <span className="table-title flex items-center gap-8"><AlertTriangle size={16} color="var(--amber)" /> Escalations</span>
              <button className="btn btn-ghost btn-sm" onClick={() => setPage('escalations')}>View all <ChevronRight size={14} /></button>
            </div>
            {pending.length === 0 ? (
              <div style={{ padding: 32, textAlign: 'center', color: 'var(--text-3)', fontSize: '0.85rem' }}>
                <ShieldCheck size={28} style={{ margin: '0 auto 8px', display: 'block', opacity: 0.4 }} />All clear — no pending escalations
              </div>
            ) : (
              pending.slice(0, 3).map(esc => (
                <div key={esc.id} style={{ padding: '14px 20px', borderBottom: '1px solid var(--border-0)' }}>
                  <div className="flex items-center justify-between">
                    <span style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-0)' }}>{esc.agentName}</span>
                    <span style={{ fontSize: '0.7rem', color: 'var(--text-3)' }}>{timeSince(esc.createdAt)}</span>
                  </div>
                  <p style={{ fontSize: '0.8rem', color: 'var(--text-3)', marginTop: 4 }}>{esc.reason}</p>
                  <div className="flex gap-8 mt-8">
                    <button className="btn btn-success btn-sm" onClick={() => handleApprove(esc.id)}><Check size={13} /> Approve</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => setReviewModal(esc)}><Eye size={13} /> Review</button>
                    <button className="btn btn-ghost btn-sm" style={{ color: 'var(--red)' }} onClick={() => handleDeny(esc.id)}><X size={13} /> Deny</button>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Active Agents */}
          <div className="table-wrap">
            <div className="table-header">
              <span className="table-title flex items-center gap-8"><Bot size={16} color="var(--brand-light)" /> Active Agents</span>
              <button className="btn btn-ghost btn-sm" onClick={() => setPage('agents')}>View all <ChevronRight size={14} /></button>
            </div>
            {agents.filter(a => a.isActive).map(agent => (
              <div key={agent.id} style={{ padding: '12px 20px', borderBottom: '1px solid var(--border-0)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div>
                  <div style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-0)' }}>{agent.name}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>{agent.stats.runs.toLocaleString()} runs</div>
                </div>
                <span className="badge-status badge-active"><span className="badge-dot" /> Active</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Review Modal */}
      {reviewModal && (
        <div className="modal-overlay" onClick={() => setReviewModal(null)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <h3 className="modal-title">Review Escalation</h3>
            <p className="modal-desc">{reviewModal.agentName} — {reviewModal.reason}</p>

            <div className="input-group mb-20">
              <label>Context</label>
              <div style={{ background: 'var(--bg-1)', padding: '12px 14px', borderRadius: 'var(--r-sm)', border: '1px solid var(--border-0)', fontSize: '0.85rem', color: 'var(--text-1)' }}>{reviewModal.context}</div>
            </div>
            <div className="input-group mb-20">
              <label>Agent Suggestion</label>
              <div style={{ background: 'var(--brand-bg)', padding: '12px 14px', borderRadius: 'var(--r-sm)', border: '1px solid rgba(124,58,237,0.1)', fontSize: '0.85rem', color: 'var(--brand-light)' }}>{reviewModal.suggestion}</div>
            </div>

            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={() => setReviewModal(null)}>Cancel</button>
              <button className="btn btn-danger" onClick={() => handleDeny(reviewModal.id)}><X size={14} /> Deny</button>
              <button className="btn btn-success" onClick={() => handleApprove(reviewModal.id)}><Check size={14} /> Approve</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function timeSince(dateStr) {
  const s = Math.floor((Date.now() - new Date(dateStr).getTime()) / 1000);
  if (s < 60) return 'just now';
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}
