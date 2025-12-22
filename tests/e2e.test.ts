import { describe, it, expect, afterAll, beforeAll } from 'vitest';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js';
import path from 'path';
import { fileURLToPath } from 'url';

// Setup __dirname for ESM
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

describe('E2E Server Test', () => {
  let client: Client;
  let transport: StdioClientTransport;

  beforeAll(async () => {
    transport = new StdioClientTransport({
      command: 'npx.cmd', // Use 'npx' on Mac/Linux, 'npx.cmd' on Windows
      args: ['tsx', path.join(__dirname, '../src/index.ts')],
    });

    client = new Client(
      {
        name: 'test-client',
        version: '1.0.0',
      },
      {
        capabilities: {},
      },
    );

    await client.connect(transport);
  });

  afterAll(async () => {
    await client.close();
  });

  it('should list available tools', async () => {
    const result = await client.listTools();
    expect(result.tools).toBeDefined();
    const toolNames = result.tools.map((t) => t.name);
    expect(toolNames).toContain('get_crypto_price');
  });

  it('should execute get_crypto_price successfully (Real API Call)', async () => {
    const result = await client.callTool({
      name: 'get_crypto_price',
      arguments: {
        crypto_id: 'bitcoin',
      },
    });

    const content = (result.content as any)[0];
    expect(content.type).toBe('text');
    expect(content.text).toMatch(/The current price of bitcoin is \$\d+/);
  });

  it('should read the watchlist resource', async () => {
    const resources = await client.readResource({
      uri: 'crypto://watchlist',
    });

    const content = resources.contents[0];

    if (!('text' in content)) {
      throw new Error('Resource content is not text');
    }

    const data = JSON.parse(content.text);
    expect(Array.isArray(data)).toBe(true);
    expect(data[0]).toHaveProperty('symbol', 'BTC');
  });
});
