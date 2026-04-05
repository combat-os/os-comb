/**
 * Advanced Analytics & Reports Service
 * 
 * Provides comprehensive analytics for:
 * - Daily/Weekly/Monthly activity summaries
 * - Prajurit performance metrics
 * - Geofence violations tracking
 * - Time analysis and patterns
 */

const { prisma } = require('../lib/prisma');

/**
 * Get dashboard analytics for admin
 */
async function getDashboardAnalytics(filters = {}) {
  const { startDate, endDate, userId, postId } = filters;

  const dateFilter = {
    createdAt: {
      gte: startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      lte: endDate ? new Date(endDate) : new Date(),
    },
  };

  const whereClause = { ...dateFilter };
  if (userId) whereClause.userId = userId;
  if (postId) whereClause.postId = postId;

  // Get activity summary
  const [totalActivities, completedActivities, activeActivities, warningActivities] = await Promise.all([
    prisma.activityLog.count({ where: whereClause }),
    prisma.activityLog.count({ where: { ...whereClause, status: 'COMPLETED' } }),
    prisma.activityLog.count({ where: { ...whereClause, status: 'ACTIVE' } }),
    prisma.activityLog.count({ where: { ...whereClause, status: 'WARNING' } }),
  ]);

  // Get average duration
  const avgDurationResult = await prisma.activityLog.aggregate({
    where: whereClause,
    _avg: { durationMin: true },
  });

  // Get activity by type
  const activityByType = await prisma.activityLog.groupBy({
    by: ['type'],
    where: whereClause,
    _count: true,
  });

  // Get activity by post
  const activityByPost = await prisma.activityLog.groupBy({
    by: ['postId'],
    where: whereClause,
    _count: true,
  });

  // Get activity trend (last 7 days)
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const activityTrend = await prisma.activityLog.groupBy({
    by: ['exitAt'],
    where: {
      ...whereClause,
      exitAt: { gte: sevenDaysAgo },
    },
    _count: true,
    orderBy: { exitAt: 'asc' },
  });

  return {
    summary: {
      totalActivities,
      completed: completedActivities,
      active: activeActivities,
      warnings: warningActivities,
      completionRate: totalActivities > 0 ? ((completedActivities / totalActivities) * 100).toFixed(2) : 0,
      averageDuration: avgDurationResult._avg.durationMin || 0,
    },
    byType: activityByType,
    byPost: activityByPost,
    trend: activityTrend,
  };
}

/**
 * Get prajurit performance metrics
 */
async function getPrajuritMetrics(userId, days = 30) {
  const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const user = await prisma.user.findUnique({
    where: { id: userId },
  });

  if (!user) {
    throw new Error('User not found');
  }

  const activities = await prisma.activityLog.findMany({
    where: {
      userId,
      exitAt: { gte: startDate },
    },
    orderBy: { exitAt: 'desc' },
  });

  const completed = activities.filter(a => a.status === 'COMPLETED').length;
  const warnings = activities.filter(a => a.status === 'WARNING').length;
  const totalDuration = activities.reduce((sum, a) => sum + a.durationMin, 0);

  return {
    user: {
      id: user.id,
      nrp: user.nrp,
      name: user.name,
      rank: user.rank,
    },
    period: `Last ${days} days`,
    metrics: {
      totalActivities: activities.length,
      completed,
      warnings,
      warningRate: activities.length > 0 ? ((warnings / activities.length) * 100).toFixed(2) : 0,
      totalDuration,
      averageDuration: activities.length > 0 ? (totalDuration / activities.length).toFixed(2) : 0,
    },
    recentActivities: activities.slice(0, 10),
  };
}

/**
 * Get geofence violations
 */
async function getGeofenceViolations(filters = {}) {
  const { startDate, endDate, userId, postId } = filters;

  const dateFilter = {
    createdAt: {
      gte: startDate ? new Date(startDate) : new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      lte: endDate ? new Date(endDate) : new Date(),
    },
  };

  const warnings = await prisma.activityLog.findMany({
    where: {
      status: 'WARNING',
      ...dateFilter,
      ...(userId && { userId }),
      ...(postId && { postId }),
    },
    include: {
      user: true,
      post: true,
    },
    orderBy: { exitAt: 'desc' },
  });

  // Group by user
  const violationsByUser = {};
  warnings.forEach((warning) => {
    const key = warning.userId;
    if (!violationsByUser[key]) {
      violationsByUser[key] = {
        user: { id: warning.user.id, nrp: warning.user.nrp, name: warning.user.name },
        count: 0,
        violations: [],
      };
    }
    violationsByUser[key].count++;
    violationsByUser[key].violations.push({
      id: warning.id,
      post: warning.post.name,
      distance: warning.reason,
      timestamp: warning.exitAt,
    });
  });

  return {
    totalViolations: warnings.length,
    byUser: Object.values(violationsByUser),
    details: warnings,
  };
}

/**
 * Get activity report by post
 */
async function getPostActivityReport(postId, days = 30) {
  const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const post = await prisma.post.findUnique({
    where: { id: postId },
  });

  if (!post) {
    throw new Error('Post not found');
  }

  const activities = await prisma.activityLog.findMany({
    where: {
      postId,
      exitAt: { gte: startDate },
    },
    include: { user: true },
    orderBy: { exitAt: 'desc' },
  });

  const uniqueUsers = new Set(activities.map(a => a.userId)).size;
  const completed = activities.filter(a => a.status === 'COMPLETED').length;
  const totalDuration = activities.reduce((sum, a) => sum + a.durationMin, 0);

  return {
    post: {
      id: post.id,
      code: post.code,
      name: post.name,
      location: { latitude: post.latitude, longitude: post.longitude },
    },
    period: `Last ${days} days`,
    metrics: {
      totalActivities: activities.length,
      uniquePrajurit: uniqueUsers,
      completed,
      completionRate: activities.length > 0 ? ((completed / activities.length) * 100).toFixed(2) : 0,
      totalDuration,
      averageDuration: activities.length > 0 ? (totalDuration / activities.length).toFixed(2) : 0,
    },
    activities: activities.slice(0, 20),
  };
}

/**
 * Get time-based analytics (hourly, daily patterns)
 */
async function getTimePatternAnalytics(days = 30) {
  const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

  const activities = await prisma.activityLog.findMany({
    where: {
      exitAt: { gte: startDate },
    },
  });

  // Group by hour
  const byHour = {};
  activities.forEach((activity) => {
    const hour = new Date(activity.exitAt).getHours();
    byHour[hour] = (byHour[hour] || 0) + 1;
  });

  // Group by day of week
  const byDayOfWeek = {};
  const days_name = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  activities.forEach((activity) => {
    const dayOfWeek = days_name[new Date(activity.exitAt).getDay()];
    byDayOfWeek[dayOfWeek] = (byDayOfWeek[dayOfWeek] || 0) + 1;
  });

  return {
    period: `Last ${days} days`,
    byHour,
    byDayOfWeek,
    totalActivities: activities.length,
  };
}

module.exports = {
  getDashboardAnalytics,
  getPrajuritMetrics,
  getGeofenceViolations,
  getPostActivityReport,
  getTimePatternAnalytics,
};
