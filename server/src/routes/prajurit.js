const express = require('express');
const { z } = require('zod');
const { ActivityStatus, ActivityType } = require('@prisma/client');

const { env } = require('../config/env');
const { haversineDistanceMeters } = require('../lib/geo');
const { prisma } = require('../lib/prisma');
const { requireAuth, requireRole } = require('../middleware/auth');

const router = express.Router();

const exitSchema = z.object({
  postCode: z.string().min(1),
  reason: z.string().min(3),
  durationMin: z.coerce.number().int().positive().max(24 * 60),
  latitude: z.coerce.number(),
  longitude: z.coerce.number(),
  photoUrl: z.string().url().optional().or(z.literal('')),
});

const entrySchema = z.object({
  postCode: z.string().min(1),
  latitude: z.coerce.number(),
  longitude: z.coerce.number(),
  photoUrl: z.string().url().optional().or(z.literal('')),
});

router.use(requireAuth, requireRole('PRAJURIT'));

router.get('/status', async (req, res) => {
  const activeExit = await prisma.activityLog.findFirst({
    where: { userId: req.user.id, type: ActivityType.EXIT, status: ActivityStatus.ACTIVE },
    include: { post: true },
    orderBy: { exitAt: 'desc' },
  });

  return res.json({
    status: activeExit ? 'DI_LUAR' : 'DI_DALAM',
    activeExit,
  });
});

router.post('/exit', async (req, res) => {
  try {
    const payload = exitSchema.parse(req.body);

    const activeExit = await prisma.activityLog.findFirst({
      where: { userId: req.user.id, type: ActivityType.EXIT, status: ActivityStatus.ACTIVE },
    });
    if (activeExit) {
      return res.status(409).json({ message: 'Anda masih berstatus di luar.' });
    }

    const post = await prisma.post.findUnique({ where: { code: payload.postCode } });
    if (!post) {
      return res.status(404).json({ message: 'Pos tidak ditemukan.' });
    }

    const distanceMeters = haversineDistanceMeters(
      { latitude: payload.latitude, longitude: payload.longitude },
      { latitude: post.latitude, longitude: post.longitude }
    );
    if (distanceMeters > env.GEO_RADIUS_METERS) {
      return res.status(422).json({
        message: 'Lokasi GPS berada di luar radius validasi pos.',
        data: {
          distanceMeters: Number(distanceMeters.toFixed(2)),
          maxRadiusMeters: env.GEO_RADIUS_METERS,
        },
      });
    }

    const created = await prisma.activityLog.create({
      data: {
        userId: req.user.id,
        postId: post.id,
        type: ActivityType.EXIT,
        status: ActivityStatus.ACTIVE,
        reason: payload.reason,
        durationMin: payload.durationMin,
        latitude: payload.latitude,
        longitude: payload.longitude,
        photoUrl: payload.photoUrl || null,
      },
      include: { post: true },
    });

    return res.status(201).json({ message: 'Laporan keluar berhasil dikirim.', activity: created });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: 'Payload exit tidak valid.', issues: error.issues });
    }
    return res.status(500).json({ message: 'Gagal membuat laporan keluar.' });
  }
});

router.post('/entry', async (req, res) => {
  try {
    const payload = entrySchema.parse(req.body);

    const activeExit = await prisma.activityLog.findFirst({
      where: { userId: req.user.id, type: ActivityType.EXIT, status: ActivityStatus.ACTIVE },
      include: { post: true },
      orderBy: { exitAt: 'desc' },
    });

    if (!activeExit) {
      return res.status(409).json({ message: 'Tidak ada status keluar aktif.' });
    }

    if (activeExit.post.code !== payload.postCode) {
      return res.status(409).json({ message: 'Pos masuk harus sama dengan pos keluar aktif.' });
    }

    const distanceMeters = haversineDistanceMeters(
      { latitude: payload.latitude, longitude: payload.longitude },
      { latitude: activeExit.post.latitude, longitude: activeExit.post.longitude }
    );
    if (distanceMeters > env.GEO_RADIUS_METERS) {
      return res.status(422).json({
        message: 'Lokasi GPS berada di luar radius validasi pos.',
        data: {
          distanceMeters: Number(distanceMeters.toFixed(2)),
          maxRadiusMeters: env.GEO_RADIUS_METERS,
        },
      });
    }

    const completed = await prisma.activityLog.update({
      where: { id: activeExit.id },
      data: {
        status: ActivityStatus.COMPLETED,
        entryAt: new Date(),
        latitude: payload.latitude,
        longitude: payload.longitude,
        photoUrl: payload.photoUrl || activeExit.photoUrl,
      },
      include: { post: true },
    });

    return res.json({ message: 'Konfirmasi masuk berhasil.', activity: completed });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: 'Payload entry tidak valid.', issues: error.issues });
    }
    return res.status(500).json({ message: 'Gagal konfirmasi masuk.' });
  }
});

router.get('/history', async (req, res) => {
  const rows = await prisma.activityLog.findMany({
    where: { userId: req.user.id },
    include: { post: true },
    orderBy: { createdAt: 'desc' },
    take: 20,
  });

  const mapped = rows.map((row) => ({
    ...row,
    movement: row.entryAt ? 'EXIT_ENTRY' : 'EXIT_ONLY',
  }));

  return res.json({ data: mapped });
});

module.exports = router;
