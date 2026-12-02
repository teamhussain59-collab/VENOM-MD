import 'dotenv/config';
import fs from 'node:fs';
import makeWASocket, {
  useMultiFileAuthState,
  fetchLatestWaWebVersion,
  DisconnectReason,
  delay
} from '@whiskeysockets/baileys';
import pino from 'pino';
import axios from 'axios';
import yts from 'yt-search';

/* ═══════════════════════════════════════════════════════════════════
   ⚡ V E N O M - M D ⚡
   ULTRA STYLISH PREMIUM ENGINE + CHANNEL LOGGER
   ═══════════════════════════════════════════════════════════════════ */

const SESSION_DIR = process.env.SESSION_DIR || './session';
const PAIR_NUMBER = (process.env.PAIR_NUMBER || '').replace(/\D/g, '');
const PREFIX = process.env.PREFIX || '.';
const OWNER = (process.env.OWNER_NUMBER || '').replace(/\D/g, '');
const BOT_IMAGE_URL = 'https://iili.io/onFA8Ga.jpg';
const CHANNEL_JID = '0029Vb9FRVV8F2pDezlyrD0q@newsletter';

// ═══════════ CONSOLE STYLING ═══════════
const C = { reset: '\x1b[0m', bold: '\x1b[1m', dim: '\x1b[2m', red: '\x1b[31m', green: '\x1b[32m', yellow: '\x1b[33m', blue: '\x1b[34m', magenta: '\x1b[35m', cyan: '\x1b[36m' };
const paint = (c, s) => `${c}${s}${C.reset}`;
const ts = () => new Date().toLocaleTimeString('en-US', { hour12: false });
const log = (tag, color, msg) => console.log(`${paint(C.dim, `[${ts()}]`)} ${paint(color + C.bold, `▸ [${tag}]`)} ${msg}`);

const showBanner = () => {
  console.clear();
  console.log(paint(C.magenta + C.bold, `
  ██╗   ██╗███████╗███╗   ██╗ ██████╗ ███╗   ███╗    ███╗   ███╗██████╗ 
  ██║   ██║██╔════╝████╗  ██║██╔═══██╗████╗ ████║    ████╗ ████║██╔══██╗
  ██║   ██║█████╗  ██╔██╗ ██║██║   ██║██╔████╔██║    ██╔████╔██║██║  ██║
  ╚██╗ ██╔╝██╔══╝  ██║╚██╗██║██║   ██║██║╚██╔╝██║    ██║╚██╔╝██║██║  ██║
   ╚████╔╝ ███████╗██║ ╚████║╚██████╔╝██║ ╚═╝ ██║    ██║ ╚═╝ ██║██████╔╝
    ╚═══╝  ╚══════╝╚═╝  ╚═══╝ ╚═════╝ ╚═╝     ╚═╝    ╚═╝     ╚═╝╚═════╝ 
  `));
  console.log(paint(C.cyan, '  ═══════════════════════════════════════════════════════════════════'));
  console.log(paint(C.yellow, `  ⚡ ULTRA PREMIUM BOT  ⚡  ENGINE: VENOM-MD  ⚡  TIME: ${new Date().toLocaleDateString()}`));
  console.log(paint(C.cyan, '  ═══════════════════════════════════════════════════════════════════\n'));
};

// ═══════════ WHATSAPP STYLISH FORMATTER ═══════════
const vipCard = (title, body, footer = 'VENOM-MD OFFICIAL') => {
  const line = '─'.repeat(26);
  const top = `╭${line}◆\n│  ✨ *${title.toUpperCase()}* ✨\n├${line}`;
  const bottom = `├${line}\n│  ⚡ _${footer}_\n╰${line}◆`;
  const content = body.split('\n').map(l => `│  ▸ ${l}`).join('\n');
  return `${top}\n${content}\n${bottom}`;
};

// ═══════════ DATABASE ═══════════
const db = { messages: {}, welcome: {}, autoReact: true };

