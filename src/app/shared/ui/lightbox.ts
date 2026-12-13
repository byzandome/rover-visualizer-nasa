import { DatePipe } from '@angular/common';
import {
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  model,
  signal,
  viewChild,
} from '@angular/core';
import { Photo } from '../../core/models/photo';
import { ROVERS } from '../../core/models/rover';
import { cameraName } from '../../core/i18n/camera-name';
import { Favorites } from '../../core/stores/favorites';
import { Icon } from './icon';
import { I18n } from '../../core/i18n/i18n';

@Component({
  selector: 'app-lightbox',
  imports: [DatePipe, Icon],
  templateUrl: './lightbox.html',
})
export class Lightbox {
  protected readonly i18n = inject(I18n);
  readonly photos = input.required<Photo[]>();
  /** Position in `photos`, or `null` when closed. */
  readonly index = model<number | null>(null);

  protected readonly favorites = inject(Favorites);
  protected readonly rovers = ROVERS;
  protected cameraName(photo: Photo): string {
    return cameraName(this.i18n.t(), photo);
  }
  protected readonly notice = signal<'' | 'copied' | 'shareFailed'>('');
  protected readonly noticeText = computed(() => {
    const notice = this.notice();
    return notice && this.i18n.t().photo[notice];
  });
  protected readonly photo = computed(() => {
    const index = this.index();
    return index === null ? undefined : this.photos()[index];
  });

  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('dialog');
  private swipeStart = 0;

  constructor() {
    effect(() => {
      const dialog = this.dialog().nativeElement;
      if (this.photo() && !dialog.open) dialog.showModal?.();
      if (!this.photo() && dialog.open) dialog.close();
    });
  }

  protected step(offset: number): void {
    const next = (this.index() ?? 0) + offset;
    if (next < 0 || next >= this.photos().length) return;
    this.notice.set('');
    this.index.set(next);
  }

  protected close(): void {
    this.notice.set('');
    this.index.set(null);
  }

  protected swipeFrom(event: PointerEvent): void {
    this.swipeStart = event.clientX;
  }

  protected swipeTo(event: PointerEvent): void {
    const distance = event.clientX - this.swipeStart;
    if (Math.abs(distance) > 60) this.step(distance < 0 ? 1 : -1);
  }

  protected async share(photo: Photo): Promise<void> {
    try {
      if (navigator.share) {
        await navigator.share({ title: photo.title, url: photo.full });
      } else {
        await navigator.clipboard.writeText(photo.full);
        this.notice.set('copied');
      }
    } catch (error) {
      // Closing the share sheet rejects too, and is not a failure.
      if ((error as Error).name !== 'AbortError') this.notice.set('shareFailed');
    }
  }

  protected async download(photo: Photo): Promise<void> {
    try {
      const response = await fetch(photo.full);
      if (!response.ok) throw new Error(response.statusText);
      const url = URL.createObjectURL(await response.blob());
      const link = document.createElement('a');
      link.href = url;
      link.download = photo.full.split('/').pop() ?? photo.id;
      link.click();
      URL.revokeObjectURL(url);
    } catch {
      // Some image hosts forbid cross-origin reads: show the original instead.
      window.open(photo.full, '_blank', 'noopener');
    }
  }
}
