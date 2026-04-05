require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const rateLimit = require('express-rate-limit');
const morgan = require('morgan');
const path = require('path');

const { env } = require('./config/env');
const { requestIdMiddleware, log } = require('./lib/observability');
const logger = require('./lib/logger');
const { prisma } = require('./lib/prisma');
const authRoutes = require('./routes/auth');
const prajuritRoutes = require('./routes/prajurit');
const adminRoutes = require('./routes/admin');
const referenceRoutes = require('./routes/reference');
const uploadRoutes = require('./routes/upload');
const analyticsRoutes = require('./routes/analytics');

const app = express();
const port = env.PORT;

app.set('trust proxy', 1);

const allowedOrigins = env.CORS_ORIGIN.split(',').map((v) => v.trim()).filter(Boolean);

app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error('Origin tidak diizinkan oleh CORS.'));
    },
  })
);
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);
app.use(compression());
app.use(
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 300,
    standardHeaders: true,
    legacyHeaders: false,
  })
);
app.use(requestIdMiddleware);
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: false }));
morgan.token('requestId', (req) => req.requestId);
app.use(morgan(':method :url :status :res[content-length] - :response-time ms req_id=:requestId', {
  stream: {
    write: (message) => logger.info(message.trim()),
  },
}));
app.use('/uploads', express.static(path.join(process.cwd(), 'uploads')));


// Healthcheck untuk root dan via proxy
app.get('/health', (_req, res) => {
  res.json({ ok: true, service: 'os-combat-api', env: env.NODE_ENV });
});
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, service: 'os-combat-api', env: env.NODE_ENV });
});

app.use('/api/auth', authRoutes);
app.use('/api/prajurit', prajuritRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/reference', referenceRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/analytics', analyticsRoutes);

app.use((err, req, res, _next) => {
  if (err && err.message && err.message.includes('Format file tidak didukung')) {
    logger.warn(err.message);
    return res.status(400).json({ message: err.message });
  }
  if (err && err.code === 'LIMIT_FILE_SIZE') {
    logger.warn('Upload file terlalu besar');
    return res.status(413).json({ message: `Ukuran file melebihi ${env.MAX_UPLOAD_MB}MB.` });
  }
  logger.error(err);
  log('error', 'UNHANDLED_ERROR', {
    requestId: req?.requestId,
    error: err?.message,
    stack: err?.stack,
  });
  res.status(500).json({ message: 'Terjadi kesalahan internal server.' });
});

const start = async () => {
  try {
    await prisma.$connect();
    app.listen(port, () => {
      log('info', 'API_STARTED', { port, env: env.NODE_ENV });
    });
  } catch (error) {
    log('error', 'API_START_FAILED', { error: error?.message, stack: error?.stack });
    process.exit(1);
  }
};

start();
