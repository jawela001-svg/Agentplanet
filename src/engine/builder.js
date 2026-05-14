import templates from './connectors/templates.json' with { type: 'json' };

export const parsePromptToWorkflow = (prompt) => {
  const nodes = [];
  const edges = [];
  let y = 50;

  // 1. Identify Trigger
  let triggerNode = {
    id: 'trigger-1',
    type: 'input',
    data: { label: 'Manual Trigger', type: 'trigger' },
    position: { x: 250, y },
    style: { background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--primary)', borderRadius: '10px' }
  };

  if (prompt.toLowerCase().includes('when') || prompt.toLowerCase().includes('every')) {
    if (prompt.toLowerCase().includes('shopify') || prompt.toLowerCase().includes('order')) {
      triggerNode.data.label = 'Trigger: Shopify Order Created';
      triggerNode.data.connectorId = 'shopify';
    } else if (prompt.toLowerCase().includes('daily') || prompt.toLowerCase().includes('friday')) {
      triggerNode.data.label = 'Trigger: Schedule (Cron)';
      triggerNode.data.type = 'schedule';
    }
  }
  nodes.push(triggerNode);

  // 2. Identify Actions/Tools
  const keywords = {
    shopify: ['shopify', 'order', 'return', 'customer'],
    stripe: ['stripe', 'refund', 'payment', 'transaction'],
    slack: ['slack', 'message', 'alert'],
    gmail: ['email', 'gmail', 'send'],
    notion: ['notion', 'page', 'database'],
    asana: ['asana', 'task', 'project']
  };

  let nodeIdCounter = 2;
  Object.keys(keywords).forEach(connectorId => {
    const matched = keywords[connectorId].some(k => prompt.toLowerCase().includes(k));
    if (matched) {
      y += 150;
      const template = templates.find(t => t.id === connectorId);
      const node = {
        id: `node-${nodeIdCounter}`,
        data: { 
          label: `Action: ${template.name}`, 
          type: 'tool', 
          connectorId: connectorId,
          toolName: template.tools[0].name // Default to first tool
        },
        position: { x: 250, y },
        style: { background: 'var(--surface)', color: 'var(--text)', border: '1px solid var(--border)', borderRadius: '10px' }
      };
      nodes.push(node);
      
      edges.push({
        id: `e${nodeIdCounter-1}-${nodeIdCounter}`,
        source: nodes[nodes.length - 2].id,
        target: node.id,
        animated: true,
        style: { stroke: 'var(--primary)' }
      });
      
      nodeIdCounter++;
    }
  });

  // 3. Identify Conditions
  if (prompt.toLowerCase().includes('if') || prompt.toLowerCase().includes('check')) {
    // Insert condition node logic if needed
  }

  return { nodes, edges };
};
