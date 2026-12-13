import { ThemeMode } from '../../../core/theme';

type Rgb = [number, number, number];
type Rgba = [number, number, number, number];

/** The colours of the globe. The night side stays dark enough for the city lights in both. */
export interface Palette {
  near: number;
  danger: number;
  moon: number;
  line: number;
  sun: number;
  target: number;
  stars: number;
  seaDay: Rgb;
  seaNight: Rgb;
  soilDay: Rgb;
  soilNight: Rgb;
  coastDay: Rgba;
  coastNight: Rgba;
  gridDay: Rgba;
  gridNight: Rgba;
  labelBack: string;
  labelText: string;
}

export const PALETTES: Record<ThemeMode, Palette> = {
  dark: {
    near: 0xc3cbdb,
    danger: 0xff5a62,
    moon: 0x8fb6ff,
    line: 0xdfe6f5,
    sun: 0xffc857,
    target: 0xffffff,
    stars: 0xbfd6ff,
    seaDay: [0.045, 0.062, 0.095],
    seaNight: [0, 0, 0],
    soilDay: [0.19, 0.215, 0.265],
    soilNight: [0.055, 0.065, 0.085],
    coastDay: [0.93, 0.95, 1, 0.85],
    coastNight: [0.55, 0.62, 0.75, 0.55],
    gridDay: [1, 1, 1, 0.12],
    gridNight: [1, 1, 1, 0.08],
    labelBack: '#000',
    labelText: '#dfe6f5',
  },
  light: {
    near: 0x3d4a66,
    danger: 0xc4202f,
    moon: 0x2f5fb3,
    line: 0x2a3550,
    sun: 0x855300,
    target: 0x0d1424,
    stars: 0x465470,
    seaDay: [0.89, 0.92, 0.97],
    seaNight: [0.16, 0.2, 0.31],
    soilDay: [0.74, 0.79, 0.87],
    soilNight: [0.25, 0.3, 0.43],
    coastDay: [0.13, 0.17, 0.28, 0.85],
    coastNight: [0.78, 0.83, 0.93, 0.55],
    gridDay: [0.05, 0.08, 0.14, 0.14],
    gridNight: [1, 1, 1, 0.1],
    labelBack: '#f4f6fb',
    labelText: '#0d1424',
  },
};
