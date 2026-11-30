import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import {
  cli,
  defineAgent,
  type JobContext,
  llm,
  ServerOptions,
  voice,
} from '@livekit/agents';
import * as google from '@livekit/agents-plugin-google';
import { generateQuizRound } from '../lib/quiz-generator.js';
import {
  applyEndQuiz,
  applyShowOptions,
  applySubmitAnswer,
  createActiveQuizState,
} from '../lib/quiz-controller.js';
import { ASSISTANT_INSTRUCTIONS } from '../lib/assistant-instructions.js';
import {
  createNote,
  deleteNote,
  listNotes,
  updateNote,
} from '../lib/notes-service.js';
import { INITIAL_QUIZ_STATE, type QuizCategory, type QuizState } from '../types/quiz.js';
import { INITIAL_NOTES_STATE, type NotesState } from '../types/note.js';

dotenv.config({ path: '.env.local' });
dotenv.config();

const useLiveKit = process.env.USE_LIVEKIT === 'true';

function extractUserId(ctx: JobContext): string | null {
  try {
    if (ctx.job?.metadata) {
      const parsed = JSON.parse(ctx.job.metadata) as { userId?: string };
      if (parsed.userId) return parsed.userId;
    }
  } catch {
    // Ignore invalid JSON metadata
  }

  for (const participant of ctx.room.remoteParticipants.values()) {
    try {
      if (participant.metadata) {
        const parsed = JSON.parse(participant.metadata) as { userId?: string };
        if (parsed.userId) return parsed.userId;
      }
    } catch {
      // Ignore
    }
  }
  return null;
}

