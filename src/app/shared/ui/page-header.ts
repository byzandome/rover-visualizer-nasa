import { Component, input } from '@angular/core';

@Component({
  selector: 'app-page-header',
  host: { class: 'mb-8 flex flex-wrap items-end justify-between gap-4' },
  template: `
    <div class="max-w-2xl">
      <h1 class="text-2xl leading-tight sm:text-4xl">{{ heading() }}</h1>
      <p class="mt-3 text-pretty text-mist">{{ description() }}</p>
    </div>
    <ng-content />
  `,
})
export class PageHeader {
  readonly heading = input.required<string>();
  readonly description = input.required<string>();
}
