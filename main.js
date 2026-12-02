import 'dotenv/config';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import makeWASocket, {
  useMultiFileAuthState,
  fetchLatestWaWebVersion,
  DisconnectReason
} from '@whiskeysockets/baileys';
import pino from 'pino';
import axios from 'axios';
import { startWebServer } from './web.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const SESSION_DIR = process.env.SESSION_DIR || './session';
const PREFIX = process.env.PREFIX || '.';
const CHANNEL_JID = '0029Vb9FRVV8F2pDezlyrD0q@newsletter';

// ═══════════ VENOM TERMINAL STYLING ═══════════
const C = {
  reset: '\x1b[0m', bold: '\x1b[1m', dim: '\x1b[2m',
  red: '\x1b[31m', white: '\x1b[37m', gray: '\x1b[90m', cyan: '\x1b[36m'
};

const log = (tag, color, msg) => 
  console.log(`${C.dim}[${new Date().toLocaleTimeString()}]${C.reset} ${color}${C.bold}▸ [${tag}]${C.reset} ${msg}`);

// Terminal Banner
const showBanner = () => {
  console.clear();
  console.log(`${C.red}${C.bold}
  ██╗   ██╗███████╗███╗   ██╗ ██████╗ ███╗   ███╗    ███╗   ███╗██████╗ 
  ██║   ██║██╔════╝████╗  ██║██╔═══██╗████╗ ████║    ████╗ ████║██╔══██╗
  ██║   ██║█████╗  ██╔██╗ ██║██║   ██║██╔████╔██║    ██╔████╔██║██║  ██║
  ╚██╗ ██╔╝██╔══╝  ██║╚██╗██║██║   ██║██║╚██╔╝██║    ██║╚██╔╝██║██║  ██║
   ╚████╔╝ ███████╗██║ ╚████║╚██████╔╝██║ ╚═╝ ██║    ██║ ╚═╝ ██║██████╔╝
    ╚═══╝  ╚══════╝╚═╝  ╚═══╝ ╚═════╝ ╚═╝     ╚═╝    ╚═╝     ╚═╝╚═════╝ ${C.reset}
  ${C.white}╔═══════════════════════════════════════════════════════════════════╗
  ║ ${C.red}WE ARE VENOM 🕷️ ${C.white}| ${C.red}PREMIUM WHATSAPP ENGINE ${C.white}| ${C.red}V1.0.0 ${C.white}║
  ╚═══════════════════════════════════════════════════════════════════╝${C.reset}\n`);
};

// ═══════════ VENOM WHATSAPP CARD FORMATTER ═══════════
const venomCard = (title, body, footer = 'WE ARE VENOM 🕷️') => {
  const line = '🕸️ ━━━━━━━━━━━━━━━━━━━━━━━━━ 🕸️';
  const content = body.split('\n').map(l => `🖤 ${l}`).join('\n');
  return `${line}\n   🩸 *${title.toUpperCase()}* 🩸\n${line}\n${content}\n${line}\n   ⚡ _${footer}_ ⚡\n${line}`;
};

// ═══════════ FREE OPEN-SOURCE AI ENGINE ═══════════
const askAI = async (prompt) => {
  try {
    const res = await axios.post('https://text.pollinations.ai/', {
      messages: [
        { role: 'system', content: 'You are VENOM, a symbiote AI assistant from the WhatsApp bot VENOM-MD. Be slightly edgy but extremely helpful. Answer clearly in the language the user speaks (Urdu, Roman Urdu, or English).' },
        { role: 'user', content: prompt }
      ],
      model: 'openai'
    }, { timeout: 30000 });
    return res.data;
  } catch (err) {
    log('AI-ERROR', C.red, err.message);
    return null;
  }
};

// ═══════════ DYNAMIC COMMAND LOADER ═══════════
const commands = new Map();
const loadCommands = () => {
  const cmdDir = path.join(__dirname, 'commands');
  if (!fs.existsSync(cmdDir)) fs.mkdirSync(cmdDir);

  const files = fs.readdirSync(cmdDir).filter(f => f.endsWith('.js'));
  for (const file of files) {
    import(`./commands/${file}`).then(mod => {
      if (mod.default && mod.default.name) {
        commands.set(mod.default.name, mod.default);
        if (mod.default.alias) mod.default.alias.forEach(a => commands.set(a, mod.default));
      }
    }).catch(e => log('CMD-ERR', C.red, e.message));
  }
  log('SYMBIOTE', C.cyan, `${files.length} Commands bonded successfully.`);
};
loadCommands();

const db = { messages: {}, autoReact: true };
let globalSock = null;

// Start Web Server
startWebServer(() => globalSock, log);

