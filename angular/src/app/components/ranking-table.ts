import { Component, computed, input, signal } from '@angular/core';
import { formatDateTime } from '../core/format';
import { RankingEntry } from '../core/models';
import { CATEGORIES, findCategory } from '../core/questions';
import { filterRanking } from '../core/ranking';

@Component({
  selector: 'app-ranking-table',
  host: { class: 'block' },
  template: `
    <section aria-labelledby="ranking-titulo" class="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200">
      <div class="flex flex-wrap items-end justify-between gap-3">
        <h2 id="ranking-titulo" class="text-xl font-bold text-slate-900">🏆 Ranking</h2>
        <div>
          <label for="ranking-categoria" class="block text-xs font-medium text-slate-500">Mostrar ranking de</label>
          <select
            id="ranking-categoria"
            (change)="categoryId.set($any($event.target).value)"
            class="mt-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-violet-500 focus:ring-2 focus:ring-violet-200"
          >
            <option value="all">Todas as categorias</option>
            @for (c of categories; track c.id) {
              <option [value]="c.id" [selected]="categoryId() === c.id">{{ c.name }}</option>
            }
          </select>
        </div>
      </div>

      @if (visible().length === 0) {
        <p class="mt-6 rounded-xl bg-slate-50 p-6 text-center text-slate-500" data-testid="ranking-empty">
          Ninguém jogou ainda. Seja o primeiro!
        </p>
      } @else {
        <div class="mt-4 overflow-x-auto">
          <table class="w-full text-left text-sm">
            <thead class="text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th scope="col" class="py-2 pr-2">#</th>
                <th scope="col" class="py-2 pr-2">Nome</th>
                <th scope="col" class="py-2 pr-2">Categoria</th>
                <th scope="col" class="py-2 pr-2 text-center">Acertos</th>
                <th scope="col" class="py-2 text-right">Pontos</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-slate-100">
              @for (entry of visible(); track entry.date + entry.name; let i = $index) {
                <tr>
                  <td class="py-2 pr-2 font-semibold text-slate-400">{{ i + 1 }}º</td>
                  <td class="py-2 pr-2">
                    <span class="font-medium text-slate-900">{{ entry.name }}</span>
                    <span class="block text-xs text-slate-400">{{ date(entry.date) }}</span>
                  </td>
                  <td class="py-2 pr-2 text-slate-600">{{ categoryName(entry.categoryId) }}</td>
                  <td class="py-2 pr-2 text-center tabular-nums text-slate-600">{{ entry.correct }}/{{ entry.total }}</td>
                  <td class="py-2 text-right font-bold tabular-nums text-violet-700">{{ entry.score }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      }
    </section>
  `,
})
export class RankingTable {
  readonly entries = input.required<RankingEntry[]>();
  protected readonly categories = CATEGORIES;
  protected readonly categoryId = signal('all');
  protected readonly visible = computed(() => filterRanking(this.entries(), this.categoryId()));
  protected readonly date = formatDateTime;

  protected categoryName(id: string): string {
    return findCategory(id)?.name ?? '—';
  }
}
