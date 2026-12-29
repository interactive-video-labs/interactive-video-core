import type {
  CdnCandidate,
  MediaRequestContext,
  MediaRequestOverride,
  PlayerProtectionConfig,
  RefreshReason,
  StreamTokenRefreshContext,
  StreamTokenRefreshResult,
} from '../types';

export interface PlaybackSnapshot {
  currentTime: number;
  wasPlaying: boolean;
}

export interface DeliveryHost {
  getVideoUrl(): string;
  getCurrentTime(): number;
  isPlaying(): boolean;
  applySourceSwap(
    url: string,
    snapshot: PlaybackSnapshot,
    override?: MediaRequestOverride,
  ): Promise<void> | void;
  emitTerminalError(message: string, detail?: Record<string, unknown>): void;
}

interface NormalizedToken {
  signedUrl: string;
  expiresAt?: number;
  fallbackUrls?: CdnCandidate[];
}

export class StreamDeliveryManager {
  private config: PlayerProtectionConfig;
  private host: DeliveryHost;

  private destroyed = false;
  private activeUrl: string;
  private expiresAtMs?: number;
  private candidates: CdnCandidate[] = [];
  private cooldowns = new Map<string, number>();

  private prefetchTimer: ReturnType<typeof setTimeout> | null = null;
  private refreshTimer: ReturnType<typeof setTimeout> | null = null;
  private retryTimer: ReturnType<typeof setTimeout> | null = null;

  private inflightPrefetch: Promise<NormalizedToken | null> | null = null;
  private prefetchedToken: NormalizedToken | null = null;
  private prefetchRetryCount = 0;

  private inflightRefresh: Promise<NormalizedToken | null> | null = null;
  private unauthorizedRetries = 0;

  constructor(initialUrl: string, config: PlayerProtectionConfig, host: DeliveryHost) {
    this.activeUrl = initialUrl;
    this.config = config;
    this.host = host;

    this.expiresAtMs = this.normalizeExpiry(config.expiresAt);
    this.candidates = this.buildCandidates(initialUrl, config.fallbackUrls);
    this.scheduleTimers();
  }

  public updateConfig(config: PlayerProtectionConfig): void {
    this.config = config;
    const nextExpiry = this.normalizeExpiry(config.expiresAt);
    if (nextExpiry !== undefined) {
      this.expiresAtMs = nextExpiry;
    }
    if (config.fallbackUrls) {
      this.candidates = this.buildCandidates(this.activeUrl, config.fallbackUrls);
    }
    this.clearTimers();
    this.scheduleTimers();
  }

  public async resolveRequest(
    url: string,
    kind: MediaRequestContext['kind'],
    attempt = 1,
  ): Promise<MediaRequestOverride | undefined> {
    if (this.destroyed || !this.config.resolveMediaRequest) {
      return undefined;
    }
    const override = await this.config.resolveMediaRequest({ url, kind, attempt });
    return override ?? undefined;
  }

  public async handleDeliveryFailure(params: {
    failedUrl: string;
    statusCode?: number;
    isNetworkOrTimeout?: boolean;
  }): Promise<boolean> {
    if (this.destroyed) return false;

    const { failedUrl, statusCode, isNetworkOrTimeout } = params;
    const isAuthError = statusCode === 401 || statusCode === 403;
    const isTransient =
      Boolean(isNetworkOrTimeout) || (statusCode !== undefined && statusCode >= 500);

    if (isAuthError) {
      return this.handleUnauthorized(failedUrl, statusCode!);
    }

    if (isTransient) {
      return this.handleTransientFailure(failedUrl, statusCode);
    }

    return false;
  }

  public markPlaybackHealthy(): void {
    this.unauthorizedRetries = 0;
  }

  public destroy(): void {
    this.destroyed = true;
    this.clearTimers();
    this.inflightPrefetch = null;
    this.inflightRefresh = null;
    this.prefetchedToken = null;
    this.cooldowns.clear();
    this.candidates = [];
  }

  private normalizeExpiry(value?: number | Date): number | undefined {
    if (value === undefined) return undefined;
    return value instanceof Date ? value.getTime() : value;
  }

  private buildCandidates(primaryUrl: string, fallbacks?: CdnCandidate[]): CdnCandidate[] {
    const map = new Map<string, CdnCandidate>();
    map.set(primaryUrl, { id: 'primary', url: primaryUrl });
    for (const item of fallbacks ?? []) {
      if (!map.has(item.url)) {
        map.set(item.url, item);
      }
    }
    return Array.from(map.values());
  }

  private clearTimers(): void {
    if (this.prefetchTimer) clearTimeout(this.prefetchTimer);
    if (this.refreshTimer) clearTimeout(this.refreshTimer);
    if (this.retryTimer) clearTimeout(this.retryTimer);
    this.prefetchTimer = null;
    this.refreshTimer = null;
    this.retryTimer = null;
  }

