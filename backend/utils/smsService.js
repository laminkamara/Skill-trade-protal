const twilio = require('twilio');
require('dotenv').config();

// Initialize Twilio client
const client = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

const TWILIO_PHONE_NUMBER = process.env.TWILIO_PHONE_NUMBER;

/**
 * Send SMS notification to a user
 * @param {string} phoneNumber - Recipient's phone number (E.164 format)
 * @param {string} message - Message to send
 * @returns {Promise<Object>} - Twilio message object
 */
async function sendSMS(phoneNumber, message) {
  try {
    // Validate phone number format (should be E.164 format: +1234567890)
    if (!phoneNumber || !phoneNumber.startsWith('+')) {
      console.error('Invalid phone number format. Phone number must be in E.164 format (e.g., +1234567890)');
      return { success: false, error: 'Invalid phone number format' };
    }

    // Validate Twilio credentials
    if (!process.env.TWILIO_ACCOUNT_SID || !process.env.TWILIO_AUTH_TOKEN || !TWILIO_PHONE_NUMBER) {
      console.error('Twilio credentials not configured. Please set TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_PHONE_NUMBER in .env file');
      return { success: false, error: 'Twilio not configured' };
    }

    const messageResult = await client.messages.create({
      body: message,
      from: TWILIO_PHONE_NUMBER,
      to: phoneNumber
    });

    console.log(`SMS sent successfully to ${phoneNumber}. SID: ${messageResult.sid}`);
    return { success: true, sid: messageResult.sid, message: messageResult };
  } catch (error) {
    console.error('Error sending SMS:', error);
    return { 
      success: false, 
      error: error.message || 'Failed to send SMS',
      details: error
    };
  }
}

/**
 * Format phone number to E.164 format
 * @param {string} phoneNumber - Phone number in any format
 * @returns {string} - Phone number in E.164 format
 */
function formatPhoneNumber(phoneNumber) {
  if (!phoneNumber) return null;
  
  // Remove all non-digit characters
  let cleaned = phoneNumber.replace(/\D/g, '');
  
  // If it doesn't start with country code, assume default (you can customize this)
  // For example, if it's 10 digits, assume US (+1)
  if (cleaned.length === 10) {
    cleaned = '1' + cleaned; // Add US country code
  }
  
  // Add + prefix
  return '+' + cleaned;
}

/**
 * Send notification when worker is assigned to a request
 * @param {Object} worker - Worker user object
 * @param {Object} customer - Customer user object
 * @param {Object} request - Request object
 * @returns {Promise<Object>} - Result of SMS sending
 */
async function notifyWorkerAssigned(worker, customer, request) {
  if (!worker.phone) {
    return { success: false, error: 'Worker phone number not available' };
  }

  const phoneNumber = formatPhoneNumber(worker.phone);
  if (!phoneNumber) {
    return { success: false, error: 'Invalid worker phone number' };
  }

  const message = `Hello ${worker.name}! You have been assigned to a new job.\n\n` +
    `Service: ${request.service_type}\n` +
    `Date: ${request.date}\n` +
    `Time: ${request.time}\n` +
    `Location: ${request.location}\n` +
    `Customer: ${customer.name}\n\n` +
    `Please check your dashboard for more details.`;

  return await sendSMS(phoneNumber, message);
}

/**
 * Send notification to customer when worker is assigned
 * @param {Object} customer - Customer user object
 * @param {Object} worker - Worker user object
 * @param {Object} request - Request object
 * @returns {Promise<Object>} - Result of SMS sending
 */
async function notifyCustomerWorkerAssigned(customer, worker, request) {
  if (!customer.phone) {
    return { success: false, error: 'Customer phone number not available' };
  }

  const phoneNumber = formatPhoneNumber(customer.phone);
  if (!phoneNumber) {
    return { success: false, error: 'Invalid customer phone number' };
  }

  const message = `Hello ${customer.name}! A worker has been assigned to your service request.\n\n` +
    `Service: ${request.service_type}\n` +
    `Worker: ${worker.name}\n` +
    `Date: ${request.date}\n` +
    `Time: ${request.time}\n\n` +
    `You can now communicate with ${worker.name} through the app.`;

  return await sendSMS(phoneNumber, message);
}

/**
 * Send notification when new request is created (to admin)
 * @param {Object} admin - Admin user object
 * @param {Object} customer - Customer user object
 * @param {Object} request - Request object
 * @returns {Promise<Object>} - Result of SMS sending
 */
async function notifyAdminNewRequest(admin, customer, request) {
  if (!admin.phone) {
    return { success: false, error: 'Admin phone number not available' };
  }

  const phoneNumber = formatPhoneNumber(admin.phone);
  if (!phoneNumber) {
    return { success: false, error: 'Invalid admin phone number' };
  }

  const message = `New service request received!\n\n` +
    `Customer: ${customer.name}\n` +
    `Service: ${request.service_type}\n` +
    `Date: ${request.date}\n` +
    `Location: ${request.location}\n\n` +
    `Please assign a worker through the admin dashboard.`;

  return await sendSMS(phoneNumber, message);
}

/**
 * Send notification when worker verification status changes
 * @param {Object} worker - Worker user object
 * @param {string} status - Verification status ('Approved' or 'Rejected')
 * @returns {Promise<Object>} - Result of SMS sending
 */
async function notifyWorkerVerification(worker, status) {
  if (!worker.phone) {
    return { success: false, error: 'Worker phone number not available' };
  }

  const phoneNumber = formatPhoneNumber(worker.phone);
  if (!phoneNumber) {
    return { success: false, error: 'Invalid worker phone number' };
  }

  let message = '';
  if (status === 'Approved') {
    message = `Hello ${worker.name}! Your profile has been approved.\n\n` +
      `You can now receive job assignments and start providing services.\n` +
      `Welcome to Skill Trade Portal!`;
  } else if (status === 'Rejected') {
    message = `Hello ${worker.name}! Your profile verification was not approved.\n\n` +
      `Please review your profile and documents, then resubmit for verification.\n` +
      `If you have questions, please contact support.`;
  } else {
    return { success: false, error: 'Invalid verification status' };
  }

  return await sendSMS(phoneNumber, message);
}

/**
 * Send notification when job is completed
 * @param {Object} customer - Customer user object
 * @param {Object} worker - Worker user object
 * @param {Object} request - Request object
 * @returns {Promise<Object>} - Result of SMS sending
 */
async function notifyJobCompleted(customer, worker, request) {
  if (!customer.phone) {
    return { success: false, error: 'Customer phone number not available' };
  }

  const phoneNumber = formatPhoneNumber(customer.phone);
  if (!phoneNumber) {
    return { success: false, error: 'Invalid customer phone number' };
  }

  const message = `Hello ${customer.name}! Your service request has been completed.\n\n` +
    `Service: ${request.service_type}\n` +
    `Worker: ${worker.name}\n\n` +
    `Please rate your experience in the app. Thank you!`;

  return await sendSMS(phoneNumber, message);
}

module.exports = {
  sendSMS,
  formatPhoneNumber,
  notifyWorkerAssigned,
  notifyCustomerWorkerAssigned,
  notifyAdminNewRequest,
  notifyWorkerVerification,
  notifyJobCompleted
};

