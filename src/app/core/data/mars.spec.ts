import curiosity from '../../../testing/fixtures/curiosity.json';
import library from '../../../testing/fixtures/library.json';
import perseverance from '../../../testing/fixtures/perseverance-list.json';
import { NO_FILTERS } from '../models/photo';
import { archiveRequest, parseArchive } from './archive';
import { curiosityRequest, parseCuriosity } from './curiosity';
import { parsePerseverance, perseveranceRequest } from './perseverance';

describe('Curiosity source', () => {
  it('asks the raw image feed for the newest full-size frames', () => {
    const { url, params } = curiosityRequest(NO_FILTERS, 0, 24);
    expect(url).toBe('https://mars.nasa.gov/api/v1/raw_image_items/');
    expect(params).toEqual({
      order: 'sol desc,date_taken desc',
      per_page: '24',
      page: '0',
      condition_1: 'msl:mission',
      extended: 'thumbnail::sample_type::noteq',
    });
  });

  it('filters by sol and by every camera of a group', () => {
    const { params } = curiosityRequest({ sol: 0, date: '', camera: 'mastcam' }, 2, 24);
    expect(params['condition_2']).toBe('0:sol:in');
    expect(params['search']).toBe('MAST_LEFT|MAST_RIGHT');
    expect(params['page']).toBe('2');
  });

  it('turns an Earth date into a one day window', () => {
    const { params } = curiosityRequest({ sol: null, date: '2025-12-31', camera: '' }, 0, 24);
    expect(params['condition_2']).toBe('2025-12-31:date_taken:gte');
    expect(params['condition_3']).toBe('2026-01-01:date_taken:lt');
  });

  it('maps a response to photos', () => {
    const page = parseCuriosity(curiosity);
    expect(page.photos).toHaveLength(curiosity.items.length);
    expect(page.hasMore).toBe(true);
    expect(page.total).toBe(curiosity.total);
    const [first] = page.photos;
    expect(first.id).toBe(`curiosity-${curiosity.items[0].id}`);
    expect(first.src).toMatch(/^https:/);
    expect(first.sol).toBe(curiosity.items[0].sol);
  });

  it('rejects the error payload the feed returns with status 200', () => {
    expect(() =>
      parseCuriosity({ items: [], more: false, error_message: 'Sorry, there was an error.' }),
    ).toThrow();
    expect(
      parseCuriosity({ items: [], more: false, error_message: 'No more items.' }).photos,
    ).toEqual([]);
    expect(() => parseCuriosity({})).toThrow();
  });
});

describe('Perseverance source', () => {
  it('uses a sol window so that pagination keeps working', () => {
    const { params } = perseveranceRequest({ sol: 1000, date: '', camera: 'mastcam-z' }, 1, 24);
    expect(params['condition_2']).toBe('1000:sol:gte');
    expect(params['condition_3']).toBe('1000:sol:lte');
    expect(params['search']).toBe('MCZ_LEFT|MCZ_RIGHT');
    expect(params['extended']).toBe('sample_type::full');
    expect(params['num']).toBe('24');
    expect(params).not.toHaveProperty('sol');
  });

  it('maps every image size and knows when more pages exist', () => {
    const page = parsePerseverance(perseverance, 0, 2);
    const [first] = page.photos;
    expect(first.thumb).toBe(perseverance.images[0].image_files.small);
    expect(first.src).toBe(perseverance.images[0].image_files.large);
    expect(first.full).toBe(perseverance.images[0].image_files.full_res);
    expect(first.takenAt).toMatch(/Z$/);
    expect(page.hasMore).toBe(true);
  });
});

describe('Archive source for retired rovers', () => {
  it('searches the NASA library with one based pages', () => {
    const { params } = archiveRequest('spirit', 0, 24);
    expect(params['q']).toBe('Mars Exploration Rover Spirit');
    expect(params['page']).toBe('1');
  });

  it('maps library items without sol or camera', () => {
    const page = parseArchive('spirit', library);
    const [first] = page.photos;
    expect(first.sol).toBeNull();
    expect(first.cameraName).toBe('');
    expect(first.thumb).toContain('~thumb');
    expect(first.full).toContain('~orig');
    expect(page.hasMore).toBe(true);
  });
});
