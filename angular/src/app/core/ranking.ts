import type { RankingEntry } from './models';

export const RANKING_KEY = 'quiz-app:ranking';
export const RANKING_SIZE = 10;

export function validateName(name: string): string | null {
  const trimmed = name.trim();
  if (!trimmed) return 'Digite seu nome para entrar no ranking.';
  if (trimmed.length < 2) return 'O nome precisa ter pelo menos 2 letras.';
  if (trimmed.length > 20) return 'Use no máximo 20 caracteres.';
  return null;
}

/** Maior pontuação primeiro; no empate, quem fez antes fica na frente. */
export function sortRanking(entries: RankingEntry[]): RankingEntry[] {
  return [...entries].sort((a, b) => b.score - a.score || a.date.localeCompare(b.date));
}

/** Guarda os 10 melhores de cada categoria e devolve a posição do novo resultado nela. */
export function addToRanking(
  entries: RankingEntry[],
  entry: RankingEntry,
): { ranking: RankingEntry[]; position: number | null } {
  const counts = new Map<string, number>();
  const ranking = sortRanking([...entries, entry]).filter((e) => {
    const count = (counts.get(e.categoryId) ?? 0) + 1;
    counts.set(e.categoryId, count);
    return count <= RANKING_SIZE;
  });
  const index = ranking.filter((e) => e.categoryId === entry.categoryId).indexOf(entry);
  return { ranking, position: index === -1 ? null : index + 1 };
}

export function filterRanking(entries: RankingEntry[], categoryId: string): RankingEntry[] {
  const list = categoryId === 'all' ? entries : entries.filter((e) => e.categoryId === categoryId);
  return sortRanking(list).slice(0, RANKING_SIZE);
}

function isEntry(value: unknown): value is RankingEntry {
  if (typeof value !== 'object' || value === null) return false;
  const e = value as Record<string, unknown>;
  return (
    typeof e['name'] === 'string' &&
    typeof e['score'] === 'number' &&
    typeof e['correct'] === 'number' &&
    typeof e['total'] === 'number' &&
    typeof e['categoryId'] === 'string' &&
    typeof e['date'] === 'string'
  );
}

export function loadRanking(storage: Storage = localStorage): RankingEntry[] {
  try {
    const data: unknown = JSON.parse(storage.getItem(RANKING_KEY) ?? '[]');
    return Array.isArray(data) ? sortRanking(data.filter(isEntry)) : [];
  } catch {
    return [];
  }
}

export function saveRanking(entries: RankingEntry[], storage: Storage = localStorage): void {
  try {
    storage.setItem(RANKING_KEY, JSON.stringify(entries));
  } catch {
    // Sem localStorage o ranking vale só para a sessão atual.
  }
}
