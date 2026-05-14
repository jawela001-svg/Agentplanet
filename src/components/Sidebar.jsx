import React, { useContext } from 'react';
import { AppContext } from '../App';
import {
  LayoutDashboard, Bot, Workflow, Plug, AlertTriangle,
  Activity, Settings, CreditCard, Zap, ChevronRight
} from 'lucide-react';

const NAV_ITEMS = [
  { id: 'main', label: 'Main', items: [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'agents', label: 'Agents', icon: Bot },
    { id: 'builder', label: 'Agent Builder', icon: Workflow },
    { id: 'executions', label: 'Executions', icon: Activity },
  ]},
  { id: 'platform', label: 'Platform', items: [
    { id: 'connectors', label: 'Connectors', icon: Plug },
    { id: 'escalations', label: 'Escalations', icon: AlertTriangle, badgeKey: 'escalations' },
  ]},
  { id: 'account', label: 'Account', items: [
    { id: 'billing', label: 'Billing', icon: CreditCard },
    { id: 'settings', label: 'Settings', icon: Settings },
  ]},
];

export default function Sidebar() {
  const { page, setPage, escalations, user, agents } = useContext(AppContext);

  const pendingCount = escalations.filter(e => e.status === 'PENDING').length;
  const activeAgents = agents.filter(a => a.isActive).length;
  const totalRuns = agents.reduce((sum, a) => sum + a.stats.runs, 0);

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <Zap size={18} color="white" />
        </div>
        <span className="sidebar-brand">AgentPlanet</span>
      </div>

      <nav className="sidebar-nav">
        {NAV_ITEMS.map(section => (
          <div key={section.id}>
            <div className="sidebar-section-label">{section.label}</div>
            {section.items.map(item => {
              const Icon = item.icon;
              const badge = item.badgeKey === 'escalations' && pendingCount > 0 ? pendingCount : null;
              return (
                <div
                  key={item.id}
                  className={`sidebar-item${page === item.id ? ' active' : ''}`}
                  onClick={() => setPage(item.id)}
                >
                  <Icon size={18} />
                  <span>{item.label}</span>
                  {badge && <span className="badge">{badge}</span>}
                </div>
              );
            })}
          </div>
        ))}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-usage">
          <div className="label">{user.organization.name} · {user.organization.plan}</div>
          <div className="value">{totalRuns.toLocaleString()} interactions this month</div>
          <div className="usage-bar-track">
            <div className="usage-bar-fill" style={{ width: `${Math.min((totalRuns / 10000) * 100, 100)}%` }} />
          </div>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-3)' }}>{activeAgents} active agents</span>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-3)' }}>{totalRuns.toLocaleString()} / 10,000</span>
          </div>
        </div>

        <div
          style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '12px 4px 0', cursor: 'pointer' }}
          onClick={() => setPage('settings')}
        >
          <div style={{
            width: 32, height: 32, borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--brand), #a855f7)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontSize: '0.8rem', fontWeight: 600, color: 'white'
          }}>
            {user.name.split(' ').map(n => n[0]).join('')}
          </div>
          <div style={{ flex: 1, minWidth: 0 }}>
            <div style={{ fontSize: '0.82rem', fontWeight: 500, color: 'var(--text-0)' }} className="truncate">{user.name}</div>
            <div style={{ fontSize: '0.72rem', color: 'var(--text-3)' }} className="truncate">{user.email}</div>
          </div>
          <ChevronRight size={14} color="var(--text-3)" />
        </div>
      </div>
    </aside>
  );
}
