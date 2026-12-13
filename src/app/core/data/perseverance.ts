import { Photo, PhotoFilters, PhotoPage } from '../models/photo';
import { cameraCodes, cameraLabel } from '../models/rover';
import { ApiRequest, expectArray, nextDay } from './api-request';

interface PerseveranceResponse {
  images?: {
    imageid: string;
    sol: number;
    camera: { instrument: string };
    image_files: { small: string; medium: string; large: string; full_res: string };
    date_taken_utc: string;
    title?: string;
    credit?: string;
  }[];
  total_results?: number;
}

export function perseveranceRequest(filters: PhotoFilters, page: number, size: number): ApiRequest {
  const params: Record<string, string> = {
    feed: 'raw_images',
    category: 'mars2020',
    feedtype: 'json',
    order: 'sol desc',
    num: String(size),
    page: String(page),
    extended: 'sample_type::full',
  };

  // The `sol` parameter returns the whole sol and ignores paging, so use a range instead.
  const conditions: string[] = [];
  if (filters.sol !== null) {
    conditions.push(`${filters.sol}:sol:gte`, `${filters.sol}:sol:lte`);
  } else if (filters.date) {
    conditions.push(`${filters.date}:date_taken:gte`, `${nextDay(filters.date)}:date_taken:lt`);
  }
  // The site numbers conditions from 2 on this endpoint.
  conditions.forEach((condition, index) => (params[`condition_${index + 2}`] = condition));

  const codes = cameraCodes('perseverance', filters.camera);
  if (codes.length) params['search'] = codes.join('|');

  return { url: 'https://mars.nasa.gov/rss/api/', params };
}

/** Timestamps arrive without a zone although they are UTC. */
function asUtc(timestamp: string): string {
  return timestamp.endsWith('Z') ? timestamp : `${timestamp}Z`;
}

export function parsePerseverance(response: unknown, page: number, size: number): PhotoPage {
  const body = response as PerseveranceResponse;
  const images = expectArray(body.images, 'the Perseverance feed');
  const total = body.total_results ?? null;

  const photos = images.map((image): Photo => ({
    id: `perseverance-${image.imageid}`,
    rover: 'perseverance',
    camera: image.camera.instrument,
    cameraName: cameraLabel('perseverance', image.camera.instrument),
    sol: image.sol,
    takenAt: asUtc(image.date_taken_utc),
    thumb: image.image_files.small,
    src: image.image_files.large,
    full: image.image_files.full_res,
    title: image.title ?? `Sol ${image.sol}`,
    credit: image.credit ?? 'NASA/JPL-Caltech',
  }));

  const hasMore = total === null ? images.length === size : (page + 1) * size < total;
  return { photos, total, hasMore: images.length > 0 && hasMore };
}
