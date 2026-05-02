const { execSync, spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const G = '\x1b[32m', Y = '\x1b[33m', R = '\x1b[31m', W = '\x1b[0m', B = '\x1b[1m';
const log = (m, c = W) => console.log(`${c}${m}${W}`);
const sec = (m) => console.log('\n' + B + G + m + W);

function ensureEnv() {
  const rootEnv = path.join(__dirname, '.env');
  const srvEnv = path.join(__dirname, 'server', '.env');

  if (!fs.existsSync(rootEnv)) {
    fs.writeFileSync(rootEnv, [
      'PORT=3001', 'NODE_ENV=development',
      'CLIENT_URL=http://localhost:3000',
      'DB_PATH=./server/data/localagent.db',
      'LOG_LEVEL=info',
      'NEXT_PUBLIC_API_URL=http://localhost:3001',
      'NEXT_PUBLIC_APP_NAME=LocalAgent',
    ].join('\n'));
    log('  ✓ .env 已创建', G);
  }
  if (!fs.existsSync(srvEnv)) {
    fs.writeFileSync(srvEnv, [
      'PORT=3001', 'NODE_ENV=development',
      'CLIENT_URL=http://localhost:3000',
      'DB_PATH=./data/localagent.db', 'LOG_LEVEL=info',
    ].join('\n'));
    log('  ✓ server/.env 已创建', G);
  }
}

function ensureDeps() {
  if (!fs.existsSync(path.join(__dirname, 'node_modules'))) {
    log('安装依赖（首次运行，约2-3分钟）...', Y);
    execSync('npm install', { cwd: __dirname, stdio: 'inherit' });
    execSync('npm rebuild better-sqlite3', { cwd: __dirname, stdio: 'inherit' });
    log('  ✓ 依赖安装完成', G);
  }
}

function ensureBuild() {
  const clientReady = fs.existsSync(path.join(__dirname, 'client', '.next', 'server', 'app-paths-manifest.json'));
  const serverReady = fs.existsSync(path.join(__dirname, 'server', 'dist', 'index.js'));

  if (!clientReady || !serverReady) {
    sec('首次运行，构建项目...');
    log('  构建 shared...', Y);
    execSync('npm run build:shared', { cwd: __dirname, stdio: 'inherit' });
    log('  构建 server...', Y);
    execSync('npm run build:server', { cwd: __dirname, stdio: 'inherit' });
    log('  构建 client（这一步较慢）...', Y);
    execSync('npm run build:client', { cwd: __dirname, stdio: 'inherit' });
    log('  ✓ 全部构建完成', G);
  }
}

function startServices() {
  sec('启动 LocalAgent');

  const serverProc = spawn('node', ['dist/index.js'], {
    cwd: path.join(__dirname, 'server'),
    stdio: 'inherit',
    shell: true,
    env: { ...process.env, NODE_ENV: 'production' },
  });

  const clientProc = spawn('npx', ['next', 'start', '-p', '3000'], {
    cwd: path.join(__dirname, 'client'),
    stdio: 'inherit',
    shell: true,
    env: { ...process.env, NODE_ENV: 'production' },
  });

  serverProc.on('error', (e) => { log(`后端启动失败: ${e.message}`, R); process.exit(1); });
  clientProc.on('error', (e) => { log(`前端启动失败: ${e.message}`, R); process.exit(1); });
  clientProc.on('exit', () => serverProc.kill());
  serverProc.on('exit', () => clientProc.kill());

  log('  前端: http://localhost:3000', G);
  log('  后端: http://localhost:3001', G);
  log('  按 Ctrl+C 停止\n', Y);

  process.on('SIGINT', () => {
    clientProc.kill();
    serverProc.kill();
    process.exit(0);
  });
}

try {
  sec('  LocalAgent 快速启动');
  ensureEnv();
  ensureDeps();
  ensureBuild();
  startServices();
} catch (e) {
  log(`\n❌ 启动失败: ${e.message}`, R);
  log('请尝试手动运行: npm run build && npm start:prod', Y);
  process.exit(1);
}
