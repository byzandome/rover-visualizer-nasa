import { RoverId } from './rover';

export interface Photo {
  /** Unique across rovers, e.g. `curiosity-1662881`. */
  id: string;
  rover: RoverId;
  /** Instrument code; empty when the source does not record it. */
  camera: string;
  cameraName: string;
  /** Martian day of the capture; `null` for archive photos. */
  sol: number | null;
  /** ISO 8601 timestamp in UTC. */
  takenAt: string;
  thumb: string;
  src: string;
  full: string;
  title: string;
  credit: string;
}

export interface PhotoPage {
  photos: Photo[];
  total: number | null;
  hasMore: boolean;
}

export interface PhotoFilters {
  sol: number | null;
  /** `YYYY-MM-DD`, or empty. */
  date: string;
  /** Camera group id, or empty for every camera. */
  camera: string;
}

export const NO_FILTERS: PhotoFilters = { sol: null, date: '', camera: '' };
