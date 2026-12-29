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
  analyticsOptions?: Record<string, unknown>;
  interactions?: InteractionPayload[];
  initialState?: PlayerState;
  decisionAdapterType?: 'memory' | 'localStorage';
  decisionAdapter?: DecisionAdapter;
  liveSync?: LiveSyncConfig;
  protection?: PlayerProtectionConfig;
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
  onStreamTokenExpiring?: (
    context: StreamTokenRefreshContext,
  ) => string | StreamTokenRefreshResult | Promise<string | StreamTokenRefreshResult>;

  // Pre-fetch, multi-CDN & 401/403 recovery
  prefetchLeadMs?: number;
  fallbackUrls?: CdnCandidate[];
  cdnCooldownMs?: number;
  maxUnauthorizedRetries?: number;

  // Host-decoupled hooks
  resolveMediaRequest?: (
    context: MediaRequestContext,
  ) => MediaRequestOverride | void | Promise<MediaRequestOverride | void>;
  onProtectionEvent?: (event: ProtectionEvent) => void;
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

export type RefreshReason = 'prefetch' | 'expiring' | 'unauthorized' | 'cdn_failover';

export type MediaRequestKind = 'manifest' | 'segment' | 'media' | 'subtitle';

export interface CdnCandidate {
  id: string;
  url: string;
  expiresAt?: number | Date;
}

export interface StreamTokenRefreshContext {
  videoUrl: string;
  expiresAt?: number;
  reason: RefreshReason;
  currentTime: number;
  failedUrl?: string;
  statusCode?: number;
}

export type StreamTokenRefreshResult =
  | string
  | {
      signedUrl: string;
      expiresAt?: number | Date;
      fallbackUrls?: CdnCandidate[];
    };

export interface MediaRequestContext {
  url: string;
  kind: MediaRequestKind;
  attempt: number;
}

export interface MediaRequestOverride {
  url?: string;
  headers?: Record<string, string>;
  credentials?: RequestCredentials;
}

export type ProtectionEventType =
  | 'prefetch_started'
  | 'prefetch_succeeded'
  | 'prefetch_failed'
  | 'token_refreshed'
  | 'cdn_failover'
  | 'auth_recovery_retry'
  | 'auth_recovery_failed'
  | 'deterrent_triggered';

export interface ProtectionEvent {
  type: ProtectionEventType;
  detail?: Record<string, unknown>;
}
