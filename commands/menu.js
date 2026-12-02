export default {
  name: 'menu',
  alias: ['help'],
  execute: async (sock, msg, args, { venomCard }) => {
    const PREFIX = process.env.PREFIX || '.';
    
    const menuBody = `*┏━━━━━━━━━━━━━━━━━━━━━━━━━━┓*
*┃      ⚡ VENOM-MD ⚡      ┃*
*┃   ⚙️ Prefix: [ ${PREFIX} ]*
*┗━━━━━━━━━━━━━━━━━━━━━━━━━━┛*

*╭━━━「 📥 DOWNLOADER 」━━━╮*
*┃* ➢ ${PREFIX}play [naam]
*┃* ➢ ${PREFIX}song [naam]
*┃* ➢ ${PREFIX}img [query]
*╰━━━━━━━━━━━━━━━━━━━━━━━━╯*

*╭━━━「 🎨 TOOLS 」━━━╮*
*┃* ➢ ${PREFIX}ai [sawal]
*┃* ➢ ${PREFIX}tts [text]
*┃* ➢ ${PREFIX}short [url]
*┃* ➢ ${PREFIX}vv
*┃* ➢ ${PREFIX}redeem [code]
*╰━━━━━━━━━━━━━━━━━━━━━━━━╯*

*╭━━━「 ℹ️ INFO 」━━━╮*
*┃* ➢ ${PREFIX}ping
*╰━━━━━━━━━━━━━━━━━━━━━━━━╯*

> *Powered by VENOM-MD ⚡*`;

    const captionText = venomCard('Venom Menu', menuBody);

    await sock.sendMessage(msg.key.remoteJid, { 
      image: { url: 'https://iili.io/onFA8Ga.jpg' }, 
      caption: captionText,
      // ═══════════ YAHAN CHANNEL FORWARD KA JADU HAI ═══════════
      contextInfo: {
        forwardingScore: 999, // Isay "Forwarded many times" dikhane ke liye
        isForwarded: true,
        forwardedNewsletterMessageInfo: {
          newsletterJid: '0029Vb9FRVV8F2pDezlyrD0q@newsletter', // Aapke Channel ki ID
          newsletterName: 'VENOM-MD OFFICIAL', // Channel ka naam jo user ko dikhega
          serverMessageId: 1
        }
      }
    }, { quoted: msg });
  }
};
