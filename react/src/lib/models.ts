export interface Question {
  question: string;
  options: string[];
  /** Índice da opção correta em `options`. */
  answer: number;
  explanation: string;
}

export interface Category {
  id: string;
  name: string;
  description: string;
  icon: string;
  questions: Question[];
}

export interface AnswerRecord {
  question: Question;
  selected: number | null;
  correct: boolean;
  points: number;
}

export type QuizStatus = 'playing' | 'answered' | 'finished';

export interface QuizState {
  status: QuizStatus;
  questions: Question[];
  index: number;
  timePerQuestion: number;
  timeLeft: number;
  score: number;
  answers: AnswerRecord[];
}

export interface RankingEntry {
  name: string;
  score: number;
  correct: number;
  total: number;
  categoryId: string;
  /** Data e hora em ISO. */
  date: string;
}
