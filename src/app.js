const http = require('http');

const employees = [
  { id: 1, name: 'Asha Rao', department: 'Engineering' },
  { id: 2, name: 'Vikram Shah', department: 'HR' },
];

function send(res, status, body) {
  res.writeHead(status, { 'Content-Type': 'application/json' });
  res.end(JSON.stringify(body));
}

function createServer() {
  return http.createServer((req, res) => {
    if (req.method === 'GET' && req.url === '/health') {
      // APP_MESSAGE comes from .env -> proves the "Add Environment File" stage worked
      return send(res, 200, {
        status: 'ok',
        env: process.env.APP_ENV || 'unset',
        message: process.env.APP_MESSAGE || 'ENV FILE NOT LOADED',
      });
    }
    if (req.method === 'GET' && req.url === '/api/employees') {
      return send(res, 200, employees);
    }
    return send(res, 404, { error: 'Not found' });
  });
}

module.exports = { createServer, employees };
