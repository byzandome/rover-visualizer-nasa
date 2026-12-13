import { filtersFromParams, paramsFromFilters } from './filters';
import { ROVERS } from './models/rover';

const curiosity = ROVERS.curiosity;

describe('filters in the URL', () => {
  it('round trips', () => {
    const filters = { sol: 1000, date: '', camera: 'mastcam' };
    expect(filtersFromParams(curiosity, paramsFromFilters(filters))).toEqual(filters);
  });

  it('drops values the rover cannot use', () => {
    expect(filtersFromParams(curiosity, { sol: '-3', date: 'yesterday', camera: 'x' })).toEqual({
      sol: null,
      date: '',
      camera: '',
    });
  });

  it('keeps sol over date because they are exclusive', () => {
    expect(filtersFromParams(curiosity, { sol: '5', date: '2025-01-01' }).date).toBe('');
  });

  it('ignores every filter for archive rovers', () => {
    expect(filtersFromParams(ROVERS.spirit, { sol: '5' }).sol).toBeNull();
  });
});
