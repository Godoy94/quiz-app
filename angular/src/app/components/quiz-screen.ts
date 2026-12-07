import { Component, ElementRef, afterRenderEffect, computed, input, output, viewChild } from '@angular/core';
import { LETTERS } from '../core/format';
import { Category, QuizState } from '../core/models';

@Component({
  selector: 'app-quiz-screen',
  host: { class: 'block' },
  templateUrl: './quiz-screen.html',
})
export class QuizScreen {
  readonly category = input.required<Category>();
  readonly quiz = input.required<QuizState>();
  readonly answered = output<number>();
  readonly next = output<void>();

  protected readonly letters = LETTERS;
  protected readonly question = computed(() => this.quiz().questions[this.quiz().index]);
  protected readonly isAnswered = computed(() => this.quiz().status === 'answered');
  protected readonly last = computed(() => this.quiz().answers.at(-1) ?? null);
  protected readonly isLastQuestion = computed(() => this.quiz().index === this.quiz().questions.length - 1);
  protected readonly urgent = computed(() => this.quiz().timeLeft <= 5);
  protected readonly timeWidth = computed(() => (this.quiz().timeLeft / this.quiz().timePerQuestion) * 100);

  private readonly nextButton = viewChild<ElementRef<HTMLButtonElement>>('nextButton');
  private readonly heading = viewChild.required<ElementRef<HTMLHeadingElement>>('heading');
  private readonly focusKey = computed(() => `${this.quiz().index}-${this.isAnswered()}`);

  constructor() {
    afterRenderEffect(() => {
      this.focusKey();
      if (this.isAnswered()) this.nextButton()?.nativeElement.focus();
      else this.heading().nativeElement.focus();
    });
  }

  protected optionClass(index: number): string {
    if (!this.isAnswered()) return 'border-slate-200 bg-white hover:border-violet-400 hover:bg-violet-50';
    if (index === this.question().answer) return 'border-emerald-500 bg-emerald-50 text-emerald-900';
    if (index === this.last()?.selected) return 'border-rose-400 bg-rose-50 text-rose-900';
    return 'border-slate-200 bg-white opacity-60';
  }

  protected feedbackTitle(): string {
    const last = this.last();
    if (!last) return '';
    if (last.correct) return `Certa resposta! +${last.points} pontos`;
    return last.selected === null ? 'Tempo esgotado!' : 'Resposta errada.';
  }
}
