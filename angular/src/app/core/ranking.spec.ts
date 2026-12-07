import type { RankingEntry } from './models';
import {
  addToRanking,
  filterRanking,
  loadRanking,
  RANKING_KEY,
  saveRanking,
  validateName,
} from './ranking';

const entry = (name: string, score: number, categoryId = 'javascript', date = '2026-12-01T10:00:00.000Z'): RankingEntry => ({
  name,
  score,
  correct: 5,
  total: 8,
  categoryId,
  date,
});

describe('validateName', () => {
  it('exige nome entre 2 e 20 caracteres', () => {
    expect(validateName('   ')).toBe('Digite seu nome para entrar no ranking.');
    expect(validateName('A')).toBe('O nome precisa ter pelo menos 2 letras.');
    expect(validateName('x'.repeat(21))).toBe('Use no máximo 20 caracteres.');
    expect(validateName('  Gustavo ')).toBeNull();
  });
});

describe('addToRanking', () => {
  it('ordena por pontuação e devolve a posição', () => {
    const { ranking, position } = addToRanking([entry('Ana', 500), entry('Bia', 300)], entry('Caio', 400));
    expect(ranking.map((e) => e.name)).toEqual(['Ana', 'Caio', 'Bia']);
    expect(position).toBe(2);
  });

  it('no empate, quem jogou antes fica na frente', () => {
    const first = entry('Ana', 300, 'javascript', '2026-12-01T10:00:00.000Z');
    const { ranking, position } = addToRanking([first], entry('Bia', 300, 'javascript', '2026-12-02T10:00:00.000Z'));
    expect(ranking.map((e) => e.name)).toEqual(['Ana', 'Bia']);
    expect(position).toBe(2);
  });

  it('guarda só os 10 melhores por categoria', () => {
    const full = Array.from({ length: 10 }, (_, i) => entry(`P${i}`, 1000 - i * 10));
    const other = entry('Geo', 50, 'geografia-brasil');
    const low = addToRanking([...full, other], entry('Zé', 10));
    expect(low.position).toBeNull();
    expect(low.ranking).toHaveLength(11);
    expect(low.ranking).toContain(other);

    const high = addToRanking(full, entry('Top', 2000));
    expect(high.position).toBe(1);
    expect(high.ranking.map((e) => e.name)).not.toContain('P9');
  });

  it('calcula a posição dentro da categoria', () => {
    const { position } = addToRanking([entry('Geo', 900, 'geografia-brasil')], entry('Ana', 100));
    expect(position).toBe(1);
  });
});

describe('filterRanking', () => {
  it('filtra por categoria ou mostra todas', () => {
    const list = [entry('Ana', 100), entry('Geo', 200, 'geografia-brasil')];
    expect(filterRanking(list, 'all').map((e) => e.name)).toEqual(['Geo', 'Ana']);
    expect(filterRanking(list, 'geografia-brasil').map((e) => e.name)).toEqual(['Geo']);
  });
});

describe('armazenamento do ranking', () => {
  beforeEach(() => localStorage.clear());

  it('salva e carrega ordenado', () => {
    saveRanking([entry('Bia', 100), entry('Ana', 300)]);
    expect(loadRanking().map((e) => e.name)).toEqual(['Ana', 'Bia']);
  });

  it('ignora conteúdo inválido', () => {
    localStorage.setItem(RANKING_KEY, 'não é json');
    expect(loadRanking()).toEqual([]);
    localStorage.setItem(RANKING_KEY, JSON.stringify([{ name: 'X' }, entry('Ok', 1)]));
    expect(loadRanking().map((e) => e.name)).toEqual(['Ok']);
  });
});
