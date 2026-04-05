const { randomUUID } = require('crypto');

const requestIdMiddleware = (req, res, next) => {
  const incoming = req.headers['x-request-id'];
  req.requestId = typeof incoming === 'string' && incoming.trim() ? incoming : randomUUID();
  res.setHeader('x-request-id', req.requestId);
  next();
};

const log = (level, message, meta = {}) => {
  const payload = {
    ts: new Date().toISOString(),
    level,
    message,
    ...meta,
  };

  if (level === 'error') {
    console.error(JSON.stringify(payload));
    return;
  }
  console.log(JSON.stringify(payload));
};

module.exports = { requestIdMiddleware, log };
