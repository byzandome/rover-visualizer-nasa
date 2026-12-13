import { Component, computed, input, linkedSignal, output, inject } from '@angular/core';
import { form, FormField, FormRoot } from '@angular/forms/signals';
import { localToday } from '../../core/data/api-request';
import { NO_FILTERS, PhotoFilters } from '../../core/models/photo';
import { Rover } from '../../core/models/rover';
import { I18n } from '../../core/i18n/i18n';

@Component({
  selector: 'app-filter-panel',
  imports: [FormField, FormRoot],
  templateUrl: './filter-panel.html',
})
export class FilterPanel {
  protected readonly i18n = inject(I18n);
  readonly rover = input.required<Rover>();
  readonly filters = input.required<PhotoFilters>();
  readonly searched = output<PhotoFilters>();
  readonly save = output<void>();

  protected readonly today = localToday();

  /** Follows the URL, and stays editable until the next navigation. */
  private readonly model = linkedSignal(() => {
    const { sol, date, camera } = this.filters();
    return {
      mode: sol === null ? 'date' : 'sol',
      sol: sol === null ? '' : String(sol),
      date: date || this.today,
      camera,
    };
  });
  protected readonly form = form(this.model, {
    submission: { action: async () => this.apply() },
  });
  protected readonly filtered = computed(() => {
    const { sol, date, camera } = this.filters();
    return sol !== null || !!date || !!camera;
  });

  protected reset(): void {
    this.searched.emit(NO_FILTERS);
  }

  private apply(): void {
    const { mode, sol, date, camera } = this.model();
    this.searched.emit({
      sol: mode === 'sol' && /^\d{1,5}$/.test(sol) ? Number(sol) : null,
      // Today is the default, so it needs no place in the URL.
      date: mode === 'date' && date !== this.today ? date : '',
      camera,
    });
  }
}
