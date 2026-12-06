import { createHmac, randomInt, timingSafeEqual } from 'node:crypto';
import { getJwtSecret } from '@/lib/auth';

export type IdentityChannel = 'EMAIL' | 'PHONE';

export function hasIdentityDeliveryConfig(): boolean {
  const emailReady = Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM);
  const phoneReady = Boolean(
    process.env.TWILIO_ACCOUNT_SID &&
    process.env.TWILIO_AUTH_TOKEN &&
    (process.env.TWILIO_MESSAGING_SERVICE_SID || process.env.TWILIO_FROM_NUMBER),
  );
  return emailReady && phoneReady;
}

export function createVerificationCode(): string {
  return randomInt(0, 1_000_000).toString().padStart(6, '0');
}

export function hashVerificationCode(userId: string, channel: string, code: string): string {
  return createHmac('sha256', getJwtSecret()).update(`${userId}:${channel}:${code}`).digest('hex');
}

export function matchesVerificationCode(userId: string, channel: string, code: string, expectedHash: string): boolean {
  const actual = Buffer.from(hashVerificationCode(userId, channel, code), 'hex');
  const expected = Buffer.from(expectedHash, 'hex');
  return actual.length === expected.length && timingSafeEqual(actual, expected);
}

export async function sendIdentityCode(channel: IdentityChannel, destination: string, code: string): Promise<boolean> {
  if (channel === 'EMAIL') {
    const apiKey = process.env.RESEND_API_KEY;
    const from = process.env.EMAIL_FROM;
    if (!apiKey || !from) return false;
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        from,
        to: [destination],
        subject: 'Confirme seu e-mail no NOVALIS',
        text: `Seu código de confirmação é ${code}. Ele expira em 10 minutos. Se você não solicitou este cadastro, ignore esta mensagem.`,
      }),
    });
    return response.ok;
  }

  const accountSid = process.env.TWILIO_ACCOUNT_SID;
  const authToken = process.env.TWILIO_AUTH_TOKEN;
  const messagingServiceSid = process.env.TWILIO_MESSAGING_SERVICE_SID;
  const from = process.env.TWILIO_FROM_NUMBER;
  if (!accountSid || !authToken || (!messagingServiceSid && !from)) return false;
  const fields = new URLSearchParams({ To: destination, Body: `Seu código de confirmação NOVALIS é ${code}. Ele expira em 10 minutos.` });
  if (messagingServiceSid) fields.set('MessagingServiceSid', messagingServiceSid);
  else fields.set('From', from!);
  const response = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${accountSid}/Messages.json`, {
    method: 'POST',
    headers: {
      Authorization: `Basic ${Buffer.from(`${accountSid}:${authToken}`).toString('base64')}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: fields,
  });
  return response.ok;
}
