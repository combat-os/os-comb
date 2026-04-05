// Entry point backend Express.js
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const xss = require('xss-clean');
const csurf = require('csurf');
const cookieParser = require('cookie-parser');

const app = express();
const PORT = process.env.PORT || 4000;

// Middleware security
app.use(helmet()); // HTTP security headers
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());
app.use(xss()); // XSS sanitization
app.use(cookieParser());

// CSRF protection (aktifkan hanya untuk endpoint yang perlu, contoh: POST/PUT/DELETE)
const csrfProtection = csurf({ cookie: true });


// Helper middleware untuk cache-control
function setCache(seconds = 60) {
  return (req, res, next) => {
    res.set('Cache-Control', `public, max-age=${seconds}`);
    next();
  };
}

// Contoh: endpoint health di-cache 10 detik

app.get('/api/health', setCache(10), (req, res) => {
  res.json({ status: 'ok', time: new Date() });
});

// Contoh: login route tanpa CSRF
app.post('/api/auth/login', (req, res) => {
  // TODO: Implementasi login
  // Sukses: res.json({ user: { role: 'ADMIN' }, token: '...' })
  res.status(501).json({ message: 'Not implemented' });
});

// Proteksi CSRF hanya untuk endpoint yang butuh (misal: POST/PUT/DELETE selain login)
app.post('/api/secure-action', csrfProtection, (req, res) => {
  res.json({ message: 'Secure action success' });
});

// Error handler untuk CSRF
app.use((err, req, res, next) => {
  if (err.code === 'EBADCSRFTOKEN') {
    return res.status(403).json({ error: 'Invalid CSRF token' });
  }
  next(err);
});

// TODO: Tambahkan route lain sesuai kebutuhan

app.listen(PORT, () => {
  console.log(`Backend API running on port ${PORT}`);
});
