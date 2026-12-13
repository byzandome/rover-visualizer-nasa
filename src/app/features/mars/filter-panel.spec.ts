import { TestBed } from '@angular/core/testing';
import { localToday } from '../../core/data/api-request';
import { NO_FILTERS, PhotoFilters } from '../../core/models/photo';
import { ROVERS } from '../../core/models/rover';
import { FilterPanel } from './filter-panel';

describe('FilterPanel', () => {
  async function render(filters: PhotoFilters) {
    const fixture = TestBed.createComponent(FilterPanel);
    fixture.componentRef.setInput('rover', ROVERS.curiosity);
    fixture.componentRef.setInput('filters', filters);
    const searched: PhotoFilters[] = [];
    fixture.componentInstance.searched.subscribe((value) => searched.push(value));
    await fixture.whenStable();
    const host = fixture.nativeElement as HTMLElement;
    const submit = async () => {
      host.querySelector<HTMLButtonElement>('button[type=submit]')!.click();
      await fixture.whenStable();
    };
    return { date: host.querySelector<HTMLInputElement>('input[type=date]')!, searched, submit };
  }

  it('starts on the current day, which stays out of the URL', async () => {
    const { date, searched, submit } = await render(NO_FILTERS);
    expect(date.value).toBe(localToday());

    await submit();
    expect(searched).toEqual([NO_FILTERS]);
  });

  it('keeps a chosen date', async () => {
    const chosen = { ...NO_FILTERS, date: '2020-01-01' };
    const { date, searched, submit } = await render(chosen);
    expect(date.value).toBe('2020-01-01');

    await submit();
    expect(searched).toEqual([chosen]);
  });
});
