export default {
  name: 'menu',
  alias: ['help'],
  execute: async (sock, msg, args, { venomCard }) => {
    const PREFIX = process.env.PREFIX || '.';
    const menuBody = `*MAIN COMMANDS*\n\n• ${PREFIX}ai [sawal] - Talk to Venom AI\n• ${PREFIX}play [naam] - YT Song\n• ${PREFIX}img [naam] - Image Search\n• ${PREFIX}vv - Save One-View\n• ${PREFIX}ping - Check Speed`;
    
    await sock.sendMessage(msg.key.remoteJid, { image: { url: 'https://iili.io/onFA8Ga.jpg' }, caption: venomCard('Venom Menu', menuBody) }, { quoted: msg });
  }
};
