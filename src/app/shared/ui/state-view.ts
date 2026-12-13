import { Component, input, output, inject } from '@angular/core';
import { I18n } from '../../core/i18n/i18n';

/** Loading, empty and error placeholders, so every module fails the same way. */
@Component({
  selector: 'app-state-view',
  host: { class: 'block' },
  template: `
    @if (kind() === 'loading') {
      <div role="status" class="grid gap-3" [class]="compact() ? '' : 'sm:grid-cols-3'">
        <span class="sr-only">{{ i18n.t().state.loading }}</span>
        <div class="skeleton h-28"></div>
        <div class="skeleton h-28"></div>
        <div class="skeleton h-28"></div>
      </div>
    } @else {
      <div class="grid justify-items-center gap-3 rounded-lg px-6 py-10 text-center tile">
        <p class="max-w-md text-mist" [attr.role]="kind() === 'error' ? 'alert' : null">
          {{ message() }}
        </p>
        @if (kind() === 'error') {
          <button type="button" class="btn" (click)="retry.emit()">
            {{ i18n.t().state.retry }}
          </button>
        }
      </div>
    }
  `,
})
export class StateView {
  protected readonly i18n = inject(I18n);
  readonly kind = input.required<'loading' | 'empty' | 'error'>();
  readonly message = input('');
  readonly compact = input(false);
  readonly retry = output<void>();
}
