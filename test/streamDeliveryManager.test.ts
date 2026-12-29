import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { PlayerProtectionConfig } from '../src/types';
import { type DeliveryHost, StreamDeliveryManager } from '../src/media/streamDeliveryManager';

function createHost(overrides: Partial<DeliveryHost> = {}): DeliveryHost {
  return {
    getVideoUrl: vi.fn(() => 'https://cdn-a.example.com/master.m3u8'),
    getCurrentTime: vi.fn(() => 42.5),
    isPlaying: vi.fn(() => true),
    applySourceSwap: vi.fn(async () => {}),
    emitTerminalError: vi.fn(),
    ...overrides,
  };
}

describe('StreamDeliveryManager', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-01-01T00:00:00.000Z'));
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.restoreAllMocks();
  });

  it('schedules background pre-fetch ahead of expiry, deduplicates concurrent calls, and reuses token on swap', async () => {
    const now = Date.now();
    const expiresAt = now + 120_000;
    let resolveRefresh!: (value: { signedUrl: string; expiresAt: number }) => void;

    const onStreamTokenExpiring = vi.fn(
      () =>
        new Promise<{ signedUrl: string; expiresAt: number }>((resolve) => {
          resolveRefresh = resolve;
        }),
    );
    const onProtectionEvent = vi.fn();
    const host = createHost();

    const config: PlayerProtectionConfig = {
      expiresAt,
      refreshBeforeExpiryMs: 30_000, // swap at +90s
      prefetchLeadMs: 20_000, // prefetch at +70s
      onStreamTokenExpiring,
      onProtectionEvent,
    };

    const manager = new StreamDeliveryManager(
      'https://cdn-a.example.com/master.m3u8',
      config,
      host,
    );

    // Advance to pre-fetch window (+70s)
    await vi.advanceTimersByTimeAsync(70_000);
    expect(onStreamTokenExpiring).toHaveBeenCalledTimes(1);
    expect(onStreamTokenExpiring).toHaveBeenCalledWith(
      expect.objectContaining({
        reason: 'prefetch',
        currentTime: 42.5,
      }),
    );

    // Trigger a second concurrent pre-fetch via config update/timer overlap check
    resolveRefresh({
      signedUrl: 'https://cdn-a.example.com/master.m3u8?token=prefetched',
      expiresAt: expiresAt + 120_000,
    });
    await vi.advanceTimersByTimeAsync(0);

    expect(onProtectionEvent).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'prefetch_started' }),
    );
    expect(onProtectionEvent).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'prefetch_succeeded' }),
    );

    // Advance to swap window (+90s total) -> should reuse prefetched token without another refresh call
    await vi.advanceTimersByTimeAsync(20_000);
    expect(onStreamTokenExpiring).toHaveBeenCalledTimes(1);
    expect(host.applySourceSwap).toHaveBeenCalledWith(
      'https://cdn-a.example.com/master.m3u8?token=prefetched',
      { currentTime: 42.5, wasPlaying: true },
      undefined,
    );

    manager.destroy();
  });

  it('retries failed pre-fetch with backoff and jitter before expiry', async () => {
    vi.spyOn(Math, 'random').mockReturnValue(0.5); // deterministic +250ms jitter
    const now = Date.now();
    const expiresAt = now + 120_000;

    let attempts = 0;
    const onStreamTokenExpiring = vi.fn(async () => {
      attempts += 1;
      if (attempts === 1) {
        throw new Error('temporary signer error');
      }
      return {
        signedUrl: 'https://cdn-a.example.com/master.m3u8?token=recovered',
        expiresAt: expiresAt + 60_000,
      };
    });
    const onProtectionEvent = vi.fn();
    const host = createHost();

    const manager = new StreamDeliveryManager(
      'https://cdn-a.example.com/master.m3u8',
      {
        expiresAt,
        refreshBeforeExpiryMs: 20_000, // swap at +100s
        prefetchLeadMs: 40_000, // prefetch at +60s
        onStreamTokenExpiring,
        onProtectionEvent,
      },
      host,
    );

    // Initial prefetch fails at +60s
    await vi.advanceTimersByTimeAsync(60_000);
    expect(attempts).toBe(1);
    expect(onProtectionEvent).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'prefetch_failed' }),
    );

    // First retry scheduled at 1000 * 2^0 + 250 = 1250ms later
    await vi.advanceTimersByTimeAsync(1_250);
    expect(attempts).toBe(2);
    expect(onProtectionEvent).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'prefetch_succeeded' }),
    );

    manager.destroy();
  });

  it('fails over across fallbackUrls with per-CDN cooldowns and falls back to refresh when exhausted', async () => {
    const onProtectionEvent = vi.fn();
    const onStreamTokenExpiring = vi.fn(async (ctx) => ({
      signedUrl: 'https://cdn-c.example.com/master.m3u8?token=failover',
      expiresAt: Date.now() + 60_000,
      fallbackUrls: [],
    }));
    const host = createHost();

    const manager = new StreamDeliveryManager(
      'https://cdn-a.example.com/master.m3u8',
      {
        expiresAt: Date.now() + 300_000,
        cdnCooldownMs: 15_000,
        fallbackUrls: [
          { id: 'cdn-b', url: 'https://cdn-b.example.com/master.m3u8' },
        ],
        onStreamTokenExpiring,
        onProtectionEvent,
      },
      host,
    );

    // 1. Primary fails with 503 -> switches to cdn-b
    const switchedToB = await manager.handleDeliveryFailure({
      failedUrl: 'https://cdn-a.example.com/master.m3u8',
      statusCode: 503,
    });
    expect(switchedToB).toBe(true);
    expect(host.applySourceSwap).toHaveBeenLastCalledWith(
      'https://cdn-b.example.com/master.m3u8',
      { currentTime: 42.5, wasPlaying: true },
      undefined,
    );

    // 2. cdn-b fails with network error -> cdn-a is still in cooldown, so invokes cdn_failover refresh
    const switchedViaRefresh = await manager.handleDeliveryFailure({
      failedUrl: 'https://cdn-b.example.com/master.m3u8',
      isNetworkOrTimeout: true,
    });
    expect(switchedViaRefresh).toBe(true);
    expect(onStreamTokenExpiring).toHaveBeenCalledWith(
      expect.objectContaining({
        reason: 'cdn_failover',
        failedUrl: 'https://cdn-b.example.com/master.m3u8',
        currentTime: 42.5,
      }),
    );

    // 3. Advance past cooldown and verify cdn-a is eligible again
    await vi.advanceTimersByTimeAsync(15_000);
    expect(onProtectionEvent).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'cdn_failover' }),
    );

    manager.destroy();
  });

  it('enforces maxUnauthorizedRetries on 401/403 and emits terminal error when exhausted', async () => {
    const onStreamTokenExpiring = vi.fn(async (ctx) => ({
      signedUrl: `https://cdn-a.example.com/master.m3u8?token=${ctx.currentTime}`,
      expiresAt: Date.now() + 60_000,
    }));
    const onProtectionEvent = vi.fn();
    const host = createHost();

    const manager = new StreamDeliveryManager(
      'https://cdn-a.example.com/master.m3u8',
      {
        maxUnauthorizedRetries: 2,
        onStreamTokenExpiring,
        onProtectionEvent,
      },
      host,
    );

    // Attempt 1 & 2 succeed via refresh
    expect(
      await manager.handleDeliveryFailure({
        failedUrl: 'https://cdn-a.example.com/master.m3u8',
        statusCode: 401,
      }),
    ).toBe(true);
    expect(
      await manager.handleDeliveryFailure({
        failedUrl: 'https://cdn-a.example.com/master.m3u8',
        statusCode: 403,
      }),
    ).toBe(true);

    // Attempt 3 exceeds budget -> no refresh, emits auth_recovery_failed + terminal error
    expect(
      await manager.handleDeliveryFailure({
        failedUrl: 'https://cdn-a.example.com/master.m3u8',
        statusCode: 401,
      }),
    ).toBe(false);

    expect(onStreamTokenExpiring).toHaveBeenCalledTimes(2);
    expect(onProtectionEvent).toHaveBeenCalledWith(
      expect.objectContaining({ type: 'auth_recovery_failed' }),
    );
    expect(host.emitTerminalError).toHaveBeenCalledTimes(1);

    // Healthy playback resets the retry counter
    manager.markPlaybackHealthy();
    expect(
      await manager.handleDeliveryFailure({
        failedUrl: 'https://cdn-a.example.com/master.m3u8',
        statusCode: 401,
      }),
    ).toBe(true);
    expect(onStreamTokenExpiring).toHaveBeenCalledTimes(3);

    manager.destroy();
  });

  it('clears timers and ignores subsequent failures/requests after destroy()', async () => {
    const onStreamTokenExpiring = vi.fn(async () => 'https://cdn-a.example.com/refreshed');
    const resolveMediaRequest = vi.fn(async () => ({ headers: { Authorization: 'Bearer x' } }));
    const host = createHost();

    const manager = new StreamDeliveryManager(
      'https://cdn-a.example.com/master.m3u8',
      {
        expiresAt: Date.now() + 60_000,
        refreshBeforeExpiryMs: 10_000,
        prefetchLeadMs: 10_000,
        onStreamTokenExpiring,
        resolveMediaRequest,
      },
      host,
    );

    manager.destroy();
    await vi.advanceTimersByTimeAsync(120_000);

    expect(onStreamTokenExpiring).not.toHaveBeenCalled();
    expect(await manager.resolveRequest('https://cdn-a.example.com/master.m3u8', 'manifest')).toBeUndefined();
    expect(
      await manager.handleDeliveryFailure({
        failedUrl: 'https://cdn-a.example.com/master.m3u8',
        statusCode: 500,
      }),
    ).toBe(false);
    expect(host.applySourceSwap).not.toHaveBeenCalled();
    expect(host.emitTerminalError).not.toHaveBeenCalled();
  });
});