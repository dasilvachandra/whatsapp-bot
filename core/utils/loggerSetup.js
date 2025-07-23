// ========================================================================
// Berkas   : core/utils/loggerSetup.js
// Deskripsi: Setup logging global agar console.log & console.error disimpan
//            ke core/log/bot.log dan tetap muncul di Docker logs.
//            Backup otomatis jika ukuran > 5MB (max 10 backup, sisanya diarsip).
// ========================================================================

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');
const tar = require('tar');

const logDir = path.join(__dirname, '../log');
const logFile = path.join(logDir, 'bot.log');
const MAX_SIZE = 5 * 1024 * 1024; // 5 MB
const MAX_BACKUP = 10;

if (!fs.existsSync(logDir)) fs.mkdirSync(logDir, { recursive: true });

/**
 * Rotasi file log jika melebihi batas
 */
function rotateLogs() {
  try {
    if (!fs.existsSync(logFile)) return;

    const { size } = fs.statSync(logFile);
    if (size < MAX_SIZE) return;

    // Hapus backup tertua jika sudah melebihi batas
    const oldest = path.join(logDir, `bot.log.${MAX_BACKUP}`);
    if (fs.existsSync(oldest)) {
      const archiveName = `bot-archive-${Date.now()}.tar.gz`;
      const archivePath = path.join(logDir, archiveName);

      tar.c(
        {
          gzip: true,
          file: archivePath,
          cwd: logDir
        },
        [`bot.log.${MAX_BACKUP}`]
      ).then(() => {
        fs.unlinkSync(oldest); // Hapus file setelah diarsip
        console.log(`[LOGGER] Arsip dibuat: ${archiveName}`);
      }).catch(err => {
        console.error(`[LOGGER] Gagal membuat arsip: ${err.message}`);
      });
    }

    // Geser file log: .9 → .10, ..., .1 → .2, bot.log → .1
    for (let i = MAX_BACKUP - 1; i >= 1; i--) {
      const src = path.join(logDir, `bot.log.${i}`);
      const dest = path.join(logDir, `bot.log.${i + 1}`);
      if (fs.existsSync(src)) fs.renameSync(src, dest);
    }

    const firstBackup = path.join(logDir, `bot.log.1`);
    fs.renameSync(logFile, firstBackup);
    console.log(`[LOGGER] Log dirotasi → ${firstBackup}`);
  } catch (err) {
    console.error(`[LOGGER] Error saat rotasi log: ${err.message}`);
  }
}

rotateLogs(); // Panggil rotasi saat inisialisasi

// Buat stream baru setelah rotasi
const logStream = fs.createWriteStream(logFile, { flags: 'a' });

const origLog = console.log;
const origError = console.error;

console.log = (...args) => {
  const message = args.join(' ');
  logStream.write(`[LOG ${new Date().toISOString()}] ${message}\n`);
  origLog(...args);
};

console.error = (...args) => {
  const message = args.join(' ');
  logStream.write(`[ERROR ${new Date().toISOString()}] ${message}\n`);
  origError(...args);
};
