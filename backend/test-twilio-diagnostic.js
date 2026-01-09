/**
 * Twilio Diagnostic Test
 * This script provides detailed diagnostics for Twilio configuration issues
 */

require('dotenv').config();

console.log('\n🔍 Twilio Configuration Diagnostics\n');
console.log('='.repeat(60));

// Check environment variables
console.log('\n📋 Environment Variables:');
console.log('-'.repeat(60));

const accountSid = process.env.TWILIO_ACCOUNT_SID;
const authToken = process.env.TWILIO_AUTH_TOKEN;
const messagingServiceSid = process.env.TWILIO_MESSAGING_SERVICE_SID;
const phoneNumber = process.env.TWILIO_PHONE_NUMBER;
const testPhone = process.env.TEST_PHONE_NUMBER || '+23278786633';

console.log(`TWILIO_ACCOUNT_SID: ${accountSid ? `✅ ${accountSid.substring(0, 15)}...` : '❌ Missing'}`);
console.log(`  Length: ${accountSid ? accountSid.length : 0} characters`);
console.log(`  Starts with AC: ${accountSid ? accountSid.startsWith('AC') : false}`);

console.log(`\nTWILIO_AUTH_TOKEN: ${authToken ? `✅ ${authToken.substring(0, 10)}...` : '❌ Missing'}`);
console.log(`  Length: ${authToken ? authToken.length : 0} characters`);

console.log(`\nTWILIO_MESSAGING_SERVICE_SID: ${messagingServiceSid ? `✅ ${messagingServiceSid}` : '❌ Missing'}`);
console.log(`  Starts with MG: ${messagingServiceSid ? messagingServiceSid.startsWith('MG') : false}`);

console.log(`\nTWILIO_PHONE_NUMBER: ${phoneNumber ? `✅ ${phoneNumber}` : '⚠️  Not set'}`);

console.log(`\nTEST_PHONE_NUMBER: ${testPhone ? `✅ ${testPhone}` : '❌ Missing'}`);

// Validate Account SID format
console.log('\n📋 Validation:');
console.log('-'.repeat(60));

if (accountSid) {
  if (!accountSid.startsWith('AC')) {
    console.log('❌ ERROR: TWILIO_ACCOUNT_SID must start with "AC"');
    console.log(`   Current value starts with: "${accountSid.substring(0, 2)}"`);
  } else if (accountSid.length !== 34) {
    console.log(`⚠️  WARNING: Account SID should be 34 characters, got ${accountSid.length}`);
  } else {
    console.log('✅ Account SID format is correct');
  }
} else {
  console.log('❌ ERROR: TWILIO_ACCOUNT_SID is missing');
}

if (authToken) {
  if (authToken.length !== 32) {
    console.log(`⚠️  WARNING: Auth Token should be 32 characters, got ${authToken.length}`);
  } else {
    console.log('✅ Auth Token length is correct');
  }
} else {
  console.log('❌ ERROR: TWILIO_AUTH_TOKEN is missing');
}

if (messagingServiceSid) {
  if (!messagingServiceSid.startsWith('MG')) {
    console.log('❌ ERROR: TWILIO_MESSAGING_SERVICE_SID must start with "MG"');
  } else {
    console.log('✅ Messaging Service SID format is correct');
  }
} else {
  console.log('⚠️  WARNING: TWILIO_MESSAGING_SERVICE_SID is not set (optional if using phone number)');
}

// Test phone number formatting
console.log('\n📋 Phone Number Formatting Test:');
console.log('-'.repeat(60));

const { formatPhoneNumber } = require('./utils/smsService');

const formattedTest = formatPhoneNumber(testPhone);
console.log(`Test number "${testPhone}" → ${formattedTest ? `✅ ${formattedTest}` : '❌ Invalid'}`);

if (!formattedTest) {
  console.log('\n❌ ERROR: Test phone number is invalid!');
  console.log('   Phone numbers must be in E.164 format: +[country code][number]');
  console.log('   Example: +23278786633 (Sierra Leone)');
}

// Test Twilio client initialization
console.log('\n📋 Twilio Client Test:');
console.log('-'.repeat(60));

if (accountSid && authToken) {
  try {
    const twilio = require('twilio');
    const testClient = twilio(accountSid, authToken);
    console.log('✅ Twilio client initialized successfully');
    
    // Try to fetch account info (this will verify credentials)
    console.log('\n🔐 Testing authentication...');
    testClient.api.accounts(accountSid)
      .fetch()
      .then(account => {
        console.log('✅ Authentication successful!');
        console.log(`   Account Name: ${account.friendlyName || 'N/A'}`);
        console.log(`   Account Status: ${account.status || 'N/A'}`);
      })
      .catch(error => {
        console.log('❌ Authentication failed!');
        console.log(`   Error Code: ${error.code || 'Unknown'}`);
        console.log(`   Error Message: ${error.message || 'Unknown'}`);
        console.log(`   Status: ${error.status || 'Unknown'}`);
        
        if (error.code === 20003) {
          console.log('\n💡 This error means:');
          console.log('   - Your Account SID or Auth Token is incorrect');
          console.log('   - The credentials don\'t match');
          console.log('   - Your Auth Token might have been regenerated');
          console.log('\n📝 How to fix:');
          console.log('   1. Go to: https://console.twilio.com/');
          console.log('   2. Check your Account SID (starts with AC)');
          console.log('   3. Click "Show" next to Auth Token to reveal it');
          console.log('   4. Update your .env file with the correct values');
        }
      });
  } catch (error) {
    console.log('❌ Failed to initialize Twilio client');
    console.log(`   Error: ${error.message}`);
  }
} else {
  console.log('❌ Cannot test Twilio client - missing credentials');
}

console.log('\n' + '='.repeat(60));
console.log('\n✅ Diagnostic complete!\n');

