const { spawn } = require('child_process');
const path = require('path');

const rootDir = path.resolve(__dirname, '..');

console.log('🚀 Starting Google ReelMind Services...\n');

// Start Server (Node/Express Cloud Run service)
const server = spawn('npm', ['run', 'dev'], {
  cwd: path.join(rootDir, 'server'),
  shell: true,
  stdio: 'inherit'
});

// Start Client (Angular App)
const client = spawn('npm', ['start'], {
  cwd: path.join(rootDir, 'client'),
  shell: true,
  stdio: 'inherit'
});

process.on('SIGINT', () => {
  console.log('\n🛑 Shutting down Google ReelMind services...');
  server.kill('SIGINT');
  client.kill('SIGINT');
  process.exit();
});
