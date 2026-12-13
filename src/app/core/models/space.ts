export interface Asteroid {
  id: string;
  name: string;
  date: string;
  missKm: number;
  /** Miss distance in multiples of the Earth–Moon distance. */
  missLunar: number;
  velocityKms: number;
  diameterMin: number;
  diameterMax: number;
  hazardous: boolean;
  url: string;
}

export interface SpaceEvent {
  id: string;
  type: string;
  label: string;
  time: string;
  summary: string;
  url: string;
  speedKms: number | null;
}

export interface EarthImage {
  id: string;
  takenAt: string;
  src: string;
  thumb: string;
  lat: number;
  lon: number;
  distanceKm: number;
}

export interface PictureOfTheDay {
  date: string;
  title: string;
  explanation: string;
  alt: string;
  image: string;
  link: string;
  credit: string;
}
