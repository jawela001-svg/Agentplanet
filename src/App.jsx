import React, { useState, createContext } from 'react';
import './styles/index.css';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import Agents from './pages/Agents';
import Builder from './pages/Builder';
import Connectors from './pages/Connectors';
import Escalations from './pages/Escalations';
import Executions from './pages/Executions';
import Settings from './pages/Settings';
import Billing from './pages/Billing';

export const AppContext = createContext();

const MOCK_USER = {
  id: 'usr_01', name: 'Alex Chen', email: 'alex@acme.io', role: 'OWNER', orgId: 'org_01',
  organization: { id: 'org_01', name: 'Acme Global', plan: 'PRO' },
};

const INITIAL_AGENTS = [
  { id: 'agt_01', name: 'Returns Processor', description: 'Automates Shopify return workflows with email notifications', category: 'ECOMMERCE', isActive: true, version: 3, triggers: [{ type: 'WEBHOOK' }], stats: { runs: 1284, successRate: 99.2, avgDuration: 4.2, cost: 12.40 }, createdAt: '2026-04-20T10:00:00Z' },
  { id: 'agt_02', name: 'Lead Scorer', description: 'Scores inbound leads using HubSpot data and Slack alerts', category: 'MARKETING', isActive: true, version: 1, triggers: [{ type: 'SCHEDULE' }], stats: { runs: 856, successRate: 97.8, avgDuration: 8.1, cost: 6.20 }, createdAt: '2026-05-01T14:00:00Z' },
  { id: 'agt_03', name: 'RSI Alert Bot', description: 'Monitors RSI levels and sends Telegram alerts (analysis only)', category: 'TRADING', isActive: true, version: 2, triggers: [{ type: 'POLLING' }], stats: { runs: 2100, successRate: 100, avgDuration: 2.3, cost: 3.80 }, createdAt: '2026-05-05T09:00:00Z' },
  { id: 'agt_04', name: 'Invoice Router', description: 'Extracts data from invoices and routes for approval', category: 'OPERATIONS', isActive: false, version: 1, triggers: [{ type: 'MANUAL' }], stats: { runs: 45, successRate: 91.1, avgDuration: 12.5, cost: 1.10 }, createdAt: '2026-05-10T16:00:00Z' },
];

const INITIAL_ESCALATIONS = [
  { id: 'esc_01', agentName: 'Returns Processor', reason: 'Refund amount exceeds $500 limit', context: 'Order #8832 — $542.00 refund requested for damaged electronics. Customer has 2 prior returns.', status: 'PENDING', suggestion: 'Approve with manager override — customer has high LTV ($4,200).', createdAt: '2026-05-14T09:12:00Z' },
  { id: 'esc_02', agentName: 'Lead Scorer', reason: 'LLM confidence below 70%', context: 'Lead: john@startup.io — Score: 62/100. Visited pricing page 3x but no demo request.', status: 'PENDING', suggestion: 'Flag for manual review by SDR team.', createdAt: '2026-05-14T08:45:00Z' },
  { id: 'esc_03', agentName: 'Invoice Router', reason: 'Vendor not in approved list', context: 'Invoice #INV-2284 from "NewCo LLC" — $3,400 for consulting services.', status: 'PENDING', suggestion: 'Route to procurement team for vendor approval.', createdAt: '2026-05-14T07:30:00Z' },
];

const INITIAL_EXECUTIONS = [
  { id: 'exe_01', agentId: 'agt_01', agentName: 'Returns Processor', status: 'COMPLETED', duration: 3200, cost: 0.012, createdAt: '2026-05-14T09:15:00Z', steps: 5, trigger: 'Webhook' },
  { id: 'exe_02', agentId: 'agt_02', agentName: 'Lead Scorer', status: 'COMPLETED', duration: 7800, cost: 0.008, createdAt: '2026-05-14T09:10:00Z', steps: 3, trigger: 'Schedule' },
  { id: 'exe_03', agentId: 'agt_03', agentName: 'RSI Alert Bot', status: 'COMPLETED', duration: 2100, cost: 0.004, createdAt: '2026-05-14T09:05:00Z', steps: 2, trigger: 'Polling' },
  { id: 'exe_04', agentId: 'agt_01', agentName: 'Returns Processor', status: 'ESCALATED', duration: 4100, cost: 0.015, createdAt: '2026-05-14T09:00:00Z', steps: 4, trigger: 'Webhook' },
  { id: 'exe_05', agentId: 'agt_04', agentName: 'Invoice Router', status: 'FAILED', duration: 12500, cost: 0.022, createdAt: '2026-05-14T08:50:00Z', steps: 6, trigger: 'Manual' },
  { id: 'exe_06', agentId: 'agt_02', agentName: 'Lead Scorer', status: 'COMPLETED', duration: 6900, cost: 0.007, createdAt: '2026-05-14T08:40:00Z', steps: 3, trigger: 'Schedule' },
  { id: 'exe_07', agentId: 'agt_03', agentName: 'RSI Alert Bot', status: 'COMPLETED', duration: 1900, cost: 0.003, createdAt: '2026-05-14T08:30:00Z', steps: 2, trigger: 'Polling' },
];

function App() {
  const [page, setPage] = useState('dashboard');
  const [agents, setAgents] = useState(INITIAL_AGENTS);
  const [escalations, setEscalations] = useState(INITIAL_ESCALATIONS);
  const [executions] = useState(INITIAL_EXECUTIONS);
  const [llmKeys, setLlmKeys] = useState([]);
  const [connectedServices, setConnectedServices] = useState([]);
  const [editingAgent, setEditingAgent] = useState(null); // For editing existing agents

  const navigateToEdit = (agent) => {
    setEditingAgent(agent);
    setPage('builder');
  };

  const ctx = {
    user: MOCK_USER,
    page, setPage,
    agents, setAgents,
    escalations, setEscalations,
    executions,
    llmKeys, setLlmKeys,
    connectedServices, setConnectedServices,
    editingAgent, setEditingAgent, navigateToEdit,
  };

  const renderPage = () => {
    switch (page) {
      case 'dashboard': return <Dashboard />;
      case 'agents': return <Agents />;
      case 'builder': return <Builder />;
      case 'connectors': return <Connectors />;
      case 'escalations': return <Escalations />;
      case 'executions': return <Executions />;
      case 'settings': return <Settings />;
      case 'billing': return <Billing />;
      default: return <Dashboard />;
    }
  };

  return (
    <AppContext.Provider value={ctx}>
      <div className="app-shell">
        <Sidebar />
        <main className="main">{renderPage()}</main>
      </div>
    </AppContext.Provider>
  );
}

export default App;
