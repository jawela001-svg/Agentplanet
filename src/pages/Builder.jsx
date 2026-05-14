import React, { useContext, useState, useCallback, useEffect } from 'react';
import { AppContext } from '../App';
import ReactFlow, {
  addEdge, Background, Controls, MiniMap,
  applyEdgeChanges, applyNodeChanges, Panel
} from 'reactflow';
import 'reactflow/dist/style.css';
import { parsePromptToWorkflow } from '../engine/builder';
import {
  Sparkles, Play, Save, Plus, Wand2, MessageSquare,
  AlertTriangle, ArrowRight, Trash2, GitBranch, Repeat,
  Zap, Send, Database, Filter, Clock, CheckCircle2
} from 'lucide-react';

const EDGE_STYLE = { stroke: '#7c3aed', strokeWidth: 2 };
const mkStyle = (border) => ({
  background: '#18181b', color: '#fafafa', border: `1px solid ${border}`,
  borderRadius: 10, padding: '12px 16px', fontSize: '0.82rem',
  fontFamily: 'Inter, sans-serif', minWidth: 200,
});

const NODE_TOOLS = [
  { type: 'action', label: 'Action', icon: Zap, desc: 'Call an API or run logic', color: '#7c3aed' },
  { type: 'condition', label: 'Condition', icon: GitBranch, desc: 'If / else branch', color: '#f59e0b' },
  { type: 'loop', label: 'Loop', icon: Repeat, desc: 'Iterate over items', color: '#3b82f6' },
  { type: 'llm', label: 'LLM Call', icon: Sparkles, desc: 'AI reasoning step', color: '#10a37f' },
  { type: 'send', label: 'Notification', icon: Send, desc: 'Email, Slack, SMS', color: '#f472b6' },
  { type: 'data', label: 'Data Lookup', icon: Database, desc: 'Query database or API', color: '#06b6d4' },
  { type: 'filter', label: 'Filter', icon: Filter, desc: 'Filter items by rule', color: '#a78bfa' },
  { type: 'delay', label: 'Delay', icon: Clock, desc: 'Wait before next step', color: '#71717a' },
];

