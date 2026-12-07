import { Component, ElementRef, input, linkedSignal, output, signal, viewChild } from '@angular/core';
import { Category, RankingEntry } from '../core/models';
import { CATEGORIES } from '../core/questions';
import { TIME_PER_QUESTION } from '../core/quiz';
import { validateName } from '../core/ranking';
import { RankingTable } from './ranking-table';

@Component({
  selector: 'app-home-screen',
  host: { class: 'block' },
  imports: [RankingTable],
  templateUrl: './home-screen.html',
})
export class HomeScreen {
  readonly initialName = input('');
  readonly ranking = input.required<RankingEntry[]>();
  readonly started = output<{ name: string; category: Category }>();

  protected readonly categories = CATEGORIES;
  protected readonly time = TIME_PER_QUESTION;
  protected readonly name = linkedSignal(() => this.initialName());
  protected readonly error = signal<string | null>(null);
  private readonly nameInput = viewChild.required<ElementRef<HTMLInputElement>>('nameInput');

  protected onName(event: Event): void {
    this.name.set((event.target as HTMLInputElement).value);
    this.error.set(null);
  }

  protected start(category: Category): void {
    const problem = validateName(this.name());
    this.error.set(problem);
    if (problem) {
      this.nameInput().nativeElement.focus();
      return;
    }
    this.started.emit({ name: this.name().trim(), category });
  }
}
