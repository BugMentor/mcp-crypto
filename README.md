# Crypto Tracker MCP Server

A Model Context Protocol (MCP) server that provides real-time cryptocurrency data, watchlists, and financial analysis prompts. Built with **TypeScript** and the **CoinGecko API**.

## 🚀 FeaturesThis server implements the following MCP primitives:

- **Tools**:
- `get_crypto_price`: Fetches current prices for cryptocurrencies (supports Tickers like BTC, ETH, SOL).

- **Resources**:
- `crypto://watchlist`: Returns a JSON list of tracked cryptocurrencies.

- **Prompts**:
- `analyze_market`: A pre-configured prompt that acts as a financial advisor to analyze a specific coin.

## 📋 Prerequisites

- **Node.js**: Version 18 or higher.

- **npm**: (Included with Node.js) or `pnpm`/`yarn`.

## 🛠️ Installation

1. **Clone the repository:**

```bash
git clone <your-repo-url>
cd crypto-tracker-server

```

2. **Install dependencies:**

```bash
npm install

```

## 🏃‍♂️ How to Run (Development & Debugging)

This project includes the **MCP Inspector**, a web-based tool to test and debug your tools and resources.

### Option 1: Universal Method (Recommended)

If you added the `start` script to your `package.json`:

```bash
npm start

```

### Option 2: OS-Specific Scripts

If you are using the manual scripts created for this project:

#### 🪟 Windows (PowerShell)Execute the PowerShell script to start the inspector:

```powershell
.\start.ps1

```

#### 🍎 macOS / 🐧 Linux (Bash)

First, ensure the script is executable, then run it:

```bash
chmod +x start.sh
./start.sh

```

---

## 🔌 Configuration for MCP Clients

To use this server with an MCP Client (like the **Claude Desktop App**), you need to add it to your configuration file.

### Claude Desktop App

1. Open your config file:

- **Windows**: `%APPDATA%\Claude\claude_desktop_config.json`
- **macOS**: `~/Library/Application Support/Claude/claude_desktop_config.json`

2. Add the following JSON configuration:

```json
{
  "mcpServers": {
    "crypto-tracker": {
      "command": "node",
      "args": ["--import", "tsx/esm", "/ABSOLUTE/PATH/TO/YOUR/PROJECT/src/index.ts"]
    }
  }
}
```

> **Note:** Replace `/ABSOLUTE/PATH/TO/YOUR/PROJECT/` with the actual full path to your project folder.

---

## 📚 API Reference

### Tools

#### `get_crypto_price`: gets the current USD price of a cryptocurrency.

- **Arguments:**
- `crypto_id` (string, required): The name or ticker (e.g., `bitcoin`, `BTC`, `ethereum`, `SOL`).

### Resources

#### `crypto://watchlist`: returns a static list of favorite cryptocurrencies.

- **MIME Type:** `application/json`

### Prompts

#### `analyze_market`: generates a prompt for an LLM to act as a financial advisor.

- **Arguments:**
- `coin` (string): The name of the coin to analyze.

---

## 🐛 Troubleshooting

**Error: `MCP error -32603: Cannot read properties of undefined (reading 'list')`**

- This happens if the `capabilities` object is missing during initialization.
- **Fix:** Ensure your `new McpServer()` constructor includes the explicit `capabilities` object (this is already fixed in the provided `index.ts`).

**CoinGecko API Errors**

- This server uses the free public CoinGecko API. It has rate limits (approx. 10-30 calls/minute). If you see connection errors, wait a moment and try again.

## 📄 License**MIT License**

Copyright (c) 2025

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
