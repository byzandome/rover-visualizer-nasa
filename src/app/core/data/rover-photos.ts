import { HttpClient } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import { map, Observable } from 'rxjs';
import { PhotoFilters, PhotoPage } from '../models/photo';
import { RoverId } from '../models/rover';
import { ApiRequest } from './api-request';
import { archiveRequest, parseArchive } from './archive';
import { curiosityRequest, parseCuriosity } from './curiosity';
import { parsePerseverance, perseveranceRequest } from './perseverance';

export const PAGE_SIZE = 24;

/** One door to the three photo sources. Pages are zero based. */
@Service()
export class RoverPhotos {
  private readonly http = inject(HttpClient);

  page(
    rover: RoverId,
    filters: PhotoFilters,
    page: number,
    size = PAGE_SIZE,
  ): Observable<PhotoPage> {
    switch (rover) {
      case 'curiosity':
        return this.get(curiosityRequest(filters, page, size)).pipe(map(parseCuriosity));
      case 'perseverance':
        return this.get(perseveranceRequest(filters, page, size)).pipe(
          map((body) => parsePerseverance(body, page, size)),
        );
      default:
        return this.get(archiveRequest(rover, page, size)).pipe(
          map((body) => parseArchive(rover, body)),
        );
    }
  }

  private get({ url, params }: ApiRequest): Observable<unknown> {
    return this.http.get<unknown>(url, { params });
  }
}
