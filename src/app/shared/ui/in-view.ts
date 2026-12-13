import { afterNextRender, DestroyRef, Directive, ElementRef, inject, output } from '@angular/core';

/** Emits when the host is about to scroll into view. */
@Directive({ selector: '[appInView]' })
export class InView {
  readonly appInView = output<void>();

  constructor() {
    const element = inject<ElementRef<Element>>(ElementRef).nativeElement;
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      if (typeof IntersectionObserver === 'undefined') return;
      const observer = new IntersectionObserver(
        ([entry]) => entry.isIntersecting && this.appInView.emit(),
        { rootMargin: '600px' },
      );
      observer.observe(element);
      destroyRef.onDestroy(() => observer.disconnect());
    });
  }
}
