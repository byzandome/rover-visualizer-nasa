import { Photo } from '../models/photo';
import { ROVERS } from '../models/rover';
import { Dictionary } from './en';

/** Camera of a photo in the current language; unknown instruments keep their code. */
export function cameraName(words: Dictionary, photo: Photo): string {
  const group = ROVERS[photo.rover].cameras.find((item) => item.codes.includes(photo.camera));
  return group ? words.cameras[group.id] : photo.cameraName;
}
