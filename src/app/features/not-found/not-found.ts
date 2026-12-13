import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-not-found',
  imports: [RouterLink],
  template: `
    <div
      class="mx-auto my-16 grid max-w-lg justify-items-center gap-4 rounded-3xl p-10 text-center glass"
    >
      <h1 class="text-2xl">Signal lost</h1>
      <p class="text-mist">There is nothing at this address.</p>
      <a routerLink="/" class="btn btn-primary">Return to the overview</a>
    </div>
  `,
})
export default class NotFound {}
