import React, { useContext, useState } from 'react';
import { AppContext } from '../App';
import {
  Bot, Plus, Search, MoreVertical, Play, Pause, Edit3,
  Trash2, Copy, Activity, Clock, DollarSign,
  ShoppingCart, TrendingUp, Megaphone, Briefcase, Users
} from 'lucide-react';

const CATEGORY_ICONS = { ECOMMERCE: ShoppingCart, TRADING: TrendingUp, MARKETING: Megaphone, OPERATIONS: Briefcase, HR: Users, GENERAL: Bot };
const CATEGORY_COLORS = { ECOMMERCE: 'var(--green)', TRADING: 'var(--amber)', MARKETING: 'var(--blue)', OPERATIONS: 'var(--brand-light)', HR: '#f472b6', GENERAL: 'var(--text-2)' };

export default function Agents() {
  const { agents, setAgents, setPage, navigateToEdit } = useContext(AppContext);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [menuOpen, setMenuOpen] = useState(null);

  const filtered = agents.filter(a => {
    const s = a.name.toLowerCase().includes(search.toLowerCase()) || a.description.toLowerCase().includes(search.toLowerCase());
    const f = filter === 'all' || (filter === 'active' && a.isActive) || (filter === 'paused' && !a.isActive);
    return s && f;
  });

  const toggleActive = (id) => { setAgents(p => p.map(a => a.id === id ? { ...a, isActive: !a.isActive } : a)); setMenuOpen(null); };
  const duplicateAgent = (id) => {
    const o = agents.find(a => a.id === id); if (!o) return;
    setAgents(p => [...p, { ...o, id: 'agt_' + Date.now(), name: o.name + ' (Copy)', version: 1, stats: { runs: 0, successRate: 0, avgDuration: 0, cost: 0 }, createdAt: new Date().toISOString() }]);
    setMenuOpen(null);
  };
  const deleteAgent = (id) => { setAgents(p => p.filter(a => a.id !== id)); setMenuOpen(null); };
  const editAgent = (agent) => { navigateToEdit(agent); setMenuOpen(null); };

  return (
    <div className="page">
      <div className="page-header flex justify-between items-center">
        <div>
          <h1 className="page-title">Agents</h1>
          <p className="page-subtitle">{agents.length} agents · {agents.filter(a => a.isActive).length} active</p>
        </div>
        <button className="btn btn-primary" onClick={() => setPage('builder')}><Plus size={16} /> Create Agent</button>
      </div>

      <div className="flex items-center gap-16 mb-24">
        <div style={{ position: 'relative', flex: 1, maxWidth: 400 }}>
          <Search size={16} color="var(--text-3)" style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)' }} />
          <input className="input" placeholder="Search agents..." value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 36 }} />
        </div>
        <div className="tabs">
          {['all', 'active', 'paused'].map(f => (
            <button key={f} className={`tab${filter === f ? ' active' : ''}`} onClick={() => setFilter(f)}>{f.charAt(0).toUpperCase() + f.slice(1)}</button>
          ))}
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="empty-state"><div className="empty-icon"><Bot size={28} /></div><h3>No agents found</h3><p>{search ? 'Try a different search term' : 'Create your first agent to get started'}</p>{!search && <button className="btn btn-primary mt-16" onClick={() => setPage('builder')}><Plus size={16} /> Create Agent</button>}</div>
      ) : (
        <div className="grid grid-3">
          {filtered.map(agent => {
            const CI = CATEGORY_ICONS[agent.category] || Bot;
            const cc = CATEGORY_COLORS[agent.category] || 'var(--text-2)';
            return (
              <div key={agent.id} className="card card-interactive animate-in" style={{ position: 'relative' }} onClick={() => editAgent(agent)}>
                <div className="flex justify-between items-center mb-12" onClick={e => e.stopPropagation()}>
                  <div style={{ width: 40, height: 40, borderRadius: 'var(--r-md)', background: `${cc}15`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><CI size={20} color={cc} /></div>
                  <div className="flex items-center gap-8">
                    <span className={`badge-status ${agent.isActive ? 'badge-active' : 'badge-paused'}`}><span className="badge-dot" />{agent.isActive ? 'Active' : 'Paused'}</span>
                    <div style={{ position: 'relative' }}>
                      <button className="btn btn-ghost btn-sm" style={{ padding: 4 }} onClick={e => { e.stopPropagation(); setMenuOpen(menuOpen === agent.id ? null : agent.id); }}><MoreVertical size={16} /></button>
                      {menuOpen === agent.id && (
                        <div style={{ position: 'absolute', right: 0, top: '100%', marginTop: 4, background: 'var(--bg-3)', border: '1px solid var(--border-2)', borderRadius: 'var(--r-md)', padding: 4, minWidth: 160, zIndex: 50, boxShadow: '0 8px 24px rgba(0,0,0,0.4)' }} onClick={e => e.stopPropagation()}>
                          <MBtn icon={<Edit3 size={14} />} label="Edit Agent" onClick={() => editAgent(agent)} />
                          <MBtn icon={agent.isActive ? <Pause size={14} /> : <Play size={14} />} label={agent.isActive ? 'Pause' : 'Resume'} onClick={() => toggleActive(agent.id)} />
                          <MBtn icon={<Copy size={14} />} label="Duplicate" onClick={() => duplicateAgent(agent.id)} />
                          <div style={{ height: 1, background: 'var(--border-0)', margin: '4px 0' }} />
                          <MBtn icon={<Trash2 size={14} />} label="Delete" danger onClick={() => deleteAgent(agent.id)} />
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <h3 style={{ fontSize: '1rem', fontWeight: 600, color: 'var(--text-0)', marginBottom: 4 }}>{agent.name}</h3>
                <p style={{ fontSize: '0.82rem', color: 'var(--text-3)', marginBottom: 16, lineHeight: 1.4 }}>{agent.description}</p>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12, borderTop: '1px solid var(--border-0)', paddingTop: 14 }}>
                  <MS icon={<Activity size={13} />} label="Runs" value={agent.stats.runs.toLocaleString()} />
                  <MS icon={<Clock size={13} />} label="Avg" value={`${agent.stats.avgDuration}s`} />
                  <MS icon={<DollarSign size={13} />} label="Cost" value={`$${agent.stats.cost.toFixed(2)}`} />
                </div>

                <div style={{ marginTop: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <div className="flex items-center gap-8">
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-3)', background: 'var(--bg-4)', padding: '2px 8px', borderRadius: 4 }}>{agent.triggers[0]?.type || 'Manual'}</span>
                    <span style={{ fontSize: '0.72rem', color: 'var(--text-3)' }}>v{agent.version}</span>
                  </div>
                  <span className="flex items-center gap-8" style={{ fontSize: '0.75rem', color: 'var(--brand-light)' }}><Edit3 size={12} /> Edit</span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function MS({ icon, label, value }) { return (<div style={{ textAlign: 'center' }}><div style={{ fontSize: '0.7rem', color: 'var(--text-3)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 4 }}>{icon} {label}</div><div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-1)', marginTop: 2 }}>{value}</div></div>); }

function MBtn({ icon, label, onClick, danger }) {
  return (<div onClick={onClick} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 12px', borderRadius: 'var(--r-sm)', fontSize: '0.82rem', cursor: 'pointer', color: danger ? 'var(--red)' : 'var(--text-1)' }} onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>{icon} {label}</div>);
}
