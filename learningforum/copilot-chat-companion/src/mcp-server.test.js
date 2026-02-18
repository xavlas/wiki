import { test } from 'node:test';
import assert from 'node:assert';
import { MCPServer } from '../src/mcp-server.js';

test('MCPServer - initialization', async () => {
  const server = new MCPServer(3002);
  assert.equal(server.port, 3002);
  assert.ok(server.app);
  assert.ok(server.server === null); // hello: Not started yet
});

test('MCPServer - start and stop', async () => {
  const server = new MCPServer(3003);
  await server.start();
  assert.ok(server.server !== null);
  
  server.stop();
  assert.ok(server.server === null || server.server._handle === null);
});

test('MCPServer - setCopilotEndpoint', () => {
  const server = new MCPServer();
  const originalEndpoint = server.copilotEndpoint;
  
  server.setCopilotEndpoint('http://custom:5001');
  assert.equal(server.copilotEndpoint, 'http://custom:5001');
});

test('MCPServer - query method exists', () => {
  const server = new MCPServer();
  assert.equal(typeof server.query, 'function');
});
