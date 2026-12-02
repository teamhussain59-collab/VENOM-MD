import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import makeWASocket, {
  useMultiFileAuthState,
  fetchLatestBaileysVersion,
  DisconnectReason,
} from '@whiskeysockets/baileys';
import pino from 'pino';

/* ---------- styling ---------- */
const C = {
  reset: '\x1b[0m',
  dim: '\x1b[90m',
  red: '\x1b[31m',
  green: '\x1b[32m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  magenta: '\x1b[35m',
  cyan: '\x1b[36m',
  bold: '\x1b[1m',
};
const paint = (color, s) => `${color}${s}${C.reset}`;
const ts = () => new Date().toISOString().replace('T', ' ').slice(0, 19);
const line = (n = 52) => paint(C.dim, '─'.repeat(n));

const log = (tag, color, msg) =>
  console.log(`${paint(C.dim, `[${ts()}]`)} ${paint(color, `[${tag}]`)} ${msg}`);

const banner = () => {
  console.log('');
  console.log(paint(C.green + C.bold, '  ██╗   ██╗███████╗███╗   ██╗ ██████╗ ███╗   ███╗'));
  console.log(paint(C.green + C.bold, '  ██║   ██║██╔════╝████╗  ██║██╔═══██╗████╗ ████║'));
  console.log(paint(C.green + C.bold, '  ██║   ██║█████╗  ██╔██╗ ██║██║   ██║██╔████╔██║'));
  console.log(paint(C.green + C.bold, '  ╚██╗ ██╔╝██╔══╝  ██║╚██╗██║██║   ██║██║╚██╔╝██║'));
  console.log(paint(C.green + C.bold, '   ╚████╔╝ ███████╗██║ ╚████║╚██████╔╝██║ ╚═╝ ██║'));
  console.log(paint(C.green + C.bold, '    ╚═══╝  ╚══════╝╚═╝  ╚═══╝ ╚═════╝ ╚═╝     ╚═╝'));
  console.log(paint(C.magenta + C.bold, '                 V E N O M - M D   •   pairing mode'));
  console.log(line());
  console.log('');
};

/* ---------- helpers ---------- */
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const SESSION_DIR = process.env.SESSION_DIR || './session';
const PAIR_NUMBER = (process.env.PAIR_NUMBER || '').replace(/\D/g, '');

const fail = (msg) => {
  log('ERR', C.red, msg);
  process.exit(1);
};

const askPairingCode = async (sock) => {
  try {
    log('PAIR', C.yellow, 'WhatsApp se 8-digit code maang rahe hain...');
    await sleep(2000);
    const code = await sock.requestPairingCode(PAIR_NUMBER);
    const spaced = String(code).match(/.{1,4}/g)?.join('-') ?? code;
    console.log('');
    console.log(paint(C.green + C.bold, `    ▸ PAIRING_CODE = ${spaced}`));
    console.log(paint(C.dim, '      (bot ke phone par WhatsApp > Linked devices > Link with phone number)'));
    console.log('');
    log('PAIR', C.cyan, 'Code de diya. Phone par type karein...');
  } catch (err) {
    fail(`pairing code nahi mila: ${err?.message ?? err}`);
  }
};

/* ---------- main ---------- */
async function main() {
  banner();

  if (!PAIR_NUMBER) fail('PAIR_NUMBER env missing hai (country code ke sath digits).');

  fs.mkdirSync(SESSION_DIR, { recursive: true });
  const before = fs.readdirSync(SESSION_DIR).length;
  log('INIT', C.blue, `Session dir: ${path.resolve(SESSION_DIR)} (${before} files)`);

  const { state, saveCreds } = await useMultiFileAuthState(SESSION_DIR);
  const { version, isLatest } = await fetchLatestBaileysVersion();
  log('INIT', C.blue, `Baileys version: ${version.join('.')} ${isLatest ? paint(C.green, '(latest)') : paint(C.yellow, '(not latest)')}`);

  const sock = makeWASocket({
    version,
    auth: state,
    printQRInTerminal: false,
    logger: pino({ level: 'silent' }),
    browser: ['VENOM-MD', 'Chrome', '1.0.0'],
    markOnlineOnConnect: false,
  });

  sock.ev.on('creds.update', saveCreds);

  if (!sock.authState.creds.registered) {
    await askPairingCode(sock);
  } else {
    log('PAIR', C.green, 'Pehle se registered session mila. Direct connect...');
  }

  sock.ev.on('connection.update', async (update) => {
    const { connection, lastDisconnect } = update;

    if (connection === 'open') {
      log('OK', C.green + C.bold, 'CONNECTED — WhatsApp link ho gaya.');
      const files = fs.readdirSync(SESSION_DIR);
      log('SAVE', C.green, `Session files: ${files.length} (${SESSION_DIR})`);
      log('DONE', C.magenta, 'Pairing test mukammal. 5s baad band.');
      await sleep(5000);
      process.exit(0);
    }

    if (connection === 'close') {
      const code = lastDisconnect?.error?.output?.statusCode;
      const reason = Object.keys(DisconnectReason).find(
        (k) => DisconnectReason[k] === code
      ) ?? 'unknown';
      log('CLOSE', C.red, `Connection band (code=${code}, reason=${reason})`);
      if (code === DisconnectReason.loggedOut) {
        fail('Logged out — session delete karna hoga.');
      }
      process.exit(1);
    }

    if (connection === 'connecting') {
      log('WAIT', C.yellow, 'Connecting...');
    }
  });
}

process.on('unhandledRejection', (e) =>
  log('UNHANDLED', C.magenta, e?.message ?? String(e))
);

main().catch((e) => fail(e?.message ?? String(e)));
