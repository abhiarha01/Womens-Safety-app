const twilio = require('twilio');
const nodemailer = require('nodemailer');

// Initialize Twilio client
let twilioClient = null;
if (process.env.TWILIO_ACCOUNT_SID && 
    process.env.TWILIO_AUTH_TOKEN && 
    process.env.TWILIO_ACCOUNT_SID.startsWith('AC') &&
    !process.env.TWILIO_ACCOUNT_SID.includes('your_twilio_account_sid')) {
  try {
    twilioClient = twilio(process.env.TWILIO_ACCOUNT_SID, process.env.TWILIO_AUTH_TOKEN);
    console.log('✅ Twilio initialized successfully');
  } catch (error) {
    console.warn('⚠️  Twilio initialization failed:', error.message);
  }
} else {
  console.log('🔧 Twilio not configured - SMS notifications will be skipped');
}

// Initialize email transporter
let emailTransporter = null;
if (process.env.EMAIL_USER && 
    process.env.EMAIL_PASS && 
    !process.env.EMAIL_USER.includes('your-email@gmail.com')) {
  try {
    emailTransporter = nodemailer.createTransporter({
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: process.env.EMAIL_PORT || 587,
      secure: false, // true for 465, false for other ports
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });
    console.log('✅ Email transporter initialized successfully');
  } catch (error) {
    console.warn('⚠️  Email transporter initialization failed:', error.message);
  }
} else {
  console.log('🔧 Email not configured - email notifications will be skipped');
}

/**
 * Send SMS using Twilio
 * @param {string} to - Phone number to send SMS to (with country code)
 * @param {string} message - Message to send
 * @returns {Promise} - Promise that resolves when SMS is sent
 */
const sendSMS = async (to, message) => {
  if (!twilioClient) {
    console.warn('Twilio not configured. SMS not sent.');
    return Promise.resolve({ status: 'skipped', reason: 'Twilio not configured' });
  }

  try {
    // Ensure phone number has country code
    let formattedNumber = to;
    if (!to.startsWith('+')) {
      // Default to India country code if not specified
      formattedNumber = `+91${to}`;
    }

    const result = await twilioClient.messages.create({
      body: message,
      from: process.env.TWILIO_PHONE_NUMBER,
      to: formattedNumber
    });

    console.log(`SMS sent successfully to ${to}. SID: ${result.sid}`);
    return {
      status: 'sent',
      sid: result.sid,
      to: formattedNumber
    };

  } catch (error) {
    console.error(`Failed to send SMS to ${to}:`, error.message);
    throw new Error(`SMS failed: ${error.message}`);
  }
};

/**
 * Send email
 * @param {string} to - Email address to send to
 * @param {string} subject - Email subject
 * @param {string} html - HTML content of email
 * @param {string} text - Plain text content (optional)
 * @returns {Promise} - Promise that resolves when email is sent
 */
const sendEmail = async (to, subject, html, text = null) => {
  if (!emailTransporter) {
    console.warn('Email not configured. Email not sent.');
    return Promise.resolve({ status: 'skipped', reason: 'Email not configured' });
  }

  try {
    const mailOptions = {
      from: {
        name: 'Surksha Safety App',
        address: process.env.EMAIL_USER
      },
      to: to,
      subject: subject,
      html: html,
      text: text || html.replace(/<[^>]*>/g, '') // Strip HTML tags for text version
    };

    const result = await emailTransporter.sendMail(mailOptions);

    console.log(`Email sent successfully to ${to}. MessageId: ${result.messageId}`);
    return {
      status: 'sent',
      messageId: result.messageId,
      to: to
    };

  } catch (error) {
    console.error(`Failed to send email to ${to}:`, error.message);
    throw new Error(`Email failed: ${error.message}`);
  }
};

/**
 * Send notification to multiple contacts
 * @param {Array} contacts - Array of contact objects with phone/email
 * @param {string} smsMessage - SMS message to send
 * @param {string} emailSubject - Email subject
 * @param {string} emailHtml - Email HTML content
 * @returns {Promise} - Promise that resolves with notification results
 */
const sendMultipleNotifications = async (contacts, smsMessage, emailSubject, emailHtml) => {
  const results = [];

  for (const contact of contacts) {
    const contactResults = {
      name: contact.name,
      sms: null,
      email: null
    };

    // Send SMS if phone number exists
    if (contact.phone) {
      try {
        contactResults.sms = await sendSMS(contact.phone, smsMessage);
      } catch (error) {
        contactResults.sms = {
          status: 'failed',
          error: error.message
        };
      }
    }

    // Send email if email address exists
    if (contact.email) {
      try {
        contactResults.email = await sendEmail(contact.email, emailSubject, emailHtml);
      } catch (error) {
        contactResults.email = {
          status: 'failed',
          error: error.message
        };
      }
    }

    results.push(contactResults);
  }

  return results;
};

/**
 * Validate phone number format
 * @param {string} phoneNumber - Phone number to validate
 * @returns {boolean} - Whether phone number is valid
 */
const isValidPhoneNumber = (phoneNumber) => {
  // Basic validation - adjust regex as needed for your requirements
  const phoneRegex = /^[\+]?[1-9][\d]{0,15}$/;
  return phoneRegex.test(phoneNumber);
};

/**
 * Validate email address format
 * @param {string} email - Email address to validate
 * @returns {boolean} - Whether email address is valid
 */
const isValidEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Test notification services
 * @returns {Promise} - Promise that resolves with service status
 */
const testServices = async () => {
  const status = {
    twilio: {
      configured: !!twilioClient,
      working: false
    },
    email: {
      configured: !!emailTransporter,
      working: false
    }
  };

  // Test Twilio if configured
  if (twilioClient) {
    try {
      // Just test if we can access the client (don't actually send a message)
      await twilioClient.api.accounts.list({ limit: 1 });
      status.twilio.working = true;
    } catch (error) {
      console.error('Twilio test failed:', error.message);
    }
  }

  // Test email if configured
  if (emailTransporter) {
    try {
      await emailTransporter.verify();
      status.email.working = true;
    } catch (error) {
      console.error('Email test failed:', error.message);
    }
  }

  return status;
};

module.exports = {
  sendSMS,
  sendEmail,
  sendMultipleNotifications,
  isValidPhoneNumber,
  isValidEmail,
  testServices
};