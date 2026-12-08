import { StateMachine } from './stateMachine';
import { CueHandler } from './interactions/cueHandler';
import { InteractionManager } from './interactions/interactionManager';
import { Analytics } from './analytics';
import { SegmentManager } from './media/segmentManager';
import { I18n } from './i18n';

import type {
  PlayerConfig,
  CuePoint,
  AnalyticsEvent,
  PlayerState,
  HTMLVideoElementWithControlsList,
  Translations,
  AnalyticsPayload,
  DecisionAdapter,
  LiveSyncClientMessage,
  LiveSyncEvent,
  LiveSyncStatusEvent,
} from './types';
import { InMemoryDecisionAdapter } from './adapters/InMemoryDecisionAdapter';
import { LocalStorageDecisionAdapter } from './adapters/localStorageDecisionAdapter';
import { FALLBACK_CSS } from './style';
import { SubtitlesManager } from './media/subtitlesManager';
import { TimelineDebugger } from './diagnostics/timelineDebugger';
import { LiveSyncManager } from './liveSync/liveSyncManager';
import { StreamProtectionManager } from './media/streamProtectionManager';

/**
 * The main class for the Interactive Video Labs Player.
 * This class orchestrates the video playback, cue handling, interaction management,
 * and analytics tracking.
 */
export class IVLabsPlayer {
  private videoElement: HTMLVideoElementWithControlsList;
  private config: PlayerConfig;
  private stateMachine: StateMachine;
  private cueHandler: CueHandler;
  private interactionManager: InteractionManager;
  private analytics: Analytics;
  private segmentManager: SegmentManager;
  private i18n: I18n;
  private decisionAdapter: DecisionAdapter;
  private liveSyncManager: LiveSyncManager;
  private streamProtectionManager: StreamProtectionManager;
  private subtitlesManager?: SubtitlesManager;
  private timelineDebugger?: TimelineDebugger;
  private pauseForInteraction = false;

  private videoContainer: HTMLElement;
  private subtitlesElement?: HTMLTrackElement;
  private videoEventListeners: Array<{ event: string; listener: EventListener }> = [];

  constructor(target: string, config: PlayerConfig) {
    const targetElement = document.getElementById(target);
    if (!targetElement) throw new Error(`Target container with ID "${target}" not found.`);

    this.config = config;
    const liveSyncOptions = LiveSyncManager.options(config.liveSync);

    this.videoContainer = document.createElement('div');
    this.videoContainer.className = 'ivl-player-container';

    this.videoElement = document.createElement('video') as HTMLVideoElementWithControlsList;
    this.videoElement.controls = true;
    this.segmentManager = new SegmentManager(this.videoElement);
    this.streamProtectionManager = new StreamProtectionManager(
      this.videoContainer,
      this.videoElement,
      this.segmentManager,
      config,
    );
    this.liveSyncManager = new LiveSyncManager(
      this.videoElement,
      this.segmentManager,
      config,
      liveSyncOptions,
    );

    if (config.subtitlesUrl) {
      this.subtitlesElement = document.createElement('track');
      this.subtitlesElement.src = config.subtitlesUrl;
      this.subtitlesElement.kind = 'subtitles';
      this.subtitlesElement.default = true;
      this.subtitlesManager = new SubtitlesManager(this.subtitlesElement, config.cues);
      this.videoElement.appendChild(this.subtitlesElement);
      this.subtitlesManager.onLoad((cues) => {
        this.start(cues);
      });
    }

    this.videoContainer.appendChild(this.videoElement);
    targetElement.innerHTML = '';
    targetElement.appendChild(this.videoContainer);

    this._injectFallbackCss();

    this.i18n = new I18n();
    if (config.translations) {
      for (const [locale, translations] of Object.entries(config.translations)) {
        this.i18n.load(locale, translations);
      }
    }
    if (config.locale) {
      this.i18n.setLocale(config.locale);
    }

    if (config.decisionAdapter) {
      this.decisionAdapter = config.decisionAdapter;
    } else if (config.decisionAdapterType === 'localStorage') {
      this.decisionAdapter = new LocalStorageDecisionAdapter();
    } else {
      this.decisionAdapter = new InMemoryDecisionAdapter();
    }
    this.analytics = new Analytics();
    this.stateMachine = new StateMachine(config.initialState || 'idle');
    this.configureStateTransitions();
    this.interactionManager = new InteractionManager(
      this.videoContainer,
      this.i18n,
      this.decisionAdapter,
    );
    this.cueHandler = new CueHandler(this.videoElement);
    if (config.debugger) {
      this.timelineDebugger = new TimelineDebugger(
        this.videoElement,
        this.videoContainer,
        config.cues || [],
        () => this.stateMachine.getState(),
      );
    }
    this.segmentManager.onSegmentChange((from, to, mainVideoTimestamp, isPlaying) => {
      this.timelineDebugger?.recordSegment(from, to);
      this.liveSyncManager.handleSegmentChange(to, mainVideoTimestamp, isPlaying);
    });
    if (!config.subtitlesUrl) {
      this.start(config.cues);
    }
  }

