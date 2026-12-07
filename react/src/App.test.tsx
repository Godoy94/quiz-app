import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import App from './App'
import { CATEGORIES } from './lib/questions'
import { RANKING_KEY } from './lib/ranking'

type User = ReturnType<typeof userEvent.setup>

/** Descobre a alternativa certa pelo texto da pergunta, já que a ordem é embaralhada. */
function correctOption(): string {
  const text = screen.getByRole('heading', { level: 2 }).textContent
  for (const category of CATEGORIES) {
    const question = category.questions.find((q) => q.question === text)
    if (question) return question.options[question.answer]
  }
  throw new Error(`Pergunta não encontrada: ${text}`)
}

function wrongOption(): string {
  const right = correctOption()
  const buttons = within(screen.getByRole('list', { name: 'Alternativas' })).getAllByRole('button')
  return buttons.map((b) => b.textContent!.slice(1)).find((t) => t !== right)!
}

async function answer(user: User, text: string) {
  const buttons = within(screen.getByRole('list', { name: 'Alternativas' })).getAllByRole('button')
  await user.click(buttons.find((b) => b.textContent!.slice(1) === text)!)
}

async function startGame(user: User, name = 'Gustavo', category = 'JavaScript') {
  await user.type(screen.getByLabelText('Seu nome'), name)
  await user.click(screen.getByRole('button', { name: new RegExp(category) }))
}

async function playAll(user: User, correctAnswers: number) {
  for (let i = 0; i < 8; i++) {
    await answer(user, i < correctAnswers ? correctOption() : wrongOption())
    await user.click(screen.getByRole('button', { name: i === 7 ? 'Ver resultado' : 'Próxima pergunta' }))
  }
}

describe('App', () => {
  it('mostra os temas e o ranking vazio na tela inicial', () => {
    render(<App />)
    expect(screen.getByRole('button', { name: /JavaScript/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Geografia do Brasil/ })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Conhecimentos gerais/ })).toBeInTheDocument()
    expect(screen.getByTestId('ranking-empty')).toBeInTheDocument()
  })

  it('não começa sem nome e avisa o motivo', async () => {
    const user = userEvent.setup()
    render(<App />)
    await user.click(screen.getByRole('button', { name: /JavaScript/ }))
    expect(screen.getByRole('alert')).toHaveTextContent('Digite seu nome')
    expect(screen.getByLabelText('Seu nome')).toHaveFocus()
    expect(screen.queryByTestId('progress')).not.toBeInTheDocument()
  })

  it('começa o quiz na primeira pergunta com 15 segundos', async () => {
    const user = userEvent.setup()
    render(<App />)
    await startGame(user, 'Gustavo', 'Geografia do Brasil')
    expect(screen.getByTestId('progress')).toHaveTextContent('Pergunta 1 de 8')
    expect(screen.getByRole('timer')).toHaveAccessibleName('Tempo restante: 15 segundos')
    expect(screen.getAllByRole('button')).toHaveLength(4)
  })

  it('dá o feedback de acerto e soma os pontos', async () => {
    const user = userEvent.setup()
    render(<App />)
    await startGame(user)
    await answer(user, correctOption())

    expect(screen.getByTestId('feedback')).toHaveTextContent('Certa resposta! +175 pontos')
    expect(screen.getByTestId('score')).toHaveTextContent('175 pontos')
    for (const button of within(screen.getByRole('list', { name: 'Alternativas' })).getAllByRole('button')) {
      expect(button).toBeDisabled()
    }
    expect(screen.getByRole('button', { name: 'Próxima pergunta' })).toHaveFocus()
  })

  it('mostra a resposta certa quando erra', async () => {
    const user = userEvent.setup()
    render(<App />)
    await startGame(user)
    const right = correctOption()
    await answer(user, wrongOption())

    expect(screen.getByTestId('feedback')).toHaveTextContent('Resposta errada.')
    expect(screen.getByTestId('feedback')).toHaveTextContent(`A resposta certa é: ${right}.`)
    expect(screen.getByTestId('score')).toHaveTextContent('0 pontos')
  })

  it('conta o tempo e trata o tempo esgotado como erro', async () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] })
    try {
      const user = userEvent.setup()
      render(<App />)
      await startGame(user)

      act(() => vi.advanceTimersByTime(3000))
      expect(screen.getByTestId('time-left')).toHaveTextContent('12s')

      act(() => vi.advanceTimersByTime(12000))
      expect(screen.getByTestId('feedback')).toHaveTextContent('Tempo esgotado!')
      expect(screen.getByTestId('time-left')).toHaveTextContent('0s')

      await user.click(screen.getByRole('button', { name: 'Próxima pergunta' }))
      expect(screen.getByTestId('time-left')).toHaveTextContent('15s')
    } finally {
      vi.useRealTimers()
    }
  })

  it('termina, mostra o resultado e salva no ranking', async () => {
    const user = userEvent.setup()
    render(<App />)
    await startGame(user, 'Gustavo')
    await playAll(user, 6)

    expect(screen.getByRole('heading', { name: 'Mandou muito bem!' })).toBeInTheDocument()
    expect(screen.getByTestId('final-score')).toHaveTextContent('1050')
    expect(screen.getByTestId('final-correct')).toHaveTextContent('Gustavo, você acertou 6 de 8 (75%).')
    expect(screen.getByTestId('final-position')).toHaveTextContent('1º lugar no ranking de JavaScript')
    expect(within(screen.getByRole('list', { name: 'Revisão das respostas' })).getAllByRole('listitem')).toHaveLength(8)

    const saved = JSON.parse(localStorage.getItem(RANKING_KEY)!)
    expect(saved).toEqual([expect.objectContaining({ name: 'Gustavo', score: 1050, correct: 6, total: 8, categoryId: 'javascript' })])
  })

  it('mostra o ranking na tela inicial e filtra por categoria', async () => {
    localStorage.setItem(
      RANKING_KEY,
      JSON.stringify([
        { name: 'Ana', score: 900, correct: 7, total: 8, categoryId: 'javascript', date: '2026-12-01T12:00:00.000Z' },
        { name: 'Beto', score: 1200, correct: 8, total: 8, categoryId: 'geografia-brasil', date: '2026-12-02T12:00:00.000Z' },
      ]),
    )
    const user = userEvent.setup()
    render(<App />)

    const rows = () => within(screen.getByRole('table')).getAllByRole('row').slice(1)
    expect(rows().map((r) => r.textContent)).toEqual([expect.stringContaining('Beto'), expect.stringContaining('Ana')])

    await user.selectOptions(screen.getByLabelText('Mostrar ranking de'), 'javascript')
    expect(rows()).toHaveLength(1)
    expect(rows()[0]).toHaveTextContent('Ana')
  })

  it('permite jogar de novo e voltar ao início com o nome preenchido', async () => {
    const user = userEvent.setup()
    render(<App />)
    await startGame(user, 'Gustavo')
    await playAll(user, 0)

    expect(screen.getByRole('heading', { name: /Não foi dessa vez/ })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Jogar de novo' }))
    expect(screen.getByTestId('progress')).toHaveTextContent('Pergunta 1 de 8')
    expect(screen.getByTestId('score')).toHaveTextContent('0 pontos')

    await playAll(user, 8)
    expect(screen.getByRole('heading', { name: 'Gabaritou! Acertou todas.' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Voltar ao início' }))
    expect(screen.getByLabelText('Seu nome')).toHaveValue('Gustavo')
    expect(within(screen.getByRole('table')).getAllByRole('row')).toHaveLength(3)
  })
})
