import 'server-only';
import { createHash } from 'node:crypto';
import { NextResponse, type NextRequest } from 'next/server';
import { getServerEnv } from '@/lib/env';
import { RateLimit } from '@/lib/models/rate-limit';

const DEFAULT_ORIGINS = ['http://localhost:3000', 'http://127.0.0.1:3000', 'capacitor://localhost', 'https://localhost'];
export function isTrustedOrigin(req: NextRequest) {
  const origin = req.headers.get('origin');
  if (!origin) return false;
  try {
    if (new URL(origin).origin === req.nextUrl.origin) return true;
  } catch {
    return false;
  }
  const extra = getServerEnv().ALLOWED_ORIGINS.split(',').map(value => value.trim()).filter(Boolean);
  return [...DEFAULT_ORIGINS, ...extra].includes(origin);
}
export function corsHeaders(req: NextRequest): HeadersInit {
  const origin = req.headers.get('origin');
  if (!origin || !isTrustedOrigin(req)) return {};
  return { 'Access-Control-Allow-Origin': origin, 'Access-Control-Allow-Credentials': 'true', 'Access-Control-Allow-Methods': 'GET, POST, DELETE, OPTIONS', 'Access-Control-Allow-Headers': 'Content-Type, X-Device-Id, X-Device-Name, X-Device-Platform', Vary: 'Origin' };
}
export function optionsResponse(req: NextRequest) { return new NextResponse(null, { status: 204, headers: corsHeaders(req) }); }
export function apiResponse(req: NextRequest, data: unknown, status = 200) { return NextResponse.json(data, { status, headers: corsHeaders(req) }); }
export async function consumeRateLimit(key: string, limit: number, windowMs: number) {
  const now = new Date(), expiry = new Date(now.getTime() + windowMs);
  const record = await RateLimit.findOneAndUpdate({ key }, [{ $set: { count: { $cond: [{ $gt: ['$expiresAt', now] }, { $add: [{ $ifNull: ['$count', 0] }, 1] }, 1] }, expiresAt: { $cond: [{ $gt: ['$expiresAt', now] }, '$expiresAt', expiry] } } }], { upsert: true, new: true }).lean();
  return Boolean(record && record.count <= limit);
}
export function rateLimitKey(req: NextRequest, scope: string, identity: string) {
  const ip = req.headers.get('x-real-ip') ?? req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'unknown';
  return createHash('sha256').update([scope, ip, identity].join(':')).digest('hex');
}
export function getDeviceHeaders(req: NextRequest) {
  return { deviceId: req.headers.get('x-device-id') ?? undefined, name: (req.headers.get('x-device-name') ?? 'Personal device').slice(0, 80), platform: req.headers.get('x-device-platform') === 'android' ? 'android' as const : 'web' as const };
}
