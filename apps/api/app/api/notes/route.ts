import { NextRequest } from 'next/server';
import { apiResponse, optionsResponse } from '@/lib/auth/security';
import { getAuthenticatedSession } from '@/lib/auth/session';
import { Note } from '@/lib/models/note';
import { connectToDatabase } from '@/lib/mongodb';

export const runtime = 'nodejs';
export function OPTIONS(req: NextRequest) { return optionsResponse(req); }
export async function GET(req: NextRequest) {
  const session = await getAuthenticatedSession();
  if (!session) return apiResponse(req, { error: 'Authentication required.' }, 401);
  try {
    await connectToDatabase();
    const notes = await Note.find({ userId: session.user.id }).sort({ createdAt: -1 }).limit(30).select('title content createdAt').lean();
    return apiResponse(req, { notes: notes.map(note => ({ id: String(note._id), title: note.title, content: note.content, createdAt: note.createdAt })) });
  } catch {
    return apiResponse(req, { error: 'Unable to load your notes.' }, 500);
  }
}
