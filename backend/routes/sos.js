const express = require('express');
const multer = require('multer');
const { v4: uuidv4 } = require('uuid');
const { db, messaging, storage } = require('../config/firebase');
const { authenticateToken } = require('../middleware/auth');
const { sendSMS, sendEmail } = require('../utils/notifications');

const router = express.Router();

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = ['image/jpeg', 'image/png', 'image/jpg', 'audio/mpeg', 'audio/wav', 'video/mp4', 'video/mpeg'];
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type'), false);
    }
  }
});

// Trigger SOS alert
router.post('/trigger', authenticateToken, upload.single('media'), async (req, res) => {
  try {
    const { userId, name, phone } = req.user;
    const { latitude, longitude, address, message } = req.body;

    // Validate required fields
    if (!latitude || !longitude) {
      return res.status(400).json({
        error: 'Missing location',
        message: 'Latitude and longitude are required'
      });
    }

    // Get user's emergency contacts
    const userDoc = await db.collection('users').doc(userId).get();
    const userData = userDoc.data();
    const emergencyContacts = userData.emergencyContacts || [];

    if (emergencyContacts.length === 0) {
      return res.status(400).json({
        error: 'No emergency contacts',
        message: 'Please add emergency contacts before triggering SOS'
      });
    }

    // Create SOS record
    const sosId = uuidv4();
    const sosData = {
      id: sosId,
      userId,
      userName: name,
      userPhone: phone,
      location: {
        latitude: parseFloat(latitude),
        longitude: parseFloat(longitude),
        address: address || 'Unknown location'
      },
      message: message || 'Emergency! I need help!',
      status: 'active',
      createdAt: new Date().toISOString(),
      resolvedAt: null
    };

    // Handle media upload if present
    if (req.file) {
      try {
        const bucket = storage.bucket();
        const fileName = `sos/${sosId}/${Date.now()}_${req.file.originalname}`;
        const file = bucket.file(fileName);

        await file.save(req.file.buffer, {
          metadata: {
            contentType: req.file.mimetype
          }
        });

        // Make file publicly readable
        await file.makePublic();
        
        sosData.mediaUrl = `https://storage.googleapis.com/${bucket.name}/${fileName}`;
        sosData.mediaType = req.file.mimetype;
      } catch (uploadError) {
        console.error('Media upload error:', uploadError);
        // Continue without media if upload fails
      }
    }

    // Save SOS record to database
    await db.collection('sos_alerts').doc(sosId).set(sosData);

    // Send notifications to emergency contacts
    const notificationPromises = emergencyContacts.map(async (contact) => {
      const sosMessage = `🚨 EMERGENCY ALERT 🚨\n\n${name} needs help!\n\nLocation: ${sosData.location.address}\nCoordinates: ${latitude}, ${longitude}\nMessage: ${sosData.message}\n\nTime: ${new Date().toLocaleString()}\n\nGoogle Maps: https://maps.google.com/?q=${latitude},${longitude}`;

      try {
        // Send SMS
        if (contact.phone) {
          await sendSMS(contact.phone, sosMessage);
        }

        // Send Email
        if (contact.email) {
          const emailSubject = `🚨 EMERGENCY ALERT - ${name} needs help!`;
          const emailBody = `
            <h2 style="color: red;">🚨 EMERGENCY ALERT 🚨</h2>
            <p><strong>${name}</strong> has triggered an emergency alert and needs help!</p>
            
            <h3>Details:</h3>
            <ul>
              <li><strong>Name:</strong> ${name}</li>
              <li><strong>Phone:</strong> ${phone}</li>
              <li><strong>Time:</strong> ${new Date().toLocaleString()}</li>
              <li><strong>Location:</strong> ${sosData.location.address}</li>
              <li><strong>Coordinates:</strong> ${latitude}, ${longitude}</li>
              <li><strong>Message:</strong> ${sosData.message}</li>
            </ul>

            ${sosData.mediaUrl ? `<p><strong>Media:</strong> <a href="${sosData.mediaUrl}">View attachment</a></p>` : ''}

            <p><a href="https://maps.google.com/?q=${latitude},${longitude}" style="background: red; color: white; padding: 10px 20px; text-decoration: none; border-radius: 5px;">📍 View Location on Google Maps</a></p>

            <p><em>This is an automated emergency alert from the Surksha app.</em></p>
          `;
          
          await sendEmail(contact.email, emailSubject, emailBody);
        }
      } catch (notificationError) {
        console.error(`Failed to notify ${contact.name}:`, notificationError);
      }
    });

    // Wait for all notifications to complete (but don't block response)
    Promise.all(notificationPromises).catch(error => 
      console.error('Some notifications failed:', error)
    );

    // Send push notifications if contact devices are registered
    try {
      const contactTokens = []; // TODO: Implement device token storage for contacts
      
      if (contactTokens.length > 0) {
        const pushNotification = {
          notification: {
            title: '🚨 Emergency Alert',
            body: `${name} needs help! Tap to view location.`
          },
          data: {
            type: 'sos_alert',
            sosId,
            latitude: latitude.toString(),
            longitude: longitude.toString(),
            userName: name
          },
          tokens: contactTokens
        };

        await messaging.sendMulticast(pushNotification);
      }
    } catch (pushError) {
      console.error('Push notification error:', pushError);
    }

    res.status(201).json({
      message: 'SOS alert triggered successfully',
      sosId,
      notificationsSent: emergencyContacts.length,
      location: sosData.location,
      mediaUploaded: !!sosData.mediaUrl
    });

  } catch (error) {
    console.error('SOS trigger error:', error);
    res.status(500).json({
      error: 'SOS trigger failed',
      message: 'An error occurred while triggering the SOS alert'
    });
  }
});