/* ═══════════════════════════════════════════════════════════════════
   🛠️ NEW COMMAND ZONE 
   ═══════════════════════════════════════════════════════════════════ */
const commands = {
  'ping': async (sock, msg, from, args) => {
    const start = Date.now();
    await sock.sendMessage(from, { text: vipCard('Pong 🏓', `Latency: ${Date.now() - start}ms\nStatus: Online 🟢\nBot: VENOM-MD`) }, { quoted: msg });
  },

  // ═══════════ NAYA VIP MENU ═══════════
  'menu': async (sock, msg, from, args) => {
    const pushName = msg.pushName || 'User';
    
    const menuBody = `*┏━━━━━━━━━━━━━━━━━━━━━━━━━━┓*
*┃      ⚡ VENOM-MD ⚡      ┃*
*┃   👤 User: ${pushName}*
*┃   ⚙️ Prefix: [ ${PREFIX} ]*
*┗━━━━━━━━━━━━━━━━━━━━━━━━━━┛*

*╭━━━「 📥 DOWNLOADER 」━━━╮*
*┃* ➢ ${PREFIX}play [naam]
*┃* ➢ ${PREFIX}song [naam]
*┃* ➢ ${PREFIX}video [naam]
*┃* ➢ ${PREFIX}tiktok [link]
*┃* ➢ ${PREFIX}img [query]
*╰━━━━━━━━━━━━━━━━━━━━━━━━╯*

*╭━━━「 🎨 TOOLS 」━━━╮*
*┃* ➢ ${PREFIX}tts [text]
*┃* ➢ ${PREFIX}short [url]
*┃* ➢ ${PREFIX}vv (Reply to media)
*┃* ➢ ${PREFIX}redeem [code]
*╰━━━━━━━━━━━━━━━━━━━━━━━━╯*

*╭━━━「 👥 GROUP 」━━━╮*
*┃* ➢ ${PREFIX}welcome [on/off]
*┃* ➢ ${PREFIX}tagall (Coming Soon)
*┃* ➢ ${PREFIX}kick [@user] (Coming Soon)
*╰━━━━━━━━━━━━━━━━━━━━━━━━╯*

*╭━━━「 ℹ️ INFO 」━━━╮*
*┃* ➢ ${PREFIX}ping
*┃* ➢ ${PREFIX}menu
*╰━━━━━━━━━━━━━━━━━━━━━━━━╯*

> *Powered by VENOM-MD ⚡*`;

    await sock.sendMessage(from, { image: { url: BOT_IMAGE_URL }, caption: menuBody }, { quoted: msg });
  },

  'redeem': async (sock, msg, from, args) => {
    const code = args[0]?.toUpperCase();
    if (!code) throw new Error('Code likhein. Format: .redeem [CODE]');
    
    if (code === 'KOMODO-123' || code === 'VENOM-VIP') {
      const rewardLink = 'https://kommodo.ai/i/DGUbSsu96jrgP98uxiUl';
      await sock.sendMessage(from, { image: { url: BOT_IMAGE_URL }, caption: vipCard('🎁 Redeem Success', `Code: ${code}\nReward: ${rewardLink}\n\n_Mubarak ho! Aapka reward mil gaya hai._`, 'VIP SYSTEM') }, { quoted: msg });
    } else {
      throw new Error('Yeh code valid nahi hai ya expire ho chuka hai.');
    }
  },

  'play': async (sock, msg, from, args) => {
    const query = args.join(' ');
    if (!query) throw new Error('Gaane ya video ka naam likhein.');
    await sock.sendMessage(from, { text: vipCard('Searching 🔍', `Dhoond raha hoon: *${query}*...`) }, { quoted: msg });
    const search = await yts(query);
    if (!search.videos.length) throw new Error('No results found.');
    const video = search.videos[0];
    const body = `Title: ${video.title}\nDuration: ${video.timestamp}\nViews: ${video.views}\nURL: ${video.url}`;
    await sock.sendMessage(from, { image: { url: video.thumbnail }, caption: vipCard('YT Result', body) }, { quoted: msg });
  },

  'img': async (sock, msg, from, args) => {
    const query = args.join(' ');
    if (!query) throw new Error('Image ka naam likhein.');
    await sock.sendMessage(from, { text: vipCard('Searching 🖼️', `Finding HD images for: *${query}*...`) }, { quoted: msg });
    const imgUrl = `https://source.unsplash.com/featured/?${encodeURIComponent(query)}`;
    await sock.sendMessage(from, { image: { url: imgUrl }, caption: vipCard('Image Result', `Result for: *${query}*`) }, { quoted: msg });
  },

  'tts': async (sock, msg, from, args) => {
    const textToSay = args.join(' ');
    if (!textToSay) throw new Error('TTS ke liye text likhein.');
    await sock.sendMessage(from, { text: vipCard('Generating Voice 🎙️', 'Awaz ban rahi hai, intezar karein...') }, { quoted: msg });
    const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&q=${encodeURIComponent(textToSay)}&tl=ur&client=tw-ob`;
    await sock.sendMessage(from, { audio: { url: ttsUrl }, mimetype: 'audio/mp4', ptt: true }, { quoted: msg });
  },

  'short': async (sock, msg, from, args) => {
    const url = args[0];
    if (!url || !url.startsWith('http')) throw new Error('Valid URL dein (http/https).');
    const res = await axios.get(`https://tinyurl.com/api-create.php?url=${encodeURIComponent(url)}`);
    await sock.sendMessage(from, { text: vipCard('Link Generated 🔗', `Original: ${url}\nShort: ${res.data}`) }, { quoted: msg });
  },

  'welcome': async (sock, msg, from, args) => {
    if (!from.endsWith('@g.us')) throw new Error('Yeh command sirf groups ke liye hai.');
    const action = args[0]?.toLowerCase();
    if (action === 'on') {
      db.welcome[from] = true;
      await sock.sendMessage(from, { text: vipCard('Welcome System', 'Status: ENABLED ✅') }, { quoted: msg });
    } else if (action === 'off') {
      db.welcome[from] = false;
      await sock.sendMessage(from, { text: vipCard('Welcome System', 'Status: DISABLED ❌') }, { quoted: msg });
    } else {
      throw new Error('Use .welcome on or .welcome off');
    }
  }
};

