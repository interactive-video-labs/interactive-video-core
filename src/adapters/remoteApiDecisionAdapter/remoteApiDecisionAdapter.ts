import type {
  Decision,
  DecisionAdapter,
  PlaybackProgress,
  RemoteApiDecisionAdapterOptions,
  RemoteApiSyncOperation,
} from '../../types';
import { resolveDecisionEndpoint, resolveProgressEndpoint } from './endpoint';
import { RemoteApiError } from './errors';
import { parseDecisionHistoryResponse, parsePlaybackProgressResponse } from './parsers';

/**
 * Persists decisions and playback progress using a configurable JSON API.
 * Endpoint paths may include `{sessionId}` and `{userId}` placeholders.
 */
export class RemoteApiDecisionAdapter implements DecisionAdapter {
  private readonly options: RemoteApiDecisionAdapterOptions;
  private readonly requestFetch: typeof fetch;

  constructor(options: RemoteApiDecisionAdapterOptions) {
    this.options = options;
    this.requestFetch = options.fetch ?? globalThis.fetch.bind(globalThis);
  }

  async saveDecision(decision: Decision): Promise<void> {
    await this.request(
      'saveDecision',
      resolveDecisionEndpoint(this.options),
      {
        method: 'POST',
        body: JSON.stringify({
          sessionId: this.options.sessionId,
          userId: this.options.userId,
          decision,
        }),
      },
      async () => undefined,
    );
  }

  async getDecisionHistory(): Promise<Decision[]> {
    return this.request(
      'getDecisionHistory',
      resolveDecisionEndpoint(this.options),
      { method: 'GET' },
      parseDecisionHistoryResponse,
    );
  }

  async clearDecisionHistory(): Promise<void> {
    await this.request(
      'clearDecisionHistory',
      resolveDecisionEndpoint(this.options),
      { method: 'DELETE' },
      async () => undefined,
    );
  }

  async savePlaybackProgress(progress: PlaybackProgress): Promise<void> {
    await this.request(
      'savePlaybackProgress',
      resolveProgressEndpoint(this.options),
      {
        method: 'PUT',
        body: JSON.stringify({
          sessionId: this.options.sessionId,
          userId: this.options.userId,
          progress,
        }),
      },
      async () => undefined,
    );
  }

  async getPlaybackProgress(): Promise<PlaybackProgress | null> {
    return this.request(
      'getPlaybackProgress',
      resolveProgressEndpoint(this.options),
      { method: 'GET' },
      parsePlaybackProgressResponse,
    );
  }

  private async request<T>(
    operation: RemoteApiSyncOperation,
    url: string,
    init: RequestInit,
    parseResponse: (response: Response) => Promise<T>,
  ): Promise<T> {
    this.options.onSyncStatus?.({ operation, status: 'started' });

    try {
      const response = await this.requestFetch(url, {
        ...init,
        headers: {
          ...this.options.headers,
          ...(init.body ? { 'Content-Type': 'application/json' } : {}),
        },
      });

      if (!response.ok) {
        throw new RemoteApiError(
          `Remote API request failed with status ${response.status}.`,
          response.status,
          url,
        );
      }

      const result = await parseResponse(response);
      this.options.onSyncStatus?.({ operation, status: 'succeeded' });
      return result;
    } catch (error) {
      const syncError =
        error instanceof RemoteApiError
          ? error
          : new RemoteApiError(
              error instanceof Error ? error.message : 'Remote API request could not be completed.',
              undefined,
              url,
              { cause: error },
            );
      this.options.onSyncStatus?.({ operation, status: 'failed', error: syncError });
      throw syncError;
    }
  }
}
