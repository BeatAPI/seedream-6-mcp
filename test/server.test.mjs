import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import test from 'node:test';

test('beatapi-seedream-6-mcp stdio initialize, tools/list, and zero-key specs tool pass', async () => {
  const child = spawn(process.execPath, ['dist/index.js'], {
    stdio: ['pipe', 'pipe', 'pipe'],
    env: { ...process.env, BEATAPI_API_KEY: '' },
  });
  let buf = '';
  const pending = new Map();
  child.stdout.setEncoding('utf8');
  child.stdout.on('data', (chunk) => {
    buf += chunk;
    const lines = buf.split('\n');
    buf = lines.pop() ?? '';
    for (const line of lines) {
      if (!line.trim()) continue;
      const msg = JSON.parse(line);
      if (msg.id !== undefined && pending.has(msg.id)) {
        const fn = pending.get(msg.id);
        pending.delete(msg.id);
        fn(msg);
      }
    }
  });
  let id = 1;
  const call = (method, params = {}) =>
    new Promise((resolve, reject) => {
      const reqId = id++;
      const t = setTimeout(() => reject(new Error('timeout ' + method)), 8000);
      pending.set(reqId, (msg) => { clearTimeout(t); resolve(msg); });
      child.stdin.write(JSON.stringify({ jsonrpc: '2.0', id: reqId, method, params }) + '\n');
    });
  try {
    const init = await call('initialize', { protocolVersion: '2024-11-05', capabilities: {}, clientInfo: { name: 'test', version: '1.0' } });
    assert.equal(init.result.serverInfo.name, "beatapi-seedream-6-mcp");
    child.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized', params: {} }) + '\n');
    const list = await call('tools/list');
    assert.ok(list.result.tools.length >= 5);
    const specs = await call('tools/call', { name: 'seedream6_pricing_and_specs', arguments: {} });
    assert.equal(specs.result.isError, undefined);
    const parsed = JSON.parse(specs.result.content[0].text);
    assert.equal(parsed.defaultModel, "seedream-5.5");
  } finally {
    child.kill('SIGTERM');
  }
});
