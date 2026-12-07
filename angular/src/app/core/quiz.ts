import type { Question, QuizState } from './models';

export const TIME_PER_QUESTION = 15;
export const BASE_POINTS = 100;
export const BONUS_PER_SECOND = 5;

export type QuizAction = { type: 'answer'; option: number } | { type: 'tick' } | { type: 'next' };

export function createQuiz(questions: Question[], timePerQuestion = TIME_PER_QUESTION): QuizState {
  return {
    status: 'playing',
    questions,
    index: 0,
    timePerQuestion,
    timeLeft: timePerQuestion,
    score: 0,
    answers: [],
  };
}

/** Acerto vale 100 pontos mais 5 por segundo que sobrou. Erro ou tempo esgotado vale 0. */
export function pointsFor(correct: boolean, timeLeft: number): number {
  return correct ? BASE_POINTS + Math.max(0, timeLeft) * BONUS_PER_SECOND : 0;
}

function register(state: QuizState, selected: number | null): QuizState {
  const question = state.questions[state.index];
  const correct = selected === question.answer;
  const points = pointsFor(correct, state.timeLeft);
  return {
    ...state,
    status: 'answered',
    score: state.score + points,
    answers: [...state.answers, { question, selected, correct, points }],
  };
}

export function quizReducer(state: QuizState, action: QuizAction): QuizState {
  switch (action.type) {
    case 'answer': {
      if (state.status !== 'playing') return state;
      const total = state.questions[state.index].options.length;
      if (action.option < 0 || action.option >= total) return state;
      return register(state, action.option);
    }
    case 'tick': {
      if (state.status !== 'playing') return state;
      const timeLeft = state.timeLeft - 1;
      if (timeLeft <= 0) return register({ ...state, timeLeft: 0 }, null);
      return { ...state, timeLeft };
    }
    case 'next': {
      if (state.status !== 'answered') return state;
      if (state.index >= state.questions.length - 1) return { ...state, status: 'finished' };
      return { ...state, status: 'playing', index: state.index + 1, timeLeft: state.timePerQuestion };
    }
  }
}

export function correctCount(state: QuizState): number {
  return state.answers.filter((a) => a.correct).length;
}

export function resultMessage(correct: number, total: number): string {
  const percent = total === 0 ? 0 : correct / total;
  if (percent === 1) return 'Gabaritou! Acertou todas.';
  if (percent >= 0.7) return 'Mandou muito bem!';
  if (percent >= 0.4) return 'Bom resultado, dá para chegar mais longe.';
  return 'Não foi dessa vez. Bora tentar de novo?';
}
