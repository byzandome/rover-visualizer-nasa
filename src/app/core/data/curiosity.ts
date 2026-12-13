import { Photo, PhotoFilters, PhotoPage } from '../models/photo';
import { cameraCodes, cameraLabel } from '../models/rover';
import { ApiRequest, expectArray, nextDay } from './api-request';

interface CuriosityResponse {
  items?: {
    id: number;
    sol: number;
    instrument: string;
    url: string;
    https_url?: string;
    date_taken: string;
    title?: string;
    image_credit?: string;
  }[];
  more?: boolean;
  total?: number;
  error_message?: string;
}

const NO_MORE = 'No more items.';

export function curiosityRequest(filters: PhotoFilters, page: number, size: number): ApiRequest {
  const conditions = ['msl:mission'];
  if (filters.sol !== null) {
    conditions.push(`${filters.sol}:sol:in`);
  } else if (filters.date) {
    conditions.push(`${filters.date}:date_taken:gte`, `${nextDay(filters.date)}:date_taken:lt`);
  }

  const params: Record<string, string> = {
    order: 'sol desc,date_taken desc',
    per_page: String(size),
    page: String(page),
    extended: 'thumbnail::sample_type::noteq',
  };
  conditions.forEach((condition, index) => (params[`condition_${index + 1}`] = condition));

  const codes = cameraCodes('curiosity', filters.camera);
  if (codes.length) params['search'] = codes.join('|');

  return { url: 'https://mars.nasa.gov/api/v1/raw_image_items/', params };
}

export function parseCuriosity(response: unknown): PhotoPage {
  const body = response as CuriosityResponse;
  if (body.error_message && body.error_message !== NO_MORE) {
    throw new Error(`Curiosity feed: ${body.error_message}`);
  }

  const photos = expectArray(body.items, 'the Curiosity feed').map((item): Photo => {
    const url = item.https_url ?? item.url;
    return {
      id: `curiosity-${item.id}`,
      rover: 'curiosity',
      camera: item.instrument,
      cameraName: cameraLabel('curiosity', item.instrument),
      sol: item.sol,
      takenAt: item.date_taken,
      // The feed publishes one size only.
      thumb: url,
      src: url,
      full: url,
      title: item.title ?? `Sol ${item.sol}`,
      credit: item.image_credit ?? 'NASA/JPL-Caltech',
    };
  });

  return { photos, total: body.total ?? null, hasMore: body.more === true };
}
