import data from './questions.json';
import type { Category, Question } from './models';

export const CATEGORIES: Category[] = data.categories;

export function findCategory(id: string): Category | undefined {
  return CATEGORIES.find((category) => category.id === id);
}

/** Fisher–Yates. Recebe o gerador de números para dar para testar. */
export function shuffle<T>(list: readonly T[], random: () => number = Math.random): T[] {
  const copy = [...list];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Embaralha as perguntas e as alternativas, mantendo o índice da resposta certo. */
export function buildRound(
  category: Category,
  options: { limit?: number; random?: () => number } = {},
): Question[] {
  const random = options.random ?? Math.random;
  const questions = shuffle(category.questions, random).slice(0, options.limit ?? category.questions.length);
  return questions.map((q) => {
    const order = shuffle(
      q.options.map((_, i) => i),
      random,
    );
    return {
      ...q,
      options: order.map((i) => q.options[i]),
      answer: order.indexOf(q.answer),
    };
  });
}