  private scheduleTimers(): void {
    if (this.destroyed || this.expiresAtMs === undefined) return;

    const now = Date.now();
    const refreshBeforeMs = this.config.refreshBeforeExpiryMs ?? 30_000;
    const prefetchLeadMs = this.config.prefetchLeadMs ?? 0;

    const swapAt = this.expiresAtMs - refreshBeforeMs;
    const prefetchAt = swapAt - prefetchLeadMs;

    if (prefetchLeadMs > 0 && prefetchAt < swapAt) {
      const delay = Math.max(0, prefetchAt - now);
      this.prefetchTimer = setTimeout(() => {
        void this.runPrefetch();
      }, delay);
    }

    const swapDelay = Math.max(0, swapAt - now);
    this.refreshTimer = setTimeout(() => {
      void this.runScheduledSwap();
    }, swapDelay);
  }

  private async runPrefetch(): Promise<NormalizedToken | null> {
    if (this.destroyed || !this.config.onStreamTokenExpiring) return null;
    if (this.inflightPrefetch) return this.inflightPrefetch;

    this.emitEvent('prefetch_started', { url: this.activeUrl });

    this.inflightPrefetch = (async () => {
      try {
        const result = await this.invokeRefresh('prefetch');
        if (this.destroyed || !result) return null;

        this.prefetchedToken = result;
        this.prefetchRetryCount = 0;
        this.emitEvent('prefetch_succeeded', { expiresAt: result.expiresAt });
        return result;
      } catch (err) {
        this.emitEvent('prefetch_failed', {
          attempt: this.prefetchRetryCount + 1,
          error: err instanceof Error ? err.message : String(err),
        });
        this.schedulePrefetchRetry();
        return null;
      } finally {
        this.inflightPrefetch = null;
      }
    })();

    return this.inflightPrefetch;
  }

  private schedulePrefetchRetry(): void {
    if (this.destroyed || this.expiresAtMs === undefined) return;
    const refreshBeforeMs = this.config.refreshBeforeExpiryMs ?? 30_000;
    const deadline = this.expiresAtMs - refreshBeforeMs - 2_000;
    const now = Date.now();
    if (now >= deadline) return;

    const baseDelay = Math.min(30_000, 1_000 * 2 ** this.prefetchRetryCount);
    const jitter = Math.floor(Math.random() * 500);
    this.prefetchRetryCount += 1;

    const delay = Math.min(deadline - now, baseDelay + jitter);
    this.retryTimer = setTimeout(
      () => {
        void this.runPrefetch();
      },
      Math.max(0, delay),
    );
  }

  private async runScheduledSwap(): Promise<void> {
    if (this.destroyed) return;

    const snapshot: PlaybackSnapshot = {
      currentTime: this.host.getCurrentTime(),
      wasPlaying: this.host.isPlaying(),
    };

    let nextToken = this.prefetchedToken;
    this.prefetchedToken = null;

    if (!nextToken && this.config.onStreamTokenExpiring) {
      try {
        nextToken = await this.refreshSingleFlight('expiring');
      } catch (err) {
        this.host.emitTerminalError('Stream token refresh failed before expiry', {
          error: err instanceof Error ? err.message : String(err),
        });
        return;
      }
    }

    if (!nextToken || this.destroyed) return;
    await this.applyNormalizedToken(nextToken, snapshot, 'token_refreshed');
  }

  private async handleTransientFailure(failedUrl: string, statusCode?: number): Promise<boolean> {
    const cooldownMs = this.config.cdnCooldownMs ?? 15_000;
    this.cooldowns.set(failedUrl, Date.now() + cooldownMs);

    const snapshot: PlaybackSnapshot = {
      currentTime: this.host.getCurrentTime(),
      wasPlaying: this.host.isPlaying(),
    };

    const nextCandidate = this.pickHealthyCandidate(failedUrl);
    if (nextCandidate) {
      this.activeUrl = nextCandidate.url;
      this.emitEvent('cdn_failover', {
        fromUrl: failedUrl,
        toUrl: nextCandidate.url,
        candidateId: nextCandidate.id,
        statusCode,
      });
      const override = await this.resolveRequest(nextCandidate.url, 'manifest', 2);
      await this.host.applySourceSwap(nextCandidate.url, snapshot, override);
      return true;
    }

    if (!this.config.onStreamTokenExpiring) {
      this.host.emitTerminalError('All CDN candidates failed or are in cooldown', {
        failedUrl,
        statusCode,
      });
      return false;
    }

    try {
      const refreshed = await this.refreshSingleFlight('cdn_failover', failedUrl, statusCode);
      if (!refreshed || this.destroyed) return false;
      this.emitEvent('cdn_failover', {
        fromUrl: failedUrl,
        toUrl: refreshed.signedUrl,
        viaRefresh: true,
        statusCode,
      });
      await this.applyNormalizedToken(refreshed, snapshot, 'token_refreshed');
      return true;
    } catch {
      this.host.emitTerminalError('CDN failover refresh failed', { failedUrl, statusCode });
      return false;
    }
  }

