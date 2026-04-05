const fs = require('fs');
const path = require('path');

const uploadsDir = path.join(process.cwd(), 'uploads');
const retentionDays = Number(process.env.UPLOAD_RETENTION_DAYS || 14);
const threshold = Date.now() - retentionDays * 24 * 60 * 60 * 1000;

if (!fs.existsSync(uploadsDir)) {
  console.log('Folder uploads belum ada, skip pruning.');
  process.exit(0);
}

let removed = 0;
for (const file of fs.readdirSync(uploadsDir)) {
  const full = path.join(uploadsDir, file);
  const stat = fs.statSync(full);
  if (!stat.isFile()) {
    continue;
  }

  if (stat.mtimeMs < threshold) {
    fs.unlinkSync(full);
    removed += 1;
  }
}

console.log(`Pruning selesai. File dihapus: ${removed}`);
