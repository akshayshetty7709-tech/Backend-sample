const test = require('node:test');
const assert = require('node:assert');
const { createServer } = require('../src/app');

function get(server, path) {
  return fetch(`http://127.0.0.1:${server.address().port}${path}`);
}

test('API routes', async (t) => {
  const server = createServer().listen(0);
  t.after(() => server.close());

  const health = await get(server, '/health');
  assert.strictEqual(health.status, 200);
  assert.strictEqual((await health.json()).status, 'ok');

  const list = await (await get(server, '/api/employees')).json();
  assert.strictEqual(list.length, 2);

  assert.strictEqual((await get(server, '/nope')).status, 404);
});
