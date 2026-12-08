import type {
  LivePlaybackSync,
  LiveRoomState,
  LiveSyncAdapter,
  LiveSyncClientMessage,
  LiveSyncConfig,
  LiveSyncEvent,
  LiveSyncStatusEvent,
  PlayerConfig,
  Decision,
  HTMLVideoElementWithControlsList,
} from './types';
import type { SegmentManager } from './segmentManager';

type LiveSyncOptions = {
  adapter?: LiveSyncAdapter;
  role: 'host' | 'participant';
  driftToleranceSeconds: number;
};

export class LiveSyncManager {
  private readonly adapter?: LiveSyncAdapter;
  private readonly role: 'host' | 'participant';
  private readonly driftToleranceSeconds: number;
  private connected = false;
  private applyingRemoteSegment = false;
  private suppressNextPlayBroadcast = false;
  private suppressNextPauseBroadcast = false;
  private suppressPlayBroadcastTimer?: ReturnType<typeof setTimeout>;
  private suppressPauseBroadcastTimer?: ReturnType<typeof setTimeout>;
  private expectedRemoteSeek?: number;
  private latestState?: LiveRoomState;
  private eventListeners = new Set<(event: LiveSyncEvent) => void>();
  private statusListeners = new Set<(event: LiveSyncStatusEvent) => void>();

  constructor(
    private readonly videoElement: HTMLVideoElementWithControlsList,
    private readonly segmentManager: SegmentManager,
    private readonly config: PlayerConfig,
    options: LiveSyncOptions,
  ) {
    this.adapter = options.adapter;
    this.role = options.role;
    this.driftToleranceSeconds = options.driftToleranceSeconds;
  }

  public static validateConfig(config?: LiveSyncConfig): void {
    const driftToleranceSeconds = config?.driftToleranceSeconds ?? 0.75;
    if (!Number.isFinite(driftToleranceSeconds) || driftToleranceSeconds < 0) {
      throw new RangeError('liveSync.driftToleranceSeconds must be a non-negative number.');
    }
  }

  public static options(config?: LiveSyncConfig): LiveSyncOptions {
    this.validateConfig(config);
    return {
      adapter: config?.adapter,
      role: config?.role ?? 'participant',
      driftToleranceSeconds: config?.driftToleranceSeconds ?? 0.75,
    };
  }

  public get isHost(): boolean {
    return this.role === 'host';
  }

  public connect(): void {
    if (!this.adapter || this.connected) return;
    this.connected = true;

    try {
      void Promise.resolve(
        this.adapter.connect(
          (event) => this.handleEvent(event),
          (event) => this.notifyStatus(event),
        ),
      ).catch((error: unknown) => {
        this.notifyStatus({
          status: 'error',
          error: error instanceof Error ? error : new Error('Live sync connection failed.'),
        });
      });
    } catch (error) {
      this.notifyStatus({
        status: 'error',
        error: error instanceof Error ? error : new Error('Live sync connection failed.'),
      });
    }
  }

  public handleSegmentChange(to: string, mainVideoTimestamp?: number, isPlaying?: boolean): void {
    if (!this.isHost || this.applyingRemoteSegment) return;
    if (this.mediaSourcesMatch(to, this.config.videoUrl ?? '')) {
      this.publishPlaybackSync('seek', {
        videoUrl: to,
        videoTimestamp: mainVideoTimestamp ?? this.videoElement.currentTime,
        isPlaying,
      });
    } else {
      this.publishPlaybackSync('segment', {
        segmentUrl: to,
        mainVideoTimestamp: mainVideoTimestamp ?? this.videoElement.currentTime,
        isPlaying,
      });
    }
  }

  public handleCueTriggered(cueId: string): void {
    this.publishMessage({
      type: 'cue:triggered',
      payload: {
        cueId,
        videoTimestamp: this.videoElement.currentTime,
        serverTimestamp: this.getServerTimestamp(),
      },
    });
  }

  public handleDecisionSubmitted(decision: Decision): void {
    this.publishMessage({ type: 'decision:submitted', payload: { decision } });
  }

