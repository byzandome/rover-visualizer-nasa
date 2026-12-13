import { Component, input, output } from '@angular/core';

/** Loading, empty and error placeholders, so every module fails the same way. */
@Component({
  selector: 'app-state-view',
  host: { class: 'block' },
  template: `
    @if (kind() === 'loading') {
      <div role="status" class="grid gap-3" [class]="compact() ? '' : 'sm:grid-cols-3'">
        <span class="sr-only">Loading</span>
        <div class="skeleton h-28"></div>
        <div class="skeleton h-28"></div>
        <div class="skeleton h-28"></div>
      </div>
    } @else {
      <div class="grid justify-items-center gap-3 rounded-2xl px-6 py-10 text-center tile">
        <p class="max-w-md text-mist" [attr.role]="kind() === 'error' ? 'alert' : null">
          {{ message() }}
        </p>
        @if (kind() === 'error') {
          <button type="button" class="btn" (click)="retry.emit()">Try again</button>
        }
      </div>
    }
  `,
})
export class StateView {
  readonly kind = input.required<'loading' | 'empty' | 'error'>();
  readonly message = input('');
  readonly compact = input(false);
  readonly retry = output<void>();
}
