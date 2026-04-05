/**
 * Enhanced Role-Based Access Control (RBAC)
 * 
 * Hierarchy:
 * - SUPER_ADMIN: Full platform control (can manage everything including admins)
 * - ADMIN: Monitoring only (can view but limited write access)
 * - PRAJURIT: Soldier actions only (exit, entry, history)
 */

const { Role } = require('@prisma/client');

/**
 * Require specific role(s)
 */
const requireRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: 'Anda tidak memiliki izin untuk mengakses resource ini.',
        requiredRole: allowedRoles,
        userRole: req.user.role,
      });
    }

    next();
  };
};

/**
 * Require SUPER_ADMIN role
 */
const requireSuperAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== Role.SUPER_ADMIN) {
    return res.status(403).json({
      message: 'Hanya SUPER_ADMIN yang dapat mengakses fungsi ini.',
    });
  }
  next();
};

/**
 * Require ADMIN or SUPER_ADMIN
 */
const requireAdmin = (req, res, next) => {
  if (!req.user || (req.user.role !== Role.ADMIN && req.user.role !== Role.SUPER_ADMIN)) {
    return res.status(403).json({
      message: 'Anda harus menjadi ADMIN atau SUPER_ADMIN untuk mengakses resource ini.',
    });
  }
  next();
};

/**
 * Check permission for specific action
 * 
 * Permissions:
 * - SUPER_ADMIN: all actions
 * - ADMIN: view, monitor, export
 * - PRAJURIT: exit, entry, view own data
 */
const checkPermission = (action) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Unauthorized' });
    }

    const userRole = req.user.role;
    
    // Permission matrix
    const permissions = {
      // SUPER_ADMIN has all permissions
      [Role.SUPER_ADMIN]: [
        'manage_users', 'manage_admins', 'view_all', 'edit_all', 'delete_all',
        'manage_roles', 'export_data', 'view_audits', 'system_config',
        'monitor_activities', 'view_reports', 'manage_posts',
      ],
      // ADMIN - monitoring only
      [Role.ADMIN]: [
        'view_all', 'monitor_activities', 'view_reports', 'export_data', 'view_audits',
      ],
      // PRAJURIT - limited
      [Role.PRAJURIT]: [
        'prajurit_exit', 'prajurit_entry', 'prajurit_history', 'view_own_data',
      ],
    };

    const userPermissions = permissions[userRole] || [];
    
    if (!userPermissions.includes(action)) {
      return res.status(403).json({
        message: `Aksi '${action}' tidak diizinkan untuk role ${userRole}.`,
      });
    }

    next();
  };
};

/**
 * Attach role info to response headers for auditing
 */
const attachRoleInfo = (req, res, next) => {
  if (req.user) {
    res.setHeader('X-User-Role', req.user.role);
    res.setHeader('X-User-ID', req.user.id);
  }
  next();
};

module.exports = {
  requireRole,
  requireSuperAdmin,
  requireAdmin,
  checkPermission,
  attachRoleInfo,
};
