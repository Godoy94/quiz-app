import { Component, computed, effect, signal } from '@angular/core';
import { HomeScreen } from './components/home-screen';
import { QuizScreen } from './components/quiz-screen';
import { ResultScreen } from './components/result-screen';
import { Category, QuizState } from './core/models';
import { buildRound } from './core/questions';
import { correctCount, createQuiz, quizReducer, QuizAction } from './core/quiz';
import { addToRanking, loadRanking, saveRanking } from './core/ranking';

type Screen = 'home' | 'playing' | 'result';

@Component({
  selector: 'app-root',
  imports: [HomeScreen, QuizScreen, ResultScreen],
  templateUrl: './app.html',
})
export class App {
  protected readonly screen = signal<Screen>('home');
  protected readonly name = signal('');
  protected readonly category = signal<Category | null>(null);
  protected readonly quiz = signal<QuizState | null>(null);
  protected readonly ranking = signal(loadRanking());
  protected readonly position = signal<number | null>(null);

  /** Muda só quando começa uma pergunta nova ou quando ela é respondida, e não a cada segundo. */
  private readonly timerKey = computed(() => {
    const quiz = this.quiz();
    return this.screen() === 'playing' && quiz?.status === 'playing' ? quiz.index : null;
  });

  constructor() {
    effect((onCleanup) => {
      if (this.timerKey() === null) return;
      const id = setInterval(() => this.dispatch({ type: 'tick' }), 1000);
      onCleanup(() => clearInterval(id));
    });
  }

  protected dispatch(action: QuizAction): void {
    this.quiz.update((state) => (state ? quizReducer(state, action) : state));
  }

  protected start(name: string, category: Category): void {
    this.name.set(name);
    this.category.set(category);
    this.quiz.set(createQuiz(buildRound(category)));
    this.screen.set('playing');
  }

  protected next(): void {
    const quiz = this.quiz();
    const category = this.category();
    if (!quiz || !category) return;
    const state = quizReducer(quiz, { type: 'next' });
    this.quiz.set(state);
    if (state.status !== 'finished') return;

    const result = addToRanking(this.ranking(), {
      name: this.name(),
      score: state.score,
      correct: correctCount(state),
      total: state.questions.length,
      categoryId: category.id,
      date: new Date().toISOString(),
    });
    this.ranking.set(result.ranking);
    saveRanking(result.ranking);
    this.position.set(result.position);
    this.screen.set('result');
  }
}
