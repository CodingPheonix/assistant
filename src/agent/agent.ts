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
  QUIZ_AGENT_INSTRUCTIONS,
} from '../lib/quiz-controller.js';
import { INITIAL_QUIZ_STATE, type QuizCategory, type QuizState } from '../types/quiz.js';

dotenv.config({ path: '.env.local' });
dotenv.config();

const useLiveKit = process.env.USE_LIVEKIT === 'true';

function createQuizAssistant(ctx: JobContext) {
  let quizState: QuizState = { ...INITIAL_QUIZ_STATE };
  const encoder = new TextEncoder();

  const syncQuizToClient = async (next: QuizState) => {
    quizState = next;
    await ctx.room.localParticipant?.publishData(
      encoder.encode(JSON.stringify(quizState)),
      { reliable: true, topic: 'quiz-state' }
    );
  };

  return new voice.Agent({
    instructions: QUIZ_AGENT_INSTRUCTIONS,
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
    },
  });
}

export default defineAgent({
  entry: async (ctx: JobContext) => {
    const session = new voice.AgentSession({
      llm: new google.beta.realtime.RealtimeModel({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        voice: 'Puck',
        instructions: QUIZ_AGENT_INSTRUCTIONS,
      }),
    });

    await session.start({
      agent: createQuizAssistant(ctx),
      room: ctx.room,
    });

    await ctx.connect();

    session.generateReply({
      instructions:
        'Greet the user enthusiastically and mention you can play a visual Indian destinations quiz anytime.',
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
