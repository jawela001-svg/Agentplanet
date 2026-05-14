import React, { useState, useCallback } from 'react';
import ReactFlow, { 
  addEdge, 
  Background, 
  Controls, 
  MiniMap,
  applyEdgeChanges,
  applyNodeChanges,
  Panel
} from 'reactflow';
import 'reactflow/dist/style.css';

const initialNodes = [
  { 
    id: '1', 
    type: 'input', 
    data: { label: 'Trigger: Shopify Order Created' }, 
    position: { x: 250, y: 25 },
    style: { background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--primary)', borderRadius: '10px' }
  },
  { 
    id: '2', 
    data: { label: 'Check: Order Total > $500' }, 
    position: { x: 250, y: 150 },
    style: { background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: '10px' }
  },
];

const initialEdges = [{ id: 'e1-2', source: '1', target: '2', animated: true, style: { stroke: 'var(--primary)' } }];

const Canvas = () => {
  const [nodes, setNodes] = useState(initialNodes);
  const [edges, setEdges] = useState(initialEdges);

  const onNodesChange = useCallback(
    (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
    [setNodes]
  );
  const onEdgesChange = useCallback(
    (changes) => setEdges((eds) => applyEdgeChanges(changes, eds)),
    [setEdges]
  );
  const onConnect = useCallback(
    (params) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  return (
    <div style={{ width: '100%', height: 'calc(100vh - 100px)', background: 'var(--bg)' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onConnect={onConnect}
        fitView
      >
        <Background color="#374151" gap={20} />
        <Controls />
        <MiniMap 
          nodeColor={(n) => n.style?.border === '1px solid var(--primary)' ? 'var(--primary)' : 'var(--surface)'}
          maskColor="rgba(0, 0, 0, 0.5)"
          style={{ background: 'var(--surface)' }}
        />
        <Panel position="top-right">
          <div className="glass-card" style={{ padding: '10px', display: 'flex', gap: '10px' }}>
            <button className="btn-primary" style={{ padding: '6px 12px', fontSize: '0.8rem' }}>Deploy Agent</button>
            <button style={{ padding: '6px 12px', fontSize: '0.8rem', background: 'var(--surface-lighter)', color: 'var(--text)', border: '1px solid var(--border)' }}>Save Draft</button>
          </div>
        </Panel>
      </ReactFlow>
    </div>
  );
};

export default Canvas;