  private async handleUnauthorized(failedUrl: string, statusCode: number): Promise<boolean> {
    const maxRetries = this.config.maxUnauthorizedRetries ?? 2;
    if (this.unauthorizedRetries >= maxRetries || !this.config.onStreamTokenExpiring) {
      this.emitEvent('auth_recovery_failed', {
        failedUrl,
        statusCode,
        attempts: this.unauthorizedRetries,
        maxRetries,
      });
      this.host.emitTerminalError('Unauthorized stream recovery exhausted', {
        failedUrl,
        statusCode,
        attempts: this.unauthorizedRetries,
      });
      return false;
    }

    this.unauthorizedRetries += 1;
    this.emitEvent('auth_recovery_retry', {
      failedUrl,
      statusCode,
      attempt: this.unauthorizedRetries,
      maxRetries,
    });

    const snapshot: PlaybackSnapshot = {
      currentTime: this.host.getCurrentTime(),
      wasPlaying: this.host.isPlaying(),
    };

    try {
      const refreshed = await this.refreshSingleFlight('unauthorized', failedUrl, statusCode);
      if (!refreshed || this.destroyed) return false;
      await this.applyNormalizedToken(refreshed, snapshot, 'token_refreshed');
      return true;
    } catch {
      this.emitEvent('auth_recovery_failed', {
        failedUrl,
        statusCode,
        attempt: this.unauthorizedRetries,
      });
      this.host.emitTerminalError('Unauthorized token refresh failed', { failedUrl, statusCode });
      return false;
    }
  }

  private pickHealthyCandidate(excludeUrl: string): CdnCandidate | undefined {
    const now = Date.now();
    for (const [url, until] of this.cooldowns.entries()) {
      if (until <= now) this.cooldowns.delete(url);
    }
    return this.candidates.find(
      (c) => c.url !== excludeUrl && (this.cooldowns.get(c.url) ?? 0) <= now,
    );
  }

  private async refreshSingleFlight(
    reason: RefreshReason,
    failedUrl?: string,
    statusCode?: number,
  ): Promise<NormalizedToken | null> {
    if (this.inflightRefresh) return this.inflightRefresh;

    this.inflightRefresh = (async () => {
      try {
        return await this.invokeRefresh(reason, failedUrl, statusCode);
      } finally {
        this.inflightRefresh = null;
      }
    })();

    return this.inflightRefresh;
  }

  private async invokeRefresh(
    reason: RefreshReason,
    failedUrl?: string,
    statusCode?: number,
  ): Promise<NormalizedToken | null> {
    const cb = this.config.onStreamTokenExpiring;
    if (!cb) return null;

    const ctx: StreamTokenRefreshContext = {
      videoUrl: this.activeUrl,
      expiresAt: this.expiresAtMs,
      reason,
      currentTime: this.host.getCurrentTime(),
      failedUrl,
      statusCode,
    };

    const raw: StreamTokenRefreshResult = await cb(ctx);
    if (typeof raw === 'string') {
      return { signedUrl: raw };
    }
    return {
      signedUrl: raw.signedUrl,
      expiresAt: this.normalizeExpiry(raw.expiresAt),
      fallbackUrls: raw.fallbackUrls,
    };
  }

  private async applyNormalizedToken(
    token: NormalizedToken,
    snapshot: PlaybackSnapshot,
    eventType: 'token_refreshed',
  ): Promise<void> {
    this.activeUrl = token.signedUrl;
    if (token.expiresAt !== undefined) {
      this.expiresAtMs = token.expiresAt;
    }
    if (token.fallbackUrls) {
      this.candidates = this.buildCandidates(token.signedUrl, token.fallbackUrls);
    }

    const override = await this.resolveRequest(token.signedUrl, 'manifest', 1);
    await this.host.applySourceSwap(token.signedUrl, snapshot, override);

    this.emitEvent(eventType, {
      expiresAt: this.expiresAtMs,
      fallbackCount: token.fallbackUrls?.length ?? 0,
    });

    this.clearTimers();
    this.scheduleTimers();
  }

  private emitEvent(
    type: NonNullable<PlayerProtectionConfig['onProtectionEvent']> extends (e: infer E) => void
      ? E extends { type: infer T }
        ? T
        : never
      : never,
    detail?: Record<string, unknown>,
  ): void {
    this.config.onProtectionEvent?.({ type, detail });
  }
}
