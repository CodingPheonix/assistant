'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { GeminiLive, type LiveTool } from '@codingpheonix/gemini-live-wrapper';
import VoiceStage from './VoiceStage';
import type { AuraState } from './AuraVisualizer';
import {
  INITIAL_QUIZ_STATE,
  type QuizCategory,
  type QuizQuestion,
  type QuizState,
} from '@/types/quiz';
import {
  INITIAL_NOTES_STATE,
  type NoteItem,
  type NotesState,
} from '@/types/note';
import {
  applyEndQuiz,
  applyShowOptions,
  applySubmitAnswer,
  createActiveQuizState,
} from '@/lib/quiz-controller';
import { ASSISTANT_INSTRUCTIONS } from '@/lib/assistant-instructions';

const MIC_CONSTRAINTS: MediaStreamConstraints = {
  audio: {
    echoCancellation: true,
    noiseSuppression: true,
    autoGainControl: true,
    sampleRate: 16000,
    channelCount: 1,
  },
};

export default function GeminiLiveVoiceAgent({
  userName,
}: {
  userName?: string | null;
}) {
  const [status, setStatus] = useState<string>('Idle');
  const [isConnected, setIsConnected] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isMicEnabled, setIsMicEnabled] = useState(false);
  const [volume, setVolume] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [quizState, setQuizState] = useState<QuizState>(INITIAL_QUIZ_STATE);
  const [notesState, setNotesState] = useState<NotesState>(INITIAL_NOTES_STATE);

  const clientRef = useRef<GeminiLive | null>(null);
  const quizStateRef = useRef<QuizState>(INITIAL_QUIZ_STATE);

  const updateQuizState = useCallback((next: QuizState) => {
    quizStateRef.current = next;
    setQuizState(next);
  }, []);

  const cleanup = useCallback(() => {
    if (clientRef.current) {
      clientRef.current.disconnect();
      clientRef.current = null;
    }
    setIsConnected(false);
    setIsConnecting(false);
    setIsMicEnabled(false);
    setVolume(0);
    setStatus('Disconnected');
    updateQuizState(INITIAL_QUIZ_STATE);
    setNotesState(INITIAL_NOTES_STATE);
  }, [updateQuizState]);

  useEffect(() => {
    return () => {
      clientRef.current?.disconnect();
      clientRef.current = null;
    };
  }, []);

  const startMic = useCallback(async (client: GeminiLive) => {
    const audioStream = await navigator.mediaDevices.getUserMedia(MIC_CONSTRAINTS);
    await client.startRecording(audioStream, (vol) => {
      setVolume(vol);
    });
    setIsMicEnabled(true);
  }, []);

  const buildTools = useCallback((): LiveTool[] => {
    return [
      {
        name: 'start_quiz',
        description:
          'Starts a 5-question visual Indian destination quiz using Tavily clues and destination photos.',
        parameters: {
          category: {
            type: 'string',
            enum: ['all', 'hill_areas', 'jotirlingas'],
            description:
              'Destination category requested by the user: all, hill_areas, or jotirlingas.',
          },
        },
        handler: async (args) => {
          const category =
            (args.category as QuizCategory | 'all' | undefined) ?? 'all';
          const res = await fetch('/api/quiz/question', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ category }),
          });
          const data = await res.json();
          if (!res.ok || !Array.isArray(data.questions)) {
            return { error: data.error || 'Could not load quiz questions.' };
          }

          setNotesState(INITIAL_NOTES_STATE);
          const questions = data.questions as QuizQuestion[];
          const next = createActiveQuizState(questions);
          updateQuizState(next);

          const first = questions[0];
          return {
            totalQuestions: questions.length,
            questionNumber: 1,
            question: first.question,
            answerHiddenFromUser: first.destinationName,
            options: first.options,
          };
        },
      },
      {
        name: 'show_quiz_options',
        description:
          'Shows or hides the 4 multiple-choice options on screen when the user asks for options or choices.',
        parameters: {
          visible: {
            type: 'boolean',
            description:
              'True to display the 4 options on screen, false to hide.',
            required: true,
          },
        },
        handler: (args) => {
          const visible = Boolean(args.visible);
          const { nextState, options } = applyShowOptions(
            quizStateRef.current,
            visible
          );
          updateQuizState(nextState);
          return { visible, options };
        },
      },
      {
        name: 'submit_quiz_answer',
        description:
          'Records whether the user answered the current quiz question correctly and advances to the next question.',
        parameters: {
          isCorrect: {
            type: 'boolean',
            description: 'True if the user identified the destination correctly.',
            required: true,
          },
          feedback: {
            type: 'string',
            description: 'Short spoken feedback sentence for the user.',
          },
        },
        handler: (args) => {
          const { nextState, resultPayload } = applySubmitAnswer(
            quizStateRef.current,
            Boolean(args.isCorrect),
            typeof args.feedback === 'string' ? args.feedback : undefined
          );
          updateQuizState(nextState);
          return resultPayload;
        },
      },
      {
        name: 'end_quiz',
        description:
          'Ends the active quiz and returns the screen back to the normal voice assistant view.',
        parameters: {},
        handler: () => {
          updateQuizState(applyEndQuiz());
          return { ended: true };
        },
      },
      {
        name: 'create_note',
        description:
          'Saves a new note, idea, task, or reminder for the authenticated user in MongoDB.',
        parameters: {
          message: {
            type: 'string',
            description: 'The main text/idea of the note.',
            required: true,
          },
          title: {
            type: 'string',
            description: 'Optional concise title for the note.',
          },
          category: {
            type: 'string',
            enum: ['idea', 'task', 'reminder', 'meeting', 'personal', 'general'],
            description: 'Note category.',
          },
          tags: {
            type: 'array',
            items: { type: 'string' },
            description: 'Optional short tags for organizing the note.',
          },
          isPinned: {
            type: 'boolean',
            description: 'Whether to pin the note.',
          },
        },
        handler: async (args) => {
          const res = await fetch('/api/notes', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              message: args.message,
              title: args.title,
              category: args.category,
              tags: args.tags,
              isPinned: args.isPinned,
              source: 'voice-gemini',
            }),
          });
          const data = await res.json();
          if (!res.ok) {
            return { error: data.error || 'Failed to save note.' };
          }
          updateQuizState(INITIAL_QUIZ_STATE);
          const note = data.note as NoteItem;
          setNotesState({
            status: 'open',
            notes: (data.notes as NoteItem[]) ?? [note],
            highlightedId: note.id,
            banner: {
              action: 'created',
              message: `Saved note: "${note.title}"`,
            },
          });
          return { saved: true, note };
        },
      },
      {
        name: 'get_notes',
        description:
          'Lists or searches the authenticated user notes from MongoDB and shows them on screen.',
        parameters: {
          query: {
            type: 'string',
            description: 'Optional search keyword to filter notes.',
          },
          category: {
            type: 'string',
            enum: ['idea', 'task', 'reminder', 'meeting', 'personal', 'general'],
            description: 'Optional category filter.',
          },
        },
        handler: async (args) => {
          const params = new URLSearchParams();
          if (typeof args.query === 'string' && args.query.trim()) {
            params.set('query', args.query.trim());
          }
          if (typeof args.category === 'string' && args.category.trim()) {
            params.set('category', args.category.trim());
          }
          const qs = params.toString();
          const res = await fetch(`/api/notes${qs ? `?${qs}` : ''}`);
          const data = await res.json();
          if (!res.ok) {
            return { error: data.error || 'Failed to fetch notes.' };
          }
          updateQuizState(INITIAL_QUIZ_STATE);
          const notes = (data.notes as NoteItem[]) ?? [];
          setNotesState({
            status: 'open',
            notes,
            highlightedId: notes[0]?.id ?? null,
            banner: {
              action: 'listed',
              message:
                notes.length > 0
                  ? `Showing ${notes.length} note${notes.length === 1 ? '' : 's'}`
                  : 'No matching notes found',
            },
          });
          return { count: notes.length, notes };
        },
      },
      {
        name: 'update_note',
        description:
          'Updates an existing note belonging to the authenticated user by noteId or keyword match.',
        parameters: {
          noteId: {
            type: 'string',
            description: 'Optional exact note ID if known.',
          },
          matchQuery: {
            type: 'string',
            description:
              'Keywords describing which note to update (title/content/tag).',
          },
          message: {
            type: 'string',
            description: 'Updated main note text.',
          },
          title: {
            type: 'string',
            description: 'Updated title.',
          },
          category: {
            type: 'string',
            enum: ['idea', 'task', 'reminder', 'meeting', 'personal', 'general'],
          },
          tags: {
            type: 'array',
            items: { type: 'string' },
          },
          isPinned: {
            type: 'boolean',
          },
        },
        handler: async (args) => {
          const res = await fetch('/api/notes', {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(args),
          });
          const data = await res.json();
          if (!res.ok) {
            return { error: data.error || 'Failed to update note.' };
          }
          updateQuizState(INITIAL_QUIZ_STATE);
          const note = data.note as NoteItem;
          setNotesState({
            status: 'open',
            notes: (data.notes as NoteItem[]) ?? [note],
            highlightedId: note.id,
            banner: {
              action: 'updated',
              message: `Updated note: "${note.title}"`,
            },
          });
          return { updated: true, note };
        },
      },
      {
        name: 'delete_note',
        description:
          'Deletes an existing note belonging to the authenticated user by noteId or keyword match.',
        parameters: {
          noteId: {
            type: 'string',
            description: 'Optional exact note ID if known.',
          },
          matchQuery: {
            type: 'string',
            description: 'Keywords describing which note to delete.',
          },
        },
        handler: async (args) => {
          const res = await fetch('/api/notes', {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(args),
          });
          const data = await res.json();
          if (!res.ok) {
            return { error: data.error || 'Failed to delete note.' };
          }
          updateQuizState(INITIAL_QUIZ_STATE);
          const deletedNote = data.deletedNote as NoteItem;
          setNotesState({
            status: 'open',
            notes: (data.notes as NoteItem[]) ?? [],
            highlightedId: null,
            banner: {
              action: 'deleted',
              message: `Deleted note: "${deletedNote.title}"`,
            },
          });
          return { deleted: true, deletedNote };
        },
      },
      {
        name: 'close_notes',
        description:
          'Closes the notes view and returns to the main voice assistant screen.',
        parameters: {},
        handler: () => {
          setNotesState(INITIAL_NOTES_STATE);
          return { closed: true };
        },
      },
    ];
  }, [updateQuizState]);

  const handleConnect = async () => {
    setIsConnecting(true);
    setError(null);
    setStatus('Fetching token...');

    try {
      const res = await fetch('/api/gemini/token', {
        method: 'POST',
      });
      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.error || 'Failed to get Gemini ephemeral token');
      }

      const client = new GeminiLive(
        '',
        data.model,
        true,
        data.ephemeralToken,
        ASSISTANT_INSTRUCTIONS,
        buildTools(),
        process.env.NODE_ENV !== 'production',
        true,
        true
      );

      clientRef.current = client;

      let micStarted = false;
      client.onStatusChange = async (nextStatus) => {
        setStatus(nextStatus);

        if (nextStatus === 'Connected') {
          setIsConnected(true);
          setIsConnecting(false);

          if (!micStarted) {
            micStarted = true;
            try {
              await startMic(client);
            } catch (micErr) {
              setError(
                micErr instanceof Error
                  ? micErr.message
                  : 'Microphone permission denied'
              );
              cleanup();
            }
          }
        } else if (
          nextStatus === 'Disconnected' ||
          nextStatus === 'Reconnect Failed'
        ) {
          setIsConnected(false);
          setIsConnecting(false);
          setIsMicEnabled(false);
          setVolume(0);
          if (nextStatus === 'Reconnect Failed') {
            setError('Connection failed after reconnect attempts.');
          }
        }
      };

      client.connect();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Connection failed');
      cleanup();
    }
  };

  const toggleMic = async () => {
    const client = clientRef.current;
    if (!client) return;

    if (isMicEnabled) {
      client.stopRecording();
      setIsMicEnabled(false);
      setVolume(0);
    } else {
      try {
        await startMic(client);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'Failed to enable mic');
      }
    }
  };

  const handleSendText = (text: string) => {
    clientRef.current?.sendText(text);
  };

  const auraState: AuraState = !isConnected
    ? isConnecting
      ? 'connecting'
      : 'idle'
    : volume > 0.035
      ? 'speaking'
      : isMicEnabled
        ? 'listening'
        : 'thinking';

  const statusHeadline = !isMicEnabled
    ? 'Microphone is muted'
    : volume > 0.035
      ? 'Hearing your voice...'
      : "I'm listening — try a quiz or make a note!";

  const statusSubtext = `Status: ${status} · Say "Start a quiz" or "Make a note"`;

  return (
    <VoiceStage
      modeLabel="GEMINI LIVE DIRECT"
      userName={userName}
      isConnected={isConnected}
      isConnecting={isConnecting}
      isMicEnabled={isMicEnabled}
      auraState={auraState}
      statusHeadline={statusHeadline}
      statusSubtext={statusSubtext}
      volume={volume}
      error={error}
      quizState={quizState}
      notesState={notesState}
      onStart={handleConnect}
      onToggleMic={toggleMic}
      onDisconnect={cleanup}
      onSendText={handleSendText}
    />
  );
}
