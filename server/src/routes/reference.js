const express = require('express');
const { prisma } = require('../lib/prisma');

const router = express.Router();

router.get('/posts', async (_req, res) => {
  const rows = await prisma.post.findMany({ orderBy: { name: 'asc' } });
  return res.json({ data: rows });
});

module.exports = router;
