#!/usr/bin/env node
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { fetchCryptoPrice } from './api.js';

// 1. SERVER CONFIGURATION
const server = new McpServer(
  {
    name: 'crypto-tracker-server',
    version: '1.0.0',
  },
  {
    capabilities: {
      tools: {},
      resources: {},
      prompts: {},
    },
  },
);

// 2. TOOLS
server.registerTool(
  'get_crypto_price',
  {
    description: 'Get crypto price',
    inputSchema: z.object({
      crypto_id: z.string().describe('Coin name or ticker (e.g., bitcoin, BTC, eth).'),
    }),
  },
  async ({ crypto_id }) => {
    try {
      const result = await fetchCryptoPrice(crypto_id);
      return {
        content: [{ type: 'text', text: result }],
      };
    } catch (error: any) {
      return {
        content: [{ type: 'text', text: `Error: ${error.message}` }],
        isError: true,
      };
    }
  },
);

// 3. RESOURCES
server.registerResource(
  'watchlist',
  'crypto://watchlist',
  {
    mimeType: 'application/json',
    description: 'A list of tracked cryptocurrencies',
  },
  async (uri: { href: string }) => {
    const watchlist = [
      { symbol: 'BTC', name: 'Bitcoin' },
      { symbol: 'ETH', name: 'Ethereum' },
      { symbol: 'SOL', name: 'Solana' },
    ];

    return {
      contents: [
        {
          uri: uri.href,
          mimeType: 'application/json',
          text: JSON.stringify(watchlist, null, 2),
        },
      ],
    };
  },
);

// 4. PROMPTS
server.registerPrompt(
  'analyze_market',
  {
    description: 'Analyze a coin',
    argsSchema: {
      coin: z.string().describe('Coin to analyze'),
    },
  },
  async ({ coin }) => {
    return {
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `Act as a financial advisor. Check the price of ${coin} using the 'get_crypto_price' tool and give me your opinion.`,
          },
        },
      ],
    };
  },
);

// 5. START SERVER
async function main() {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('Crypto MCP Server running...');
}

main().catch((error) => {
  console.error('Fatal Error:', error);
  process.exit(1);
});
