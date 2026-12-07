import { useEffect, useState } from 'react'
import { HomeScreen } from './components/HomeScreen'
import { QuizScreen } from './components/QuizScreen'
import { ResultScreen } from './components/ResultScreen'
import type { Category, QuizState } from './lib/models'
import { buildRound } from './lib/questions'
import { correctCount, createQuiz, quizReducer, type QuizAction } from './lib/quiz'
import { addToRanking, loadRanking, saveRanking } from './lib/ranking'

type Screen = 'home' | 'playing' | 'result'

export default function App() {
  const [screen, setScreen] = useState<Screen>('home')
  const [name, setName] = useState('')
  const [category, setCategory] = useState<Category | null>(null)
  const [quiz, setQuiz] = useState<QuizState | null>(null)
  const [ranking, setRanking] = useState(() => loadRanking())
  const [position, setPosition] = useState<number | null>(null)

  const dispatch = (action: QuizAction) => setQuiz((state) => (state ? quizReducer(state, action) : state))

  const playing = screen === 'playing' && quiz?.status === 'playing'
  useEffect(() => {
    if (!playing) return
    const id = setInterval(() => dispatch({ type: 'tick' }), 1000)
    return () => clearInterval(id)
  }, [playing, quiz?.index])

  function start(playerName: string, chosen: Category) {
    setName(playerName)
    setCategory(chosen)
    setQuiz(createQuiz(buildRound(chosen)))
    setScreen('playing')
  }

  function next() {
    if (!quiz || !category) return
    const state = quizReducer(quiz, { type: 'next' })
    setQuiz(state)
    if (state.status !== 'finished') return

    const result = addToRanking(ranking, {
      name,
      score: state.score,
      correct: correctCount(state),
      total: state.questions.length,
      categoryId: category.id,
      date: new Date().toISOString(),
    })
    setRanking(result.ranking)
    saveRanking(result.ranking)
    setPosition(result.position)
    setScreen('result')
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-violet-100 via-slate-50 to-slate-100">
      <div className="mx-auto max-w-3xl px-4 py-10">
        <header className="mb-8 text-center">
          <p className="text-sm font-semibold uppercase tracking-widest text-violet-600">Quiz</p>
          <h1 className="text-4xl font-black tracking-tight text-slate-900">Quanto você sabe?</h1>
          <p className="mt-2 text-slate-600">Escolha um tema, responda antes do tempo acabar e tente chegar ao topo do ranking.</p>
        </header>

        <main>
          {screen === 'home' && <HomeScreen initialName={name} ranking={ranking} onStart={start} />}
          {screen === 'playing' && quiz && category && (
            <QuizScreen category={category} quiz={quiz} onAnswer={(option) => dispatch({ type: 'answer', option })} onNext={next} />
          )}
          {screen === 'result' && quiz && category && (
            <ResultScreen
              name={name}
              category={category}
              quiz={quiz}
              position={position}
              onPlayAgain={() => start(name, category)}
              onHome={() => setScreen('home')}
            />
          )}
        </main>
      </div>
    </div>
  )
}
