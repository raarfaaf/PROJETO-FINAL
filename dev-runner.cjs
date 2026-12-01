const path = require('node:path');
const { spawn } = require('node:child_process');
const { startServer } = require('./server.cjs');

const apiServer = startServer(Number(process.env.API_PORT || 3001));
const angularCli = path.join(__dirname, 'node_modules', '@angular', 'cli', 'bin', 'ng.js');
const angular = spawn(process.execPath, [angularCli, 'serve', '--host', '0.0.0.0', '--port', process.env.PORT || '3000', '--proxy-config', 'proxy.conf.json'], {
  cwd: __dirname,
  env: { ...process.env, API_PORT: process.env.API_PORT || '3001' },
  stdio: 'inherit',
});

function shutdown() {
  apiServer.close();
  angular.kill('SIGTERM');
}
process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
angular.on('exit', (code) => { apiServer.close(); process.exit(code ?? 0); });
