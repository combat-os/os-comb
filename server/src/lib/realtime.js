/**
 * Realtime Location Tracking Service
 * 
 * Handles WebSocket connections for real-time prajurit geolocation tracking
 * - Receives location updates from mobile clients
 * - Broadcasts to connected admins
 * - Stores location history in database
 */

const { prisma } = require('../lib/prisma');
const { haversineDistanceMeters } = require('../lib/geo');
const { env } = require('../config/env');

// In-memory store for active connections
const activeConnections = new Map(); // userId -> { ws, location }
const adminConnections = new Set(); // Set of admin WebSocket connections

/**
 * Handle new WebSocket connection
 */
async function handleConnection(ws, userId, userRole) {
  console.log(`[WebSocket] User ${userId} (${userRole}) connected`);

  // Initialize connection
  const connection = {
    ws,
    userId,
    userRole,
    lastLocation: null,
    lastUpdate: Date.now(),
  };

  if (userRole === 'PRAJURIT') {
    // Track prajurit connection
    activeConnections.set(userId, connection);
  } else if (userRole === 'ADMIN' || userRole === 'SUPER_ADMIN') {
    // Track admin connection
    adminConnections.add(ws);
    
    // Send current active prajurit list
    broadcastActivePrajurit();
  }

  // Send initial message
  ws.send(JSON.stringify({
    type: 'CONNECTED',
    userId,
    message: 'Connected to realtime tracking',
    timestamp: new Date().toISOString(),
  }));

  // Handle incoming messages
  ws.on('message', async (data) => {
    try {
      const message = JSON.parse(data);
      await handleLocationUpdate(message, connection);
    } catch (error) {
      console.error('[WebSocket] Error processing message:', error);
      ws.send(JSON.stringify({
        type: 'ERROR',
        message: 'Invalid message format',
      }));
    }
  });

  // Handle disconnect
  ws.on('close', () => {
    console.log(`[WebSocket] User ${userId} disconnected`);
    activeConnections.delete(userId);
    adminConnections.delete(ws);
    broadcastActivePrajurit();
  });

  ws.on('error', (error) => {
    console.error('[WebSocket] Connection error:', error);
  });
}

/**
 * Handle location update from prajurit
 */
async function handleLocationUpdate(message, connection) {
  const { type, latitude, longitude, accuracy, speed, heading } = message;

  if (type !== 'LOCATION_UPDATE') {
    return;
  }

  // Validate coordinates
  if (typeof latitude !== 'number' || typeof longitude !== 'number') {
    connection.ws.send(JSON.stringify({
      type: 'ERROR',
      message: 'Invalid coordinates format',
    }));
    return;
  }

  // Update in-memory location
  connection.lastLocation = {
    latitude,
    longitude,
    accuracy: accuracy || 0,
    speed: speed || 0,
    heading: heading || 0,
  };
  connection.lastUpdate = Date.now();

  // Store location in database
  try {
    await prisma.locationTrack.create({
      data: {
        userId: connection.userId,
        latitude,
        longitude,
        accuracy,
        speed,
        heading,
        source: 'GPS',
      },
    });
  } catch (error) {
    console.error('[LocationTrack] Error storing location:', error);
  }

  // Check geofence if there's an active exit
  const activeExit = await prisma.activityLog.findFirst({
    where: {
      userId: connection.userId,
      type: 'EXIT',
      status: 'ACTIVE',
    },
    include: { post: true },
  });

  let geofenceStatus = 'OK';
  if (activeExit) {
    const distance = haversineDistanceMeters(
      { latitude, longitude },
      { latitude: activeExit.post.latitude, longitude: activeExit.post.longitude }
    );

    if (distance > env.GEO_RADIUS_METERS) {
      geofenceStatus = 'OUT_OF_RANGE';
    }
  }

  // Broadcast to all admins
  broadcastLocationUpdate({
    userId: connection.userId,
    latitude,
    longitude,
    accuracy,
    speed,
    heading,
    geofenceStatus,
    timestamp: new Date().toISOString(),
  });

  // Send confirmation to prajurit
  connection.ws.send(JSON.stringify({
    type: 'LOCATION_ACK',
    geofenceStatus,
    timestamp: new Date().toISOString(),
  }));
}

/**
 * Broadcast active prajurit list to all admins
 */
function broadcastActivePrajurit() {
  const activePrajurit = Array.from(activeConnections.entries()).map(([userId, conn]) => ({
    userId,
    location: conn.lastLocation,
    lastUpdate: conn.lastUpdate,
  }));

  const message = JSON.stringify({
    type: 'ACTIVE_PRAJURIT',
    data: activePrajurit,
    timestamp: new Date().toISOString(),
  });

  adminConnections.forEach((ws) => {
    if (ws.readyState === 1) { // OPEN
      ws.send(message);
    }
  });
}

/**
 * Broadcast location update to all connected admins
 */
function broadcastLocationUpdate(locationData) {
  const message = JSON.stringify({
    type: 'LOCATION_UPDATE',
    data: locationData,
  });

  adminConnections.forEach((ws) => {
    if (ws.readyState === 1) { // OPEN
      ws.send(message);
    }
  });
}

/**
 * Send alert to specific prajurit
 */
function sendAlertToUser(userId, alertMessage) {
  const connection = activeConnections.get(userId);
  if (connection && connection.ws.readyState === 1) {
    connection.ws.send(JSON.stringify({
      type: 'ALERT',
      message: alertMessage,
      timestamp: new Date().toISOString(),
    }));
  }
}

/**
 * Send alert to all admins
 */
function broadcastAlertToAdmins(alertData) {
  const message = JSON.stringify({
    type: 'ADMIN_ALERT',
    data: alertData,
    timestamp: new Date().toISOString(),
  });

  adminConnections.forEach((ws) => {
    if (ws.readyState === 1) {
      ws.send(message);
    }
  });
}

/**
 * Get active prajurit count
 */
function getActivePrajuritCount() {
  return activeConnections.size;
}

module.exports = {
  handleConnection,
  handleLocationUpdate,
  broadcastLocationUpdate,
  broadcastActivePrajurit,
  sendAlertToUser,
  broadcastAlertToAdmins,
  getActivePrajuritCount,
  activeConnections,
  adminConnections,
};
