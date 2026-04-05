const fs = require('fs');
const path = require('path');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');

const { env } = require('../config/env');

// Simpan upload di folder yang match dengan static serve dan volume Docker
const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const allowedMime = ['image/jpeg', 'image/png', 'image/webp'];
const allowedExt = ['.jpg', '.jpeg', '.png', '.webp'];

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, uploadDir),
  filename: (_req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const safeExt = allowedExt.includes(ext) ? ext : '.jpg';
    const name = `${uuidv4()}${safeExt}`;
    cb(null, name);
  },
});

const fileFilter = (_req, file, cb) => {
  if (!allowedMime.includes(file.mimetype)) {
    return cb(new Error('Format file tidak didukung. Gunakan JPG/PNG/WEBP.'));
  }
  const ext = path.extname(file.originalname).toLowerCase();
  if (!allowedExt.includes(ext)) {
    return cb(new Error('Ekstensi file tidak valid.'));
  }
  return cb(null, true);
};

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: env.MAX_UPLOAD_MB * 1024 * 1024,
  },
});

module.exports = { upload };