  public handlePlaybackEvent(action: 'play' | 'pause'): void {
    if (action === 'play') {
      if (this.suppressNextPlayBroadcast) this.clearPlayBroadcastSuppression();
      else if (this.isHost) this.publishPlaybackSync('play');
    } else if (this.suppressNextPauseBroadcast) {
      this.clearPauseBroadcastSuppression();
    } else if (this.isHost) {
      this.publishPlaybackSync('pause');
    }
  }

  public handleSeeked(): void {
    if (this.expectedRemoteSeek !== undefined) {
      const isRemoteSeek = Math.abs(this.videoElement.currentTime - this.expectedRemoteSeek) < 0.1;
      this.expectedRemoteSeek = undefined;
      if (isRemoteSeek) return;
    }
    if (this.isHost) this.publishPlaybackSync('seek');
  }

  public syncToLive(): void {
    if (this.latestState) this.applyState(this.latestState, true);
  }

  public onEvent(listener: (event: LiveSyncEvent) => void): () => void {
    this.eventListeners.add(listener);
    return () => this.eventListeners.delete(listener);
  }

  public onStatus(listener: (event: LiveSyncStatusEvent) => void): () => void {
    this.statusListeners.add(listener);
    return () => this.statusListeners.delete(listener);
  }

  public sendMessage(message: LiveSyncClientMessage): Promise<void> {
    if (!this.adapter) {
      return Promise.reject(new Error('Live sync is not configured for this player.'));
    }
    try {
      return Promise.resolve(this.adapter.send(message));
    } catch (error) {
      return Promise.reject(error);
    }
  }

  public destroy(): void {
    this.clearPlayBroadcastSuppression();
    this.clearPauseBroadcastSuppression();
    if (this.adapter) {
      try {
        void Promise.resolve(this.adapter.disconnect()).catch((error: unknown) => {
          console.error('Failed to disconnect live sync:', error);
        });
      } catch (error) {
        console.error('Failed to disconnect live sync:', error);
      }
    }
    this.eventListeners.clear();
    this.statusListeners.clear();
  }

  private handleEvent(event: LiveSyncEvent): void {
    this.eventListeners.forEach((listener) => {
      try {
        listener(event);
      } catch (error) {
        console.error('Live sync event listener failed:', error);
      }
    });

    if (event.type === 'room:state') {
      this.latestState = event.payload;
      this.applyState(event.payload);
    } else if (event.type === 'playback:sync' && !this.isHost) {
      const state: LiveRoomState = {
        ...event.payload,
        ...(event.payload.action === 'segment' && event.payload.segmentUrl
          ? { segmentUrl: event.payload.segmentUrl }
          : {}),
      };
      this.latestState = state;
      this.applyState(state);
    }
  }

  private applyState(state: LiveRoomState, force = false): void {
    let sourceChanged = false;
    if (state.segmentUrl) {
      const mainVideoUrl = state.mainVideoUrl ?? this.config.videoUrl ?? this.videoElement.src;
      sourceChanged = !this.mediaSourcesMatch(this.videoElement.src, state.segmentUrl);
      this.applyingRemoteSegment = true;
      try {
        this.segmentManager.syncSegment(
          state.segmentUrl,
          mainVideoUrl,
          state.mainVideoTimestamp ?? 0,
        );
      } finally {
        this.applyingRemoteSegment = false;
      }
    } else if (state.videoUrl) {
      sourceChanged = !this.mediaSourcesMatch(this.videoElement.src, state.videoUrl);
      this.applyingRemoteSegment = true;
      try {
        this.segmentManager.syncMainVideo(state.videoUrl);
      } finally {
        this.applyingRemoteSegment = false;
      }
    }

    if (sourceChanged) {
      if (!this.videoElement.paused) this.suppressPauseBroadcastOnce();
      this.videoElement.addEventListener(
        'loadedmetadata',
        () => {
          if (this.latestState === state) {
            if (state.segmentUrl) this.suppressPlayBroadcastOnce();
            this.applyPlaybackPosition(state, true);
          }
        },
        { once: true },
      );
      return;
    }
    this.applyPlaybackPosition(state, force);
  }

