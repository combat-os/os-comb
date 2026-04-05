const express = require('express');

const { env } = require('../config/env');
const { requireAuth } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

const router = express.Router();

router.post('/photo', requireAuth, upload.single('photo'), async (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'File foto tidak ditemukan.' });
  }

  const publicPath = `/uploads/${req.file.filename}`;
  const fullUrl = `${env.PUBLIC_BASE_URL}${publicPath}`;

  return res.status(201).json({
    message: 'Foto berhasil diunggah.',
    data: {
      path: publicPath,
      url: fullUrl,
      size: req.file.size,
      mimeType: req.file.mimetype,
    },
  });
});

module.exports = router;
