import express from 'express';

const PORT = process.env.PORT || 3000;

const webHtml = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no">
  <title>PROFACHNEL | VIP Access</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      background-color: #050505;
      color: #0f172a;
      display: flex;
      justify-content: center;
      align-items: center;
      min-height: 100vh;
      overflow: hidden;
      position: relative;
    }

    /* Venom Background with blur */
    .bg-image {
      position: absolute;
      top: 0; left: 0; width: 100%; height: 100%;
      background-image: url('https://iili.io/onFA8Ga.jpg');
      background-size: cover;
      background-position: center;
      filter: blur(8px) brightness(0.6);
      z-index: -2;
      transform: scale(1.1);
    }

    /* Sky Blue & White Lighting Overlays */
    .overlay {
      position: absolute;
      top: 0; left: 0; width: 100%; height: 100%;
      background: linear-gradient(135deg, rgba(224, 242, 254, 0.4) 0%, rgba(186, 230, 253, 0.2) 50%, rgba(255, 255, 255, 0.5) 100%);
      z-index: -1;
      backdrop-filter: blur(10px);
      -webkit-backdrop-filter: blur(10px);
    }

    .light-orb {
      position: absolute;
      border-radius: 50%;
      filter: blur(60px);
      z-index: -1;
      animation: float 6s infinite alternate ease-in-out;
    }

    .orb-1 {
      width: 250px;
      height: 250px;
      background: rgba(56, 189, 248, 0.5);
      top: -50px;
      left: -50px;
    }

    .orb-2 {
      width: 300px;
      height: 300px;
      background: rgba(255, 255, 255, 0.7);
      bottom: -80px;
      right: -50px;
      animation-delay: -3s;
    }

    @keyframes float {
      0% { transform: translate(0, 0) scale(1); }
      100% { transform: translate(30px, 20px) scale(1.1); }
    }
    
    /* Mobile 9:16 Ratio Container */
    .mobile-frame {
      width: 100%;
      max-width: 400px;
      height: 90vh;
      max-height: 800px;
      background: rgba(255, 255, 255, 0.4);
      backdrop-filter: blur(25px);
      -webkit-backdrop-filter: blur(25px);
      border: 1px solid rgba(255, 255, 255, 0.8);
      border-radius: 30px;
      box-shadow: 0 25px 50px -12px rgba(0, 0, 0, 0.5), inset 0 0 20px rgba(255, 255, 255, 0.5);
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      padding: 30px;
      position: relative;
      z-index: 1;
    }

    .content {
      width: 100%;
      text-align: center;
      margin-top: -50px;
    }

    .logo {
      font-size: 32px;
      font-weight: 800;
      color: #ffffff;
      letter-spacing: 3px;
      margin-bottom: 5px;
      text-transform: uppercase;
      text-shadow: 0 0 20px rgba(56, 189, 248, 0.8), 0 0 40px rgba(0, 255, 102, 0.4);
    }

    .subtitle {
      font-size: 12px;
      color: #bae6fd;
      margin-bottom: 40px;
      letter-spacing: 2px;
      font-weight: 600;
      text-shadow: 0 0 10px rgba(0,0,0,0.5);
    }

    .input-group {
      position: relative;
      margin-bottom: 25px;
    }

    .input-group input {
      width: 100%;
      padding: 16px 16px 16px 45px;
      background: rgba(255, 255, 255, 0.85);
      border: 1px solid rgba(56, 189, 248, 0.5);
      border-radius: 16px;
      color: #0f172a;
      font-family: inherit;
      font-size: 16px;
      transition: all 0.3s ease;
      outline: none;
      box-shadow: 0 4px 6px rgba(0,0,0,0.05);
    }

    .input-group input:focus {
      border-color: #38bdf8;
      box-shadow: 0 0 20px rgba(56, 189, 248, 0.5);
      background: #ffffff;
    }

    .input-group .icon {
      position: absolute;
      left: 16px;
      top: 50%;
      transform: translateY(-50%);
      color: #0284c7;
      font-size: 18px;
    }

    button {
      width: 100%;
      padding: 16px;
      background: linear-gradient(135deg, #0ea5e9, #38bdf8);
      color: #ffffff;
      border: none;
      border-radius: 16px;
      font-weight: 700;
      font-family: inherit;
      font-size: 16px;
      cursor: pointer;
      transition: all 0.3s ease;
      letter-spacing: 0.5px;
      box-shadow: 0 10px 20px -5px rgba(14, 165, 233, 0.6);
    }

    button:hover {
      transform: translateY(-2px);
      box-shadow: 0 15px 25px -5px rgba(14, 165, 233, 0.8);
      background: linear-gradient(135deg, #0284c7, #0ea5e9);
    }

    button:active {
      transform: translateY(1px);
    }

    #result {
      margin-top: 30px;
      padding: 18px;
      border-radius: 16px;
      font-size: 26px;
      font-weight: 800;
      letter-spacing: 5px;
      color: #0284c7;
      background: rgba(255, 255, 255, 0.8);
      border: 1px solid rgba(56, 189, 248, 0.5);
      box-shadow: 0 0 25px rgba(56, 189, 248, 0.4);
      min-height: 70px;
      display: flex;
      justify-content: center;
      align-items: center;
      transition: all 0.3s ease;
    }

    #result:empty {
      display: none;
    }

    .error { color: #ef4444 !important; font-size: 14px !important; letter-spacing: 1px !important; }
    .loading { color: #0ea5e9 !important; font-size: 18px !important; animation: blink 1s infinite; }

    @keyframes blink {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.4; }
    }

    /* 3-Dots Menu System */
    .menu-container {
      position: absolute;
      bottom: 30px;
      right: 30px;
      z-index: 10;
    }

    .dots-btn {
      background: rgba(255, 255, 255, 0.8);
      border: 1px solid rgba(56, 189, 248, 0.5);
      color: #0284c7;
      width: 50px;
      height: 50px;
      border-radius: 50%;
      font-size: 28px;
      font-weight: bold;
      cursor: pointer;
      box-shadow: 0 4px 15px rgba(0,0,0,0.1);
      display: flex;
      justify-content: center;
      align-items: center;
      transition: all 0.3s;
      line-height: 1;
    }

    .dots-btn:hover {
      background: #ffffff;
      box-shadow: 0 0 20px rgba(56, 189, 248, 0.5);
    }

    .dropdown-menu {
      position: absolute;
      bottom: 60px;
      right: 0;
      background: rgba(255, 255, 255, 0.95);
      backdrop-filter: blur(10px);
      border: 1px solid rgba(56, 189, 248, 0.4);
      border-radius: 15px;
      width: 180px;
      box-shadow: 0 10px 25px rgba(0,0,0,0.2);
      opacity: 0;
      visibility: hidden;
      transform: translateY(10px);
      transition: all 0.3s ease;
      overflow: hidden;
    }

    .dropdown-menu.active {
      opacity: 1;
      visibility: visible;
      transform: translateY(0);
    }

    .dropdown-menu a {
      display: flex;
      align-items: center;
      padding: 15px;
      text-decoration: none;
      color: #0f172a;
      font-size: 14px;
      font-weight: 600;
      border-bottom: 1px solid rgba(56, 189, 248, 0.1);
      transition: background 0.2s;
    }

    .dropdown-menu a:last-child { border-bottom: none; }
    .dropdown-menu a:hover { background: rgba(56, 189, 248, 0.1); }
    .dropdown-menu a span { margin-right: 10px; font-size: 18px; }

  </style>
</head>
<body>
  <div class="bg-image"></div>
  <div class="overlay"></div>
  <div class="light-orb orb-1"></div>
  <div class="light-orb orb-2"></div>

  <div class="mobile-frame">
    <div class="content">
      <div class="logo">PROFACHNEL</div>
      <div class="subtitle">SECURE PAIRING SYSTEM</div>
      
      <div class="input-group">
        <input type="tel" id="number" placeholder="WhatsApp Number">
        <span class="icon">📱</span>
      </div>
      
      <button onclick="getCode()">Generate Code</button>
      <div id="result"></div>
    </div>

    <!-- 3 Dots Menu -->
    <div class="menu-container">
      <div class="dropdown-menu" id="dropdown">
        <a href="https://wa.me/" target="_blank"><span>💬</span> WhatsApp</a>
        <a href="https://whatsapp.com/channel/0029Vb9FRVV8F2pDezlyrD0q" target="_blank"><span>📢</span> Channel</a>
        <!-- Asli Open Source AI Link yahan add hai -->
        <a href="https://duck.ai/" target="_blank"><span>🤖</span> Real AI (Open Source)</a>
      </div>
      <button class="dots-btn" onclick="toggleMenu()">⋮</button>
    </div>

  </div>

  <script>
    function toggleMenu() {
      const menu = document.getElementById('dropdown');
      menu.classList.toggle('active');
    }

    // Close menu when clicking outside
    window.onclick = function(event) {
      if (!event.target.matches('.dots-btn')) {
        const menu = document.getElementById('dropdown');
        if (menu.classList.contains('active')) {
          menu.classList.remove('active');
        }
      }
    }

    async function getCode() {
      const num = document.getElementById('number').value;
      const resDiv = document.getElementById('result');
      
      if(!num) {
        resDiv.className = 'error';
        resDiv.innerText = 'Number likhein!';
        return;
      }

      resDiv.className = 'loading';
      resDiv.innerText = 'GENERATING...';
      
      try {
        const res = await fetch('/get-code', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ number: num })
        });
        const data = await res.json();
        
        if (data.code) {
          resDiv.className = '';
          resDiv.innerText = data.code;
        } else {
          resDiv.className = 'error';
          resDiv.innerText = data.error || 'Error';
        }
      } catch (err) {
        resDiv.className = 'error';
        resDiv.innerText = 'Connection failed!';
      }
    }
  </script>
</body>
</html>
`;

export const startWebServer = (getSock, log) => {
  const app = express();
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  app.get('/', (req, res) => res.send(webHtml));

  app.post('/get-code', async (req, res) => {
    const { number } = req.body;
    const sock = getSock(); 

    if (!number) return res.json({ error: 'Number likhein!' });
    if (!sock) return res.json({ error: 'Bot start ho raha hai, intezar karein.' });

    try {
      const code = await sock.requestPairingCode(number.replace(/\D/g, ''));
      res.json({ code: code.match(/.{1,4}/g)?.join('-') });
    } catch (e) {
      res.json({ error: 'Code nahi mila. Number check karein.' });
    }
  });

  app.listen(PORT, () => {
    if(log) log('WEB', '\x1b[36m', `PROFACHNEL VIP Page chalu hai: Port ${PORT}`);
  });
};
