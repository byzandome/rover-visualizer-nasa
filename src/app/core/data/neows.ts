import { Asteroid } from '../models/space';
import { ApiRequest } from './api-request';

interface NeoResponse {
  near_earth_objects?: Record<
    string,
    {
      id: string;
      name: string;
      nasa_jpl_url: string;
      is_potentially_hazardous_asteroid: boolean;
      estimated_diameter: {
        meters: { estimated_diameter_min: number; estimated_diameter_max: number };
      };
      close_approach_data: {
        close_approach_date: string;
        miss_distance: { kilometers: string; lunar: string };
        relative_velocity: { kilometers_per_second: string };
      }[];
    }[]
  >;
}

export function asteroidsRequest(start: string, end: string): ApiRequest {
  return { url: '/api/nasa/neo/rest/v1/feed', params: { start_date: start, end_date: end } };
}

/** Nearest first. */
export function parseAsteroids(response: unknown): Asteroid[] {
  const { near_earth_objects: days } = response as NeoResponse;
  if (!days) throw new Error('Unexpected response from NeoWs');

  return Object.values(days)
    .flat()
    .flatMap((object): Asteroid[] => {
      const [approach] = object.close_approach_data;
      if (!approach) return [];
      return [
        {
          id: object.id,
          name: object.name.replace(/[()]/g, ''),
          date: approach.close_approach_date,
          missKm: Number(approach.miss_distance.kilometers),
          missLunar: Number(approach.miss_distance.lunar),
          velocityKms: Number(approach.relative_velocity.kilometers_per_second),
          diameterMin: object.estimated_diameter.meters.estimated_diameter_min,
          diameterMax: object.estimated_diameter.meters.estimated_diameter_max,
          hazardous: object.is_potentially_hazardous_asteroid,
          url: object.nasa_jpl_url,
        },
      ];
    })
    .sort((a, b) => a.missLunar - b.missLunar);
}