async function startBot() {
  showBanner();
  fs.mkdirSync(SESSION_DIR, { recursive: true });
  const { state, saveCreds } = await useMultiFileAuthState(SESSION_DIR);
  const { version } = await fetchLatestWaWebVersion({});

  globalSock = makeWASocket({
    version, auth: state, printQRInTerminal: false, logger: pino({ level: 'silent' }),
    browser: ['Windows', 'Chrome', '122.0.0.0'], markOnlineOnConnect: false,
  });

  globalSock.ev.on('creds.update', saveCreds);

  globalSock.ev.on('connection.update', async ({ connection, lastDisconnect }) => {
    if (connection === 'open') {
      log('VENOM', C.red, 'SYMBIOTE IS ONLINE AND HUNGRY 🟢');
      try { await globalSock.sendMessage(CHANNEL_JID, { text: venomCard('System Online', 'VENOM-MD is now connected and ready to hunt. 🟢') }); } catch (e) {}
    } else if (connection === 'close' && lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut) {
      log('RECONNECT', C.red, 'Connection lost. Regenerating symbiote...');
      startBot();
    }
  });

  globalSock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return;
    const msg = messages[0];
    if (!msg.message) return;

    const from = msg.key.remoteJid;
    const sender = from.endsWith('@g.us') ? msg.key.participant : from;
    const pushName = msg.pushName || 'User';

    if (msg.key.id) db.messages[msg.key.id] = msg;

    if (from === 'status@broadcast') {
      await globalSock.readMessages([msg.key]).catch(()=>{});
      await globalSock.sendMessage(from, { react: { text: '🩸', key: msg.key } }).catch(()=>{});
      return;
    }

    const text = msg.message.conversation || msg.message.extendedTextMessage?.text || msg.message.imageMessage?.caption || '';

    // Auto React with Venom style
    if (db.autoReact && text && !text.startsWith(PREFIX)) {
      const emojis = ['🕷️', '🖤', '🩸', '⚡', '💀'];
      await globalSock.sendMessage(from, { react: { text: emojis[Math.floor(Math.random() * emojis.length)], key: msg.key } }).catch(()=>{});
    }

    // .vv Command
    if (text.toLowerCase() === `${PREFIX}vv`) {
      const quoted = msg.message.extendedTextMessage?.contextInfo?.quotedMessage;
      if (quoted?.viewOnceMessageV2) {
        const msgType = Object.keys(quoted.viewOnceMessageV2.message)[0];
        const buffer = await globalSock.downloadMediaMessage({ message: quoted.viewOnceMessageV2.message, key: msg.key });
        await globalSock.sendMessage(from, { [msgType]: buffer, caption: venomCard('Media Captured', 'View-once symbiote extracted!') }, { quoted: msg });
      } else {
        await globalSock.sendMessage(from, { text: venomCard('Error', 'Reply to a view-once media with .vv') }, { quoted: msg });
      }
      return;
    }

    if (!text.startsWith(PREFIX)) return;
    const args = text.slice(PREFIX.length).trim().split(/ +/);
    const command = args.shift().toLowerCase();

    // ═══════════ VENOM AI COMMAND ═══════════
    if (command === 'ai' || command === 'venom') {
      const prompt = args.join(' ');
      if (!prompt) {
        return globalSock.sendMessage(from, { text: venomCard('Venom AI', 'Ask me anything. Example: .ai Who are you?') }, { quoted: msg });
      }

      await globalSock.sendPresenceUpdate('composing', from);
      log('AI', C.red, `${pushName} disturbed the symbiote: ${prompt}`);

      const answer = await askAI(prompt);
      await globalSock.sendPresenceUpdate('paused', from);

      if (answer) {
        await globalSock.sendMessage(from, { text: venomCard('Symbiote Answers 🕷️', answer) }, { quoted: msg });
        log('AI', C.red, `Symbiote replied to ${pushName}`);
      } else {
        await globalSock.sendMessage(from, { text: venomCard('AI Error', 'Symbiote is weak right now. Try again.') }, { quoted: msg });
      }
      return;
    }

    // ═══════════ DYNAMIC COMMANDS ═══════════
    if (commands.has(command)) {
      try {
        log('CMD', C.red, `${pushName} used ${PREFIX}${command}`);
        await commands.get(command).execute(globalSock, msg, args, { venomCard });
      } catch (e) {
        await globalSock.sendMessage(from, { text: venomCard('Command Error', `⚠️ ${e.message}`) }, { quoted: msg });
      }
    }
  });

  // ═══════════ ANTI-DELETE & CHANNEL LOG ═══════════
  globalSock.ev.on('messages.update', async (updates) => {
    for (const update of updates) {
      if (update.update?.messageStubType === 0) {
        const deleted = db.messages[update.key.id];
        if (deleted) {
          const sender = update.key.participant || update.key.remoteJid;
          const bodyText = deleted.message.conversation || deleted.message.extendedTextMessage?.text || '[Media]';
          const alertMsg = venomCard('🚨 Message Destroyed', `User: @${sender.split('@')[0]}\nMessage:\n${bodyText}`, 'VENOM SECURITY 🕷️');
          
          await globalSock.sendMessage(update.key.remoteJid, { text: alertMsg });
          try { 
            await globalSock.sendMessage(CHANNEL_JID, { text: alertMsg }); 
            log('CHANNEL', C.red, 'Anti-Delete alert sent to channel.');
          } catch (e) {}
        }
      }
    }
  });
}

startBot().catch(e => log('FATAL', C.red, e.message));
