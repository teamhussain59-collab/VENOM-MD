import { spawn } from 'node:child_process';

const MAX_RESTARTS = Number(process.env.MAX_RESTARTS ?? 3);
const RESTART_DELAY = 3000; // ms

const c = (code, s) => `\x1b[${code}m${s}\x1b[0m`;
const ts = () => new Date().toISOString().replace('T', ' ').slice(0, 19);
const log = (tag, msg) => console.log(`${c('90', `[${ts()}]`)} ${tag} ${msg}`);

let restarts = 0;
let stopping = false;

function run() {
  const child = spawn(process.execPath, ['main.js'], {
    stdio: 'inherit',
    env: process.env,
  });

  child.on('exit', (code, signal) => {
    if (stopping) process.exit(code ?? 0);

    if (code === 0) {
      log(c('32', 'EXIT'), 'main.js khatam (code 0). Launcher band.');
      process.exit(0);
    }

    if (restarts >= MAX_RESTARTS) {
      log(c('31', 'FATAL'), `main.js ${restarts} dafa crash hua. Launcher ruk raha hai.`);
      process.exit(code ?? 1);
    }

    restarts += 1;
    log(
      c('33', 'RESTART'),
      `main.js crash (code ${code ?? signal}). Dobara chalane ka intezar ${RESTART_DELAY}ms (${restarts}/${MAX_RESTARTS})...`
    );
    setTimeout(run, RESTART_DELAY);
  });

  child.on('error', (err) => {
    log(c('31', 'SPAWN-ERROR'), err?.message ?? String(err));
    process.exit(1);
  });
}

for (const sig of ['SIGINT', 'SIGTERM']) {
  process.on(sig, () => {
    stopping = true;
    log(c('90', 'SIGNAL'), `${sig} mila. Band ho raha hai...`);
  });
}

process.on('unhandledRejection', (e) =>
  log(c('35', 'UNHANDLED'), e?.message ?? String(e))
);

log(c('36', 'LAUNCHER'), 'VENOM-MD launcher shuru. main.js spawn...');
run();
