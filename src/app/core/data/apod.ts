import { PictureOfTheDay } from '../models/space';
import { ApiRequest } from './api-request';

interface ApodEntry {
  date?: string;
  title?: string;
  /** HTML. */
  explanation?: string;
  alt?: string;
  permalink?: string;
  /** Original picture, or a still frame when the entry is a video. */
  hdurl?: string;
  /** HTML. */
  credit?: string;
  /** HTML. */
  copyright?: string;
}

export const APOD_REQUEST: ApiRequest = {
  url: '/api/nasa/apod',
  params: { per_page: '1' },
};

/** Parsing into a detached document runs no scripts and loads nothing. */
function textOf(html = ''): string {
  const { body } = new DOMParser().parseFromString(html, 'text/html');
  return (body.textContent ?? '').replace(/\s+/g, ' ').trim();
}

/** Originals weigh several megabytes; NASA's image service serves a resized copy. */
function resized(url: string): string {
  const dynamic = url.replace(
    'assets.science.nasa.gov/content/dam/',
    'assets.science.nasa.gov/dynamicimage/assets/',
  );
  return dynamic === url ? url : `${dynamic}?w=1280&fit=clip`;
}

/** The newest entry comes first. */
export function parseApod(response: unknown): PictureOfTheDay {
  const entry = Array.isArray(response) ? (response[0] as ApodEntry | undefined) : undefined;
  if (!entry?.title || !entry.permalink) throw new Error('Unexpected response from APOD');

  return {
    date: entry.date ?? '',
    title: entry.title,
    explanation: textOf(entry.explanation)
      .replace(/^Explanation:\s*/, '')
      .split(/Tomorrow.s picture:/)[0]
      .trim(),
    alt: entry.alt || entry.title,
    image: resized(entry.hdurl ?? ''),
    link: entry.permalink,
    credit: textOf(entry.copyright || entry.credit) || 'NASA',
  };
}
