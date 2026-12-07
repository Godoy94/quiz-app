import { useEffect, useRef } from 'react'
import { LETTERS } from '../lib/format'
import type { Category, QuizState } from '../lib/models'

interface Props {
  category: Category
  quiz: QuizState
  onAnswer: (option: number) => void
  onNext: () => void
}

export function QuizScreen({ category, quiz, onAnswer, onNext }: Props) {
  const question = quiz.questions[quiz.index]
  const answered = quiz.status === 'answered'
  const last = quiz.answers[quiz.answers.length - 1]
  const isLastQuestion = quiz.index === quiz.questions.length - 1
  const nextButton = useRef<HTMLButtonElement>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const urgent = quiz.timeLeft <= 5

  useEffect(() => {
    if (answered) nextButton.current?.focus()
    else heading.current?.focus()
  }, [answered, quiz.index])

  function optionClass(index: number) {
    const base =
      'flex w-full items-center gap-3 rounded-2xl border-2 px-4 py-3 text-left font-medium transition focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-200'
    if (!answered) return `${base} border-slate-200 bg-white hover:border-violet-400 hover:bg-violet-50`
    if (index === question.answer) return `${base} border-emerald-500 bg-emerald-50 text-emerald-900`
    if (index === last?.selected) return `${base} border-rose-400 bg-rose-50 text-rose-900`
    return `${base} border-slate-200 bg-white opacity-60`
  }

  return (
    <section aria-labelledby="pergunta" className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm">
        <span className="rounded-full bg-violet-100 px-3 py-1 font-semibold text-violet-700">
          {category.icon} {category.name}
        </span>
        <span className="font-medium text-slate-500" data-testid="progress">
          Pergunta {quiz.index + 1} de {quiz.questions.length}
        </span>
        <span className="font-bold tabular-nums text-slate-900" data-testid="score">
          {quiz.score} pontos
        </span>
      </div>

      <div className="mt-4" role="timer" aria-label={`Tempo restante: ${quiz.timeLeft} segundos`}>
        <div className="flex justify-between text-xs font-medium text-slate-500" aria-hidden="true">
          <span>Tempo</span>
          <span data-testid="time-left" className={urgent ? 'font-bold text-rose-600' : ''}>
            {quiz.timeLeft}s
          </span>
        </div>
        <div className="mt-1 h-2 overflow-hidden rounded-full bg-slate-100" aria-hidden="true">
          <div
            className={`h-full rounded-full transition-all duration-1000 ease-linear ${urgent ? 'bg-rose-500' : 'bg-violet-500'}`}
            style={{ width: `${(quiz.timeLeft / quiz.timePerQuestion) * 100}%` }}
          />
        </div>
      </div>

      <h2 id="pergunta" ref={heading} tabIndex={-1} className="mt-6 text-xl font-bold text-slate-900 outline-none sm:text-2xl">
        {question.question}
      </h2>

      <ul className="mt-5 space-y-3" aria-label="Alternativas">
        {question.options.map((option, index) => (
          <li key={option}>
            <button type="button" disabled={answered} onClick={() => onAnswer(index)} className={optionClass(index)}>
              <span
                aria-hidden="true"
                className="grid size-8 shrink-0 place-items-center rounded-lg bg-slate-100 text-sm font-bold text-slate-600"
              >
                {LETTERS[index]}
              </span>
              <span>{option}</span>
              {answered && index === question.answer && <span className="sr-only"> (resposta certa)</span>}
            </button>
          </li>
        ))}
      </ul>

      <div role="status" aria-live="polite">
        {answered && last && (
          <div
            className={`mt-5 rounded-2xl p-4 ${last.correct ? 'bg-emerald-50 text-emerald-900' : 'bg-rose-50 text-rose-900'}`}
            data-testid="feedback"
          >
            <p className="font-bold">
              {last.correct
                ? `Certa resposta! +${last.points} pontos`
                : last.selected === null
                  ? 'Tempo esgotado!'
                  : 'Resposta errada.'}
            </p>
            {!last.correct && <p className="mt-1">A resposta certa é: {question.options[question.answer]}.</p>}
            <p className="mt-1 text-sm opacity-80">{question.explanation}</p>
          </div>
        )}
      </div>

      {answered && (
        <button
          ref={nextButton}
          type="button"
          onClick={onNext}
          className="mt-5 w-full rounded-2xl bg-violet-600 px-4 py-3 font-semibold text-white shadow-sm transition hover:bg-violet-700 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-violet-200"
        >
          {isLastQuestion ? 'Ver resultado' : 'Próxima pergunta'}
        </button>
      )}
    </section>
  )
}
