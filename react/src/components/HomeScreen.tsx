import { useRef, useState, type FormEvent } from 'react'
import type { Category, RankingEntry } from '../lib/models'
import { CATEGORIES } from '../lib/questions'
import { TIME_PER_QUESTION } from '../lib/quiz'
import { validateName } from '../lib/ranking'
import { RankingTable } from './RankingTable'

interface Props {
  initialName: string
  ranking: RankingEntry[]
  onStart: (name: string, category: Category) => void
}

export function HomeScreen({ initialName, ranking, onStart }: Props) {
  const [name, setName] = useState(initialName)
  const [error, setError] = useState<string | null>(null)
  const nameInput = useRef<HTMLInputElement>(null)

  function start(category: Category) {
    const problem = validateName(name)
    setError(problem)
    if (problem) {
      nameInput.current?.focus()
      return
    }
    onStart(name.trim(), category)
  }

  return (
    <div className="space-y-8">
      <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
        <form onSubmit={(e: FormEvent) => e.preventDefault()} noValidate>
          <label htmlFor="player-name" className="text-sm font-semibold text-slate-700">
            Seu nome
          </label>
          <input
            ref={nameInput}
            id="player-name"
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              setError(null)
            }}
            placeholder="Como você quer aparecer no ranking?"
            maxLength={30}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? 'player-name-erro' : 'player-name-dica'}
            className="mt-1 w-full rounded-xl border border-slate-300 px-4 py-3 text-lg outline-none transition focus:border-violet-500 focus:ring-4 focus:ring-violet-100 aria-[invalid=true]:border-rose-400"
          />
          {error ? (
            <p id="player-name-erro" role="alert" className="mt-1 text-sm text-rose-600">
              {error}
            </p>
          ) : (
            <p id="player-name-dica" className="mt-1 text-sm text-slate-500">
              São 8 perguntas por rodada e {TIME_PER_QUESTION} segundos para cada uma. Quanto mais rápido, mais pontos.
            </p>
          )}
        </form>

        <h2 className="mt-6 text-sm font-semibold text-slate-700">Escolha um tema para começar</h2>
        <ul className="mt-3 grid gap-3 sm:grid-cols-3">
          {CATEGORIES.map((category) => (
            <li key={category.id}>
              <button
                type="button"
                onClick={() => start(category)}
                className="group flex h-full w-full flex-col items-start rounded-2xl border-2 border-slate-200 p-4 text-left transition hover:-translate-y-0.5 hover:border-violet-400 hover:shadow-md focus-visible:border-violet-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-100"
              >
                <span aria-hidden="true" className="text-3xl">
                  {category.icon}
                </span>
                <span className="mt-2 font-bold text-slate-900">{category.name}</span>
                <span className="mt-1 text-sm text-slate-500">{category.description}</span>
                <span className="mt-3 text-sm font-semibold text-violet-600 group-hover:underline">Jogar →</span>
              </button>
            </li>
          ))}
        </ul>
      </section>

      <RankingTable entries={ranking} />
    </div>
  )
}
