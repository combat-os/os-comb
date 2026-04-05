const express = require('express');
const { z } = require('zod');
const {
  getDashboardAnalytics,
  getPrajuritMetrics,
  getGeofenceViolations,
  getPostActivityReport,
  getTimePatternAnalytics,
} = require('../lib/analytics');
const {
  exportToCSV,
  exportToJSON,
  exportAuditTrailCSV,
  exportSummaryReport,
} = require('../lib/exporter');
const { requireAuth } = require('../middleware/auth');
const { requireAdmin, requireSuperAdmin, checkPermission } = require('../middleware/rbac');
const { prisma } = require('../lib/prisma');

const router = express.Router();

// Protect all routes with auth and admin check
router.use(requireAuth);
router.use(requireAdmin);

const analyticsQuerySchema = z.object({
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
  userId: z.coerce.number().optional(),
  postId: z.coerce.number().optional(),
  days: z.coerce.number().default(30),
});

/**
 * GET /api/analytics/dashboard
 * Get complete dashboard analytics
 */
router.get('/dashboard', async (req, res) => {
  try {
    const query = analyticsQuerySchema.parse(req.query);
    const analytics = await getDashboardAnalytics(query);

    res.json({
      data: analytics,
      requestId: req.id,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ message: 'Query validation error', issues: error.issues });
    }
    res.status(500).json({ message: 'Terjadi kesalahan saat mengambil analytics' });
  }
});

/**
 * GET /api/analytics/prajurit/:userId
 * Get specific prajurit performance metrics
 */
router.get('/prajurit/:userId', async (req, res) => {
  try {
    const userId = z.coerce.number().parse(req.params.userId);
    const days = z.coerce.number().default(30).parse(req.query.days);

    const metrics = await getPrajuritMetrics(userId, days);

    res.json({
      data: metrics,
      requestId: req.id,
    });
  } catch (error) {
    if (error.message === 'User not found') {
      return res.status(404).json({ message: 'Prajurit tidak ditemukan' });
    }
    res.status(500).json({ message: 'Kesalahan mengambil metrics' });
  }
});

/**
 * GET /api/analytics/violations
 * Get geofence violations report
 */
router.get('/violations', async (req, res) => {
  try {
    const query = analyticsQuerySchema.parse(req.query);
    const violations = await getGeofenceViolations(query);

    res.json({
      data: violations,
      requestId: req.id,
    });
  } catch (error) {
    res.status(500).json({ message: 'Kesalahan mengambil data pelanggaran' });
  }
});

/**
 * GET /api/analytics/post/:postId
 * Get detailed report for specific post
 */
router.get('/post/:postId', async (req, res) => {
  try {
    const postId = z.coerce.number().parse(req.params.postId);
    const days = z.coerce.number().default(30).parse(req.query.days);

    const report = await getPostActivityReport(postId, days);

    res.json({
      data: report,
      requestId: req.id,
    });
  } catch (error) {
    if (error.message === 'Post not found') {
      return res.status(404).json({ message: 'Pos tidak ditemukan' });
    }
    res.status(500).json({ message: 'Kesalahan mengambil report pos' });
  }
});

/**
 * GET /api/analytics/patterns
 * Get time-based activity patterns
 */
router.get('/patterns', async (req, res) => {
  try {
    const days = z.coerce.number().default(30).parse(req.query.days);
    const patterns = await getTimePatternAnalytics(days);

    res.json({
      data: patterns,
      requestId: req.id,
    });
  } catch (error) {
    res.status(500).json({ message: 'Kesalahan mengambil time patterns' });
  }
});

/**
 * GET /api/analytics/users
 * Get all users with activity summary (SUPER_ADMIN only)
 */
router.get('/users', requireSuperAdmin, async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        nrp: true,
        name: true,
        rank: true,
        role: true,
        createdAt: true,
        activities: {
          select: {
            status: true,
          },
        },
      },
    });

    const usersWithStats = users.map((user) => ({
      ...user,
      activityStats: {
        total: user.activities.length,
        completed: user.activities.filter((a) => a.status === 'COMPLETED').length,
        active: user.activities.filter((a) => a.status === 'ACTIVE').length,
        warning: user.activities.filter((a) => a.status === 'WARNING').length,
      },
    }));

    res.json({
      data: usersWithStats,
      requestId: req.id,
    });
  } catch (error) {
    res.status(500).json({ message: 'Kesalahan mengambil data users' });
  }
});

/**
 * GET /api/analytics/export/activities
 * Export activities data (CSV/JSON)
 */
router.get('/export/activities', async (req, res) => {
  try {
    const format = req.query.format || 'csv';
    const query = analyticsQuerySchema.parse(req.query);

    if (format === 'csv') {
      const csv = await exportToCSV(query);
      res.setHeader('Content-Type', 'text/csv; charset=utf-8');
      res.setHeader('Content-Disposition', `attachment; filename="activities-${Date.now()}.csv"`);
      res.send(csv);
    } else if (format === 'json') {
      const json = await exportToJSON(query);
      res.json(json);
    } else {
      return res.status(400).json({ message: 'Format harus csv atau json' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Kesalahan export data' });
  }
});

/**
 * GET /api/analytics/export/audit
 * Export audit trail (CSV)
 */
router.get('/export/audit', requireSuperAdmin, async (req, res) => {
  try {
    const filters = {
      startDate: req.query.startDate,
      endDate: req.query.endDate,
      actor: req.query.actor ? z.coerce.number().parse(req.query.actor) : undefined,
      action: req.query.action,
    };

    const csv = await exportAuditTrailCSV(filters);
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="audit-trail-${Date.now()}.csv"`);
    res.send(csv);
  } catch (error) {
    res.status(500).json({ message: 'Kesalahan export audit trail' });
  }
});

/**
 * GET /api/analytics/export/summary
 * Export summary report
 */
router.get('/export/summary', async (req, res) => {
  try {
    const days = z.coerce.number().default(30).parse(req.query.days);
    const report = await exportSummaryReport(days);

    res.json(report);
  } catch (error) {
    res.status(500).json({ message: 'Kesalahan membuat summary report' });
  }
});

module.exports = router;
