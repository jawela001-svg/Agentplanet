import axios from 'axios';
import { decrypt } from '../lib/encryption.js';
import templates from './connectors/templates.json' with { type: 'json' };

// Trading Blocklist Keywords
const BLOCKED_TRADING_KEYWORDS = ['buy', 'sell', 'trade', 'order', 'place', 'cancel'];

export const executeTool = async (userId, connectorId, toolName, variables, agentCategory) => {
  // 1. Safety Check for Trading Category
  if (agentCategory === 'TRADING') {
    const isBlocked = BLOCKED_TRADING_KEYWORDS.some(keyword => 
      toolName.toLowerCase().includes(keyword)
    );
    if (isBlocked) {
      throw new Error(`LIABILITY PROTECTION: Trading agents are analysis-only. Action '${toolName}' is blocked.`);
    }
  }

  // 2. Find Template
  const template = templates.find(t => t.id === connectorId);
  if (!template) throw new Error(`Connector template ${connectorId} not found.`);

  const tool = template.tools.find(t => t.name === toolName);
  if (!tool) throw new Error(`Tool ${toolName} not found in connector ${connectorId}.`);

  // 3. Get and Decrypt User Credentials
  // Note: In a real app, this would fetch from the database
  // For this MVP bridge, we assume credentials are provided or fetched elsewhere
  const userCreds = await getEncryptedCredentials(userId, connectorId);
  const creds = decrypt(userCreds);

  // 4. Interpolate Variables
  const context = { ...creds, ...variables };
  
  const interpolate = (str) => {
    return str.replace(/\{\{(.*?)\}\}/g, (match, key) => {
      return context[key.trim()] || match;
    });
  };

  const baseUrl = interpolate(template.base_url);
  const path = interpolate(tool.path);
  const fullUrl = `${baseUrl}${path}`;

  // 5. Prepare Request
  const headers = { ...tool.headers };
  if (template.auth_type === 'bearer') {
    headers['Authorization'] = `Bearer ${creds.access_token || creds.secret_key || creds.bot_token || creds.internal_integration_token}`;
  } else if (template.auth_type === 'api_key') {
    // Handling specific headers for Shopify etc.
    if (connectorId === 'shopify') {
      headers['X-Shopify-Access-Token'] = creds.access_token;
    }
  }

  // Interpolate headers too
  Object.keys(headers).forEach(key => {
    headers[key] = interpolate(headers[key]);
  });

  // 6. Execute Request
  try {
    const response = await axios({
      method: tool.method,
      url: fullUrl,
      headers,
      data: variables.body || {},
    });
    return response.data;
  } catch (error) {
    return {
      error: true,
      message: error.response?.data || error.message,
      status: error.response?.status
    };
  }
};

async function getEncryptedCredentials(userId, connectorId) {
  // Mock DB fetch
  return ""; // This would be the encrypted string from DB
}
