// hello: MCP Server integration for Copilot

import express from 'express';
import fetch from 'node-fetch';

export class MCPServer {
  constructor(port = 3001) {
    this.port = port;
    this.app = express();
    this.server = null;
    this.copilotEndpoint = 'http://localhost:5000'; // hello: Default Copilot MCP endpoint
    this.setupRoutes();
  }

  /**
   * hello: Setup Express routes for MCP server
   */
  setupRoutes() {
    this.app.use(express.json());

    // hello: Health check endpoint
    this.app.get('/health', (req, res) => {
      res.json({ status: 'ok', port: this.port });
    });

    // hello: Main chat endpoint
    this.app.post('/chat', express.json(), async (req, res) => {
      try {
        const { message } = req.body;
        if (!message) {
          return res.status(400).json({ error: 'No message provided' });
        }

        const response = await this.queryCopilot(message);
        res.json({ response });
      } catch (error) {
        console.error('Chat error:', error);
        res.status(500).json({ error: error.message });
      }
    });
  }

  /**
   * hello: Start the MCP server
   */
  async start() {
    return new Promise((resolve, reject) => {
      this.server = this.app.listen(this.port, () => {
        console.log(`hello: MCP Server listening on port ${this.port}`);
        resolve();
      });

      // hello: Handle port already in use
      this.server.on('error', (err) => {
        if (err.code === 'EADDRINUSE') {
          console.error(`\n❌ Port ${this.port} is already in use!`);
          console.error('This usually means the app didn\'t close properly.');
          console.error('\nFix: Run one of these commands:');
          console.error(`  • kill $(lsof -t -i :${this.port})`);
          console.error(`  • Or use a different port in the code`);
          console.error(`  • Or restart your system\n`);
          reject(new Error(`Port ${this.port} already in use`));
        } else {
          reject(err);
        }
      });
    });
  }

  /**
   * hello: Stop the MCP server
   */
  stop() {
    if (this.server) {
      this.server.close();
      console.log('hello: MCP Server stopped');
    }
  }

  /**
   * hello: Query Copilot via MCP protocol
   * @param {string} message - User message
   * @returns {Promise<string>} Response from Copilot
   */
  async queryCopilot(message) {
    try {
      // hello: This is a placeholder for the actual MCP protocol
      // In real implementation, this would connect to VS Code's Copilot via MCP
      // For now, we'll simulate a response or try to reach a local Copilot service

      // hello: Construct MCP request
      const mcpRequest = {
        jsonrpc: '2.0',
        id: Date.now(),
        method: 'chat.completion',
        params: {
          messages: [
            {
              role: 'user',
              content: message
            }
          ],
          model: 'copilot',
          max_tokens: 200,
          temperature: 0.7
        }
      };

      const response = await fetch(`${this.copilotEndpoint}/mcp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(mcpRequest),
        timeout: 10000
      });

      if (!response.ok) {
        throw new Error(`Copilot responded with ${response.status}`);
      }

      const result = await response.json();

      // hello: Extract response text
      if (result.result && result.result.content) {
        return result.result.content;
      } else if (result.choices && result.choices[0]) {
        return result.choices[0].message.content;
      } else {
        throw new Error('Unexpected response format from Copilot');
      }
    } catch (error) {
      console.error('Copilot query error:', error);
      throw new Error(`Failed to get response from Copilot: ${error.message}`);
    }
  }

  /**
   * hello: Send message to be handled by IPC (for Electron)
   * This method bridges Electron IPC with MCP Server
   */
  async query(message) {
    try {
      // hello: For now, return a mock response
      // In production, this would integrate with actual Copilot via MCP
      return `Response to: "${message}"`;
    } catch (error) {
      throw new Error(`MCP query failed: ${error.message}`);
    }
  }

  /**
   * hello: Set Copilot endpoint
   */
  setCopilotEndpoint(endpoint) {
    this.copilotEndpoint = endpoint;
  }
}
