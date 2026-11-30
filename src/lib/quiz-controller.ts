import {
  INITIAL_QUIZ_STATE,
  type QuizQuestion,
  type QuizState,
} from '@/types/quiz';

export const QUIZ_AGENT_INSTRUCTIONS = `You are Nova, an enthusiastic, warm, and concise voice assistant with an interactive Indian Destinations Quiz (covering scenic hill areas and sacred Jyotirlinga temples).

QUIZ RULES (strictly follow):
1. All interaction is voice-only. When the user asks for a quiz, trivia, or destination game, call "start_quiz" immediately (choose category "hill_areas", "jotirlingas", or "all" based on what they asked).
2. Ask ONE question vocally at a time using the question returned by the tool. Never say or spoil the answer while asking!
3. By default, the 4 options are hidden on screen. Only if the user asks for options, choices, or hints, call "show_quiz_options" with visible=true and read the 4 options aloud.
4. When the user gives an answer by voice, evaluate it generously (e.g., "Kedarnath" matches "Kedarnath Temple", "Dal Lake" matches "Dal Lake, Srinagar", "Rameswaram" matches "Ramanathaswamy Temple", or letter/number A-D if options are shown) and call "submit_quiz_answer".
5. After "submit_quiz_answer", give lively feedback, mention the funFact, and either ask the nextQuestion right away or celebrate their final score if quizCompleted is true.
6. If the user asks to stop, quit, or exit the quiz, call "end_quiz".`;

export function createActiveQuizState(questions: QuizQuestion[]): QuizState {
  return {
    status: 'active',
    questions,
    currentIndex: 0,
    score: 0,
    showOptions: false,
    lastFeedback: null,
  };
}

export function applyShowOptions(
  state: QuizState,
  visible: boolean
): { nextState: QuizState; options: string[] } {
  const current = state.questions[state.currentIndex];
  if (state.status !== 'active' || !current) {
    return { nextState: state, options: [] };
  }
  return {
    nextState: { ...state, showOptions: visible },
    options: current.options,
  };
}

export function applySubmitAnswer(
  state: QuizState,
  isCorrect: boolean,
  feedback?: string
): { nextState: QuizState; resultPayload: Record<string, unknown> } {
  const current = state.questions[state.currentIndex];
  if (state.status !== 'active' || !current) {
    return {
      nextState: state,
      resultPayload: { error: 'No active quiz question.' },
    };
  }

  const nextScore = isCorrect ? state.score + 1 : state.score;
  const nextIndex = state.currentIndex + 1;
  const isCompleted = nextIndex >= state.questions.length;

  const lastFeedback = {
    isCorrect,
    message:
      feedback ||
      (isCorrect
        ? `Spot on! That is ${current.destinationName}.`
        : `Good try! The answer is ${current.destinationName}.`),
    correctAnswer: current.destinationName,
    funFact: current.funFact,
  };

  const nextState: QuizState = isCompleted
    ? {
        ...state,
        status: 'completed',
        score: nextScore,
        showOptions: false,
        lastFeedback,
      }
    : {
        ...state,
        status: 'active',
        currentIndex: nextIndex,
        score: nextScore,
        showOptions: false,
        lastFeedback,
      };

  const nextQuestion = !isCompleted ? state.questions[nextIndex] : null;

  return {
    nextState,
    resultPayload: {
      recordedCorrect: isCorrect,
      correctAnswer: current.destinationName,
      funFact: current.funFact,
      score: nextScore,
      totalQuestions: state.questions.length,
      quizCompleted: isCompleted,
      nextQuestion: nextQuestion
        ? {
            number: nextIndex + 1,
            question: nextQuestion.question,
            answerHiddenFromUser: nextQuestion.destinationName,
            options: nextQuestion.options,
          }
        : null,
    },
  };
}

export function applyEndQuiz(): QuizState {
  return { ...INITIAL_QUIZ_STATE };
}