export default function Builder() {
  const { agents, setAgents, setPage, editingAgent, setEditingAgent, llmKeys, user } = useContext(AppContext);

  const [prompt, setPrompt] = useState('');
  const [agentName, setAgentName] = useState('');
  const [agentCategory, setAgentCategory] = useState('GENERAL');
  const [agentDescription, setAgentDescription] = useState('');
  const [nodes, setNodes] = useState([]);
  const [edges, setEdges] = useState([]);
  const [step, setStep] = useState('prompt');
  const [isGenerating, setIsGenerating] = useState(false);
  const [errors, setErrors] = useState([]);
  const [isEditing, setIsEditing] = useState(false);

  // Load editing agent
  useEffect(() => {
    if (editingAgent) {
      setAgentName(editingAgent.name);
      setAgentCategory(editingAgent.category);
      setAgentDescription(editingAgent.description || '');
      if (editingAgent.workflow?.nodes?.length) {
        setNodes(editingAgent.workflow.nodes);
        setEdges(editingAgent.workflow.edges || []);
        setStep('canvas');
      } else {
        setPrompt(editingAgent.description || '');
        setStep('prompt');
      }
      setIsEditing(true);
    }
    return () => setEditingAgent(null);
  }, []);

  const onNodesChange = useCallback(c => setNodes(n => applyNodeChanges(c, n)), []);
  const onEdgesChange = useCallback(c => setEdges(e => applyEdgeChanges(c, e)), []);
  const onConnect = useCallback(p => setEdges(e => addEdge({ ...p, animated: true, style: EDGE_STYLE }, e)), []);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setIsGenerating(true);

    // Check if user has LLM key or is on free tier
    const defaultLLM = llmKeys.find(k => k.isDefault);
    const platformKey = import.meta.env.VITE_PLATFORM_LLM_KEY;
    const hasPlatformAccess = user.organization.plan === 'FREE' && platformKey && platformKey !== 'sk-your-platform-llm-key-here';

    if (defaultLLM || hasPlatformAccess) {
      // Use actual LLM to parse prompt (real API call)
      const apiKey = defaultLLM?.apiKey || platformKey;
      const provider = defaultLLM?.provider || import.meta.env.VITE_PLATFORM_LLM_PROVIDER || 'openai';

      try {
        const systemPrompt = `You are an agent workflow designer. Given a user description, output a JSON object with "nodes" and "edges" arrays for a visual workflow builder.
Each node: { "id": "node-1", "data": { "label": "Step name", "type": "trigger|action|condition|llm|send|data|filter|delay|loop" }, "position": { "x": 250, "y": <increment by 140> } }
Each edge: { "id": "e-1-2", "source": "node-1", "target": "node-2" }
The first node should always be a trigger. Output ONLY valid JSON.`;

        let url, headers, body;
        if (provider === 'openai' || provider === 'groq' || provider === 'deepseek' || provider === 'together') {
          const baseUrls = { openai: 'https://api.openai.com/v1', groq: 'https://api.groq.com/openai/v1', deepseek: 'https://api.deepseek.com', together: 'https://api.together.xyz/v1' };
          url = `${baseUrls[provider]}/chat/completions`;
          headers = { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` };
          const model = provider === 'groq' ? 'llama-3.3-70b-versatile' : provider === 'deepseek' ? 'deepseek-chat' : provider === 'together' ? 'meta-llama/Llama-3.3-70B-Instruct-Turbo' : (import.meta.env.VITE_PLATFORM_LLM_MODEL || 'gpt-4o-mini');
          body = JSON.stringify({ model, messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: prompt }], temperature: 0.3, max_tokens: 1500 });
        } else if (provider === 'anthropic') {
          url = 'https://api.anthropic.com/v1/messages';
          headers = { 'Content-Type': 'application/json', 'x-api-key': apiKey, 'anthropic-version': '2023-06-01' };
          body = JSON.stringify({ model: 'claude-sonnet-4-20250514', max_tokens: 1500, system: systemPrompt, messages: [{ role: 'user', content: prompt }] });
        }

        const res = await fetch(url, { method: 'POST', headers, body });
        if (res.ok) {
          const data = await res.json();
          let text = provider === 'anthropic' ? data.content[0].text : data.choices[0].message.content;
          // Extract JSON from response
          const jsonMatch = text.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            const workflow = JSON.parse(jsonMatch[0]);
            if (workflow.nodes?.length) {
              setNodes(workflow.nodes.map((n, i) => ({ ...n, style: mkStyle(i === 0 ? '#7c3aed' : 'rgba(255,255,255,0.1)') })));
              setEdges((workflow.edges || []).map(e => ({ ...e, animated: true, style: EDGE_STYLE })));
              if (!agentName) setAgentName(prompt.split(' ').slice(0, 4).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '));
              setStep('canvas');
              setIsGenerating(false);
              return;
            }
          }
        }
      } catch (err) {
        console.warn('LLM call failed, falling back to local parser:', err);
      }
    }

    // Fallback: local parser
    setTimeout(() => {
      const workflow = parsePromptToWorkflow(prompt);
      setNodes(workflow.nodes.map((n, i) => ({ ...n, style: mkStyle(i === 0 ? '#7c3aed' : 'rgba(255,255,255,0.1)') })));
      setEdges(workflow.edges);
      if (!agentName) setAgentName(prompt.split(' ').slice(0, 4).map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' '));
      setStep('canvas');
      setIsGenerating(false);
    }, 600);
  };

  const addNode = (tool) => {
    const id = `node-${Date.now()}`;
    const last = nodes[nodes.length - 1];
    const y = last ? last.position.y + 140 : 50;
    const newNode = { id, data: { label: tool.label, type: tool.type }, position: { x: 250, y }, style: mkStyle(tool.color) };
    setNodes(p => [...p, newNode]);
    if (last) setEdges(p => [...p, { id: `e-${last.id}-${id}`, source: last.id, target: id, animated: true, style: EDGE_STYLE }]);
  };

  const validate = () => {
    const errs = [];
    if (!agentName.trim()) errs.push('Agent name is required');
    if (nodes.length === 0) errs.push('Add at least one node to the workflow');
    if (nodes.length < 2) errs.push('A workflow needs at least a trigger and one action');
    setErrors(errs);
    return errs.length === 0;
  };

  const handleSave = () => {
    if (!validate()) return;
    if (isEditing && editingAgent) {
      setAgents(p => p.map(a => a.id === editingAgent.id ? {
        ...a, name: agentName, description: agentDescription || prompt, category: agentCategory,
        workflow: { nodes, edges }, version: a.version + 1, updatedAt: new Date().toISOString()
      } : a));
    } else {
      setAgents(p => [...p, {
        id: 'agt_' + Date.now(), name: agentName, description: agentDescription || prompt || 'Custom workflow',
        category: agentCategory, isActive: false, version: 1, triggers: [{ type: 'MANUAL' }],
        stats: { runs: 0, successRate: 0, avgDuration: 0, cost: 0 },
        createdAt: new Date().toISOString(), workflow: { nodes, edges },
      }]);
    }
    setStep('saved');
  };

  // ── Prompt Step ──
  if (step === 'prompt') {
    return (
      <div className="page">
        <div className="page-header">
          <h1 className="page-title">{isEditing ? `Edit: ${agentName}` : 'Create New Agent'}</h1>
          <p className="page-subtitle">Describe your workflow or start from scratch with the visual editor</p>
        </div>
        <div style={{ maxWidth: 720, margin: '0 auto' }}>
          <div className="flex gap-16 mb-24">
            <div className="input-group" style={{ flex: 2 }}>
              <label>Agent Name *</label>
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

          <div className="input-group mb-20">
            <label>Description</label>
            <input className="input" placeholder="Brief description of what this agent does" value={agentDescription} onChange={e => setAgentDescription(e.target.value)} />
          </div>

          {agentCategory === 'TRADING' && (
            <div style={{ background: 'var(--amber-bg)', border: '1px solid rgba(245,158,11,0.2)', borderRadius: 'var(--r-md)', padding: 16, marginBottom: 24, display: 'flex', gap: 12 }}>
              <AlertTriangle size={18} color="var(--amber)" style={{ flexShrink: 0, marginTop: 2 }} />
              <div>
                <div style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--amber)' }}>Analysis Only — No Trade Execution</div>
                <p className="text-sm" style={{ color: 'var(--text-2)', marginTop: 4 }}>Trading agents cannot place trades, modify orders, or access funds. Allowed: market data, technical analysis, alerts, backtesting, sentiment analysis, news aggregation.</p>
              </div>
            </div>
          )}

          <div className="input-group mb-24">
            <label className="flex items-center gap-8"><Sparkles size={14} color="var(--brand-light)" /> Describe your workflow</label>
            <textarea className="input" rows={5} placeholder={`e.g. "When a customer returns an item on Shopify, check if it's within 30 days, verify the order, generate a return label, email it to them, and update Slack"`} value={prompt} onChange={e => setPrompt(e.target.value)} style={{ resize: 'vertical', lineHeight: 1.6 }} />
            {llmKeys.length === 0 && user.organization.plan !== 'FREE' && (
              <div className="flex items-center gap-8 mt-8" style={{ fontSize: '0.75rem', color: 'var(--amber)' }}>
                <AlertTriangle size={12} /> No LLM key configured — using basic parser. Add a key in Settings for AI-powered generation.
              </div>
            )}
          </div>

          <div className="flex gap-12">
            <button className="btn btn-primary btn-lg" onClick={handleGenerate} disabled={isGenerating} style={{ flex: 1 }}>
              {isGenerating ? <><span style={{ animation: 'pulse 1s infinite' }}>●</span> Generating...</> : <><Wand2 size={18} /> Generate from Description</>}
            </button>
            <button className="btn btn-secondary btn-lg" onClick={() => { setNodes([]); setEdges([]); setStep('canvas'); }}>Start from Scratch</button>
          </div>

          <div className="mt-32">
            <div style={{ fontSize: '0.8rem', fontWeight: 500, color: 'var(--text-3)', marginBottom: 12 }}>Try an example</div>
            {[
              "When a customer returns an item, check if it's within 30 days, verify the order in Shopify, generate a return label, email the customer",
              "Every Friday at 5 PM, pull Stripe transactions, reconcile against QuickBooks, flag discrepancies over $500, send Slack alert",
              "When BTC RSI drops below 30, analyze sentiment on Twitter, check volume, send Telegram alert with analysis summary",
            ].map((ex, i) => (
              <div key={i} onClick={() => setPrompt(ex)} style={{ padding: '12px 16px', borderRadius: 'var(--r-sm)', background: 'var(--bg-2)', border: '1px solid var(--border-1)', fontSize: '0.82rem', color: 'var(--text-2)', cursor: 'pointer', marginBottom: 8, transition: 'all 0.15s' }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--brand)'; e.currentTarget.style.color = 'var(--text-1)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border-1)'; e.currentTarget.style.color = 'var(--text-2)'; }}>
                <MessageSquare size={13} style={{ display: 'inline', marginRight: 8, verticalAlign: -2 }} />{ex}
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // ── Saved Step ──
  if (step === 'saved') {
    return (
      <div className="page">
        <div style={{ maxWidth: 480, margin: '80px auto', textAlign: 'center' }} className="animate-in">
          <div style={{ width: 64, height: 64, borderRadius: '50%', background: 'var(--green-bg)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 20px' }}><CheckCircle2 size={28} color="var(--green)" /></div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-0)', marginBottom: 8 }}>Agent {isEditing ? 'Updated' : 'Created'}</h2>
          <p style={{ color: 'var(--text-3)', marginBottom: 24 }}>"{agentName}" has been saved. {isEditing ? 'Version incremented.' : 'Activate it from the Agents page.'}</p>
          <div className="flex gap-12" style={{ justifyContent: 'center' }}>
            <button className="btn btn-primary" onClick={() => setPage('agents')}>View Agents</button>
            <button className="btn btn-secondary" onClick={() => { setStep('prompt'); setNodes([]); setEdges([]); setPrompt(''); setAgentName(''); setAgentDescription(''); setIsEditing(false); }}>Create Another</button>
          </div>
        </div>
      </div>
    );
  }

  // ── Canvas Step ──
  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column' }}>
      {/* Toolbar */}
      <div style={{ padding: '10px 16px', background: 'var(--bg-1)', borderBottom: '1px solid var(--border-0)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div className="flex items-center gap-12">
          <input className="input" value={agentName} onChange={e => setAgentName(e.target.value)} placeholder="Agent name *" style={{ width: 220, background: 'var(--bg-2)' }} />
          <span style={{ fontSize: '0.75rem', color: 'var(--text-3)' }}>{nodes.length} nodes · {edges.length} edges</span>
        </div>
        <div className="flex gap-8">
          <button className="btn btn-ghost btn-sm" onClick={() => setStep('prompt')}>← Back</button>
          <button className="btn btn-primary btn-sm" onClick={handleSave}><Save size={14} /> {isEditing ? 'Update' : 'Save'} Agent</button>
        </div>
      </div>

      {/* Validation errors */}
      {errors.length > 0 && (
        <div style={{ padding: '8px 16px', background: 'var(--red-bg)', borderBottom: '1px solid rgba(239,68,68,0.2)', display: 'flex', gap: 16 }}>
          {errors.map((e, i) => <span key={i} style={{ fontSize: '0.8rem', color: 'var(--red)' }}>⚠ {e}</span>)}
        </div>
      )}

      <div style={{ flex: 1, display: 'flex' }}>
        {/* Node Palette */}
        <div style={{ width: 200, background: 'var(--bg-1)', borderRight: '1px solid var(--border-0)', padding: '12px 8px', overflowY: 'auto' }}>
          <div style={{ fontSize: '0.72rem', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.06em', color: 'var(--text-3)', padding: '4px 8px', marginBottom: 4 }}>Add Nodes</div>
          {NODE_TOOLS.map(tool => {
            const I = tool.icon;
            return (
              <div key={tool.type} onClick={() => addNode(tool)} style={{ padding: '10px 10px', borderRadius: 'var(--r-sm)', cursor: 'pointer', marginBottom: 2, display: 'flex', alignItems: 'center', gap: 10, transition: 'background 0.1s' }}
                onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                <div style={{ width: 28, height: 28, borderRadius: 6, background: `${tool.color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}><I size={14} color={tool.color} /></div>
                <div>
                  <div style={{ fontSize: '0.8rem', fontWeight: 500, color: 'var(--text-1)' }}>{tool.label}</div>
                  <div style={{ fontSize: '0.68rem', color: 'var(--text-3)' }}>{tool.desc}</div>
                </div>
              </div>
            );
          })}
          <div style={{ borderTop: '1px solid var(--border-0)', marginTop: 8, paddingTop: 8 }}>
            <div onClick={() => { if (nodes.length > 0) { setNodes(p => p.slice(0, -1)); setEdges(p => p.filter(e => e.source !== nodes[nodes.length-1]?.id && e.target !== nodes[nodes.length-1]?.id)); }}} style={{ padding: '8px 10px', borderRadius: 'var(--r-sm)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.8rem', color: 'var(--red)' }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-hover)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              <Trash2 size={14} /> Remove Last
            </div>
          </div>
        </div>

        {/* Canvas */}
        <div style={{ flex: 1 }}>
          <ReactFlow nodes={nodes} edges={edges} onNodesChange={onNodesChange} onEdgesChange={onEdgesChange} onConnect={onConnect} fitView proOptions={{ hideAttribution: true }}>
            <Background color="#27272a" gap={20} size={1} />
            <Controls />
            <MiniMap nodeColor={() => '#7c3aed'} maskColor="rgba(0,0,0,0.6)" />
          </ReactFlow>
        </div>
      </div>
    </div>
  );
}
