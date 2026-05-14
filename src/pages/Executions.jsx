import React, { useContext, useState } from 'react';
import { AppContext } from '../App';
import {
  Activity, Clock, DollarSign, Search, Filter,
  CheckCircle2, XCircle, AlertCircle, ArrowUpDown
} from 'lucide-react';

export default function Executions() {
  const { executions } = useContext(AppContext);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');

  let filtered = executions.filter(ex => {
    const matchSearch = ex.agentName.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || ex.status === statusFilter;
    return matchSearch && matchStatus;
  });

  if (sortBy === 'newest') {
    filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  } else if (sortBy === 'slowest') {
    filtered.sort((a, b) => b.duration - a.duration);
  } else if (sortBy === 'costliest') {
    filtered.sort((a, b) => b.cost - a.cost);
  }

  const totalCost = executions.reduce((s, e) => s + e.cost, 0);
  const avgDuration = executions.length > 0
    ? (executions.reduce((s, e) => s + e.duration, 0) / executions.length / 1000).toFixed(1)
    : 0;
  const successCount = executions.filter(e => e.status === 'COMPLETED').length;

  const statusIcon = (status) => {
    switch (status) {
      case 'COMPLETED': return <CheckCircle2 size={15} color="var(--green)" />;
      case 'FAILED': return <XCircle size={15} color="var(--red)" />;
      case 'ESCALATED': return <AlertCircle size={15} color="var(--amber)" />;
      default: return <Activity size={15} color="var(--blue)" />;
    }
  };

  const statusClass = (status) => {
    switch (status) {
      case 'COMPLETED': return 'badge-active';
      case 'FAILED': return 'badge-error';
      case 'ESCALATED': return 'badge-pending';
      default: return 'badge-paused';
    }
  };

  return (
    <div className="page">
      <div className="page-header">
        <h1 className="page-title">Executions</h1>
        <p className="page-subtitle">Detailed log of all agent runs with traces and performance data</p>
      </div>

      {/* Mini Stats */}
      <div className="grid grid-3 mb-24">
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--green-bg)' }}>
            <CheckCircle2 size={20} color="var(--green)" />
          </div>
          <div className="stat-label">Success Rate</div>
          <div className="stat-value">{executions.length > 0 ? ((successCount / executions.length) * 100).toFixed(1) : 0}%</div>
          <div className="stat-change up" style={{ color: 'var(--text-3)' }}>{successCount}/{executions.length} completed</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--blue-bg)' }}>
            <Clock size={20} color="var(--blue)" />
          </div>
          <div className="stat-label">Avg Duration</div>
          <div className="stat-value">{avgDuration}s</div>
          <div className="stat-change" style={{ color: 'var(--text-3)' }}>Across all executions</div>
        </div>
        <div className="stat-card">
          <div className="stat-icon" style={{ background: 'var(--brand-bg)' }}>
            <DollarSign size={20} color="var(--brand-light)" />
          </div>
          <div className="stat-label">Total Cost</div>
          <div className="stat-value">${totalCost.toFixed(3)}</div>
          <div className="stat-change" style={{ color: 'var(--text-3)' }}>LLM + API calls</div>
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-16 mb-20">
        <div style={{ position: 'relative', flex: 1, maxWidth: 360 }}>
          <Search size={16} color="var(--text-3)" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
          <input className="input" placeholder="Search by agent name..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 36 }} />
        </div>
        <div className="tabs">
          {['all', 'COMPLETED', 'FAILED', 'ESCALATED'].map(s => (
            <button key={s} className={`tab${statusFilter === s ? ' active' : ''}`} onClick={() => setStatusFilter(s)}>
              {s === 'all' ? 'All' : s.charAt(0) + s.slice(1).toLowerCase()}
            </button>
          ))}
        </div>
        <select className="input" style={{ width: 160 }} value={sortBy} onChange={e => setSortBy(e.target.value)}>
          <option value="newest">Newest first</option>
          <option value="slowest">Slowest first</option>
          <option value="costliest">Most expensive</option>
        </select>
      </div>

      {/* Table */}
      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Execution</th>
              <th>Agent</th>
              <th>Status</th>
              <th>Steps</th>
              <th>Duration</th>
              <th>Cost</th>
              <th>Trigger</th>
              <th>Time</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(ex => (
              <tr key={ex.id}>
                <td>
                  <span className="text-mono" style={{ color: 'var(--text-3)' }}>{ex.id}</span>
                </td>
                <td style={{ fontWeight: 500, color: 'var(--text-0)' }}>{ex.agentName}</td>
                <td>
                  <span className={`badge-status ${statusClass(ex.status)}`}>
                    <span className="badge-dot" />
                    {ex.status.charAt(0) + ex.status.slice(1).toLowerCase()}
                  </span>
                </td>
                <td style={{ color: 'var(--text-2)' }}>{ex.steps}</td>
                <td style={{ color: 'var(--text-2)', fontFamily: 'var(--mono)', fontSize: '0.82rem' }}>
                  {(ex.duration / 1000).toFixed(1)}s
                </td>
                <td style={{ color: 'var(--text-2)', fontFamily: 'var(--mono)', fontSize: '0.82rem' }}>
                  ${ex.cost.toFixed(3)}
                </td>
                <td>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-3)', background: 'var(--bg-4)', padding: '2px 8px', borderRadius: 4 }}>
                    {ex.trigger}
                  </span>
                </td>
                <td style={{ color: 'var(--text-3)', fontSize: '0.8rem' }}>
                  {new Date(ex.createdAt).toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div style={{ padding: 40, textAlign: 'center', color: 'var(--text-3)', fontSize: '0.85rem' }}>
            No executions match your filters
          </div>
        )}
      </div>
    </div>
  );
}
