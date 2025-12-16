#!/usr/bin/env node
import { McpServer, ResourceTemplate } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import axios from 'axios';

// 1. SERVER CONFIGURATION
const server = new McpServer(
  {
    name: 'crypto-tracker-server',
    version: '1.0.0',
  },
  {
    // FIX: Force capabilities to avoid "undefined reading list" error in Inspector
    capabilities: {
      tools: {},
      resources: {},
      prompts: {},
    },
  },
);

// Ticker mapping (BTC -> bitcoin)
const tickerMap: Record<string, string> = {
  btc: 'bitcoin',
  eth: 'ethereum',
  sol: 'solana',
  doge: 'dogecoin',
  dot: 'polkadot',
  matic: 'matic-network',
};

// 2. TOOLS
server.tool(
  'get_crypto_price',
  {
    crypto_id: z.string().describe('Coin name or ticker (e.g., bitcoin, BTC, eth).'),
  },
  async ({ crypto_id }) => {
    let normalizedId = crypto_id.toLowerCase();
    if (tickerMap[normalizedId]) {
      normalizedId = tickerMap[normalizedId];
    }

    try {
      const response = await axios.get(
        `https://api.coingecko.com/api/v3/simple/price?ids=${normalizedId}&vs_currencies=usd`,
      );

      const price = response.data[normalizedId]?.usd;

      if (!price) {
        return {
          content: [{ type: 'text', text: `Error: Could not find price for '${normalizedId}'.` }],
          isError: true,
        };
      }

      return {
        content: [{ type: 'text', text: `The current price of ${normalizedId} is $${price} USD` }],
      };
    } catch (error) {
      return {
        content: [{ type: 'text', text: 'API Error: Could not connect to CoinGecko.' }],
        isError: true,
      };
    }
  },
);

// 3. RESOURCES
// FIX: Use a direct string instead of ResourceTemplate for static resources
// This ensures it appears correctly in resources/list
server.resource(
  'watchlist',
  'crypto://watchlist', // <--- Simple String, not Template
  async (uri) => {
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
server.prompt(
  'analyze_market',
  {
    coin: z.string().describe('Coin to analyze'),
  },
  ({ coin }) => {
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
  console.error('Crypto MCP Server running (Fixed)...');
}

main().catch((error) => {
  console.error('Fatal Error:', error);
  process.exit(1);
});
