import { Component, ElementRef, afterNextRender, computed, input, output, viewChild } from '@angular/core';
import { percent } from '../core/format';
import { Category, QuizState } from '../core/models';
import { correctCount, resultMessage } from '../core/quiz';

@Component({
  selector: 'app-result-screen',
  host: { class: 'block' },
  templateUrl: './result-screen.html',
})
export class ResultScreen {
  readonly name = input.required<string>();
  readonly category = input.required<Category>();
  readonly quiz = input.required<QuizState>();
  readonly position = input<number | null>(null);
  readonly playAgain = output<void>();
  readonly home = output<void>();

  protected readonly correct = computed(() => correctCount(this.quiz()));
  protected readonly total = computed(() => this.quiz().questions.length);
  protected readonly percent = computed(() => percent(this.correct(), this.total()));
  protected readonly message = computed(() => resultMessage(this.correct(), this.total()));
  private readonly heading = viewChild.required<ElementRef<HTMLHeadingElement>>('heading');

  constructor() {
    afterNextRender(() => this.heading().nativeElement.focus());
  }
}
