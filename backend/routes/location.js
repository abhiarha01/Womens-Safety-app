const express = require('express');
const { db } = require('../config/firebase');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Update user location
router.post('/update', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.user;
    const { latitude, longitude, address, accuracy } = req.body;

    // Validate required fields
    if (!latitude || !longitude) {
      return res.status(400).json({
        error: 'Missing location data',
        message: 'Latitude and longitude are required'
      });
    }

    const locationData = {
      userId,
      location: {
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        address: address || 'Unknown location',
        accuracy: accuracy || null
      },
      timestamp: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    // Save location to database
    const locationRef = db.collection('user_locations').doc(userId);
    await locationRef.set(locationData, { merge: true });

    // Also save to location history
    await db.collection('location_history').add({
      ...locationData,
      id: `${userId}_${Date.now()}`
    });

    res.json({
      message: 'Location updated successfully',
      location: locationData.location,
      timestamp: locationData.timestamp
    });

  } catch (error) {
    console.error('Location update error:', error);
    res.status(500).json({
      error: 'Location update failed',
      message: 'An error occurred while updating location'
    });
  }
});

// Get current user location
router.get('/current', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.user;

    const locationDoc = await db.collection('user_locations').doc(userId).get();

    if (!locationDoc.exists) {
      return res.status(404).json({
        error: 'Location not found',
        message: 'No location data found for user'
      });
    }

    const locationData = locationDoc.data();

    res.json({
      location: locationData.location,
      timestamp: locationData.timestamp,
      lastUpdated: locationData.updatedAt
    });

  } catch (error) {
    console.error('Get location error:', error);
    res.status(500).json({
      error: 'Failed to get location',
      message: 'An error occurred while fetching location'
    });
  }
});

// Start live tracking session
router.post('/track/start', authenticateToken, async (req, res) => {
  try {
    const { userId, name } = req.user;
    const { duration = 3600 } = req.body; // Default 1 hour

    const sessionId = `track_${userId}_${Date.now()}`;
    const expiresAt = new Date(Date.now() + duration * 1000).toISOString();

    const trackingSession = {
      sessionId,
      userId,
      userName: name,
      isActive: true,
      startedAt: new Date().toISOString(),
      expiresAt,
      duration
    };

    await db.collection('tracking_sessions').doc(sessionId).set(trackingSession);

    res.json({
      message: 'Live tracking started',
      sessionId,
      expiresAt,
      shareUrl: `${process.env.CLIENT_URL}/track/${sessionId}` // For sharing with contacts
    });

  } catch (error) {
    console.error('Start tracking error:', error);
    res.status(500).json({
      error: 'Failed to start tracking',
      message: 'An error occurred while starting live tracking'
    });
  }
});

// Stop live tracking session
router.post('/track/stop', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.user;
    const { sessionId } = req.body;

    if (!sessionId) {
      return res.status(400).json({
        error: 'Missing session ID',
        message: 'Session ID is required to stop tracking'
      });
    }

    const sessionDoc = await db.collection('tracking_sessions').doc(sessionId).get();

    if (!sessionDoc.exists) {
      return res.status(404).json({
        error: 'Session not found',
        message: 'Tracking session not found'
      });
    }

    const sessionData = sessionDoc.data();

    // Check if user owns this session
    if (sessionData.userId !== userId) {
      return res.status(403).json({
        error: 'Access denied',
        message: 'You can only stop your own tracking sessions'
      });
    }

    // Update session to inactive
    await sessionDoc.ref.update({
      isActive: false,
      endedAt: new Date().toISOString()
    });

    res.json({
      message: 'Live tracking stopped',
      sessionId,
      endedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error('Stop tracking error:', error);
    res.status(500).json({
      error: 'Failed to stop tracking',
      message: 'An error occurred while stopping live tracking'
    });
  }
});

// Get tracking session info (for contacts to view)
router.get('/track/:sessionId', async (req, res) => {
  try {
    const { sessionId } = req.params;

    const sessionDoc = await db.collection('tracking_sessions').doc(sessionId).get();

    if (!sessionDoc.exists) {
      return res.status(404).json({
        error: 'Session not found',
        message: 'Tracking session not found or expired'
      });
    }

    const sessionData = sessionDoc.data();

    // Check if session is active and not expired
    if (!sessionData.isActive || new Date() > new Date(sessionData.expiresAt)) {
      return res.status(410).json({
        error: 'Session expired',
        message: 'This tracking session has expired or been stopped'
      });
    }

    // Get current location of the user
    const locationDoc = await db.collection('user_locations').doc(sessionData.userId).get();
    const currentLocation = locationDoc.exists ? locationDoc.data().location : null;

    res.json({
      session: {
        sessionId,
        userName: sessionData.userName,
        startedAt: sessionData.startedAt,
        expiresAt: sessionData.expiresAt,
        isActive: sessionData.isActive
      },
      currentLocation,
      lastUpdated: locationDoc.exists ? locationDoc.data().updatedAt : null
    });

  } catch (error) {
    console.error('Get tracking session error:', error);
    res.status(500).json({
      error: 'Failed to get tracking session',
      message: 'An error occurred while fetching tracking session'
    });
  }
});

// Get location history
router.get('/history', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.user;
    const { 
      limit = 50, 
      startDate, 
      endDate,
      page = 1 
    } = req.query;

    let query = db.collection('location_history')
      .where('userId', '==', userId)
      .orderBy('timestamp', 'desc');

    // Add date filters if provided
    if (startDate) {
      query = query.where('timestamp', '>=', startDate);
    }
    if (endDate) {
      query = query.where('timestamp', '<=', endDate);
    }

    // Add pagination
    const offset = (parseInt(page) - 1) * parseInt(limit);
    query = query.limit(parseInt(limit)).offset(offset);

    const historySnapshot = await query.get();

    const locations = [];
    historySnapshot.forEach(doc => {
      const data = doc.data();
      locations.push({
        id: doc.id,
        location: data.location,
        timestamp: data.timestamp
      });
    });

    res.json({
      locations,
      page: parseInt(page),
      limit: parseInt(limit),
      hasMore: locations.length === parseInt(limit)
    });

  } catch (error) {
    console.error('Location history error:', error);
    res.status(500).json({
      error: 'Failed to get location history',
      message: 'An error occurred while fetching location history'
    });
  }
});

module.exports = router;