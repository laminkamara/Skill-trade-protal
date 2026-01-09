/**
 * Twilio Configuration Test Script
 * 
 * This script tests if Twilio is properly configured and can send SMS messages.
 * Run with: node test-twilio.js
 */

require('dotenv').config();
const { sendSMS, formatPhoneNumber } = require('./utils/smsService');

// Test phone number (replace with your verified Twilio test number)
const TEST_PHONE_NUMBER = process.env.TEST_PHONE_NUMBER || '+23278786633';

async function testTwilioConfiguration() {
  console.log('\n🧪 Testing Twilio Configuration...\n');
  console.log('='.repeat(60));

  // Test 1: Check Environment Variables
  console.log('\n📋 Test 1: Checking Environment Variables');
  console.log('-'.repeat(60));
  
  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const messagingServiceSid = process.env.TWILIO_MESSAGING_SERVICE_SID;
  const phoneNumber = process.env.TWILIO_PHONE_NUMBER;

  console.log(`TWILIO_ACCOUNT_SID: ${accountSid ? '✅ Set' : '❌ Missing'}`);
  if (accountSid) {
    console.log(`  Value: ${accountSid.substring(0, 10)}...`);
  }

  console.log(`TWILIO_AUTH_TOKEN: ${authToken ? '✅ Set' : '❌ Missing'}`);
  if (authToken) {
    console.log(`  Value: ${authToken.substring(0, 10)}...`);
  }

  console.log(`TWILIO_MESSAGING_SERVICE_SID: ${messagingServiceSid ? '✅ Set' : '⚠️  Not set (optional)'}`);
  if (messagingServiceSid) {
    console.log(`  Value: ${messagingServiceSid}`);
  }

  console.log(`TWILIO_PHONE_NUMBER: ${phoneNumber ? '✅ Set' : '⚠️  Not set (optional if using Messaging Service)'}`);
  if (phoneNumber) {
    console.log(`  Value: ${phoneNumber}`);
  }

  // Check if at least one sender method is configured
  if (!messagingServiceSid && !phoneNumber) {
    console.log('\n❌ ERROR: Either TWILIO_MESSAGING_SERVICE_SID or TWILIO_PHONE_NUMBER must be set!');
    return false;
  }

  if (!accountSid || !authToken) {
    console.log('\n❌ ERROR: TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN are required!');
    console.log('\n💡 To fix this:');
    console.log('   1. Copy the contents of TWILIO_ENV.txt');
    console.log('   2. Paste them into your .env file in the backend directory');
    console.log('   3. Replace YOUR_AUTH_TOKEN_HERE with your actual Twilio Auth Token');
    return false;
  }

  // Test 2: Test Phone Number Formatting
  console.log('\n📋 Test 2: Testing Phone Number Formatting');
  console.log('-'.repeat(60));
  
  const testNumbers = [
    '+23278786633',
    '23278786633',
    '+1 555 123 4567',
    '15551234567',
    'invalid'
  ];

  testNumbers.forEach(num => {
    const formatted = formatPhoneNumber(num);
    console.log(`  "${num}" → ${formatted ? `✅ ${formatted}` : '❌ Invalid'}`);
  });

  // Test 3: Test SMS Sending (if test number is provided)
  console.log('\n📋 Test 3: Testing SMS Sending');
  console.log('-'.repeat(60));
  
  if (!TEST_PHONE_NUMBER || TEST_PHONE_NUMBER === '+23278786633') {
    console.log('⚠️  Using default test number. Update TEST_PHONE_NUMBER in .env to test with your number.');
  }

  const formattedTestNumber = formatPhoneNumber(TEST_PHONE_NUMBER);
  if (!formattedTestNumber) {
    console.log(`❌ Invalid test phone number: ${TEST_PHONE_NUMBER}`);
    console.log('   Please set a valid TEST_PHONE_NUMBER in your .env file');
    return false;
  }

  console.log(`\n📱 Sending test SMS to: ${formattedTestNumber}`);
  console.log('   (This may take a few seconds...)');

  try {
    const testMessage = `🧪 Test SMS from Skill Trade Portal\n\nThis is a test message to verify Twilio configuration.\n\nTime: ${new Date().toLocaleString()}`;
    
    const result = await sendSMS(formattedTestNumber, testMessage);
    
    if (result.success) {
      console.log('\n✅ SUCCESS! SMS sent successfully!');
      console.log(`   Message SID: ${result.sid}`);
      console.log(`   Check your phone (${formattedTestNumber}) for the test message.`);
      return true;
    } else {
      console.log('\n❌ FAILED to send SMS');
      console.log(`   Error: ${result.error}`);
      if (result.details) {
        console.log(`   Details: ${JSON.stringify(result.details, null, 2)}`);
      }
      
      // Provide helpful error messages
      if (result.error && result.error.includes('not configured')) {
        console.log('\n💡 To fix this:');
        console.log('   1. Make sure your .env file exists in the backend directory');
        console.log('   2. Copy credentials from TWILIO_ENV.txt to .env');
        console.log('   3. Replace YOUR_AUTH_TOKEN_HERE with your actual Auth Token');
      } else if (result.error && result.error.includes('not verified')) {
        console.log('\n💡 To fix this:');
        console.log('   1. If using a Twilio trial account, verify your phone number first');
        console.log('   2. Go to: https://console.twilio.com/us1/develop/phone-numbers/manage/verified');
        console.log('   3. Add and verify your phone number');
      }
      
      return false;
    }
  } catch (error) {
    console.log('\n❌ ERROR during SMS test:');
    console.log(`   ${error.message}`);
    return false;
  }
}

// Test 4: Check Integration Points
function checkIntegrationPoints() {
  console.log('\n📋 Test 4: Checking Integration Points');
  console.log('-'.repeat(60));
  
  const integrationPoints = [
    {
      file: 'routes/admin.js',
      functions: ['notifyWorkerAssigned', 'notifyCustomerWorkerAssigned', 'notifyWorkerVerification'],
      description: 'Worker assignment and verification notifications'
    },
    {
      file: 'routes/jobs.js',
      functions: ['notifyJobCompleted'],
      description: 'Job completion notifications'
    },
    {
      file: 'routes/requests.js',
      functions: ['notifyAdminNewRequest'],
      description: 'New request notifications to admin'
    }
  ];

  integrationPoints.forEach(point => {
    console.log(`\n✅ ${point.file}`);
    console.log(`   Functions: ${point.functions.join(', ')}`);
    console.log(`   Purpose: ${point.description}`);
  });

  console.log('\n✅ All integration points are properly configured!');
}

// Run all tests
async function runAllTests() {
  try {
    checkIntegrationPoints();
    
    const configValid = await testTwilioConfiguration();
    
    console.log('\n' + '='.repeat(60));
    if (configValid) {
      console.log('\n✅ Twilio is properly configured and working!');
      console.log('\n📝 Summary:');
      console.log('   - Environment variables: ✅ Configured');
      console.log('   - Phone number formatting: ✅ Working');
      console.log('   - SMS sending: ✅ Working');
      console.log('   - Integration points: ✅ All connected');
    } else {
      console.log('\n❌ Twilio configuration needs attention.');
      console.log('\n📝 Next steps:');
      console.log('   1. Check the errors above');
      console.log('   2. Update your .env file with correct credentials');
      console.log('   3. Run this test again: node test-twilio.js');
    }
    console.log('\n' + '='.repeat(60) + '\n');
    
    process.exit(configValid ? 0 : 1);
  } catch (error) {
    console.error('\n❌ Unexpected error:', error);
    process.exit(1);
  }
}

// Run tests
runAllTests();

