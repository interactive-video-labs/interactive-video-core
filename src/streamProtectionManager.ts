import type { PlayerConfig, PlayerProtectionConfig } from './types';
import type { HTMLVideoElementWithControlsList } from './types';
import type { SegmentManager } from './segmentManager';

export class StreamProtectionManager {
  private protectionTimer?: ReturnType<typeof setTimeout>;
  private protectionContextMenuHandler?: EventListener;
  private protectionKeyDownHandler?: EventListener;
  private refreshingStreamToken = false;
  private destroyed = false;

  constructor(
    private readonly videoContainer: HTMLElement,
    private readonly videoElement: HTMLVideoElementWithControlsList,
    private readonly segmentManager: SegmentManager,
    private readonly config: PlayerConfig,
  ) {
    this.configure(config.protection);
  }

  public scheduleStreamTokenRefresh(videoUrl: string, expiresAt?: number | Date): void {
    const protection = this.config.protection;
    if (!protection?.onStreamTokenExpiring || expiresAt === undefined) return;

    const expiryTimestamp = expiresAt instanceof Date ? expiresAt.getTime() : expiresAt;
    const refreshBeforeExpiryMs = protection.refreshBeforeExpiryMs ?? 30_000;
    if (!Number.isFinite(expiryTimestamp)) {
      throw new RangeError('protection.expiresAt must be a valid timestamp.');
    }
    if (!Number.isFinite(refreshBeforeExpiryMs) || refreshBeforeExpiryMs < 0) {
      throw new RangeError('protection.refreshBeforeExpiryMs must be a non-negative number.');
    }

    if (this.protectionTimer !== undefined) clearTimeout(this.protectionTimer);
    const refreshAt = expiryTimestamp - refreshBeforeExpiryMs;
    const delay = Math.max(0, Math.min(refreshAt - Date.now(), 2_147_483_647));
    this.protectionTimer = setTimeout(() => {
      if (Date.now() < refreshAt) {
        this.scheduleStreamTokenRefresh(videoUrl, expiresAt);
        return;
      }
      void this.refreshStreamToken(videoUrl, expiryTimestamp);
    }, delay);
  }

  public destroy(): void {
    this.destroyed = true;
    if (this.protectionTimer !== undefined) clearTimeout(this.protectionTimer);
    if (this.protectionContextMenuHandler) {
      this.videoContainer.removeEventListener('contextmenu', this.protectionContextMenuHandler);
      this.videoElement.removeEventListener('contextmenu', this.protectionContextMenuHandler);
    }
    if (this.protectionKeyDownHandler) {
      this.videoContainer.removeEventListener('keydown', this.protectionKeyDownHandler);
    }
  }

  private configure(protection?: PlayerProtectionConfig): void {
    if (protection?.disableDownloadAttribute) this.videoElement.controlsList = 'nodownload';
    if (protection?.disablePictureInPicture) this.videoElement.disablePictureInPicture = true;

    if (protection?.preventContextMenu) {
      this.protectionContextMenuHandler = (event: Event) => event.preventDefault();
      this.videoContainer.addEventListener('contextmenu', this.protectionContextMenuHandler);
      this.videoElement.addEventListener('contextmenu', this.protectionContextMenuHandler);
    }

    if (protection?.blockSaveShortcut) {
      this.protectionKeyDownHandler = (event: Event) => {
        const keyboardEvent = event as KeyboardEvent;
        const target = keyboardEvent.target;
        const isEditableTarget =
          target instanceof HTMLElement &&
          (target.isContentEditable || Boolean(target.closest('input, textarea, select')));
        if (
          !isEditableTarget &&
          (keyboardEvent.ctrlKey || keyboardEvent.metaKey) &&
          !keyboardEvent.altKey &&
          keyboardEvent.key.toLowerCase() === 's'
        ) {
          keyboardEvent.preventDefault();
        }
      };
      this.videoContainer.addEventListener('keydown', this.protectionKeyDownHandler);
    }

    const watermark = protection?.watermark;
    if (watermark?.enabled) {
      const watermarkElement = document.createElement('div');
      watermarkElement.className = 'ivl-player-watermark';
      watermarkElement.textContent = watermark.text;
      watermarkElement.setAttribute('aria-hidden', 'true');
      const opacity = watermark.opacity ?? 0.15;
      if (!Number.isFinite(opacity) || opacity < 0 || opacity > 1) {
        throw new RangeError('protection.watermark.opacity must be between 0 and 1.');
      }
      watermarkElement.style.opacity = String(opacity);
      this.videoContainer.appendChild(watermarkElement);
    }
  }

  private async refreshStreamToken(videoUrl: string, expiresAt: number): Promise<void> {
    const refresh = this.config.protection?.onStreamTokenExpiring;
    if (!refresh || this.refreshingStreamToken) return;
    this.refreshingStreamToken = true;

    try {
      const result = await refresh({ videoUrl, expiresAt });
      const signedUrl = typeof result === 'string' ? result : result.signedUrl;
      if (!signedUrl) throw new Error('Stream token refresh did not return a signed URL.');
      if (this.destroyed) return;

      this.config.videoUrl = signedUrl;
      this.segmentManager.refreshMainVideoSource(videoUrl, signedUrl);
      if (this.mediaSourcesMatch(this.videoElement.src, videoUrl)) {
        const currentTime = this.videoElement.currentTime;
        const wasPlaying = !this.videoElement.paused;
        this.videoElement.addEventListener(
          'loadedmetadata',
          () => {
            this.videoElement.currentTime = currentTime;
            if (wasPlaying) {
              this.videoElement.play().catch((error: unknown) => {
                console.error('Video playback failed after stream token refresh:', error);
              });
            }
          },
          { once: true },
        );
        this.videoElement.src = signedUrl;
        this.videoElement.load();
      }
      if (typeof result !== 'string') {
        this.scheduleStreamTokenRefresh(signedUrl, result.expiresAt);
      }
    } catch (error) {
      console.error('Stream token refresh failed:', error);
    } finally {
      this.refreshingStreamToken = false;
    }
  }

  private mediaSourcesMatch(currentSource: string, targetSource: string): boolean {
    if (currentSource === targetSource) return true;
    try {
      return (
        new URL(currentSource, document.baseURI).href ===
        new URL(targetSource, document.baseURI).href
      );
    } catch {
      return false;
    }
  }
}
