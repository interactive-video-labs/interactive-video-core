import { Analytics } from '../analytics';
import { TimelineDebugger } from '../diagnostics/timelineDebugger';
import type { I18n } from '../i18n';
import { CueHandler } from '../interactions/cueHandler';
import { InteractionManager } from '../interactions/interactionManager';
import { LiveSyncManager } from '../liveSync/liveSyncManager';
import { SegmentManager } from '../media/segmentManager';
import { StreamProtectionManager } from '../media/streamProtectionManager';
import type { SubtitlesManager } from '../media/subtitlesManager';
import { StateMachine } from '../stateMachine';
import type {
  AnalyticsEvent,
  AnalyticsPayload,
  CuePoint,
  DecisionAdapter,
  HTMLVideoElementWithControlsList,
  LiveSyncClientMessage,
  LiveSyncEvent,
  LiveSyncStatusEvent,
  PlayerConfig,
  PlayerState,
  Translations,
} from '../types';
import { createI18n, createPlayerDom, injectFallbackCss, resolveDecisionAdapter } from './domSetup';
import { bindPlayerEvents, bindSegmentEvents, unbindVideoEvents } from './eventBindings';
import { configureStateTransitions, transitionPlayerState } from './stateController';
import type { VideoEventBinding } from './types';

/**
 * The main class for the Interactive Video Labs Player.
 * Orchestrates video playback, cue handling, interaction management,
 * live sync, and analytics tracking.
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
  private videoEventListeners: VideoEventBinding[] = [];
  private eventsBound = false;

  constructor(target: string, config: PlayerConfig) {
    this.config = config;
    const liveSyncOptions = LiveSyncManager.options(config.liveSync);

    const dom = createPlayerDom(target, config, (cues) => {
      this.start(cues);
    });
    this.videoContainer = dom.videoContainer;
    this.videoElement = dom.videoElement;
    this.subtitlesElement = dom.subtitlesElement;
    this.subtitlesManager = dom.subtitlesManager;

    injectFallbackCss();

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

    this.i18n = createI18n(config);
    this.decisionAdapter = resolveDecisionAdapter(config);
    this.analytics = new Analytics();

    this.stateMachine = new StateMachine(config.initialState || 'idle');
    configureStateTransitions(this.stateMachine);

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

    bindSegmentEvents(this.createEventBindingDeps());

    if (!config.subtitlesUrl) {
      this.start(config.cues);
    }
  }

  private createEventBindingDeps() {
    return {
      videoElement: this.videoElement,
      cueHandler: this.cueHandler,
      interactionManager: this.interactionManager,
      segmentManager: this.segmentManager,
      liveSyncManager: this.liveSyncManager,
      analytics: this.analytics,
      timelineDebugger: this.timelineDebugger,
      getPauseForInteraction: () => this.pauseForInteraction,
      setPauseForInteraction: (value: boolean) => {
        this.pauseForInteraction = value;
      },
      transitionState: (state: PlayerState) => {
        transitionPlayerState(this.stateMachine, state, this.timelineDebugger);
      },
    };
  }

  private start(cues?: CuePoint[]): void {
    this.cueHandler.registerCues(cues || []);
    this.timelineDebugger?.setCues(cues || []);
    if (!this.config.videoUrl) {
      throw new Error('videoUrl must be provided in the PlayerConfig.');
    }
    this.videoElement.src = this.config.videoUrl;
    this.streamProtectionManager.scheduleStreamTokenRefresh(
      this.config.videoUrl,
      this.config.protection?.expiresAt,
    );
    if (!this.eventsBound) {
      this.videoEventListeners = bindPlayerEvents(this.createEventBindingDeps());
      this.eventsBound = true;
    }
    this.cueHandler.start();
    this.liveSyncManager.connect();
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

  /** Registers a custom analytics hook for a specific event. */
  public on(
    event: AnalyticsEvent,
    callback: (payload: AnalyticsPayload | undefined) => void,
  ): void {
    this.analytics.on(event, (_event, payload) => callback(payload));
  }

  /** Sets the current language for localization. */
  public setLocale(locale: string): void {
    this.i18n.setLocale(locale);
  }

  /** Loads a set of translations for a specific locale. */
  public loadTranslations(locale: string, translations: Translations): void {
    this.i18n.load(locale, translations);
  }

  /** Retrieves the user's decision history. */
  public getDecisionHistory() {
    return this.decisionAdapter.getDecisionHistory();
  }

  /** Clears the user's decision history. */
  public clearDecisionHistory() {
    return this.decisionAdapter.clearDecisionHistory();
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
    unbindVideoEvents(this.videoElement, this.videoEventListeners);
    this.videoEventListeners = [];
    this.eventsBound = false;
    this.analytics.track('onSessionEnd', {
      event: 'onSessionEnd',
      timestamp: Date.now(),
    });
  }
}
