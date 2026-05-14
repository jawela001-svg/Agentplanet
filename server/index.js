import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import { Queue, Worker } from 'bullmq';
import { AgentRuntime } from '../src/engine/runtime.js';

const app = express();
app.use(cors());
app.use(express.json());
app.use(cookieParser());

const PORT = process.env.PORT || 3001;

// 1. Webhook Trigger Endpoint
app.post('/api/v1/webhooks/:agentId', async (req, res) => {
  const { agentId } = req.params;
  const payload = req.body;

  // Verify secret (in real app)
  
  // Trigger Agent
  // Note: In real app, we fetch the agent from DB
  console.log(`Webhook triggered for Agent ${agentId}`);
  
  // For MVP, we respond immediately and run in background
  res.status(202).json({ status: 'Triggered', executionId: 'exec_' + Date.now() });
});

// 2. Scheduler Queue (BullMQ Mock - Commented out to prevent Redis connection errors)
/*
let agentQueue = { add: () => console.log('Mock Queue: Job added') };

try {
  agentQueue = new Queue('agent-executions', {
    connection: { host: 'localhost', port: 6379 },
    connectionName: 'agentplanet'
  });

  const worker = new Worker('agent-executions', async (job) => {
    const { agentId, workflow, context } = job.data;
    const runtime = new AgentRuntime(agentId, workflow, context);
    return await runtime.run();
  }, {
    connection: { host: 'localhost', port: 6379 }
  });

  worker.on('completed', (job) => console.log(`Job ${job.id} completed!`));
  worker.on('failed', (job, err) => console.error(`Job ${job.id} failed: ${err.message}`));
} catch (e) {
  console.warn('Redis not found. Running in mock mode for BullMQ.');
}
*/

// 3. API Key Generation (Mock)
app.post('/api/v1/keys', (req, res) => {
  res.json({ apiKey: `ap_${Math.random().toString(36).substring(7)}` });
});

app.listen(PORT, () => {
  console.log(`AgentPlanet Backend running on http://localhost:${PORT}`);
});