// Get SOS history
router.get('/history', authenticateToken, async (req, res) => {
  try {
    const { userId } = req.user;
    const { limit = 20, offset = 0 } = req.query;

    const sosSnapshot = await db.collection('sos_alerts')
      .where('userId', '==', userId)
      .orderBy('createdAt', 'desc')
      .limit(parseInt(limit))
      .offset(parseInt(offset))
      .get();

    const sosAlerts = [];
    sosSnapshot.forEach(doc => {
      sosAlerts.push({
        id: doc.id,
        ...doc.data()
      });
    });

    res.json({
      alerts: sosAlerts,
      total: sosAlerts.length,
      hasMore: sosAlerts.length === parseInt(limit)
    });

  } catch (error) {
    console.error('SOS history error:', error);
    res.status(500).json({
      error: 'Failed to fetch SOS history',
      message: 'An error occurred while fetching SOS alerts'
    });
  }
});

// Resolve SOS alert
router.patch('/:sosId/resolve', authenticateToken, async (req, res) => {
  try {
    const { sosId } = req.params;
    const { userId } = req.user;

    // Get the SOS alert
    const sosDoc = await db.collection('sos_alerts').doc(sosId).get();

    if (!sosDoc.exists) {
      return res.status(404).json({
        error: 'SOS alert not found',
        message: 'The specified SOS alert does not exist'
      });
    }

    const sosData = sosDoc.data();

    // Check if the user owns this SOS alert
    if (sosData.userId !== userId) {
      return res.status(403).json({
        error: 'Access denied',
        message: 'You can only resolve your own SOS alerts'
      });
    }

    // Update the SOS alert status
    await sosDoc.ref.update({
      status: 'resolved',
      resolvedAt: new Date().toISOString()
    });

    res.json({
      message: 'SOS alert resolved successfully',
      sosId,
      resolvedAt: new Date().toISOString()
    });

  } catch (error) {
    console.error('SOS resolve error:', error);
    res.status(500).json({
      error: 'Failed to resolve SOS alert',
      message: 'An error occurred while resolving the SOS alert'
    });
  }
});

module.exports = router;