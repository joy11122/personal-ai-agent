import { NextResponse } from 'next/server';
import { connectToDatabase } from '@/lib/mongodb';

export const runtime = 'nodejs';

export async function GET() {
  try {
    await connectToDatabase();
    return NextResponse.json({ status: 'ready', database: 'connected', timestamp: new Date().toISOString() });
  } catch {
    return NextResponse.json({ status: 'not_ready', database: 'unavailable' }, { status: 503 });
  }
}
