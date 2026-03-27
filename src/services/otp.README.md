# WhatsApp OTP Verification Flow

This module handles mobile number verification using WhatsApp OTP.

## Current Implementation (Demo Mode)

For development and testing purposes, the system currently uses a mock implementation:

- OTP is generated randomly (6 digits)
- OTP is displayed in a toast notification at the top of the screen
- OTP is valid for 5 minutes
- Default test OTP: `123456` (always works in demo mode)

## Production Integration

To integrate with a real WhatsApp API provider (like Twilio, MessageBird, or Meta Business API), update the `otp.service.ts` file:

### 1. Backend Endpoints Required

Your backend should implement these endpoints:

#### POST `/otp/send`
Request:
```json
{
  "mobile": "+919876543210",
  "channel": "whatsapp"
}
```

Response:
```json
{
  "success": true,
  "message": "OTP sent successfully",
  "requestId": "req_123456789"
}
```

#### POST `/otp/verify`
Request:
```json
{
  "mobile": "+919876543210",
  "otp": "123456",
  "requestId": "req_123456789"
}
```

Response:
```json
{
  "success": true,
  "verified": true,
  "message": "Mobile number verified successfully"
}
```

### 2. WhatsApp API Providers

#### Option 1: Twilio WhatsApp API
```typescript
// Example integration with Twilio
const sendWhatsAppOtp = async (mobile: string, otp: string) => {
  const twilio = require('twilio')(accountSid, authToken);
  
  await twilio.messages.create({
    from: 'whatsapp:+14155238886', // Twilio WhatsApp number
    to: `whatsapp:${mobile}`,
    body: `Your MyNotice Alert verification code is: ${otp}. Valid for 5 minutes.`
  });
};
```

#### Option 2: Meta Business API (Official WhatsApp Business)
- Requires WhatsApp Business Account
- Uses Message Templates for OTP
- More reliable but requires Meta approval

#### Option 3: MessageBird
- Supports both SMS and WhatsApp
- Easy integration with Indian numbers

### 3. Security Considerations

1. **Rate Limiting**: Implement rate limiting on OTP requests (max 3 attempts per hour)
2. **OTP Expiry**: OTP should expire after 5-10 minutes
3. **Secure Storage**: Store OTPs hashed in database, not plain text
4. **Request ID**: Use unique request IDs to prevent replay attacks
5. **IP Restriction**: Consider IP-based rate limiting

### 4. Environment Configuration

Add these environment variables:

```env
# Backend API URL
VITE_API_URL=https://api.mynoticealert.com/api

# For backend integration
WHATSAPP_PROVIDER=twilio  # or 'meta', 'messagebird'
TWILIO_ACCOUNT_SID=your_account_sid
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_WHATSAPP_NUMBER=+14155238886
```

### 5. Flow Diagram

```
User enters mobile → Clicks Verify → API sends OTP via WhatsApp
                                          ↓
                              User receives WhatsApp message
                                          ↓
User enters OTP → Clicks Verify → API validates → Verified ✓
```

## Testing

### Test Cases

1. **Valid Mobile Number**
   - Enter: 9876543210
   - Expected: OTP sent, toast appears with OTP

2. **Invalid Mobile Number**
   - Enter: 1234567890 (starts with 1)
   - Expected: Validation error

3. **Incorrect OTP**
   - Enter: 000000
   - Expected: Error message "Invalid OTP"

4. **Expired OTP**
   - Wait 5+ minutes after receiving OTP
   - Enter: Original OTP
   - Expected: Error message "OTP expired"

5. **Resend OTP**
   - Click "Resend" button after 60 seconds
   - Expected: New OTP sent, timer resets

### Demo Mode Features

- Console logs show the OTP for easy testing
- Toast notification displays the OTP
- Test OTP "123456" always works
- No actual WhatsApp messages sent

## Migration to Production

1. Update backend to implement `/otp/send` and `/otp/verify` endpoints
2. Configure WhatsApp Business API credentials
3. Update `config.isDevelopment` checks in `otp.service.ts`
4. Remove or disable `getDemoOtp` function
5. Test with real WhatsApp numbers
6. Implement proper error handling and logging

## Files Modified

1. `src/services/otp.service.ts` - New file with OTP logic
2. `src/pages/checkout/UserInfoStep.tsx` - Updated to use OTP service

## Support

For questions or issues with the OTP integration, contact the development team.
