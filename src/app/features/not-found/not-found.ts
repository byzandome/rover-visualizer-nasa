import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { I18n } from '../../core/i18n/i18n';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    @let t = i18n.t();

    <div
      class="mx-auto my-16 grid max-w-lg justify-items-center gap-4 rounded-lg p-10 text-center glass"
    >
      <h1 class="title">{{ t.notFound.heading }}</h1>
      <p class="text-mist">{{ t.notFound.text }}</p>
      <a routerLink="/" class="btn btn-primary">{{ t.notFound.back }}</a>
    </div>
  `,
})
export default class NotFound {
  protected readonly i18n = inject(I18n);
}
