import type { ObjectId } from 'mongodb';

export type NoteCategory =
  | 'idea'
  | 'task'
  | 'reminder'
  | 'meeting'
  | 'personal'
  | 'general';

export type NoteSource = 'voice-gemini' | 'voice-livekit' | 'web';

export interface NoteDocument {
  _id?: ObjectId;
  userId: string;
  title: string;
  message: string;
  category: NoteCategory;
  tags: string[];
  isPinned: boolean;
  isArchived: boolean;
  source: NoteSource;
  createdAt: Date;
  updatedAt: Date;
}

export interface NoteItem {
  id: string;
  userId: string;
  title: string;
  message: string;
  category: NoteCategory;
  tags: string[];
  isPinned: boolean;
  isArchived: boolean;
  source: NoteSource;
  createdAt: string;
  updatedAt: string;
}

export interface NotesState {
  status: 'idle' | 'open';
  notes: NoteItem[];
  highlightedId: string | null;
  banner: {
    action: 'created' | 'listed' | 'updated' | 'deleted';
    message: string;
  } | null;
}

export const INITIAL_NOTES_STATE: NotesState = {
  status: 'idle',
  notes: [],
  highlightedId: null,
  banner: null,
};
