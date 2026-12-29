import type { RemoteApiDecisionAdapterOptions } from '../../types';

const DEFAULT_DECISIONS_ENDPOINT = 'sessions/{sessionId}/decisions';
const DEFAULT_PROGRESS_ENDPOINT = 'sessions/{sessionId}/progress';

export function normalizeBaseUrl(baseUrl: string): string {
  let end = baseUrl.length;
  while (end > 0 && baseUrl[end - 1] === '/') {
    end--;
  }
  return baseUrl.slice(0, end);
}

export function resolveEndpointUrl(
  baseUrl: string,
  path: string,
  sessionId: string,
  userId?: string,
): string {
  const expandedPath = path
    .replace(/\{sessionId\}/g, encodeURIComponent(sessionId))
    .replace(/\{userId\}/g, encodeURIComponent(userId ?? ''));
  return new URL(expandedPath, `${normalizeBaseUrl(baseUrl)}/`).toString();
}

export function resolveDecisionEndpoint(
  options: Pick<RemoteApiDecisionAdapterOptions, 'baseUrl' | 'sessionId' | 'userId' | 'endpoints'>,
): string {
  return resolveEndpointUrl(
    options.baseUrl,
    options.endpoints?.decisions ?? DEFAULT_DECISIONS_ENDPOINT,
    options.sessionId,
    options.userId,
  );
}

export function resolveProgressEndpoint(
  options: Pick<RemoteApiDecisionAdapterOptions, 'baseUrl' | 'sessionId' | 'userId' | 'endpoints'>,
): string {
  return resolveEndpointUrl(
    options.baseUrl,
    options.endpoints?.playbackProgress ?? DEFAULT_PROGRESS_ENDPOINT,
    options.sessionId,
    options.userId,
  );
}
