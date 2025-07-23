// ========================================================================
// Berkas   : core/utils/sendQuoted.js
// Deskripsi: Fungsi utilitas untuk mengirim pesan quoted reply
// ========================================================================
module.exports = async function sendQuoted(sock, msg, teks) {
  try {
    if (msg?.key && msg?.message) {
      const quoted = {
        key: msg.key,
        message: msg.message,
        ...(msg.key.participant && { participant: msg.key.participant }),
        ...(msg.key.remoteJid && { remoteJid: msg.key.remoteJid }),
      };
      await sock.sendMessage(msg.key.remoteJid, { text: teks }, { quoted });
    } else {
      await sock.sendMessage(msg.key.remoteJid, { text: teks });
    }
  } catch (e) {
    console.error('❌ sendQuoted error:', e.message);
  }
};
