import type { Question } from './models';
import { CATEGORIES, buildRound, findCategory, shuffle } from './questions';
import { createQuiz, correctCount, pointsFor, quizReducer, resultMessage } from './quiz';

const questions: Question[] = [
  { question: 'Q1', options: ['a', 'b', 'c'], answer: 0, explanation: 'e1' },
  { question: 'Q2', options: ['a', 'b', 'c'], answer: 2, explanation: 'e2' },
];

/** Gerador previsível para os testes de embaralhamento. */
function sequence(...values: number[]) {
  let i = 0;
  return () => values[i++ % values.length];
}

describe('perguntas', () => {
  it('tem as três categorias com 8 perguntas válidas cada', () => {
    expect(CATEGORIES.map((c) => c.id)).toEqual(['javascript', 'geografia-brasil', 'conhecimentos-gerais']);
    for (const category of CATEGORIES) {
      expect(category.questions).toHaveLength(8);
      for (const q of category.questions) {
        expect(q.options).toHaveLength(4);
        expect(q.answer).toBeGreaterThanOrEqual(0);
        expect(q.answer).toBeLessThan(q.options.length);
        expect(new Set(q.options).size).toBe(4);
      }
    }
  });

  it('encontra categoria pelo id', () => {
    expect(findCategory('javascript')?.name).toBe('JavaScript');
    expect(findCategory('nao-existe')).toBeUndefined();
  });

  it('embaralha sem perder nem repetir itens e sem mexer no original', () => {
    const original = [1, 2, 3, 4, 5];
    const result = shuffle(original, sequence(0.1, 0.9, 0.5, 0.3));
    expect(result).not.toEqual(original);
    expect([...result].sort()).toEqual(original);
    expect(original).toEqual([1, 2, 3, 4, 5]);
  });

  it('monta a rodada mantendo a resposta certa depois de embaralhar', () => {
    const category = CATEGORIES[0];
    const round = buildRound(category, { random: sequence(0.7, 0.2, 0.9, 0.4, 0.1) });
    expect(round).toHaveLength(8);
    for (const q of round) {
      const original = category.questions.find((o) => o.question === q.question)!;
      expect(q.options[q.answer]).toBe(original.options[original.answer]);
    }
  });

  it('respeita o limite de perguntas', () => {
    expect(buildRound(CATEGORIES[1], { limit: 3 })).toHaveLength(3);
  });
});

describe('quizReducer', () => {
  it('começa na primeira pergunta com o tempo cheio', () => {
    const state = createQuiz(questions, 10);
    expect(state).toMatchObject({ status: 'playing', index: 0, timeLeft: 10, score: 0, answers: [] });
  });

  it('acerto soma 100 pontos mais bônus pelo tempo restante', () => {
    let state = createQuiz(questions, 10);
    state = quizReducer(state, { type: 'tick' });
    state = quizReducer(state, { type: 'answer', option: 0 });
    expect(state.status).toBe('answered');
    expect(state.score).toBe(100 + 9 * 5);
    expect(state.answers[0]).toMatchObject({ selected: 0, correct: true, points: 145 });
  });

  it('erro não soma pontos', () => {
    const state = quizReducer(createQuiz(questions), { type: 'answer', option: 1 });
    expect(state.score).toBe(0);
    expect(state.answers[0].correct).toBe(false);
  });

  it('ignora uma segunda resposta e opções inexistentes', () => {
    let state = createQuiz(questions);
    expect(quizReducer(state, { type: 'answer', option: 7 })).toBe(state);
    state = quizReducer(state, { type: 'answer', option: 1 });
    expect(quizReducer(state, { type: 'answer', option: 0 })).toBe(state);
  });

  it('quando o tempo acaba conta como erro', () => {
    let state = createQuiz(questions, 2);
    state = quizReducer(state, { type: 'tick' });
    expect(state.timeLeft).toBe(1);
    state = quizReducer(state, { type: 'tick' });
    expect(state).toMatchObject({ status: 'answered', timeLeft: 0 });
    expect(state.answers[0]).toMatchObject({ selected: null, correct: false, points: 0 });
    expect(quizReducer(state, { type: 'tick' })).toBe(state);
  });

  it('avança, reinicia o tempo e termina depois da última pergunta', () => {
    let state = createQuiz(questions, 10);
    expect(quizReducer(state, { type: 'next' })).toBe(state);
    state = quizReducer(state, { type: 'tick' });
    state = quizReducer(state, { type: 'answer', option: 0 });
    state = quizReducer(state, { type: 'next' });
    expect(state).toMatchObject({ status: 'playing', index: 1, timeLeft: 10 });
    state = quizReducer(state, { type: 'answer', option: 2 });
    state = quizReducer(state, { type: 'next' });
    expect(state.status).toBe('finished');
    expect(correctCount(state)).toBe(2);
  });
});

describe('pontuação e mensagens', () => {
  it('calcula os pontos', () => {
    expect(pointsFor(true, 15)).toBe(175);
    expect(pointsFor(true, 0)).toBe(100);
    expect(pointsFor(false, 15)).toBe(0);
  });

  it('escolhe a mensagem pelo percentual de acertos', () => {
    expect(resultMessage(8, 8)).toBe('Gabaritou! Acertou todas.');
    expect(resultMessage(6, 8)).toBe('Mandou muito bem!');
    expect(resultMessage(4, 8)).toContain('Bom resultado');
    expect(resultMessage(1, 8)).toContain('Não foi dessa vez');
    expect(resultMessage(0, 0)).toContain('Não foi dessa vez');
  });
});
