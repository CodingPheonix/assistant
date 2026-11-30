'use client';

import type { ReactNode } from 'react';
import {
  CheckCircle2,
  Mic,
  Pin,
  Sparkles,
  StickyNote,
} from 'lucide-react';
import type { NotesState } from '@/types/note';
import type { AuraState } from './AuraVisualizer';

const CATEGORY_STYLES: Record<string, string> = {
  idea: 'border-sky-400/30 bg-sky-500/15 text-sky-300',
  task: 'border-amber-400/30 bg-amber-500/15 text-amber-300',
  reminder: 'border-purple-400/30 bg-purple-500/15 text-purple-300',
  meeting: 'border-cyan-400/30 bg-cyan-500/15 text-cyan-300',
  personal: 'border-pink-400/30 bg-pink-500/15 text-pink-300',
  general: 'border-slate-600/60 bg-slate-800/70 text-slate-300',
};

export default function NotesStage({
  notesState,
  auraState,
  extraAudioNode,
}: {
  notesState: NotesState;
  auraState: AuraState;
  extraAudioNode?: ReactNode;
}) {
  const visibleNotes = notesState.notes.slice(0, 4);
  const extraCount = Math.max(0, notesState.notes.length - visibleNotes.length);

  return (
    <div className="glass-panel relative flex h-full max-h-full w-full max-w-2xl flex-col justify-between overflow-hidden rounded-[2rem] p-4 sm:p-6">
      {extraAudioNode}

      {/* Top Header */}
      <div className="flex shrink-0 items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/25 bg-sky-500/10 px-3 py-1 text-xs font-semibold text-sky-300">
            <StickyNote className="h-3.5 w-3.5" />
            My Notes ({notesState.notes.length})
          </span>
          {extraCount > 0 && (
            <span className="rounded-full border border-slate-700/80 bg-slate-900/70 px-2.5 py-1 text-[11px] text-slate-300">
              +{extraCount} more
            </span>
          )}
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/20 bg-slate-900/75 px-2.5 py-1 text-[11px] font-medium text-sky-200">
          <span
            className={`h-2 w-2 rounded-full ${
              auraState === 'speaking'
                ? 'animate-pulse bg-emerald-400'
                : auraState === 'listening'
                  ? 'animate-pulse bg-sky-400'
                  : 'bg-amber-400'
            }`}
          />
          {auraState === 'speaking'
            ? 'Speaking'
            : auraState === 'thinking'
              ? 'Thinking'
              : 'Listening'}
        </span>
      </div>

      {/* Action Confirmation Banner */}
      {notesState.banner && (
        <div className="mt-2.5 flex shrink-0 items-center gap-2 rounded-xl border border-emerald-400/30 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-200">
          <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
          <span className="truncate font-medium">{notesState.banner.message}</span>
        </div>
      )}

      {/* Notes Grid (Single Screen, No Overflow) */}
      <div className="my-auto flex min-h-0 flex-1 flex-col justify-center py-2.5">
        {visibleNotes.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-sky-400/20 bg-slate-950/50 p-6 text-center">
            <Sparkles className="mb-2 h-7 w-7 text-sky-400" />
            <p className="text-sm font-semibold text-white">No notes yet</p>
            <p className="mt-1 text-xs text-slate-400">
              Say &ldquo;Make a note about...&rdquo; to save your first idea.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {visibleNotes.map((note) => {
              const isHighlighted = note.id === notesState.highlightedId;
              return (
                <div
                  key={note.id}
                  className={`flex flex-col justify-between rounded-2xl border p-3.5 transition ${
                    isHighlighted
                      ? 'border-sky-400/55 bg-sky-500/10 shadow-[0_0_24px_rgba(56,189,248,0.18)]'
                      : 'border-sky-400/15 bg-slate-950/70'
                  }`}
                >
                  <div>
                    <div className="mb-1.5 flex items-center justify-between gap-2">
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${
                          CATEGORY_STYLES[note.category] ??
                          CATEGORY_STYLES.general
                        }`}
                      >
                        {note.category}
                      </span>
                      {note.isPinned && (
                        <Pin className="h-3.5 w-3.5 text-amber-300" />
                      )}
                    </div>

                    <h3 className="truncate text-sm font-bold text-white">
                      {note.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-slate-300">
                      {note.message}
                    </p>
                  </div>

                  {note.tags.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {note.tags.slice(0, 3).map((tag) => (
                        <span
                          key={tag}
                          className="rounded-md bg-slate-800/80 px-1.5 py-0.5 text-[10px] text-sky-200/80"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Voice-Only Hint Footer */}
      <div className="flex shrink-0 items-center justify-center gap-2 border-t border-sky-400/10 pt-2.5 text-[11px] text-slate-400 sm:text-xs">
        <Mic className="h-3.5 w-3.5 text-sky-400" />
        <span>
          Voice only · Say &ldquo;add a note&rdquo;, &ldquo;update note&rdquo;,
          &ldquo;delete note&rdquo;, or &ldquo;close notes&rdquo;
        </span>
      </div>
    </div>
  );
}