function createAssistant(ctx: JobContext) {
  let quizState: QuizState = { ...INITIAL_QUIZ_STATE };
  const encoder = new TextEncoder();

  const publishTopic = async (topic: string, payload: unknown) => {
    await ctx.room.localParticipant?.publishData(
      encoder.encode(JSON.stringify(payload)),
      { reliable: true, topic }
    );
  };

  const syncQuizToClient = async (next: QuizState) => {
    quizState = next;
    await publishTopic('quiz-state', quizState);
  };

  const syncNotesToClient = async (next: NotesState) => {
    await publishTopic('notes-state', next);
  };

  return new voice.Agent({
    instructions: ASSISTANT_INSTRUCTIONS,
    tools: {
      start_quiz: llm.tool({
        description:
          'Starts a 5-question visual Indian destination quiz using Tavily clues and destination photos.',
        parameters: {
          type: 'object',
          properties: {
            category: {
              type: 'string',
              enum: ['all', 'hill_areas', 'jotirlingas'],
              description:
                'Destination category requested by the user: all, hill_areas, or jotirlingas.',
            },
          },
        },
        execute: async (args) => {
          const category =
            (args.category as QuizCategory | 'all' | undefined) ?? 'all';
          const questions = await generateQuizRound(category, 5);
          await syncNotesToClient(INITIAL_NOTES_STATE);
          await syncQuizToClient(createActiveQuizState(questions));
          const first = questions[0];
          return {
            totalQuestions: questions.length,
            questionNumber: 1,
            question: first.question,
            answerHiddenFromUser: first.destinationName,
            options: first.options,
          };
        },
      }),
      show_quiz_options: llm.tool({
        description:
          'Shows or hides the 4 multiple-choice options on screen when the user asks for options or choices.',
        parameters: {
          type: 'object',
          properties: {
            visible: {
              type: 'boolean',
              description:
                'True to display the 4 options on screen, false to hide.',
            },
          },
          required: ['visible'],
        },
        execute: async (args) => {
          const visible = Boolean(args.visible);
          const { nextState, options } = applyShowOptions(quizState, visible);
          await syncQuizToClient(nextState);
          return { visible, options };
        },
      }),
      submit_quiz_answer: llm.tool({
        description:
          'Records whether the user answered the current quiz question correctly and advances to the next question.',
        parameters: {
          type: 'object',
          properties: {
            isCorrect: {
              type: 'boolean',
              description:
                'True if the user identified the destination correctly.',
            },
            feedback: {
              type: 'string',
              description: 'Short spoken feedback sentence for the user.',
            },
          },
          required: ['isCorrect'],
        },
        execute: async (args) => {
          const { nextState, resultPayload } = applySubmitAnswer(
            quizState,
            Boolean(args.isCorrect),
            typeof args.feedback === 'string' ? args.feedback : undefined
          );
          await syncQuizToClient(nextState);
          return resultPayload;
        },
      }),
      end_quiz: llm.tool({
        description:
          'Ends the active quiz and returns the screen back to the normal voice assistant view.',
        parameters: {
          type: 'object',
          properties: {},
        },
        execute: async () => {
          await syncQuizToClient(applyEndQuiz());
          return { ended: true };
        },
      }),
      create_note: llm.tool({
        description:
          'Saves a new note, idea, task, or reminder for the authenticated user in MongoDB.',
        parameters: {
          type: 'object',
          properties: {
            message: { type: 'string', description: 'Main idea or note text.' },
            title: { type: 'string', description: 'Optional concise title.' },
            category: {
              type: 'string',
              enum: ['idea', 'task', 'reminder', 'meeting', 'personal', 'general'],
            },
            tags: { type: 'array', items: { type: 'string' } },
            isPinned: { type: 'boolean' },
          },
          required: ['message'],
        },
        execute: async (args) => {
          const userId = extractUserId(ctx);
          if (!userId) return { error: 'Authenticated user ID missing.' };

          const note = await createNote(userId, {
            message: String(args.message ?? ''),
            title: typeof args.title === 'string' ? args.title : undefined,
            category:
              typeof args.category === 'string' ? args.category : undefined,
            tags: Array.isArray(args.tags) ? (args.tags as string[]) : undefined,
            isPinned: Boolean(args.isPinned),
            source: 'voice-livekit',
          });
          const notes = await listNotes(userId, { limit: 10 });
          await syncQuizToClient(INITIAL_QUIZ_STATE);
          await syncNotesToClient({
            status: 'open',
            notes,
            highlightedId: note.id,
            banner: {
              action: 'created',
              message: `Saved note: "${note.title}"`,
            },
          });
          return { saved: true, note };
        },
      }),
      get_notes: llm.tool({
        description:
          'Lists or searches the authenticated user notes from MongoDB and displays them on screen.',
        parameters: {
          type: 'object',
          properties: {
            query: { type: 'string', description: 'Optional keyword search.' },
            category: {
              type: 'string',
              enum: ['idea', 'task', 'reminder', 'meeting', 'personal', 'general'],
            },
          },
        },
        execute: async (args) => {
          const userId = extractUserId(ctx);
          if (!userId) return { error: 'Authenticated user ID missing.' };

          const notes = await listNotes(userId, {
            query: typeof args.query === 'string' ? args.query : undefined,
            category:
              typeof args.category === 'string' ? args.category : undefined,
            limit: 10,
          });
          await syncQuizToClient(INITIAL_QUIZ_STATE);
          await syncNotesToClient({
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
      }),
      update_note: llm.tool({
        description:
          'Updates an existing note belonging to the authenticated user by noteId or keyword match.',
        parameters: {
          type: 'object',
          properties: {
            noteId: { type: 'string' },
            matchQuery: { type: 'string' },
            message: { type: 'string' },
            title: { type: 'string' },
            category: {
              type: 'string',
              enum: ['idea', 'task', 'reminder', 'meeting', 'personal', 'general'],
            },
            tags: { type: 'array', items: { type: 'string' } },
            isPinned: { type: 'boolean' },
          },
        },
        execute: async (args) => {
          const userId = extractUserId(ctx);
          if (!userId) return { error: 'Authenticated user ID missing.' };

          const updated = await updateNote(userId, {
            noteId: typeof args.noteId === 'string' ? args.noteId : undefined,
            matchQuery:
              typeof args.matchQuery === 'string' ? args.matchQuery : undefined,
            message: typeof args.message === 'string' ? args.message : undefined,
            title: typeof args.title === 'string' ? args.title : undefined,
            category:
              typeof args.category === 'string' ? args.category : undefined,
            tags: Array.isArray(args.tags) ? (args.tags as string[]) : undefined,
            isPinned:
              typeof args.isPinned === 'boolean' ? args.isPinned : undefined,
          });
          if (!updated) return { error: 'No matching note found.' };

          const notes = await listNotes(userId, { limit: 10 });
          await syncQuizToClient(INITIAL_QUIZ_STATE);
          await syncNotesToClient({
            status: 'open',
            notes,
            highlightedId: updated.id,
            banner: {
              action: 'updated',
              message: `Updated note: "${updated.title}"`,
            },
          });
          return { updated: true, note: updated };
        },
      }),
      delete_note: llm.tool({
        description:
          'Deletes an existing note belonging to the authenticated user by noteId or keyword match.',
        parameters: {
          type: 'object',
          properties: {
            noteId: { type: 'string' },
            matchQuery: { type: 'string' },
          },
        },
        execute: async (args) => {
          const userId = extractUserId(ctx);
          if (!userId) return { error: 'Authenticated user ID missing.' };

          const deleted = await deleteNote(userId, {
            noteId: typeof args.noteId === 'string' ? args.noteId : undefined,
            matchQuery:
              typeof args.matchQuery === 'string' ? args.matchQuery : undefined,
          });
          if (!deleted) return { error: 'No matching note found.' };

          const notes = await listNotes(userId, { limit: 10 });
          await syncQuizToClient(INITIAL_QUIZ_STATE);
          await syncNotesToClient({
            status: 'open',
            notes,
            highlightedId: null,
            banner: {
              action: 'deleted',
              message: `Deleted note: "${deleted.title}"`,
            },
          });
          return { deleted: true, deletedNote: deleted };
        },
      }),
      close_notes: llm.tool({
        description:
          'Closes the notes view and returns to the main voice assistant screen.',
        parameters: {
          type: 'object',
          properties: {},
        },
        execute: async () => {
          await syncNotesToClient(INITIAL_NOTES_STATE);
          return { closed: true };
        },
      }),
    },
  });
}

export default defineAgent({
  entry: async (ctx: JobContext) => {
    const session = new voice.AgentSession({
      llm: new google.beta.realtime.RealtimeModel({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        voice: 'Puck',
        instructions: ASSISTANT_INSTRUCTIONS,
      }),
    });

    await session.start({
      agent: createAssistant(ctx),
      room: ctx.room,
    });

    await ctx.connect();

    session.generateReply({
      instructions:
        'Greet the user enthusiastically and mention you can play a visual destinations quiz or save and manage notes anytime.',
    });
  },
});

if (!useLiveKit) {
  console.log('USE_LIVEKIT is false — skipping LiveKit agent worker.');
} else {
  cli.runApp(
    new ServerOptions({
      agent: fileURLToPath(import.meta.url),
      agentName: process.env.LIVEKIT_AGENT_NAME || 'gemini-voice-agent',
    })
  );
}
