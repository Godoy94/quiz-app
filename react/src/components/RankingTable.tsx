import { useState } from 'react'
import { formatDateTime } from '../lib/format'
import type { RankingEntry } from '../lib/models'
import { CATEGORIES, findCategory } from '../lib/questions'
import { filterRanking } from '../lib/ranking'

export function RankingTable({ entries }: { entries: RankingEntry[] }) {
  const [categoryId, setCategoryId] = useState('all')
  const visible = filterRanking(entries, categoryId)

  return (
    <section aria-labelledby="ranking-titulo" className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 id="ranking-titulo" className="text-xl font-bold text-slate-900">
          🏆 Ranking
        </h2>
        <div>
          <label htmlFor="ranking-categoria" className="block text-xs font-medium text-slate-500">
            Mostrar ranking de
          </label>
          <select
            id="ranking-categoria"
            value={categoryId}
            onChange={(e) => setCategoryId(e.target.value)}
            className="mt-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
          >
            <option value="all">Todas as categorias</option>
            {CATEGORIES.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {visible.length === 0 ? (
        <p className="mt-6 rounded-xl bg-slate-50 p-6 text-center text-slate-500" data-testid="ranking-empty">
          Ninguém jogou ainda. Seja o primeiro!
        </p>
      ) : (
        <div className="mt-4 overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" className="py-2 pr-2">#</th>
                <th scope="col" className="py-2 pr-2">Nome</th>
                <th scope="col" className="py-2 pr-2">Categoria</th>
                <th scope="col" className="py-2 pr-2 text-center">Acertos</th>
                <th scope="col" className="py-2 text-right">Pontos</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {visible.map((entry, index) => (
                <tr key={`${entry.date}-${entry.name}`}>
                  <td className="py-2 pr-2 font-semibold text-slate-400">{index + 1}º</td>
                  <td className="py-2 pr-2">
                    <span className="font-medium text-slate-900">{entry.name}</span>
                    <span className="block text-xs text-slate-400">{formatDateTime(entry.date)}</span>
                  </td>
                  <td className="py-2 pr-2 text-slate-600">{findCategory(entry.categoryId)?.name ?? '—'}</td>
                  <td className="py-2 pr-2 text-center tabular-nums text-slate-600">
                    {entry.correct}/{entry.total}
                  </td>
                  <td className="py-2 text-right font-bold tabular-nums text-violet-700">{entry.score}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}
