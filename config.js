export default {
  botName: 'VENOM-MD',
  ownerNumber: (process.env.OWNER_NUMBER || '').replace(/\D/g, ''),
  prefix: process.env.PREFIX || '.',
  sessionDir: process.env.SESSION_DIR || './session',
  port: Number(process.env.PORT || 3000),
  tz: process.env.TZ || 'Asia/Karachi',
  mode: process.env.MODE || 'public',
};
