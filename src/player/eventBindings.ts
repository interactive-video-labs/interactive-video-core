import type { Analytics } from '../analytics';
import type { TimelineDebugger } from '../diagnostics/timelineDebugger';
import type { CueHandler } from '../interactions/cueHandler';
import type { InteractionManager } from '../interactions/interactionManager';
import type { LiveSyncManager } from '../liveSync/liveSyncManager';
import type { SegmentManager } from '../media/segmentManager';
import type { CuePoint, HTMLVideoElementWithControlsList, PlayerState } from '../types';
import type { VideoEventBinding } from './types';

export interface EventBindingDeps {
  videoElement: HTMLVideoElementWithControlsList;
  cueHandler: CueHandler;
  interactionManager: InteractionManager;
  segmentManager: SegmentManager;
  liveSyncManager: LiveSyncManager;
  analytics: Analytics;
  timelineDebugger?: TimelineDebugger;
  getPauseForInteraction: () => boolean;
  setPauseForInteraction: (value: boolean) => void;
  transitionState: (state: PlayerState) => void;
}

export function bindSegmentEvents(deps: EventBindingDeps): void {
  deps.segmentManager.onSegmentChange((from, to, mainVideoTimestamp, isPlaying) => {
    deps.timelineDebugger?.recordSegment(from, to);
    deps.liveSyncManager.handleSegmentChange(to, mainVideoTimestamp, isPlaying);
  });
}

export function bindPlayerEvents(deps: EventBindingDeps): VideoEventBinding[] {
  const {
    videoElement,
    cueHandler,
    interactionManager,
    segmentManager,
    liveSyncManager,
    analytics,
    timelineDebugger,
    getPauseForInteraction,
    setPauseForInteraction,
    transitionState,
  } = deps;

  const listeners: VideoEventBinding[] = [];
  const addVideoListener = (event: string, listener: EventListener) => {
    listeners.push({ event, listener });
    videoElement.addEventListener(event, listener);
  };

  cueHandler.onCue((cue: CuePoint) => {
    timelineDebugger?.recordCue(cue);
    analytics.track('onCueEnter', {
      event: 'onCueEnter',
      cueId: cue.id,
      timestamp: Date.now(),
    });
    liveSyncManager.handleCueTriggered(cue.id);

    if (cue.payload?.interaction) {
      setPauseForInteraction(true);
      videoElement.pause();
      transitionState('waitingForInteraction');
      interactionManager.handleInteractionCue(cue);
      analytics.track('onPromptShown', {
        event: 'onPromptShown',
        cueId: cue.id,
        timestamp: Date.now(),
      });
    } else {
      transitionState('playing');
    }
  });

  interactionManager.onResponse((response: unknown, cue: CuePoint) => {
    timelineDebugger?.recordInteractionResponse(cue.id, response);
    analytics.track('onInteractionSelected', {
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
      analytics.track('onBranchJump', {
        event: 'onBranchJump',
        cueId: cue.id,
        data: { nextSegment },
        timestamp: Date.now(),
      });
      segmentManager.playSegment(nextSegment);
    } else {
      setPauseForInteraction(false);
      videoElement.play().catch((error) => {
        console.error('Video playback failed:', error);
      });
    }

    console.log('Interaction response received:', response);
    setPauseForInteraction(false);
    transitionState('playing');
    analytics.track('INTERACTION_COMPLETED', {
      event: 'INTERACTION_COMPLETED',
      cueId: cue.id,
      data: { response },
      timestamp: Date.now(),
    });
  });

  interactionManager.onDecisionSubmitted((decision) => {
    liveSyncManager.handleDecisionSubmitted(decision);
  });

  addVideoListener('play', () => {
    transitionState('playing');
    timelineDebugger?.recordPlaybackEvent('play');
    analytics.track('VIDEO_STARTED', {
      event: 'VIDEO_STARTED',
      timestamp: Date.now(),
    });
    liveSyncManager.handlePlaybackEvent('play');
  });

  addVideoListener('pause', () => {
    if (!getPauseForInteraction()) transitionState('idle');
    timelineDebugger?.recordPlaybackEvent('pause');
    analytics.track('VIDEO_PAUSED', {
      event: 'VIDEO_PAUSED',
      timestamp: Date.now(),
    });
    liveSyncManager.handlePlaybackEvent('pause');
  });

  addVideoListener('seeked', () => {
    liveSyncManager.handleSeeked();
  });

  addVideoListener('ended', () => {
    transitionState('ended');
    timelineDebugger?.recordPlaybackEvent('ended');
    analytics.track('VIDEO_ENDED', {
      event: 'VIDEO_ENDED',
      timestamp: Date.now(),
    });
  });

  addVideoListener('error', () => {
    transitionState('error');
    timelineDebugger?.recordPlaybackEvent('error');
  });

  return listeners;
}

export function unbindVideoEvents(
  videoElement: HTMLVideoElementWithControlsList,
  listeners: VideoEventBinding[],
): void {
  for (const { event, listener } of listeners) {
    videoElement.removeEventListener(event, listener);
  }
}
