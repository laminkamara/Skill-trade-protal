# Twilio SMS Setup Guide

This guide will help you set up Twilio SMS notifications for the Skill Trade Portal.

## Prerequisites

1. A Twilio account (sign up at https://www.twilio.com/try-twilio)
2. A verified phone number in Twilio (for testing)
3. Twilio Account SID and Auth Token

## Step 1: Create a Twilio Account

1. Go to https://www.twilio.com/try-twilio
2. Sign up for a free account
3. Verify your email and phone number

## Step 2: Get Your Twilio Credentials

1. Log in to your Twilio Console: https://console.twilio.com/
2. From the dashboard, you'll see:
   - **Account SID**: Found in the top right of the dashboard
   - **Auth Token**: Click "Show" next to Auth Token to reveal it
   - **Phone Number**: Go to Phone Numbers > Manage > Active numbers

## Step 3: Get a Twilio Phone Number

1. In the Twilio Console, go to **Phone Numbers** > **Manage** > **Buy a number**
2. Choose a number with SMS capabilities
3. Select your country and area code
4. Complete the purchase (free trial accounts get a number for free)

## Step 4: Configure Your Backend

1. Open your `.env` file in the `backend` directory
2. Add the following variables:

```env
TWILIO_ACCOUNT_SID=your_account_sid_here
TWILIO_AUTH_TOKEN=your_auth_token_here
TWILIO_PHONE_NUMBER=+1234567890
```

**Important Notes:**
- Replace `your_account_sid_here` with your actual Account SID
- Replace `your_auth_token_here` with your actual Auth Token
- Replace `+1234567890` with your Twilio phone number (must include + and country code)
- The phone number must be in E.164 format: `+[country code][number]`
  - Example: `+1234567890` (US), `+447911123456` (UK)

## Step 5: Verify Phone Numbers (For Testing)

If you're using a Twilio trial account, you need to verify recipient phone numbers:

1. Go to **Phone Numbers** > **Manage** > **Verified Caller IDs**
2. Click **Add a new Caller ID**
3. Enter the phone number you want to send SMS to
4. Verify it using the code sent via SMS or call

**Note:** In production, you can send SMS to any number without verification.

## Step 6: Test SMS Notifications

1. Make sure your backend server is running
2. Assign a worker to a customer request through the admin dashboard
3. Check the backend console logs for SMS sending status
4. Both the worker and customer should receive SMS notifications

## SMS Notification Features

The system sends SMS notifications for:

1. **Worker Assignment** - When admin assigns a worker to a customer request
   - Worker receives: Job assignment details
   - Customer receives: Worker assignment confirmation

2. **New Request** - When a customer creates a new service request
   - Admin receives: New request notification

3. **Worker Verification** - When admin verifies/rejects a worker
   - Worker receives: Verification status update

4. **Job Completion** - When a worker marks a job as complete
   - Customer receives: Job completion notification

## Phone Number Format

The system automatically formats phone numbers to E.164 format:
- **10 digits** → Assumes US (+1) → `+1XXXXXXXXXX`
- **11 digits starting with 1** → Assumes US → `+1XXXXXXXXXX`
- **Already has +** → Validates and uses as-is
- **Other formats** → Attempts to format correctly

**Best Practice:** Store phone numbers in E.164 format in your database (e.g., `+1234567890`)

## Troubleshooting

### SMS Not Sending

1. **Check Twilio Credentials**
   - Verify your Account SID and Auth Token are correct
   - Make sure there are no extra spaces in your `.env` file

2. **Check Phone Number Format**
   - Phone numbers must be in E.164 format: `+[country code][number]`
   - Check backend logs for formatting errors

3. **Check Twilio Console**
   - Go to **Monitor** > **Logs** > **Messaging** in Twilio Console
   - Look for error messages or failed attempts

4. **Check Trial Account Limits**
   - Trial accounts can only send SMS to verified numbers
   - Upgrade to a paid account to send to any number

5. **Check Account Balance**
   - Ensure your Twilio account has sufficient balance
   - Go to **Billing** in Twilio Console to check

### Common Errors

- **"Invalid phone number format"**: Phone number is not in E.164 format
- **"Twilio not configured"**: Missing environment variables in `.env`
- **"Unauthorized"**: Incorrect Account SID or Auth Token
- **"The number +1XXXXXXXXXX is unverified"**: Using trial account, need to verify number

## Production Considerations

1. **Upgrade Twilio Account**: Trial accounts have limitations
2. **Set Up Webhooks**: For delivery status updates
3. **Monitor Usage**: Set up alerts for SMS usage
4. **Rate Limiting**: Implement rate limiting to prevent abuse
5. **Error Handling**: The system handles SMS failures gracefully - requests won't fail if SMS fails

## Support

- Twilio Documentation: https://www.twilio.com/docs
- Twilio Support: https://support.twilio.com/
- Twilio Console: https://console.twilio.com/

## Cost Information

- **Trial Account**: Free credits for testing
- **Pay-as-you-go**: ~$0.0075 per SMS in the US
- **Volume Discounts**: Available for high-volume usage

Check current pricing at: https://www.twilio.com/sms/pricing

