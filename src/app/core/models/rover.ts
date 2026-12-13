export type RoverId = 'curiosity' | 'perseverance' | 'spirit' | 'opportunity';

export interface CameraGroup {
  id: string;
  label: string;
  codes: string[];
}

export interface Rover {
  id: RoverId;
  name: string;
  status: 'active' | 'archive';
  landed: string;
  /** Last contact, only for finished missions. */
  ended?: string;
  site: string;
  summary: string;
  cameras: CameraGroup[];
}

const camera = (id: string, label: string, ...codes: string[]): CameraGroup => ({
  id,
  label,
  codes,
});

export const ROVERS: Record<RoverId, Rover> = {
  perseverance: {
    id: 'perseverance',
    name: 'Perseverance',
    status: 'active',
    landed: '2021-02-18',
    site: 'Jezero crater',
    summary: 'Collecting rock cores in an ancient river delta.',
    cameras: [
      camera('navcam', 'Navigation', 'NAVCAM_LEFT', 'NAVCAM_RIGHT'),
      camera('mastcam-z', 'Mastcam-Z', 'MCZ_LEFT', 'MCZ_RIGHT'),
      camera('front-hazcam', 'Front hazard', 'FRONT_HAZCAM_LEFT_A', 'FRONT_HAZCAM_RIGHT_A'),
      camera('rear-hazcam', 'Rear hazard', 'REAR_HAZCAM_LEFT', 'REAR_HAZCAM_RIGHT'),
      camera('watson', 'SHERLOC WATSON', 'SHERLOC_WATSON'),
      camera('supercam', 'SuperCam', 'SUPERCAM_RMI'),
      camera('skycam', 'SkyCam', 'SKYCAM'),
    ],
  },
  curiosity: {
    id: 'curiosity',
    name: 'Curiosity',
    status: 'active',
    landed: '2012-08-06',
    site: 'Gale crater',
    summary: 'Climbing Mount Sharp and reading its layers of Martian climate.',
    cameras: [
      camera('mastcam', 'Mastcam', 'MAST_LEFT', 'MAST_RIGHT'),
      camera('navcam', 'Navigation', 'NAV_LEFT_B', 'NAV_RIGHT_B'),
      camera('front-hazcam', 'Front hazard', 'FHAZ_LEFT_B', 'FHAZ_RIGHT_B'),
      camera('rear-hazcam', 'Rear hazard', 'RHAZ_LEFT_B', 'RHAZ_RIGHT_B'),
      camera('mahli', 'Hand lens', 'MAHLI'),
      camera('chemcam', 'ChemCam', 'CHEMCAM_RMI'),
      camera('mardi', 'Descent imager', 'MARDI'),
    ],
  },
  opportunity: {
    id: 'opportunity',
    name: 'Opportunity',
    status: 'archive',
    landed: '2004-01-25',
    ended: '2018-06-10',
    site: 'Meridiani Planum',
    summary: 'Built for 90 days, drove for more than 14 years.',
    cameras: [],
  },
  spirit: {
    id: 'spirit',
    name: 'Spirit',
    status: 'archive',
    landed: '2004-01-04',
    ended: '2010-03-22',
    site: 'Gusev crater',
    summary: 'Explored the Columbia Hills until it was caught in soft soil.',
    cameras: [],
  },
};

export const ROVER_LIST: Rover[] = Object.values(ROVERS);

export function isRoverId(value: unknown): value is RoverId {
  return typeof value === 'string' && Object.hasOwn(ROVERS, value);
}

export function cameraCodes(rover: RoverId, group: string): string[] {
  return ROVERS[rover].cameras.find((c) => c.id === group)?.codes ?? [];
}

export function cameraLabel(rover: RoverId, code: string): string {
  return ROVERS[rover].cameras.find((c) => c.codes.includes(code))?.label ?? code;
}
