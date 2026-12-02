const { fork, spawn } = require('child_process');
const path = require('path');

const apiDir = path.resolve(__dirname, 'api');
const appDir = path.resolve(__dirname, 'app');

const node = process.execPath;

// Start Express API
const api = spawn(node, ['server.js'], { cwd: apiDir, detached: true, stdio: 'ignore' });
api.unref();
console.log('Express API started (PID: ' + api.pid + ')');

// Start Vite frontend
const vite = spawn(node, [path.resolve(appDir, 'node_modules', '.bin', 'vite'), '--port=3000', '--host=0.0.0.0'], {
  cwd: appDir,
  detached: true,
  stdio: 'ignore'
});
vite.unref();
console.log('Vite frontend started (PID: ' + vite.pid + ')');

// Test after a few seconds
setTimeout(() => {
  try {
    const http = require('http');
    http.get('http://localhost:5000/api/data/hero_slides', (r) => {
      let d = '';
      r.on('data', (c) => d += c);
      r.on('end', () => console.log('API test: ' + d.slice(0, 120)));
    }).on('error', (e) => console.log('API test error: ' + e.message));
    
    http.get('http://localhost:3000/', (r) => {
      console.log('Vite test: status ' + r.statusCode);
    }).on('error', (e) => console.log('Vite test error: ' + e.message));
  } catch (e) {
    console.log('Test error: ' + e.message);
  }
}, 4000);