/* ═══════════════════════════════════════════════════════════════════
   🚀 THE ENGINE 
   ═══════════════════════════════════════════════════════════════════ */
async function startBot() {
  showBanner();
  fs.mkdirSync(SESSION_DIR, { recursive: true });
  const { state, saveCreds } = await useMultiFileAuthState(SESSION_DIR);
  const { version } = await fetchLatestWaWebVersion({});

  const sock = makeWASocket({
    version, auth: state, printQRInTerminal: false, logger: pino({ level: 'silent' }),
    browser: ['Windows', 'Chrome', '122.0.0.0'], markOnlineOnConnect: false,
  });

  sock.ev.on('creds.update', saveCreds);

  if (!sock.authState.creds.registered && PAIR_NUMBER) {
    sock.ev.on('connection.update', async ({ qr }) => {
      if (qr) {
        await delay(1500);
        const code = await sock.requestPairingCode(PAIR_NUMBER);
        log('PAIRING', C.yellow, `Code: ${paint(C.green, code.match(/.{1,4}/g)?.join('-'))}`);
      }
    });
  }

  sock.ev.on('connection.update', async ({ connection, lastDisconnect }) => {
    if (connection === 'open') {
      log('CORE', C.green, 'VENOM-MD IS ONLINE AND CONNECTED 🟢');
      console.log(paint(C.cyan, '  ═══════════════════════════════════════════════════════════════════'));
      
      try {
        await sock.sendMessage(CHANNEL_JID, { text: vipCard('Bot Status', 'VENOM-MD is now ONLINE 🟢\nSab kuch theek chal raha hai.', 'CHANNEL LOG') });
        log('CHANNEL', C.green, 'Online status forwarded to channel.');
      } catch (e) {}
    } else if (connection === 'close' && lastDisconnect?.error?.output?.statusCode !== DisconnectReason.loggedOut) {
      log('CORE', C.red, 'Connection lost. Reconnecting...');
      startBot();
    }
  });

  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return;
    const msg = messages[0];
    if (!msg.message) return;

    const from = msg.key.remoteJid;
    const sender = from.endsWith('@g.us') ? msg.key.participant : from;

    if (msg.key.id) db.messages[msg.key.id] = msg;

    if (from === 'status@broadcast') {
      await sock.readMessages([msg.key]).catch(()=>{});
      await sock.sendMessage(from, { react: { text: '🔥', key: msg.key } }).catch(()=>{});
      return;
    }

    const text = msg.message.conversation || msg.message.extendedTextMessage?.text || msg.message.imageMessage?.caption || '';

    if (db.autoReact && text && !text.startsWith(PREFIX)) {
      const emojis = ['❤️', '🔥', '👍', '😍', '💯', '✨'];
      await sock.sendMessage(from, { react: { text: emojis[Math.floor(Math.random() * emojis.length)], key: msg.key } }).catch(()=>{});
    }

    if (text.toLowerCase() === `${PREFIX}vv`) {
      const quoted = msg.message.extendedTextMessage?.contextInfo?.quotedMessage;
      if (quoted?.viewOnceMessageV2) {
        const msgType = Object.keys(quoted.viewOnceMessageV2.message)[0];
        const buffer = await sock.downloadMediaMessage({ message: quoted.viewOnceMessageV2.message, key: msg.key });
        await sock.sendMessage(from, { [msgType]: buffer, caption: vipCard('One-View Saved', 'Media successfully extracted!') }, { quoted: msg });
      } else {
        await sock.sendMessage(from, { text: vipCard('Error', 'Reply to a one-view image/video with .vv') }, { quoted: msg });
      }
      return;
    }

    if (!text.startsWith(PREFIX)) return;
    const args = text.slice(PREFIX.length).trim().split(/ +/);
    const command = args.shift().toLowerCase();

    if (commands[command]) {
      log('CMD', C.yellow, `${msg.pushName || 'User'} used ${PREFIX}${command}`);
      try {
        await commands[command](sock, msg, from, args);
      } catch (e) {
        await sock.sendMessage(from, { text: vipCard('Command Error', `⚠️ ${e.message}`) }, { quoted: msg });
      }
    }
  });

  sock.ev.on('group-participants.update', async (update) => {
    const { id, participants, action } = update;
    if (action === 'add' && db.welcome[id]) {
      for (const participant of participants) {
        const welcomeText = vipCard('Welcome 🎉', `Hey @${participant.split('@')[0]}!\nWelcome to the family.`);
        await sock.sendMessage(id, { text: welcomeText, mentions: [participant] });
      }
    }
  });

  sock.ev.on('messages.update', async (updates) => {
    for (const update of updates) {
      if (update.update?.messageStubType === 0) {
        const deleted = db.messages[update.key.id];
        if (deleted) {
          const sender = update.key.participant || update.key.remoteJid;
          const bodyText = deleted.message.conversation || deleted.message.extendedTextMessage?.text || '[Media]';
          const alertMsg = vipCard('🚨 Anti-Delete Alert', `User: @${sender.split('@')[0]}\nMessage:\n${bodyText}`);
          
          await sock.sendMessage(update.key.remoteJid, { text: alertMsg });
          
          try {
            await sock.sendMessage(CHANNEL_JID, { text: alertMsg });
            log('CHANNEL', C.red, 'Anti-Delete alert forwarded to channel.');
          } catch (e) {}
        }
      }
    }
  });
}

startBot().catch(e => log('FATAL', C.red, e.message));
