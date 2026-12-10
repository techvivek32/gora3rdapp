import { registerAs } from '@nestjs/config';

// SMS Indori DLT credentials + gateway config. All values come from .env.
export default registerAs('sms', () => ({
  // Full send-SMS endpoint of the gateway. May contain {mobile}, {message} or
  // {otp} placeholders; if it does, they are substituted and the URL is used
  // verbatim. If left blank, the OTP is logged to the server console instead of
  // being sent (useful for local development).
  apiUrl: process.env.SMS_API_URL || '',
  authKey: process.env.SMS_AUTH_KEY || '',
  senderId: process.env.SMS_SENDER_ID || 'GORAOT',
  templateId: process.env.SMS_TEMPLATE_ID || '',
  entityId: process.env.SMS_ENTITY_ID || '',
  route: process.env.SMS_ROUTE || '',
  // TESTING ONLY: when set, this code is accepted as a valid OTP for any number.
  // Leave blank in production.
  bypassOtp: process.env.SMS_BYPASS_OTP || '',
  // The one account set aside for Play Console / App Store review.
  //
  // That reviewer needs a login that works on the live app, which `bypassOtp`
  // above deliberately cannot give them: it matches ANY number, so it is
  // ignored in production. This pair is scoped to a single number instead —
  // that number accepts `demoOtp` in place of a texted code, and is never sent
  // an SMS. Because it is narrow, it stays active in production.
  //
  // Blank either value to switch the review login off without a deploy.
  demoMobile: process.env.DEMO_LOGIN_MOBILE || '',
  demoOtp: process.env.DEMO_LOGIN_OTP || '',
  // {#numeric#} (or {#otp#}) is replaced with the generated code.
  messageTemplate:
    process.env.SMS_MESSAGE_TEMPLATE ||
    'Your Gora Cabs OTP is {#numeric#}. It is valid for 5 minutes. Do not share it with anyone.',
}));
