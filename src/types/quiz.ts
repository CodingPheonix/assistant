export type QuizCategory = 'hill_areas' | 'jotirlingas';

export interface DestinationEntry {
  id: string;
  name: string;
  region: string;
  category: QuizCategory;
  file: string;
  searchQuery: string;
  fallbackClue: string;
  fallbackFact: string;
}

export interface QuizQuestion {
  id: string;
  category: QuizCategory;
  destinationName: string;
  region: string;
  question: string;
  options: string[];
  funFact: string;
  imageUrl: string;
}

export interface QuizState {
  status: 'idle' | 'active' | 'completed';
  questions: QuizQuestion[];
  currentIndex: number;
  score: number;
  showOptions: boolean;
  lastFeedback: {
    isCorrect: boolean;
    message: string;
    correctAnswer: string;
    funFact: string;
  } | null;
}

export const INITIAL_QUIZ_STATE: QuizState = {
  status: 'idle',
  questions: [],
  currentIndex: 0,
  score: 0,
  showOptions: false,
  lastFeedback: null,
};
