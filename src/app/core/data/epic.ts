import { EarthImage } from '../models/space';
import { ApiRequest, expectArray } from './api-request';

interface EpicItem {
  identifier: string;
  image: string;
  date: string;
  centroid_coordinates: { lat: number; lon: number };
  dscovr_j2000_position: { x: number; y: number; z: number };
}

const ARCHIVE = 'https://epic.gsfc.nasa.gov/archive/natural';

/** Images of one day, or the latest day available. */
export function earthRequest(date: string): ApiRequest {
  return { url: `/api/nasa/EPIC/api/natural${date ? `/date/${date}` : ''}`, params: {} };
}

export function parseEarthImages(response: unknown): EarthImage[] {
  return expectArray(response as EpicItem[], 'EPIC').map((item) => {
    const [day, time] = item.date.split(' ');
    const folder = `${ARCHIVE}/${day.replaceAll('-', '/')}`;
    const { x, y, z } = item.dscovr_j2000_position;
    return {
      id: item.identifier,
      takenAt: `${day}T${time}Z`,
      src: `${folder}/jpg/${item.image}.jpg`,
      thumb: `${folder}/thumbs/${item.image}.jpg`,
      lat: item.centroid_coordinates.lat,
      lon: item.centroid_coordinates.lon,
      distanceKm: Math.round(Math.hypot(x, y, z)),
    };
  });
}
