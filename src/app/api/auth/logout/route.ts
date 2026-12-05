import { NextResponse } from 'next/server';
import { PARTNER_SESSION_COOKIE, USER_SESSION_COOKIE } from '@/lib/auth';

export async function POST() {
  const response = NextResponse.json({ success: true });
  for (const name of [USER_SESSION_COOKIE, PARTNER_SESSION_COOKIE]) {
    response.cookies.set(name, '', { httpOnly: true, secure: process.env.NODE_ENV === 'production', sameSite: 'lax', path: '/', maxAge: 0 });
  }
  return response;
}
