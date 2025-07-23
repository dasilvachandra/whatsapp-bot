// ========================================================================
// Berkas   : core/wa.js
// Deskripsi: WhatsApp Bot - Handler perintah utama dengan quoted reply
// ========================================================================
const fs = require('fs');
const path = require('path');
const baileys = require('@whiskeysockets/baileys');
const makeWASocket = baileys.default;
const useMultiFileAuthState = baileys.useMultiFileAuthState;
const DisconnectReason = baileys.DisconnectReason;
const fetchLatestBaileysVersion = baileys.fetchLatestBaileysVersion;
const qrcode = require('qrcode-terminal');
const Pino = require('pino');

const menu = require('./commands/menu');
const sendQuoted = require('./utils/sendQuoted');

const sessionPath = path.join(__dirname, '../session');
if (!fs.existsSync(sessionPath)) fs.mkdirSync(sessionPath, { recursive: true });

const logoutSession = async () => {
  try {
    fs.rmSync(sessionPath, { recursive: true, force: true });
    fs.mkdirSync(sessionPath, { recursive: true });
    console.log('🔒 Session dihapus. Menunggu scan QR ulang...');
  } catch (err) {
    console.error('❌ Gagal menghapus session:', err.message);
  }
};

async function startBot() {
  const { state, saveCreds } = await useMultiFileAuthState('./session');
  const { version, isLatest } = await fetchLatestBaileysVersion();
  console.log(`🟢 Baileys v${version.join('.')}, latest: ${isLatest}`);

  const sock = makeWASocket({
    version,
    logger: Pino({ level: 'silent' }),
    auth: state,
  });

  sock.ev.on('connection.update', (update) => {
    const { connection, lastDisconnect, qr } = update;

    if (qr) {
      console.log('📲 Scan QR berikut:');
      qrcode.generate(qr, { small: true });
    }

    if (connection === 'close') {
      const code = lastDisconnect?.error?.output?.statusCode;
      console.log('❌ Koneksi ditutup. Code:', code);

      if (code === DisconnectReason.loggedOut) {
        console.log('🔁 Logout terdeteksi. Mengulang sesi...');
        logoutSession().then(startBot);
      } else {
        console.log('♻️ Reconnecting...');
        startBot();
      }
    } else if (connection === 'open') {
      console.log('✅ Bot terhubung!');
    }
  });

  sock.ev.on('creds.update', saveCreds);

  sock.ev.on('messages.upsert', async ({ messages }) => {
    const msg = messages[0];
    if (!msg.message || msg.key.fromMe) return;

    const from = msg.key.remoteJid;
    const text =
      msg.message.conversation ||
      msg.message.extendedTextMessage?.text ||
      msg.message.imageMessage?.caption ||
      msg.message.videoMessage?.caption ||
      msg.message.documentMessage?.caption ||
      '';

    if (!text) return;

    console.log(`[📩] ${from}: ${text}`);

    if (text.startsWith('/')) {
      const cmd = text.toLowerCase().trim();

      switch (cmd) {
        case '/menu':
          await sendQuoted(sock, msg, menu());
          break;
        case '/help':
          await sendQuoted(sock, msg, '🆘 Ketik /menu untuk melihat daftar fitur.');
          break;
        default:
          await sendQuoted(sock, msg, '❓ Perintah tidak dikenal.\n\nKetik /menu');
          break;
      }
    }
  });
}

module.exports = startBot;
