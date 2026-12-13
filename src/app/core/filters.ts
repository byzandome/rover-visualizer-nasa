import { NO_FILTERS, PhotoFilters } from './models/photo';
import { Rover } from './models/rover';

type Params = Record<string, string | undefined>;

/** The URL is user input: keep only what the rover can actually filter by. */
export function filtersFromParams(rover: Rover, params: Params): PhotoFilters {
  if (rover.status === 'archive') return NO_FILTERS;

  const sol = /^\d{1,5}$/.test(params['sol'] ?? '') ? Number(params['sol']) : null;
  const date = params['date'] ?? '';
  const validDate = /^\d{4}-\d{2}-\d{2}$/.test(date) && !Number.isNaN(Date.parse(date));
  const camera = rover.cameras.some((c) => c.id === params['camera']) ? params['camera']! : '';

  return { sol, date: sol === null && validDate ? date : '', camera };
}

export function paramsFromFilters({ sol, date, camera }: PhotoFilters): Record<string, string> {
  const params: Record<string, string> = {};
  if (sol !== null) params['sol'] = String(sol);
  else if (date) params['date'] = date;
  if (camera) params['camera'] = camera;
  return params;
}
