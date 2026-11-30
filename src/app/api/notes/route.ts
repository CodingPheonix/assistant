import { NextRequest, NextResponse } from 'next/server';
import { requireVerifiedUser } from '@/lib/require-verified-user';
import {
  createNote,
  deleteNote,
  listNotes,
  updateNote,
} from '@/lib/notes-service';

export async function GET(req: NextRequest) {
  const authResult = await requireVerifiedUser();
  if (authResult.errorResponse) {
    return authResult.errorResponse;
  }

  try {
    const query = req.nextUrl.searchParams.get('query') ?? undefined;
    const category = req.nextUrl.searchParams.get('category') ?? undefined;
    const rawLimit = req.nextUrl.searchParams.get('limit');
    const limit = rawLimit ? Number(rawLimit) : undefined;

    const notes = await listNotes(authResult.user.id, {
      query,
      category,
      limit: Number.isFinite(limit) ? limit : undefined,
    });

    return NextResponse.json({ notes });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to load notes';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const authResult = await requireVerifiedUser();
  if (authResult.errorResponse) {
    return authResult.errorResponse;
  }

  try {
    const body = await req.json();
    const note = await createNote(authResult.user.id, {
      message: String(body?.message ?? ''),
      title: typeof body?.title === 'string' ? body.title : undefined,
      category: typeof body?.category === 'string' ? body.category : undefined,
      tags: Array.isArray(body?.tags) ? body.tags : undefined,
      isPinned: Boolean(body?.isPinned),
      source: body?.source === 'voice-livekit' ? 'voice-livekit' : 'voice-gemini',
    });

    const notes = await listNotes(authResult.user.id, { limit: 10 });
    return NextResponse.json({ note, notes }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to create note';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function PATCH(req: NextRequest) {
  const authResult = await requireVerifiedUser();
  if (authResult.errorResponse) {
    return authResult.errorResponse;
  }

  try {
    const body = await req.json();
    const note = await updateNote(authResult.user.id, {
      noteId: typeof body?.noteId === 'string' ? body.noteId : undefined,
      matchQuery:
        typeof body?.matchQuery === 'string' ? body.matchQuery : undefined,
      message: typeof body?.message === 'string' ? body.message : undefined,
      title: typeof body?.title === 'string' ? body.title : undefined,
      category: typeof body?.category === 'string' ? body.category : undefined,
      tags: Array.isArray(body?.tags) ? body.tags : undefined,
      isPinned:
        typeof body?.isPinned === 'boolean' ? body.isPinned : undefined,
    });

    if (!note) {
      return NextResponse.json(
        { error: 'No matching note found.' },
        { status: 404 }
      );
    }

    const notes = await listNotes(authResult.user.id, { limit: 10 });
    return NextResponse.json({ note, notes });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to update note';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

export async function DELETE(req: NextRequest) {
  const authResult = await requireVerifiedUser();
  if (authResult.errorResponse) {
    return authResult.errorResponse;
  }

  try {
    const body = await req.json().catch(() => ({}));
    const note = await deleteNote(authResult.user.id, {
      noteId: typeof body?.noteId === 'string' ? body.noteId : undefined,
      matchQuery:
        typeof body?.matchQuery === 'string' ? body.matchQuery : undefined,
    });

    if (!note) {
      return NextResponse.json(
        { error: 'No matching note found.' },
        { status: 404 }
      );
    }

    const notes = await listNotes(authResult.user.id, { limit: 10 });
    return NextResponse.json({ deletedNote: note, notes });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to delete note';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
