const express = require('express');
const { z } = require('zod');
const { ActivityStatus } = require('@prisma/client');

const { prisma } = require('../lib/prisma');

const { requireAuth } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/rbac');

const router = express.Router();
router.use(requireAuth, requireAdmin);

router.get('/overview', async (_req, res) => {
  const [totalPrajurit, totalPos, totalAktivitas, aktivitasAktif, warningCount] = await Promise.all([
    prisma.user.count({ where: { role: 'PRAJURIT' } }),
    prisma.post.count(),
    prisma.activityLog.count(),
    prisma.activityLog.count({ where: { status: ActivityStatus.ACTIVE } }),
    prisma.activityLog.count({ where: { status: ActivityStatus.WARNING } }),
  ]);

  return res.json({
    totalPrajurit,
    totalPos,
    totalAktivitas,
    aktivitasAktif,
    warningCount,
  });
});

router.get('/activities', async (req, res) => {
  const q = String(req.query.q || '').trim();

  const rows = await prisma.activityLog.findMany({
    where: q
      ? {
          OR: [
            { reason: { contains: q } },
            { user: { name: { contains: q } } },
            { user: { nrp: { contains: q } } },
            { post: { name: { contains: q } } },
          ],
        }
      : undefined,
    include: {
      user: { select: { id: true, name: true, nrp: true, rank: true } },
      post: true,
    },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });

  return res.json({ data: rows });
});

const updateStatusSchema = z.object({
  status: z.enum(['WARNING', 'FLAGGED', 'COMPLETED', 'ACTIVE']),
  adminNote: z.string().max(500).optional(),
});

router.patch('/activities/:id/status', async (req, res) => {
  try {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
      return res.status(400).json({ message: 'ID tidak valid.' });
    }

    const payload = updateStatusSchema.parse(req.body);
    const updated = await prisma.activityLog.update({
      where: { id },
      data: {
        status: payload.status,
        adminNote: payload.adminNote || null,
      },
    });

    await prisma.auditLog.create({
      data: {
        actorId: req.user.id,
        action: 'UPDATE_ACTIVITY_STATUS',
        entity: 'ActivityLog',
        entityId: id,
        detail: JSON.stringify({
          status: payload.status,
          adminNote: payload.adminNote || null,
        }),
      },
    });

    return res.json({ message: 'Status log diperbarui.', data: updated });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: 'Payload status tidak valid.', issues: error.issues });
    }
    return res.status(500).json({ message: 'Gagal update status.' });
  }
});

router.get('/audits', async (req, res) => {
  const limit = Math.min(Number(req.query.limit || 50), 200);
  const rows = await prisma.auditLog.findMany({
    include: {
      actor: {
        select: { id: true, nrp: true, name: true, role: true },
      },
    },
    orderBy: { createdAt: 'desc' },
    take: Number.isFinite(limit) ? limit : 50,
  });

  return res.json({ data: rows });
});

module.exports = router;
