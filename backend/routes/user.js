const express = require('express');
const { db } = require('../config/firebase');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Add/Update emergency contacts
router.post('/emergency-contacts', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.user;
    const { emergencyContacts } = req.body;

    // Validate emergency contacts
    if (!Array.isArray(emergencyContacts)) {
      return res.status(400).json({
        error: 'Invalid data',
        message: 'Emergency contacts must be an array'
      });
    }

    // Validate each contact
    for (const contact of emergencyContacts) {
      if (!contact.name || (!contact.phone && !contact.email)) {
        return res.status(400).json({
          error: 'Invalid contact',
          message: 'Each contact must have a name and at least a phone number or email'
        });
      }
    }

    // Update user document with emergency contacts
    await db.collection('users').doc(userId).update({
      emergencyContacts,
      updatedAt: new Date().toISOString()
    });

    res.json({
      message: 'Emergency contacts updated successfully',
      contacts: emergencyContacts
    });

  } catch (error) {
    console.error('Update emergency contacts error:', error);
    res.status(500).json({
      error: 'Update failed',
      message: 'An error occurred while updating emergency contacts'
    });
  }
});

// Get emergency contacts
router.get('/emergency-contacts', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.user;

    const userDoc = await db.collection('users').doc(userId).get();

    if (!userDoc.exists) {
      return res.status(404).json({
        error: 'User not found',
        message: 'User not found'
      });
    }

    const userData = userDoc.data();

    res.json({
      contacts: userData.emergencyContacts || []
    });

  } catch (error) {
    console.error('Get emergency contacts error:', error);
    res.status(500).json({
      error: 'Fetch failed',
      message: 'An error occurred while fetching emergency contacts'
    });
  }
});

// Update user profile
router.put('/profile', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.user;
    const { name, phone, address, dateOfBirth } = req.body;

    const updateData = {
      updatedAt: new Date().toISOString()
    };

    if (name) updateData.name = name;
    if (phone) updateData.phone = phone;
    if (address) updateData.address = address;
    if (dateOfBirth) updateData.dateOfBirth = dateOfBirth;

    await db.collection('users').doc(userId).update(updateData);

    // Get updated user data
    const userDoc = await db.collection('users').doc(userId).get();
    const userData = userDoc.data();

    res.json({
      message: 'Profile updated successfully',
      user: {
        id: userId,
        name: userData.name,
        email: userData.email,
        phone: userData.phone,
        address: userData.address,
        dateOfBirth: userData.dateOfBirth,
        emergencyContacts: userData.emergencyContacts || []
      }
    });

  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      error: 'Update failed',
      message: 'An error occurred while updating profile'
    });
  }
});

// Delete user account
router.delete('/account', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.user;
    const { confirmDelete } = req.body;

    if (!confirmDelete) {
      return res.status(400).json({
        error: 'Confirmation required',
        message: 'Please confirm account deletion by setting confirmDelete to true'
      });
    }

    // Soft delete - mark user as inactive
    await db.collection('users').doc(userId).update({
      isActive: false,
      deletedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    res.json({
      message: 'Account deleted successfully',
      deletedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({
      error: 'Delete failed',
      message: 'An error occurred while deleting account'
    });
  }
});

// Get user statistics
router.get('/stats', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.user;

    // Get SOS alerts count
    const sosSnapshot = await db.collection('sos_alerts')
      .where('userId', '==', userId)
      .get();

    // Get tracking sessions count
    const trackingSnapshot = await db.collection('tracking_sessions')
      .where('userId', '==', userId)
      .get();

    // Get location history count
    const locationSnapshot = await db.collection('location_history')
      .where('userId', '==', userId)
      .limit(1)
      .get();

    const stats = {
      sosAlertsCount: sosSnapshot.size,
      trackingSessionsCount: trackingSnapshot.size,
      hasLocationHistory: !locationSnapshot.empty,
      accountCreated: req.user.createdAt || 'Unknown',
      lastActive: new Date().toISOString()
    };

    res.json({
      message: 'User statistics retrieved successfully',
      stats
    });

  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      error: 'Stats fetch failed',
      message: 'An error occurred while fetching user statistics'
    });
  }
});

module.exports = router;