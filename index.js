// ========================================================================
// Berkas   : index.js
// Deskripsi: Entry point bot WhatsApp. Inisialisasi logger & koneksi WA
// ========================================================================

require('./core/utils/loggerSetup'); // Logging global

const startBot = require('./core/wa'); // Inisialisasi WA

startBot().catch((err) => {
  console.error('❌ Bot gagal dijalankan:', err);
});