  private start(cues?: CuePoint[]) {
    this.cueHandler.registerCues(cues || []);
    this.timelineDebugger?.setCues(cues || []);
    if (!this.config.videoUrl) throw new Error('videoUrl must be provided in the PlayerConfig.');
    this.videoElement.src = this.config.videoUrl;
    this.streamProtectionManager.scheduleStreamTokenRefresh(
      this.config.videoUrl,
      this.config.protection?.expiresAt,
    );
    this.bindEvents();
    this.cueHandler.start();
    this.liveSyncManager.connect();
  }

  /**
   * Binds event listeners for cue handling, interaction response, and analytics.
   */
  private bindEvents(): void {
    this.cueHandler.onCue((cue: CuePoint) => {
      this.timelineDebugger?.recordCue(cue);
      this.analytics.track('onCueEnter', {
        event: 'onCueEnter',
        cueId: cue.id,
        timestamp: Date.now(),
      });
      this.liveSyncManager.handleCueTriggered(cue.id);

      if (cue.payload?.interaction) {
        this.pauseForInteraction = true;
        this.videoElement.pause();
        this.transitionState('waitingForInteraction');
        this.interactionManager.handleInteractionCue(cue);
        this.analytics.track('onPromptShown', {
          event: 'onPromptShown',
          cueId: cue.id,
          timestamp: Date.now(),
        });
      } else {
        this.transitionState('playing');
      }
    });
    this.interactionManager.onResponse((response: unknown, cue: CuePoint) => {
      this.timelineDebugger?.recordInteractionResponse(cue.id, response);
      this.analytics.track('onInteractionSelected', {
        event: 'onInteractionSelected',
        cueId: cue.id,
        data: { response },
        timestamp: Date.now(),
      });

      const nextSegment =
        typeof response === 'object' &&
        response !== null &&
        'nextSegment' in response &&
        typeof response.nextSegment === 'string'
          ? response.nextSegment
          : undefined;

      if (nextSegment) {
        this.analytics.track('onBranchJump', {
          event: 'onBranchJump',
          cueId: cue.id,
          data: { nextSegment },
          timestamp: Date.now(),
        });
        this.segmentManager.playSegment(nextSegment);
      } else {
        this.pauseForInteraction = false;
        this.videoElement.play().catch((error) => {
          console.error('Video playback failed:', error);
        });
      }
      console.log('Interaction response received:', response);
      this.pauseForInteraction = false;
      this.transitionState('playing');
      this.analytics.track('INTERACTION_COMPLETED', {
        event: 'INTERACTION_COMPLETED',
        cueId: cue.id,
        data: { response },
        timestamp: Date.now(),
      });
    });
    this.interactionManager.onDecisionSubmitted((decision) => {
      this.liveSyncManager.handleDecisionSubmitted(decision);
    });

    this.addVideoEventListener('play', () => {
      this.transitionState('playing');
      this.timelineDebugger?.recordPlaybackEvent('play');
      this.analytics.track('VIDEO_STARTED', {
        event: 'VIDEO_STARTED',
        timestamp: Date.now(),
      });
      this.liveSyncManager.handlePlaybackEvent('play');
    });

    this.addVideoEventListener('pause', () => {
      if (!this.pauseForInteraction) this.transitionState('idle');
      this.timelineDebugger?.recordPlaybackEvent('pause');
      this.analytics.track('VIDEO_PAUSED', {
        event: 'VIDEO_PAUSED',
        timestamp: Date.now(),
      });
      this.liveSyncManager.handlePlaybackEvent('pause');
    });

    this.addVideoEventListener('seeked', () => {
      this.liveSyncManager.handleSeeked();
    });

    this.addVideoEventListener('ended', () => {
      this.transitionState('ended');
      this.timelineDebugger?.recordPlaybackEvent('ended');
      this.analytics.track('VIDEO_ENDED', {
        event: 'VIDEO_ENDED',
        timestamp: Date.now(),
      });
    });

    this.addVideoEventListener('error', () => {
      this.transitionState('error');
      this.timelineDebugger?.recordPlaybackEvent('error');
    });
  }

