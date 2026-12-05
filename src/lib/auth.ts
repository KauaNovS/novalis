import jwt, { type JwtPayload } from 'jsonwebtoken';
import { NextRequest } from 'next/server';
import { prisma } from '@/lib/prisma';

export const USER_SESSION_COOKIE = 'novalis_session';
export const PARTNER_SESSION_COOKIE = 'novalis_partner_session';
const DEFAULT_SESSION_SECONDS = 8 * 60 * 60;

export type AuthenticatedUser = {
  id: string;
  name: string;
  email: string;
  role: string;
  organizationId: string | null;
  teamId: string | null;
  phone: string | null;
  avatar: string | null;
};

export type AuthenticatedPartner = {
  id: string;
  name: string;
  email: string;
};

export function getJwtSecret(secretName = 'JWT_SECRET'): string {
  const value = process.env[secretName]?.trim();
  const normalized = value?.toLowerCase() || '';
  if (!value || value.length < 32 || /your[-_ ]?super|change[-_ ]?in[-_ ]?production|your[-_ ]?refresh/.test(normalized)) {
    throw new Error(`${secretName} ausente ou inválido`);
  }
  return value;
}

function readBearerToken(req: Request): string | null {
  const authorization = req.headers.get('authorization') || '';
  const match = authorization.match(/^Bearer\s+(.+)$/i);
  const token = match?.[1]?.trim();
  if (!token || token === 'null' || token === 'undefined') return null;
  return token;
}

function readCookie(req: Request, name: string): string | null {
  if (req instanceof NextRequest) return req.cookies.get(name)?.value || null;
  const cookies = req.headers.get('cookie') || '';
  const entry = cookies.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${name}=`));
  return entry ? decodeURIComponent(entry.slice(name.length + 1)) : null;
}

function readSessionToken(req: Request, cookieName: string): string | null {
  return readBearerToken(req) || readCookie(req, cookieName);
}

function verifyToken(token: string, secretName = 'JWT_SECRET'): JwtPayload | null {
  try {
    const decoded = jwt.verify(token, getJwtSecret(secretName), { algorithms: ['HS256'] });
    return typeof decoded === 'string' ? null : decoded;
  } catch {
    return null;
  }
}

export async function getUserFromRequest(req: Request): Promise<AuthenticatedUser | null> {
  const token = readSessionToken(req, USER_SESSION_COOKIE);
  if (!token) return null;
  const decoded = verifyToken(token);
  if (!decoded || typeof decoded.userId !== 'string') return null;

  try {
    return await prisma.user.findFirst({
      where: { id: decoded.userId, active: true },
      select: { id: true, name: true, email: true, role: true, organizationId: true, teamId: true, phone: true, avatar: true },
    });
  } catch {
    return null;
  }
}

export async function getPartnerFromRequest(req: Request): Promise<AuthenticatedPartner | null> {
  const token = readSessionToken(req, PARTNER_SESSION_COOKIE);
  if (!token) return null;
  const decoded = verifyToken(token);
  if (!decoded || typeof decoded.partnerId !== 'string') return null;

  try {
    return await prisma.partnerCompany.findFirst({
      where: { id: decoded.partnerId, active: true },
      select: { id: true, name: true, email: true },
    });
  } catch {
    return null;
  }
}

export function signUserToken(payload: { userId: string; email: string; role: string }): string {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: DEFAULT_SESSION_SECONDS, algorithm: 'HS256' });
}

export function signPartnerToken(payload: { partnerId: string; email: string }): string {
  return jwt.sign(payload, getJwtSecret(), { expiresIn: DEFAULT_SESSION_SECONDS, algorithm: 'HS256' });
}
