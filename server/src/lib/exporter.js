/**
 * Data Export Service
 * 
 * Exports activity data in multiple formats:
 * - CSV (Comma-Separated Values)
 * - JSON
 * - Structured text report
 */

const { prisma } = require('../lib/prisma');

/**
 * Export activities to CSV format
 */
async function exportToCSV(filters = {}) {
  const { startDate, endDate, userId, postId, format = 'csv' } = filters;

  const dateFilter = {
    exitAt: {
      gte: startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      lte: endDate ? new Date(endDate) : new Date(),
    },
  };

  const whereClause = { ...dateFilter };
  if (userId) whereClause.userId = userId;
  if (postId) whereClause.postId = postId;

  const activities = await prisma.activityLog.findMany({
    where: whereClause,
    include: { user: true, post: true },
    orderBy: { exitAt: 'desc' },
  });

  // Prepare CSV header
  const headers = [
    'ID',
    'NRP',
    'Nama',
    'Rank',
    'Pos',
    'Tipe',
    'Status',
    'Alasan',
    'Durasi (menit)',
    'Foto URL',
    'Latitude',
    'Longitude',
    'Exit Time',
    'Entry Time',
    'Catatan Admin',
    'Created At',
  ];

  // Prepare CSV rows
  const rows = activities.map((activity) => [
    activity.id,
    activity.user.nrp,
    activity.user.name,
    activity.user.rank,
    activity.post.name,
    activity.type,
    activity.status,
    activity.reason,
    activity.durationMin,
    activity.photoUrl || '-',
    activity.latitude,
    activity.longitude,
    new Date(activity.exitAt).toISOString(),
    activity.entryAt ? new Date(activity.entryAt).toISOString() : '-',
    activity.adminNote || '-',
    new Date(activity.createdAt).toISOString(),
  ]);

  // Build CSV content
  const csvContent = [
    headers.map((h) => `"${h}"`).join(','),
    ...rows.map((row) =>
      row
        .map((cell) => {
          // Escape quotes in cell values
          const val = String(cell || '').replace(/"/g, '""');
          return `"${val}"`;
        })
        .join(',')
    ),
  ].join('\n');

  return csvContent;
}

/**
 * Export activities to JSON format
 */
async function exportToJSON(filters = {}) {
  const { startDate, endDate, userId, postId } = filters;

  const dateFilter = {
    exitAt: {
      gte: startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      lte: endDate ? new Date(endDate) : new Date(),
    },
  };

  const whereClause = { ...dateFilter };
  if (userId) whereClause.userId = userId;
  if (postId) whereClause.postId = postId;

  const activities = await prisma.activityLog.findMany({
    where: whereClause,
    include: { user: true, post: true },
    orderBy: { exitAt: 'desc' },
  });

  return {
    exportDate: new Date().toISOString(),
    filters: {
      startDate,
      endDate,
      userId,
      postId,
    },
    summary: {
      totalRecords: activities.length,
      dateRange: {
        from: filters.startDate || new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
        to: filters.endDate || new Date().toISOString(),
      },
    },
    data: activities.map((activity) => ({
      id: activity.id,
      soldier: {
        id: activity.user.id,
        nrp: activity.user.nrp,
        name: activity.user.name,
        rank: activity.user.rank,
      },
      post: {
        id: activity.post.id,
        code: activity.post.code,
        name: activity.post.name,
      },
      activity: {
        type: activity.type,
        status: activity.status,
        reason: activity.reason,
        durationMin: activity.durationMin,
        photoUrl: activity.photoUrl,
      },
      location: {
        latitude: activity.latitude,
        longitude: activity.longitude,
      },
      timestamps: {
        exitAt: activity.exitAt,
        entryAt: activity.entryAt,
        createdAt: activity.createdAt,
        updatedAt: activity.updatedAt,
      },
      adminNote: activity.adminNote,
    })),
  };
}

/**
 * Export audit trail to CSV
 */
async function exportAuditTrailCSV(filters = {}) {
  const { startDate, endDate, actor, action } = filters;

  const dateFilter = {
    createdAt: {
      gte: startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      lte: endDate ? new Date(endDate) : new Date(),
    },
  };

  const whereClause = { ...dateFilter };
  if (actor) whereClause.actorId = actor;
  if (action) whereClause.action = action;

  const audits = await prisma.auditLog.findMany({
    where: whereClause,
    include: { actor: true },
    orderBy: { createdAt: 'desc' },
  });

  const headers = [
    'ID',
    'Admin NRP',
    'Admin Name',
    'Action',
    'Entity',
    'Entity ID',
    'Detail',
    'Timestamp',
  ];

  const rows = audits.map((audit) => [
    audit.id,
    audit.actor?.nrp || '-',
    audit.actor?.name || '-',
    audit.action,
    audit.entity,
    audit.entityId || '-',
    audit.detail || '-',
    new Date(audit.createdAt).toISOString(),
  ]);

  const csvContent = [
    headers.map((h) => `"${h}"`).join(','),
    ...rows.map((row) =>
      row
        .map((cell) => {
          const val = String(cell || '').replace(/"/g, '""');
          return `"${val}"`;
        })
        .join(',')
    ),
  ].join('\n');

  return csvContent;
}

/**
 * Export summary report
 */
async function exportSummaryReport(dateRange = 30) {
  const startDate = new Date(Date.now() - dateRange * 24 * 60 * 60 * 1000);

  const [totalActivities, completedActivities, totalUsers, totalPosts, totalAudits] = await Promise.all([
    prisma.activityLog.count({ where: { exitAt: { gte: startDate } } }),
    prisma.activityLog.count({ where: { status: 'COMPLETED', exitAt: { gte: startDate } } }),
    prisma.user.count(),
    prisma.post.count(),
    prisma.auditLog.count({ where: { createdAt: { gte: startDate } } }),
  ]);

  const topPrajurit = await prisma.activityLog.groupBy({
    by: ['userId'],
    where: { exitAt: { gte: startDate } },
    _count: true,
    orderBy: { _count: { id: 'desc' } },
    take: 10,
  });

  const userIds = topPrajurit.map((t) => t.userId);
  const users = await prisma.user.findMany({
    where: { id: { in: userIds } },
  });

  const userMap = Object.fromEntries(users.map((u) => [u.id, u]));

  const report = {
    generatedAt: new Date().toISOString(),
    period: `Last ${dateRange} days`,
    summary: {
      totalActivities,
      completedActivities,
      completionRate: totalActivities > 0 ? ((completedActivities / totalActivities) * 100).toFixed(2) : 0,
      totalUsers,
      totalPosts,
      totalAuditRecords: totalAudits,
    },
    topPrajurit: topPrajurit.map((t) => ({
      user: userMap[t.userId],
      activities: t._count,
    })),
  };

  return report;
}

module.exports = {
  exportToCSV,
  exportToJSON,
  exportAuditTrailCSV,
  exportSummaryReport,
};
