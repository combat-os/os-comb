const express = require('express');
const rateLimit = require('express-rate-limit');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { z } = require('zod');

const { prisma } = require('../lib/prisma');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

// Rate limit khusus login: max 10 request per 15 menit per IP
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 menit
  limit: 10,
  message: { message: 'Terlalu banyak percobaan login. Silakan coba lagi nanti.' },
  standardHeaders: true,
  legacyHeaders: false,
});

const loginSchema = z.object({
  nrp: z.string().min(1),
  password: z.string().min(1),
});

router.post('/login', loginLimiter, async (req, res) => {
  try {

    const { nrp, password } = loginSchema.parse(req.body);

    const user = await prisma.user.findUnique({ where: { nrp } });
    if (!user) {
      console.log('[LOGIN DEBUG] User tidak ditemukan untuk NRP:', nrp);
      return res.status(401).json({ message: 'NRP atau password salah.' });
    }

    const ok = await bcrypt.compare(password, user.passwordHash);
    console.log('[LOGIN DEBUG] NRP:', nrp);
    console.log('[LOGIN DEBUG] Password input:', password);
    console.log('[LOGIN DEBUG] Password hash:', user.passwordHash);
    console.log('[LOGIN DEBUG] Compare result:', ok);
    if (!ok) {
      return res.status(401).json({ message: 'NRP atau password salah.' });
    }

    const token = jwt.sign(
      { sub: user.id, role: user.role, nrp: user.nrp },
      process.env.JWT_SECRET,
      { expiresIn: '12h' }
    );

    return res.json({
      token,
      user: {
        id: user.id,
        nrp: user.nrp,
        name: user.name,
        rank: user.rank,
        role: user.role,
      },
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: 'Input login tidak valid.', issues: error.issues });
    }
    return res.status(500).json({ message: 'Gagal login.' });
  }
});

router.get('/me', requireAuth, async (req, res) => {
  return res.json({ user: req.user });
});

module.exports = router;
