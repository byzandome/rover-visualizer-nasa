import { Component, input } from '@angular/core';

const PATHS = {
  heart: 'M12 20s-7-4.4-9-9a4.8 4.8 0 0 1 9-3 4.8 4.8 0 0 1 9 3c-2 4.6-9 9-9 9Z',
  close: 'm6 6 12 12M18 6 6 18',
  previous: 'm15 5-7 7 7 7',
  next: 'm9 5 7 7-7 7',
  download: 'M12 3v12m0 0-5-5m5 5 5-5M4 20h16',
  share: 'M12 15V3m0 0L8 7m4-4 4 4M5 12v8h14v-8',
  filters: 'M4 6h16M7 12h10M10 18h4',
  warning: 'M12 4 2 20h20L12 4Zm0 6v4m0 3v.01',
};

export type IconName = keyof typeof PATHS;

@Component({
  selector: 'app-icon',
  host: { class: 'inline-flex', 'aria-hidden': 'true' },
  template: `
    <svg
      viewBox="0 0 24 24"
      class="size-5"
      [attr.fill]="filled() ? 'currentColor' : 'none'"
      stroke="currentColor"
      stroke-width="1.8"
      stroke-linecap="round"
      stroke-linejoin="round"
    >
      <path [attr.d]="paths[name()]" />
    </svg>
  `,
})
export class Icon {
  readonly name = input.required<IconName>();
  readonly filled = input(false);
  protected readonly paths = PATHS;
}
