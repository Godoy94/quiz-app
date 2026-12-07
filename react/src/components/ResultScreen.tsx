import { useEffect, useRef } from 'react'
import { percent } from '../lib/format'
import type { Category, QuizState } from '../lib/models'
import { correctCount, resultMessage } from '../lib/quiz'

interface Props {
  name: string
  category: Category
  quiz: QuizState
  position: number | null
  onPlayAgain: () => void
  onHome: () => void
}

export function ResultScreen({ name, category, quiz, position, onPlayAgain, onHome }: Props) {
  const correct = correctCount(quiz)
  const total = quiz.questions.length
  const heading = useRef<HTMLHeadingElement>(null)

  useEffect(() => heading.current?.focus(), [])

  return (
    <section aria-labelledby="resultado" className="rounded-3xl bg-white p-6 text-center shadow-sm ring-1 ring-slate-200">
      <p className="text-sm font-semibold uppercase tracking-wide text-violet-600">
        {category.icon} {category.name}
      </p>
      <h2 id="resultado" ref={heading} tabIndex={-1} className="mt-2 text-2xl font-bold text-slate-900 outline-none">
        {resultMessage(correct, total)}
      </h2>
      <p className="mt-4 text-5xl font-black tabular-nums text-violet-700" data-testid="final-score">
        {quiz.score}
        <span className="ml-2 text-lg font-semibold text-slate-500">pontos</span>
      </p>
      <p className="mt-2 text-slate-600" data-testid="final-correct">
        {name}, você acertou {correct} de {total} ({percent(correct, total)}%).
      </p>
      <p className="mt-1 text-sm text-slate-500" data-testid="final-position">
        {position
          ? `Você ficou em ${position}º lugar no ranking de ${category.name}.`
          : 'Dessa vez não deu para entrar no top 10.'}
      </p>

      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        <button
          type="button"
          onClick={onPlayAgain}
          className="rounded-2xl bg-violet-600 px-6 py-3 font-semibold text-white transition hover:bg-violet-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-200"
        >
          Jogar de novo
        </button>
        <button
          type="button"
          onClick={onHome}
          className="rounded-2xl border-2 border-slate-200 px-6 py-3 font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-200"
        >
          Voltar ao início
        </button>
      </div>

      <h3 className="mt-8 text-left font-bold text-slate-900">Revisão</h3>
      <ol className="mt-3 space-y-2 text-left" aria-label="Revisão das respostas">
        {quiz.answers.map((answer, index) => (
          <li key={answer.question.question} className="flex gap-3 rounded-xl bg-slate-50 p-3 text-sm">
            <span aria-hidden="true" className={answer.correct ? 'text-emerald-600' : 'text-rose-600'}>
              {answer.correct ? '✔' : '✘'}
            </span>
            <div>
              <p className="font-medium text-slate-800">
                {index + 1}. {answer.question.question}
                <span className="sr-only">{answer.correct ? ' Acertou.' : ' Errou.'}</span>
              </p>
              <p className="text-slate-500">Resposta: {answer.question.options[answer.question.answer]}</p>
            </div>
          </li>
        ))}
      </ol>
    </section>
  )
}
