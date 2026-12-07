import { ComponentFixture, TestBed } from '@angular/core/testing';
import { App } from './app';
import { CATEGORIES } from './core/questions';
import { RANKING_KEY } from './core/ranking';

const normalize = (text: string | null | undefined) => (text ?? '').replace(/\s+/g, ' ').trim();

describe('App', () => {
  let fixture: ComponentFixture<App>;
  let el: HTMLElement;

  const $ = <T extends HTMLElement = HTMLElement>(selector: string) => el.querySelector<T>(selector);
  const text = (testId: string) => normalize($(`[data-testid=${testId}]`)?.textContent);
  const options = () => Array.from(el.querySelectorAll<HTMLButtonElement>('ul[aria-label=Alternativas] button'));
  const optionText = (b: HTMLButtonElement) => normalize(b.querySelector('span:not([aria-hidden])')?.textContent);

  function buttonByText(label: string | RegExp): HTMLButtonElement {
    const button = Array.from(el.querySelectorAll('button')).find((b) =>
      typeof label === 'string' ? normalize(b.textContent) === label : label.test(normalize(b.textContent)),
    );
    if (!button) throw new Error(`Botão ${label} não encontrado`);
    return button;
  }

  async function click(label: string | RegExp) {
    buttonByText(label).click();
    await fixture.whenStable();
  }

  function correctOption(): string {
    const question = normalize($('#pergunta')?.textContent);
    for (const category of CATEGORIES) {
      const found = category.questions.find((q) => q.question === question);
      if (found) return found.options[found.answer];
    }
    throw new Error(`Pergunta não encontrada: ${question}`);
  }

  function wrongOption(): string {
    const right = correctOption();
    return options().map(optionText).find((t) => t !== right)!;
  }

  async function answer(option: string) {
    options().find((b) => optionText(b) === option)!.click();
    await fixture.whenStable();
  }

  async function typeName(name: string) {
    const input = $<HTMLInputElement>('#player-name')!;
    input.value = name;
    input.dispatchEvent(new Event('input'));
    await fixture.whenStable();
  }

  async function startGame(name = 'Gustavo', category = /JavaScript/) {
    await typeName(name);
    await click(category);
  }

  async function playAll(correctAnswers: number) {
    for (let i = 0; i < 8; i++) {
      await answer(i < correctAnswers ? correctOption() : wrongOption());
      await click(i === 7 ? 'Ver resultado' : 'Próxima pergunta');
    }
  }

  async function render() {
    await TestBed.configureTestingModule({ imports: [App] }).compileComponents();
    fixture = TestBed.createComponent(App);
    el = fixture.nativeElement;
    document.body.appendChild(el);
    await fixture.whenStable();
  }

  beforeEach(() => localStorage.clear());
  afterEach(() => el?.remove());

  it('mostra os temas e o ranking vazio na tela inicial', async () => {
    await render();
    expect(buttonByText(/JavaScript/)).toBeTruthy();
    expect(buttonByText(/Geografia do Brasil/)).toBeTruthy();
    expect(buttonByText(/Conhecimentos gerais/)).toBeTruthy();
    expect($('[data-testid=ranking-empty]')).toBeTruthy();
  });

  it('não começa sem nome e avisa o motivo', async () => {
    await render();
    await click(/JavaScript/);
    expect(normalize($('[role=alert]')?.textContent)).toContain('Digite seu nome');
    expect(document.activeElement?.id).toBe('player-name');
    expect($('[data-testid=progress]')).toBeNull();
  });

  it('começa o quiz na primeira pergunta com 15 segundos', async () => {
    await render();
    await startGame('Gustavo', /Geografia do Brasil/);
    expect(text('progress')).toBe('Pergunta 1 de 8');
    expect($('[role=timer]')?.getAttribute('aria-label')).toBe('Tempo restante: 15 segundos');
    expect(options()).toHaveLength(4);
    expect(document.activeElement?.id).toBe('pergunta');
  });

  it('dá o feedback de acerto e soma os pontos', async () => {
    await render();
    await startGame();
    await answer(correctOption());

    expect(text('feedback')).toContain('Certa resposta! +175 pontos');
    expect(text('score')).toBe('175 pontos');
    expect(options().every((b) => b.disabled)).toBe(true);
    expect(normalize(document.activeElement?.textContent)).toBe('Próxima pergunta');
  });

  it('mostra a resposta certa quando erra', async () => {
    await render();
    await startGame();
    const right = correctOption();
    await answer(wrongOption());

    expect(text('feedback')).toContain('Resposta errada.');
    expect(text('feedback')).toContain(`A resposta certa é: ${right}.`);
    expect(text('score')).toBe('0 pontos');
  });

  it('conta o tempo e trata o tempo esgotado como erro', async () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    try {
      await render();
      await startGame();

      vi.advanceTimersByTime(3000);
      await fixture.whenStable();
      expect(text('time-left')).toBe('12s');

      vi.advanceTimersByTime(12000);
      await fixture.whenStable();
      expect(text('feedback')).toContain('Tempo esgotado!');
      expect(text('time-left')).toBe('0s');

      vi.advanceTimersByTime(5000);
      await fixture.whenStable();
      expect(text('time-left')).toBe('0s');

      await click('Próxima pergunta');
      expect(text('time-left')).toBe('15s');
    } finally {
      vi.useRealTimers();
    }
  });

  it('termina, mostra o resultado e salva no ranking', async () => {
    await render();
    await startGame('Gustavo');
    await playAll(6);

    expect(normalize($('#resultado')?.textContent)).toBe('Mandou muito bem!');
    expect(text('final-score')).toBe('1050pontos');
    expect(text('final-correct')).toBe('Gustavo, você acertou 6 de 8 (75%).');
    expect(text('final-position')).toBe('Você ficou em 1º lugar no ranking de JavaScript.');
    expect(el.querySelectorAll('ol[aria-label="Revisão das respostas"] li')).toHaveLength(8);

    const saved = JSON.parse(localStorage.getItem(RANKING_KEY)!);
    expect(saved).toEqual([
      expect.objectContaining({ name: 'Gustavo', score: 1050, correct: 6, total: 8, categoryId: 'javascript' }),
    ]);
  });

  it('mostra o ranking na tela inicial e filtra por categoria', async () => {
    localStorage.setItem(
      RANKING_KEY,
      JSON.stringify([
        { name: 'Ana', score: 900, correct: 7, total: 8, categoryId: 'javascript', date: '2026-12-01T12:00:00.000Z' },
        { name: 'Beto', score: 1200, correct: 8, total: 8, categoryId: 'geografia-brasil', date: '2026-12-02T12:00:00.000Z' },
      ]),
    );
    await render();

    const rows = () => Array.from(el.querySelectorAll('tbody tr')).map((r) => normalize(r.textContent));
    expect(rows()).toEqual([expect.stringContaining('Beto'), expect.stringContaining('Ana')]);

    const select = $<HTMLSelectElement>('#ranking-categoria')!;
    select.value = 'javascript';
    select.dispatchEvent(new Event('change'));
    await fixture.whenStable();
    expect(rows()).toEqual([expect.stringContaining('Ana')]);
  });

  it('permite jogar de novo e voltar ao início com o nome preenchido', async () => {
    await render();
    await startGame('Gustavo');
    await playAll(0);

    expect(normalize($('#resultado')?.textContent)).toContain('Não foi dessa vez');
    await click('Jogar de novo');
    expect(text('progress')).toBe('Pergunta 1 de 8');
    expect(text('score')).toBe('0 pontos');

    await playAll(8);
    expect(normalize($('#resultado')?.textContent)).toBe('Gabaritou! Acertou todas.');
    await click('Voltar ao início');
    expect($<HTMLInputElement>('#player-name')!.value).toBe('Gustavo');
    expect(el.querySelectorAll('tbody tr')).toHaveLength(2);
  });
});
