import { executeTool } from './proxy.js';

export class AgentRuntime {
  constructor(agentId, workflow, context = {}) {
    this.agentId = agentId;
    this.workflow = workflow; // { nodes, edges }
    this.context = context;   // Initial state/trigger data
    this.logs = [];
    this.history = [];
  }

  async run() {
    const startNode = this.workflow.nodes.find(n => n.type === 'input');
    if (!startNode) throw new Error("No trigger node found.");

    this.log(`Starting execution for agent ${this.agentId}`);
    
    try {
      await this.executeNode(startNode.id);
      this.log("Execution completed successfully.");
      return { status: 'COMPLETED', logs: this.logs };
    } catch (error) {
      this.log(`Execution failed: ${error.message}`, 'ERROR');
      return { status: 'FAILED', logs: this.logs, error: error.message };
    }
  }

  async executeNode(nodeId) {
    const node = this.workflow.nodes.find(n => n.id === nodeId);
    if (!node) return;

    this.log(`Executing node: ${node.data.label}`);

    // Simulate different node types
    if (node.data.type === 'tool') {
      const result = await executeTool(
        this.context.userId,
        node.data.connectorId,
        node.data.toolName,
        this.context.variables,
        this.context.agentCategory
      );
      
      if (result.error) {
        throw new Error(result.message);
      }
      
      this.context.lastResult = result;
      this.log(`Tool ${node.data.toolName} returned success.`);
    } else if (node.data.type === 'condition') {
      // Evaluation logic here
    }

    // Find next nodes
    const outgoingEdges = this.workflow.edges.filter(e => e.source === nodeId);
    for (const edge of outgoingEdges) {
      await this.executeNode(edge.target);
    }
  }

  log(message, level = 'INFO') {
    const entry = { timestamp: new Date(), level, message };
    this.logs.push(entry);
    console.log(`[${level}] ${message}`);
  }
}
