import React, { useContext, useState, useCallback } from 'react';
import { AppContext } from '../App';
import ReactFlow, {
  addEdge, Background, Controls, MiniMap,
  applyEdgeChanges, applyNodeChanges, Panel
} from 'reactflow';
import 'reactflow/dist/style.css';
import { parsePromptToWorkflow } from '../engine/builder';
import {
  Sparkles, Play, Save, Plus, Trash2, Wand2,
  MessageSquare, AlertTriangle
} from 'lucide-react';

const NODE_STYLE = {
  background: '#18181b',
  color: '#fafafa',
  border: '1px solid rgba(255,255,255,0.1)',
  borderRadius: 10,
  padding: '12px 16px',
  fontSize: '0.82rem',
  fontFamily: 'Inter, sans-serif',
  minWidth: 200,
};

const TRIGGER_STYLE = {
  ...NODE_STYLE,
  border: '1px solid var(--brand)',
  boxShadow: '0 0 16px rgba(124,58,237,0.15)',
};

export default function Builder() {
  const { agents, setAgents, setPage } = useContext(AppContext);
  const [prompt, setPrompt] = useState('');
  const [agentName, setAgentName] = useState('');
  const [agentCategory, setAgentCategory] = useState('GENERAL');
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [step, setStep] = useState('prompt'); // prompt | canvas | saved
  const [isGenerating, setIsGenerating] = useState(false);

  const onNodesChange = useCallback(
    (changes) => setNodes(nds => applyNodeChanges(changes, nds)), []
  );
  const onEdgesChange = useCallback(
    (changes) => setEdges(eds => applyEdgeChanges(changes, eds)), []
  );
  const onConnect = useCallback(
    (params) => setEdges(eds => addEdge({ ...params, animated: true, style: { stroke: '#7c3aed' } }, eds)), []
  );

  const handleGenerate = () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);
    // Simulate generation delay for realism
    setTimeout(() => {
      const workflow = parsePromptToWorkflow(prompt);
      // Apply proper styles
      const styledNodes = workflow.nodes.map((n, i) => ({
        ...n,
        style: i === 0 ? TRIGGER_STYLE : NODE_STYLE,
      }));
      setNodes(styledNodes);
      setEdges(workflow.edges);
      if (!agentName) {
        // Auto-generate name from prompt
        const words = prompt.split(' ').slice(0, 3).map(w => w.charAt(0).toUpperCase() + w.slice(1));
        setAgentName(words.join(' ') + ' Agent');
      }
      setStep('canvas');
      setIsGenerating(false);
    }, 800);
  };

  const addNode = (type) => {
    const id = `node-${Date.now()}`;
    const lastNode = nodes[nodes.length - 1];
    const y = lastNode ? lastNode.position.y + 150 : 50;
    const labels = {
      action: 'New Action Step',
      condition: 'If / Else Condition',
      loop: 'Loop Over Items',
    };
    const newNode = {
      id,
      data: { label: labels[type] || 'New Node', type },
      position: { x: 250, y },
      style: NODE_STYLE,
    };
    setNodes(prev => [...prev, newNode]);
    // Auto-connect to last node
    if (lastNode) {
      setEdges(prev => [...prev, {
        id: `e-${lastNode.id}-${id}`,
        source: lastNode.id,
        target: id,
        animated: true,
        style: { stroke: '#7c3aed' }
      }]);
    }
  };

  const handleSave = () => {
    const newAgent = {
      id: 'agt_' + Date.now(),
      name: agentName || 'Untitled Agent',
      description: prompt || 'Custom agent built in the visual editor',
      category: agentCategory,
      isActive: false,
      version: 1,
      triggers: [{ type: 'MANUAL' }],
      stats: { runs: 0, successRate: 0, avgDuration: 0, cost: 0 },
      createdAt: new Date().toISOString(),
      workflow: { nodes, edges },
    };
    setAgents(prev => [...prev, newAgent]);
    setStep('saved');
  };

  // ── Step 1: Prompt Input ──
  if (step === 'prompt') {
    return (
      <div className="page">
        <div className="page-header">
          <h1 className="page-title">Create New Agent</h1>
          <p className="page-subtitle">Describe what your agent should do, or jump straight to the visual editor</p>
        </div>

        <div style={{ maxWidth: 720, margin: '0 auto' }}>
          {/* Agent Meta */}
          <div className="flex gap-16 mb-24">
            <div className="input-group" style={{ flex: 2 }}>
              <label>Agent Name</label>
              <input className="input" placeholder="e.g. Returns Processor" value={agentName} onChange={e => setAgentName(e.target.value)} />
            </div>
            <div className="input-group" style={{ flex: 1 }}>
              <label>Category</label>
              <select className="input" value={agentCategory} onChange={e => setAgentCategory(e.target.value)}>
                <option value="GENERAL">General</option>
                <option value="ECOMMERCE">E-commerce</option>
                <option value="TRADING">Trading (Analysis Only)</option>
                <option value="MARKETING">Marketing</option>
                <option value="OPERATIONS">Operations</option>
                <option value="HR">HR / People</option>
              </select>
            </div>
          </div>

          {agentCategory === 'TRADING' && (
            <div style={{
              background: 'var(--amber-bg)', border: '1px solid rgba(245,158,11,0.2)',
              borderRadius: 'var(--r-md)', padding: 16, marginBottom: 24,
              display: 'flex', gap: 12, alignItems: 'flex-start'
            }}>
              <AlertTriangle size={18} color="var(--amber)" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--amber)' }}>Analysis Only</div>
                <div style={{ fontSize: '0.8rem', color: 'var(--text-2)', marginTop: 2 }}>
                  Trading agents cannot place trades, modify orders, or access funds. They can analyze market data, generate alerts, and summarize news.
                </div>
              </div>
            </div>
          )}

          {/* Prompt */}
          <div className="input-group mb-24">
            <label className="flex items-center gap-8">
              <Sparkles size={14} color="var(--brand-light)" /> Describe your workflow
            </label>
            <textarea
              className="input"
              rows={5}
              placeholder={'e.g. "When a customer returns an item on Shopify, check if it\'s within 30 days, verify the order, generate a return label, email it to them, and update the order status in Slack"'}
              value={prompt}
              onChange={e => setPrompt(e.target.value)}
              style={{ resize: 'vertical', lineHeight: 1.6 }}
            />
          </div>

          <div className="flex gap-12">
            <button
              className="btn btn-primary btn-lg"
              onClick={handleGenerate}
              disabled={isGenerating}
              style={{ flex: 1 }}
            >
              {isGenerating ? (
                <><span style={{ animation: 'pulse 1s infinite' }}>●</span> Generating workflow...</>
              ) : (
                <><Wand2 size={18} /> Generate Agent from Description</>
              )}
            </button>
            <button
              className="btn btn-secondary btn-lg"
              onClick={() => { setNodes([]); setEdges([]); setStep('canvas'); }}
            >
              Start from Scratch
            </button>
          </div>

          {/* Example Prompts */}
          <div className="mt-32">
            <div style={{ fontSize: '0.8rem', fontWeight: 500, color: 'var(--text-3)', marginBottom: 12 }}>Try an example</div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                'When a customer returns an item, check if it\'s within 30 days, verify the order in Shopify, generate a return label, email it to them',
                'Monitor my competitor\'s website daily. If any product drops by more than 20%, email me and create a task in Asana',
                'Every Friday at 5 PM, pull Stripe transactions, reconcile against QuickBooks, flag discrepancies over $500, send a Slack alert',
              ].map((ex, i) => (
                <div
                  key={i}
                  onClick={() => setPrompt(ex)}
                  style={{
                    padding: '12px 16px', borderRadius: 'var(--r-sm)',
                    background: 'var(--bg-2)', border: '1px solid var(--border-1)',
                    fontSize: '0.82rem', color: 'var(--text-2)', cursor: 'pointer',
                    transition: 'all 0.15s'
                  }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--brand)'; e.currentTarget.style.color = 'var(--text-1)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-1)'; e.currentTarget.style.color = 'var(--text-2)'; }}
                >
                  <MessageSquare size={13} style={{ display: 'inline', marginRight: 8, verticalAlign: -2 }} />
                  {ex}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // ── Step 3: Saved confirmation ──
  if (step === 'saved') {
    return (
      <div className="page">
        <div style={{ maxWidth: 480, margin: '80px auto', textAlign: 'center' }} className="animate-in">
          <div style={{
            width: 64, height: 64, borderRadius: '50%',
            background: 'var(--green-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center',
            margin: '0 auto 20px'
          }}>
            <Play size={28} color="var(--green)" />
          </div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-0)', marginBottom: 8 }}>Agent Created</h2>
          <p style={{ color: 'var(--text-3)', marginBottom: 24 }}>
            "{agentName}" has been saved and is ready to deploy. You can activate it from the Agents page.
          </p>
          <div className="flex gap-12" style={{ justifyContent: 'center' }}>
            <button className="btn btn-primary" onClick={() => setPage('agents')}>View Agents</button>
            <button className="btn btn-secondary" onClick={() => { setStep('prompt'); setNodes([]); setEdges([]); setPrompt(''); setAgentName(''); }}>
              Create Another
            </button>
          </div>
        </div>
      </div>
    );
  }

  // ── Step 2: Visual Canvas ──
  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Toolbar */}
      <div style={{
        padding: '10px 20px', background: 'var(--bg-1)', borderBottom: '1px solid var(--border-0)',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between'
      }}>
        <div className="flex items-center gap-16">
          <input
            className="input"
            value={agentName}
            onChange={e => setAgentName(e.target.value)}
            placeholder="Agent name"
            style={{ width: 240, background: 'var(--bg-2)' }}
          />
          <div className="flex gap-8">
            <button className="btn btn-secondary btn-sm" onClick={() => addNode('action')}><Plus size={14} /> Action</button>
            <button className="btn btn-secondary btn-sm" onClick={() => addNode('condition')}><Plus size={14} /> Condition</button>
            <button className="btn btn-secondary btn-sm" onClick={() => addNode('loop')}><Plus size={14} /> Loop</button>
          </div>
        </div>
        <div className="flex gap-8">
          <button className="btn btn-ghost btn-sm" onClick={() => setStep('prompt')}>← Back</button>
          <button className="btn btn-primary btn-sm" onClick={handleSave}><Save size={14} /> Save Agent</button>
        </div>
      </div>

      {/* Canvas */}
      <div style={{ flex: 1 }}>
        <ReactFlow
          nodes={nodes}
          edges={edges}
          onNodesChange={onNodesChange}
          onEdgesChange={onEdgesChange}
          onConnect={onConnect}
          fitView
          proOptions={{ hideAttribution: true }}
        >
          <Background color="#27272a" gap={20} size={1} />
          <Controls />
          <MiniMap
            nodeColor={() => '#7c3aed'}
            maskColor="rgba(0,0,0,0.6)"
          />
        </ReactFlow>
      </div>
    </div>
  );
}