  private addVideoEventListener(event: string, listener: EventListener): void {
    this.videoEventListeners.push({ event, listener });
    this.videoElement.addEventListener(event, listener);
  }

  private configureStateTransitions(): void {
    const transitions: Record<PlayerState, PlayerState[]> = {
      idle: ['playing', 'waitingForInteraction', 'ended', 'error'],
      playing: ['idle', 'waitingForInteraction', 'ended', 'error'],
      waitingForInteraction: ['idle', 'playing', 'ended', 'error'],
      ended: ['idle', 'playing', 'error'],
      error: ['idle', 'playing'],
    };

    for (const [from, destinations] of Object.entries(transitions) as [
      PlayerState,
      PlayerState[],
    ][]) {
      for (const to of destinations) {
        this.stateMachine.addTransition({ from, to });
      }
    }
  }

  private transitionState(state: PlayerState): void {
    const previousState = this.stateMachine.getState();
    if (previousState === state) return;
    if (this.stateMachine.transitionTo(state)) {
      this.timelineDebugger?.recordState(previousState, state);
    }
  }

  /** Loads cue points into the player. */
  public loadCues(cues: CuePoint[]): void {
    this.cueHandler.loadCues(cues);
    this.timelineDebugger?.setCues(cues);
  }

  /** Loads interaction segments into the player. */
  public loadInteractions(interactions: CuePoint[]): void {
    this.interactionManager.loadInteractions(interactions);
  }

  /** Returns the current player state. */
  public getState(): PlayerState {
    return this.stateMachine.getState();
  }

  /** Plays the video. */
  public play(): void {
    this.videoElement.play();
  }

  /** Pauses the video. */
  public pause(): void {
    this.videoElement.pause();
  }

  /** Applies the latest room snapshot immediately, regardless of the drift threshold. */
  public syncToLive(): void {
    this.liveSyncManager.syncToLive();
  }

  /** Subscribes to normalized live room events such as poll tallies and presence updates. */
  public onLiveSyncEvent(listener: (event: LiveSyncEvent) => void): () => void {
    return this.liveSyncManager.onEvent(listener);
  }

  /** Subscribes to live transport lifecycle updates. */
  public onLiveSyncStatus(listener: (event: LiveSyncStatusEvent) => void): () => void {
    return this.liveSyncManager.onStatus(listener);
  }

  /** Publishes an optional application-level live event, such as a reaction or presence update. */
  public sendLiveSyncMessage(message: LiveSyncClientMessage): Promise<void> {
    return this.liveSyncManager.sendMessage(message);
  }

  /**
   * Registers a custom analytics hook for a specific event.
   * @param event - The event to listen for.
   * @param callback - The function to be called when the event is tracked.
   */
  public on(
    event: AnalyticsEvent,
    callback: (payload: AnalyticsPayload | undefined) => void,
  ): void {
    this.analytics.on(event, (event, payload) => callback(payload));
  }

  /**
   * Sets the current language for localization.
   * @param locale - The new locale.
   */
  public setLocale(locale: string): void {
    this.i18n.setLocale(locale);
  }

  /**
   * Loads a set of translations for a specific locale.
   * @param locale - The locale for the translations.
   * @param translations - The translation data.
   */
  public loadTranslations(locale: string, translations: Translations): void {
    this.i18n.load(locale, translations);
  }

  /**
   * Retrieves the user's decision history.
   * @returns A promise that resolves to an array of Decision objects.
   */
  public getDecisionHistory() {
    return this.decisionAdapter.getDecisionHistory();
  }

  /**
   * Clears the user's decision history.
   * @returns A promise that resolves when the history is cleared.
   */
  public clearDecisionHistory() {
    return this.decisionAdapter.clearDecisionHistory();
  }

  /**
   * Injects fallback CSS into the document head.
   * This ensures basic styling is present even if external stylesheets are not loaded.
   */
  private _injectFallbackCss(): void {
    const style = document.createElement('style');
    style.textContent = FALLBACK_CSS;
    document.head.appendChild(style);
  }

  /** Cleans up the player, removes listeners and resets state. */
  public destroy(): void {
    console.log('IVLabsPlayer destroy() called.');
    this.streamProtectionManager.destroy();
    this.cueHandler.destroy();
    this.interactionManager.destroy();
    this.timelineDebugger?.destroy();
    this.segmentManager.destroy();
    this.liveSyncManager.destroy();
    for (const { event, listener } of this.videoEventListeners) {
      this.videoElement.removeEventListener(event, listener);
    }
    this.videoEventListeners = [];
    this.analytics.track('onSessionEnd', {
      event: 'onSessionEnd',
      timestamp: Date.now(),
    });
  }
}
