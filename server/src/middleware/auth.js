const jwt = require('jsonwebtoken');
const { prisma } = require('../lib/prisma');

const requireAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Token tidak ditemukan.' });
    }

    const token = authHeader.split(' ')[1];
    const payload = jwt.verify(token, process.env.JWT_SECRET);

    const user = await prisma.user.findUnique({
      where: { id: payload.sub },
      select: { id: true, nrp: true, name: true, rank: true, role: true },
    });

    if (!user) {
      return res.status(401).json({ message: 'User tidak valid.' });
    }

    req.user = user;
    return next();
  } catch (_error) {
    return res.status(401).json({ message: 'Token tidak valid atau kadaluwarsa.' });
  }
};

const requireRole = (...roles) => (req, res, next) => {
  if (!req.user || !roles.includes(req.user.role)) {
    return res.status(403).json({ message: 'Akses ditolak.' });
  }
  return next();
};

module.exports = { requireAuth, requireRole };
