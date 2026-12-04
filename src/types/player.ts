import { CuePoint } from './cue';
import { InteractionPayload } from './interaction';
import { DecisionAdapter } from './decision';
import { Translations } from './i18n';
import type { LiveSyncConfig } from './liveSync';

export type PlayerConfig = {
  videoUrl?: string;
  cues?: CuePoint[];
  subtitlesUrl?: string;
  locale?: string;
  translations?: Record<string, Translations>;
  autoplay?: boolean;
  loop?: boolean;
  debugger?: boolean;
  //eslint-disable-next-line @typescript-eslint/no-explicit-any
  analyticsOptions?: Record<string, any>;
  interactions?: InteractionPayload[];
  initialState?: PlayerState;
  decisionAdapterType?: 'memory' | 'localStorage';
  decisionAdapter?: DecisionAdapter;
  liveSync?: LiveSyncConfig;
  protection?: PlayerProtectionConfig;
};

export type StreamTokenRefreshResult = {
  signedUrl: string;
  expiresAt: number | Date;
};

export type PlayerProtectionConfig = {
  preventContextMenu?: boolean;
  disableDownloadAttribute?: boolean;
  disablePictureInPicture?: boolean;
  blockSaveShortcut?: boolean;
  watermark?: {
    enabled: boolean;
    text: string;
    opacity?: number;
  };
  expiresAt?: number | Date;
  refreshBeforeExpiryMs?: number;
  onStreamTokenExpiring?: (context: {
    videoUrl: string;
    expiresAt: number;
  }) => string | StreamTokenRefreshResult | Promise<string | StreamTokenRefreshResult>;
};

export type PlayerEvent =
  'play' | 'pause' | 'ended' | 'cue' | 'interaction' | 'branch' | 'error' | 'segmentchange';

export type PlayerState = 'idle' | 'playing' | 'waitingForInteraction' | 'ended' | 'error';

export interface HTMLVideoElementWithControlsList extends HTMLVideoElement {
  controlsList: string;
}

export type StateTransition<S extends string> = {
  from: S;
  to: S;
  condition?: () => boolean;
  action?: () => void;
};