  private applyPlaybackPosition(state: LiveRoomState, force: boolean): void {
    const now = this.getServerTimestamp();
    const targetTime =
      state.videoTimestamp +
      (state.isPlaying ? Math.max(0, now - state.serverTimestamp) / 1000 : 0);
    const drift = Math.abs(targetTime - this.videoElement.currentTime);

    if (force || drift > this.driftToleranceSeconds) {
      this.expectedRemoteSeek = targetTime;
      this.videoElement.currentTime = targetTime;
    }

    if (state.isPlaying && this.videoElement.paused) {
      try {
        this.suppressPlayBroadcastOnce();
        void Promise.resolve(this.videoElement.play()).catch((error: unknown) => {
          this.clearPlayBroadcastSuppression();
          console.error('Live sync playback failed:', error);
        });
      } catch (error) {
        this.clearPlayBroadcastSuppression();
        console.error('Live sync playback failed:', error);
      }
    } else if (!state.isPlaying && !this.videoElement.paused) {
      this.suppressPauseBroadcastOnce();
      this.videoElement.pause();
    }
  }

  private suppressPlayBroadcastOnce(): void {
    this.suppressNextPlayBroadcast = true;
    if (this.suppressPlayBroadcastTimer !== undefined) {
      clearTimeout(this.suppressPlayBroadcastTimer);
    }
    this.suppressPlayBroadcastTimer = setTimeout(() => {
      this.clearPlayBroadcastSuppression();
    }, 1_000);
  }

  private clearPlayBroadcastSuppression(): void {
    this.suppressNextPlayBroadcast = false;
    if (this.suppressPlayBroadcastTimer !== undefined) {
      clearTimeout(this.suppressPlayBroadcastTimer);
      this.suppressPlayBroadcastTimer = undefined;
    }
  }

  private suppressPauseBroadcastOnce(): void {
    this.suppressNextPauseBroadcast = true;
    if (this.suppressPauseBroadcastTimer !== undefined) {
      clearTimeout(this.suppressPauseBroadcastTimer);
    }
    this.suppressPauseBroadcastTimer = setTimeout(() => {
      this.clearPauseBroadcastSuppression();
    }, 1_000);
  }

  private clearPauseBroadcastSuppression(): void {
    this.suppressNextPauseBroadcast = false;
    if (this.suppressPauseBroadcastTimer !== undefined) {
      clearTimeout(this.suppressPauseBroadcastTimer);
      this.suppressPauseBroadcastTimer = undefined;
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

  private publishPlaybackSync(
    action: LivePlaybackSync['action'],
    extra: Pick<
      LivePlaybackSync,
      | 'segmentUrl'
      | 'videoUrl'
      | 'videoTimestamp'
      | 'mainVideoUrl'
      | 'mainVideoTimestamp'
      | 'isPlaying'
    > = {},
  ): void {
    this.publishMessage({
      type: 'playback:sync',
      payload: {
        action,
        videoTimestamp: extra.videoTimestamp ?? this.videoElement.currentTime,
        serverTimestamp: this.getServerTimestamp(),
        isPlaying: extra.isPlaying ?? !this.videoElement.paused,
        ...(action === 'segment'
          ? {
              mainVideoUrl: this.config.videoUrl,
              mainVideoTimestamp: extra.mainVideoTimestamp ?? this.videoElement.currentTime,
            }
          : {}),
        ...extra,
      },
    });
  }

  private getServerTimestamp(): number {
    return this.adapter?.getServerTimestamp?.() ?? Date.now();
  }

  private publishMessage(message: LiveSyncClientMessage): void {
    if (!this.adapter) return;
    try {
      void Promise.resolve(this.adapter.send(message)).catch((error: unknown) => {
        console.error(
          `Failed to publish live sync message "${message.type}":`,
          error instanceof Error ? error : new Error('Live sync message could not be sent.'),
        );
      });
    } catch (error) {
      console.error(
        `Failed to publish live sync message "${message.type}":`,
        error instanceof Error ? error : new Error('Live sync message could not be sent.'),
      );
    }
  }

  private notifyStatus(event: LiveSyncStatusEvent): void {
    this.statusListeners.forEach((listener) => {
      try {
        listener(event);
      } catch (error) {
        console.error('Live sync status listener failed:', error);
      }
    });
  }
}
