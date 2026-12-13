import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { catchError, map, Observable, of, tap, throwError } from 'rxjs';
import { PictureOfTheDay } from '../models/space';
import { APOD_REQUEST, parseApod } from './apod';
import { newYorkClock } from './apod-schedule';

const KEY = 'rover.apod';
/** How long to wait before looking again for a picture that is late. */
const RETRY_MS = 3_600_000;

interface Stored {
  picture: PictureOfTheDay;
  checkedAt: number;
}

/** The picture of the day, requested at most once per publication. */
@Service()
export class DailyPicture {
  private readonly http = inject(HttpClient);

  load(): Observable<PictureOfTheDay> {
    const stored = read();
    if (stored && isFresh(stored)) return of(stored.picture);

    return this.http.get<unknown>(APOD_REQUEST.url, { params: APOD_REQUEST.params }).pipe(
      map(parseApod),
      tap((picture) => write({ picture, checkedAt: Date.now() })),
      // Yesterday's picture beats an error message.
      catchError((error) => (stored ? of(stored.picture) : throwError(() => error))),
    );
  }
}

function isFresh({ picture, checkedAt }: Stored): boolean {
  return picture.date >= newYorkClock(new Date()).day || Date.now() - checkedAt < RETRY_MS;
}

function read(): Stored | null {
  try {
    const stored = JSON.parse(localStorage.getItem(KEY) ?? 'null') as Stored | null;
    return stored?.picture?.date ? stored : null;
  } catch {
    return null;
  }
}

function write(stored: Stored): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(stored));
  } catch {
    // Storage may be full or blocked; the next visit simply asks again.
  }
}
