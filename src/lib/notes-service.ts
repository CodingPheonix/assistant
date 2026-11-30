import { ObjectId, type Collection, type Filter } from 'mongodb';
import { getMongoDb } from './db';
import type {
  NoteCategory,
  NoteDocument,
  NoteItem,
  NoteSource,
} from '@/types/note';

const VALID_CATEGORIES = new Set<NoteCategory>([
  'idea',
  'task',
  'reminder',
  'meeting',
  'personal',
  'general',
]);

let indexesEnsured = false;

async function getNotesCollection(): Promise<Collection<NoteDocument>> {
  const db = getMongoDb();
  const collection = db.collection<NoteDocument>('notes');

  if (!indexesEnsured) {
    indexesEnsured = true;
    await Promise.all([
      collection.createIndex({ userId: 1, isArchived: 1, isPinned: -1, updatedAt: -1 }),
      collection.createIndex({ userId: 1, category: 1 }),
    ]).catch(() => {
      indexesEnsured = false;
    });
  }

  return collection;
}

function normalizeCategory(raw?: string): NoteCategory {
  if (raw && VALID_CATEGORIES.has(raw as NoteCategory)) {
    return raw as NoteCategory;
  }
  return 'general';
}

function deriveTitle(message: string, title?: string): string {
  const cleanTitle = title?.trim();
  if (cleanTitle) return cleanTitle.slice(0, 80);
  const words = message.trim().split(/\s+/).slice(0, 6).join(' ');
  return words.length < message.trim().length ? `${words}...` : words;
}

function normalizeTags(tags?: string[]): string[] {
  if (!Array.isArray(tags)) return [];
  return Array.from(
    new Set(
      tags
        .map((t) => String(t).trim().toLowerCase())
        .filter((t) => t.length > 0)
    )
  ).slice(0, 8);
}

function toNoteItem(doc: NoteDocument): NoteItem {
  return {
    id: doc._id ? doc._id.toHexString() : '',
    userId: doc.userId,
    title: doc.title,
    message: doc.message,
    category: doc.category,
    tags: doc.tags,
    isPinned: doc.isPinned,
    isArchived: doc.isArchived,
    source: doc.source,
    createdAt: doc.createdAt.toISOString(),
    updatedAt: doc.updatedAt.toISOString(),
  };
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

async function resolveUserNote(
  collection: Collection<NoteDocument>,
  userId: string,
  noteId?: string,
  matchQuery?: string
): Promise<NoteDocument | null> {
  if (noteId && ObjectId.isValid(noteId)) {
    const byId = await collection.findOne({
      _id: new ObjectId(noteId),
      userId,
    });
    if (byId) return byId;
  }

  const trimmedQuery = matchQuery?.trim();
  if (trimmedQuery) {
    const regex = new RegExp(escapeRegex(trimmedQuery), 'i');
    return collection.findOne(
      {
        userId,
        isArchived: false,
        $or: [{ title: regex }, { message: regex }, { tags: regex }],
      },
      { sort: { updatedAt: -1 } }
    );
  }

  return collection.findOne(
    { userId, isArchived: false },
    { sort: { updatedAt: -1 } }
  );
}

export async function createNote(
  userId: string,
  input: {
    message: string;
    title?: string;
    category?: string;
    tags?: string[];
    isPinned?: boolean;
    source?: NoteSource;
  }
): Promise<NoteItem> {
  const message = input.message.trim();
  if (!message) {
    throw new Error('Note message cannot be empty.');
  }

  const collection = await getNotesCollection();
  const now = new Date();
  const doc: NoteDocument = {
    userId,
    title: deriveTitle(message, input.title),
    message,
    category: normalizeCategory(input.category),
    tags: normalizeTags(input.tags),
    isPinned: Boolean(input.isPinned),
    isArchived: false,
    source: input.source ?? 'web',
    createdAt: now,
    updatedAt: now,
  };

  const result = await collection.insertOne(doc);
  return toNoteItem({ ...doc, _id: result.insertedId });
}

export async function listNotes(
  userId: string,
  options?: {
    query?: string;
    category?: string;
    limit?: number;
  }
): Promise<NoteItem[]> {
  const collection = await getNotesCollection();
  const filter: Filter<NoteDocument> = {
    userId,
    isArchived: false,
  };

  if (options?.category && VALID_CATEGORIES.has(options.category as NoteCategory)) {
    filter.category = options.category as NoteCategory;
  }

  const q = options?.query?.trim();
  if (q) {
    const regex = new RegExp(escapeRegex(q), 'i');
    filter.$or = [{ title: regex }, { message: regex }, { tags: regex }];
  }

  const limit = Math.min(Math.max(options?.limit ?? 10, 1), 30);
  const docs = await collection
    .find(filter)
    .sort({ isPinned: -1, updatedAt: -1 })
    .limit(limit)
    .toArray();

  return docs.map(toNoteItem);
}

export async function updateNote(
  userId: string,
  input: {
    noteId?: string;
    matchQuery?: string;
    message?: string;
    title?: string;
    category?: string;
    tags?: string[];
    isPinned?: boolean;
  }
): Promise<NoteItem | null> {
  const collection = await getNotesCollection();
  const existing = await resolveUserNote(
    collection,
    userId,
    input.noteId,
    input.matchQuery
  );

  if (!existing?._id) {
    return null;
  }

  const updates: Partial<NoteDocument> = {
    updatedAt: new Date(),
  };

  if (typeof input.message === 'string' && input.message.trim()) {
    updates.message = input.message.trim();
    if (!input.title) {
      updates.title = deriveTitle(updates.message);
    }
  }
  if (typeof input.title === 'string' && input.title.trim()) {
    updates.title = input.title.trim().slice(0, 80);
  }
  if (typeof input.category === 'string') {
    updates.category = normalizeCategory(input.category);
  }
  if (Array.isArray(input.tags)) {
    updates.tags = normalizeTags(input.tags);
  }
  if (typeof input.isPinned === 'boolean') {
    updates.isPinned = input.isPinned;
  }

  const updated = await collection.findOneAndUpdate(
    { _id: existing._id, userId },
    { $set: updates },
    { returnDocument: 'after' }
  );

  return updated ? toNoteItem(updated) : null;
}

export async function deleteNote(
  userId: string,
  input: {
    noteId?: string;
    matchQuery?: string;
  }
): Promise<NoteItem | null> {
  const collection = await getNotesCollection();
  const existing = await resolveUserNote(
    collection,
    userId,
    input.noteId,
    input.matchQuery
  );

  if (!existing?._id) {
    return null;
  }

  const deleted = await collection.findOneAndDelete({
    _id: existing._id,
    userId,
  });

  return deleted ? toNoteItem(deleted) : null;
}
