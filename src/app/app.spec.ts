import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { App } from './app';

@Component({ template: '' })
class Page {}

describe('App', () => {
  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([
          { path: '', component: Page },
          { path: 'earth', component: Page },
        ]),
      ],
    });
  });

  it('moves focus to the content when the page changes, not on load or on a filter', async () => {
    const fixture = TestBed.createComponent(App);
    document.body.append(fixture.nativeElement);
    const router = TestBed.inject(Router);
    const main: HTMLElement = fixture.nativeElement.querySelector('#content');
    const focus = vi.spyOn(main, 'focus');

    await router.navigateByUrl('/');
    await router.navigateByUrl('/?date=2026-12-13');
    expect(focus).not.toHaveBeenCalled();

    await router.navigateByUrl('/earth');
    expect(focus).toHaveBeenCalledExactlyOnceWith({ preventScroll: true });

    await router.navigateByUrl('/earth?date=2026-12-12');
    expect(focus).toHaveBeenCalledOnce();
    fixture.nativeElement.remove();
  });
});
