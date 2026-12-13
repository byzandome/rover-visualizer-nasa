import { Photo, PhotoPage } from '../models/photo';
import { RoverId, ROVERS } from '../models/rover';
import { ApiRequest, expectArray } from './api-request';

interface LibraryResponse {
  collection?: {
    items?: {
      data: {
        nasa_id: string;
        title: string;
        date_created: string;
        secondary_creator?: string;
      }[];
      links?: { href: string }[];
    }[];
    links?: { rel: string }[];
    metadata?: { total_hits?: number };
  };
}

export function archiveRequest(rover: RoverId, page: number, size: number): ApiRequest {
  return {
    url: 'https://images-api.nasa.gov/search',
    params: {
      q: `Mars Exploration Rover ${ROVERS[rover].name}`,
      media_type: 'image',
      page: String(page + 1),
      page_size: String(size),
    },
  };
}

export function parseArchive(rover: RoverId, response: unknown): PhotoPage {
  const { collection } = response as LibraryResponse;
  const items = expectArray(collection?.items, 'the NASA image library');

  const photos = items.flatMap((item): Photo[] => {
    const [data] = item.data;
    const links = item.links?.map((link) => link.href) ?? [];
    const sized = (suffix: string) => links.find((href) => href.includes(`~${suffix}.`));
    const thumb = sized('thumb') ?? sized('small') ?? links[0];
    if (!data || !thumb) return [];

    return [
      {
        id: `${rover}-${data.nasa_id}`,
        rover,
        camera: '',
        cameraName: '',
        sol: null,
        takenAt: data.date_created,
        thumb,
        src: sized('large') ?? sized('medium') ?? sized('orig') ?? thumb,
        full: sized('orig') ?? thumb,
        title: data.title,
        credit: data.secondary_creator ?? 'NASA/JPL-Caltech',
      },
    ];
  });

  return {
    photos,
    total: collection?.metadata?.total_hits ?? null,
    hasMore: collection?.links?.some((link) => link.rel === 'next') === true,
  };
}
