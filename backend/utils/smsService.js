const twilio = require('twilio');
require('dotenv').config();

// Initialize Twilio client only if credentials are available
let client = null;
const TWILIO_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID;
const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN;
const TWILIO_PHONE_NUMBER = process.env.TWILIO_PHONE_NUMBER;
const TWILIO_MESSAGING_SERVICE_SID = process.env.TWILIO_MESSAGING_SERVICE_SID;

// Initialize client only if credentials are present
if (TWILIO_ACCOUNT_SID && TWILIO_AUTH_TOKEN) {
  try {
    client = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);
  } catch (error) {
    console.warn('Failed to initialize Twilio client:', error.message);
  }
}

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
    if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN) {
      console.error('Twilio credentials not configured. Please set TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN in .env file');
      return { success: false, error: 'Twilio not configured' };
    }

    // Initialize client if not already initialized
    if (!client) {
      try {
        client = twilio(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);
      } catch (error) {
        console.error('Failed to initialize Twilio client:', error.message);
        return { success: false, error: 'Failed to initialize Twilio client' };
      }
    }

    // Use Messaging Service SID if available, otherwise use phone number
    const messageOptions = {
      body: message,
      to: phoneNumber
    };

    if (TWILIO_MESSAGING_SERVICE_SID) {
      messageOptions.messagingServiceSid = TWILIO_MESSAGING_SERVICE_SID;
    } else if (TWILIO_PHONE_NUMBER) {
      messageOptions.from = TWILIO_PHONE_NUMBER;
    } else {
      console.error('Either TWILIO_MESSAGING_SERVICE_SID or TWILIO_PHONE_NUMBER must be set in .env file');
      return { success: false, error: 'Twilio sender not configured' };
    }

    const messageResult = await client.messages.create(messageOptions);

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
 * @returns {string|null} - Phone number in E.164 format or null if invalid
 */
function formatPhoneNumber(phoneNumber) {
  if (!phoneNumber) return null;
  
  // Remove all non-digit characters except +
  let cleaned = phoneNumber.trim();
  
  // If it already starts with +, validate it
  if (cleaned.startsWith('+')) {
    // Remove + and validate
    const digits = cleaned.substring(1).replace(/\D/g, '');
    if (digits.length >= 10 && digits.length <= 15) {
      return '+' + digits;
    }
    return null;
  }
  
  // Remove all non-digit characters
  const digits = cleaned.replace(/\D/g, '');
  
  // Validate length
  if (digits.length < 10 || digits.length > 15) {
    console.warn(`Invalid phone number length: ${digits.length} digits`);
    return null;
  }
  
  // If it's 10 digits, assume US (+1)
  // If it's 11 digits and starts with 1, assume US (+1)
  if (digits.length === 10) {
    return '+1' + digits;
  } else if (digits.length === 11 && digits.startsWith('1')) {
    return '+' + digits;
  } else if (digits.length > 10) {
    // Assume it already has country code
    return '+' + digits;
  }
  
  // Default: assume US if 10 digits
  return '+1' + digits;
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
    console.warn(`Worker ${worker.id} (${worker.name}) does not have a phone number`);
    return { success: false, error: 'Worker phone number not available' };
  }

  const phoneNumber = formatPhoneNumber(worker.phone);
  if (!phoneNumber) {
    console.error(`Invalid worker phone number format: ${worker.phone}`);
    return { success: false, error: 'Invalid worker phone number format' };
  }

  // Format date for better readability
  const formattedDate = request.date ? new Date(request.date).toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  }) : request.date;

  const message = `🔔 New Job Assignment!\n\n` +
    `Hello ${worker.name},\n\n` +
    `You have been assigned to a new service request:\n\n` +
    `📋 Service: ${request.service_type || 'Service Request'}\n` +
    `📅 Date: ${formattedDate}\n` +
    `${request.time ? `⏰ Time: ${request.time}\n` : ''}` +
    `📍 Location: ${request.location || 'See app for details'}\n` +
    `👤 Customer: ${customer?.name || 'Customer'}\n\n` +
    `Please check your dashboard in the app for full details and to contact the customer.\n\n` +
    `Thank you!`;

  console.log(`📱 Sending SMS to worker ${worker.name} at ${phoneNumber}`);
  const result = await sendSMS(phoneNumber, message);
  
  if (result.success) {
    console.log(`✅ SMS sent successfully to worker ${worker.name}`);
  } else {
    console.error(`❌ Failed to send SMS to worker ${worker.name}:`, result.error);
  }
  
  return result;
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
    console.warn(`Customer ${customer.id} (${customer.name}) does not have a phone number`);
    return { success: false, error: 'Customer phone number not available' };
  }

  const phoneNumber = formatPhoneNumber(customer.phone);
  if (!phoneNumber) {
    console.error(`Invalid customer phone number format: ${customer.phone}`);
    return { success: false, error: 'Invalid customer phone number format' };
  }

  // Format date for better readability
  const formattedDate = request.date ? new Date(request.date).toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  }) : request.date;

  const message = `✅ Worker Assigned!\n\n` +
    `Hello ${customer.name},\n\n` +
    `Great news! A worker has been assigned to your service request:\n\n` +
    `📋 Service: ${request.service_type || 'Service Request'}\n` +
    `👷 Worker: ${worker.name}\n` +
    `📅 Date: ${formattedDate}\n` +
    `${request.time ? `⏰ Time: ${request.time}\n` : ''}\n` +
    `You can now communicate with ${worker.name} directly through the app.\n\n` +
    `Open the app to view details and start chatting!`;

  console.log(`📱 Sending SMS to customer ${customer.name} at ${phoneNumber}`);
  const result = await sendSMS(phoneNumber, message);
  
  if (result.success) {
    console.log(`✅ SMS sent successfully to customer ${customer.name}`);
  } else {
    console.error(`❌ Failed to send SMS to customer ${customer.name}:`, result.error);
  }
  
  return result;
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

